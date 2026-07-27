import os
import logging
from pathlib import Path
from typing import Optional
import hashlib

logger = logging.getLogger(__name__)

class ModelCache:
    """Manages model downloading and caching for air-gapped deployments"""
    
    def __init__(self, cache_dir: str = "/app/models"):
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
        # Model configurations
        self.models = {
            'embedding': {
                'name': 'sentence-transformers/all-mpnet-base-v2',
                'cache_path': self.cache_dir / 'embedding_model',
                'required': True
            }
        }
    
    def is_air_gapped(self) -> bool:
        """Check if we're in air-gapped mode (no internet connectivity)"""
        # Check environment variable first
        if os.getenv('AIR_GAPPED', 'false').lower() == 'true':
            return True
            
        # Try to detect by attempting a simple network check
        try:
            import socket
            socket.create_connection(("8.8.8.8", 53), timeout=3)
            return False
        except (socket.error, OSError):
            return True
    
    def model_exists_in_cache(self, model_key: str) -> bool:
        """Check if a model exists in the cache"""
        if model_key not in self.models:
            return False
            
        cache_path = self.models[model_key]['cache_path']
        
        # Check if the model directory exists and has content
        if not cache_path.exists():
            return False
            
        # Check for common model files
        model_files = [
            'config.json',
            'pytorch_model.bin',
            'model.safetensors',
            'tokenizer.json',
            'tokenizer_config.json'
        ]
        
        # At least one of these files should exist
        return any((cache_path / file).exists() for file in model_files)
    
    def download_model(self, model_key: str, force: bool = False) -> bool:
        """Download and cache a model"""
        if model_key not in self.models:
            logger.error(f"Unknown model key: {model_key}")
            return False
            
        model_config = self.models[model_key]
        cache_path = model_config['cache_path']
        
        # Skip if already cached and not forcing
        if not force and self.model_exists_in_cache(model_key):
            logger.info(f"Model {model_key} already cached at {cache_path}")
            return True
        
        # Check if we have internet connectivity
        if self.is_air_gapped():
            logger.warning(f"Cannot download model {model_key} - no internet connectivity")
            return False
        
        try:
            logger.info(f"Downloading model {model_config['name']} to {cache_path}")
            
            # Import here to avoid import errors if not available
            from sentence_transformers import SentenceTransformer
            
            # Download and cache the model
            model = SentenceTransformer(model_config['name'], cache_folder=str(cache_path.parent))
            
            # Save to our specific cache location
            model.save(str(cache_path))
            
            logger.info(f"Successfully cached model {model_key}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to download model {model_key}: {e}")
            return False
    
    def load_model(self, model_key: str):
        """Load a model from cache or download if available"""
        if model_key not in self.models:
            logger.error(f"Unknown model key: {model_key}")
            return None
            
        model_config = self.models[model_key]
        cache_path = model_config['cache_path']
        
        # Try to load from cache first
        if self.model_exists_in_cache(model_key):
            try:
                logger.info(f"Loading model {model_key} from cache: {cache_path}")
                from sentence_transformers import SentenceTransformer
                return SentenceTransformer(str(cache_path))
            except Exception as e:
                logger.error(f"Failed to load cached model {model_key}: {e}")
        
        # If not in cache and we have internet, try to download
        if not self.is_air_gapped():
            logger.info(f"Model {model_key} not in cache, attempting download...")
            if self.download_model(model_key):
                return self.load_model(model_key)  # Recursive call after download
        
        # If we get here, we couldn't load the model
        if model_config['required']:
            logger.error(f"Required model {model_key} not available and cannot be downloaded")
        else:
            logger.warning(f"Optional model {model_key} not available")
            
        return None
    
    def download_all_models(self, force: bool = False) -> dict:
        """Download all configured models"""
        results = {}
        
        for model_key in self.models:
            results[model_key] = self.download_model(model_key, force=force)
            
        return results
    
    def cache_status(self) -> dict:
        """Get status of all models in cache"""
        status = {
            'air_gapped': self.is_air_gapped(),
            'cache_dir': str(self.cache_dir),
            'models': {}
        }
        
        for model_key, model_config in self.models.items():
            status['models'][model_key] = {
                'name': model_config['name'],
                'cached': self.model_exists_in_cache(model_key),
                'cache_path': str(model_config['cache_path']),
                'required': model_config['required']
            }
            
        return status
    
    def clear_cache(self, model_key: Optional[str] = None):
        """Clear model cache"""
        if model_key:
            if model_key in self.models:
                cache_path = self.models[model_key]['cache_path']
                if cache_path.exists():
                    import shutil
                    shutil.rmtree(cache_path)
                    logger.info(f"Cleared cache for model {model_key}")
        else:
            # Clear all caches
            if self.cache_dir.exists():
                import shutil
                shutil.rmtree(self.cache_dir)
                self.cache_dir.mkdir(parents=True, exist_ok=True)
                logger.info("Cleared all model caches")
