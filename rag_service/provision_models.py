#!/usr/bin/env python3
"""
Model Provisioning Script for Air-Gapped Deployments

This script should be run during the initial system provisioning phase
when the server has internet connectivity, before moving to air-gapped environment.

Usage:
    python provision_models.py [--force] [--cache-dir /path/to/cache]
"""

import argparse
import asyncio
import logging
import sys
from pathlib import Path

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def main():
    parser = argparse.ArgumentParser(description='Download and cache models for air-gapped deployment')
    parser.add_argument('--force', action='store_true', help='Force re-download even if models exist')
    parser.add_argument('--cache-dir', default='/app/models', help='Directory to cache models')
    parser.add_argument('--check-only', action='store_true', help='Only check status, do not download')
    
    args = parser.parse_args()
    
    try:
        from model_cache import ModelCache
        
        # Initialize model cache
        model_cache = ModelCache(cache_dir=args.cache_dir)
        
        # Check current status
        logger.info("Checking model cache status...")
        status = model_cache.cache_status()
        
        print("\n" + "="*60)
        print("MODEL CACHE STATUS")
        print("="*60)
        print(f"Air-gapped mode: {status['air_gapped']}")
        print(f"Cache directory: {status['cache_dir']}")
        print()
        
        for model_key, model_info in status['models'].items():
            print(f"Model: {model_key}")
            print(f"  Name: {model_info['name']}")
            print(f"  Cached: {'✅' if model_info['cached'] else '❌'}")
            print(f"  Required: {'✅' if model_info['required'] else '⚠️'}")
            print(f"  Path: {model_info['cache_path']}")
            print()
        
        if args.check_only:
            return
        
        # Check if we can download
        if status['air_gapped'] and not args.force:
            logger.warning("Air-gapped environment detected. Use --force to attempt download anyway.")
            return
        
        # Download models
        logger.info("Starting model download...")
        results = model_cache.download_all_models(force=args.force)
        
        print("\n" + "="*60)
        print("DOWNLOAD RESULTS")
        print("="*60)
        
        success_count = 0
        for model_key, success in results.items():
            status_icon = "✅" if success else "❌"
            print(f"{status_icon} {model_key}: {'Success' if success else 'Failed'}")
            if success:
                success_count += 1
        
        print(f"\nDownloaded {success_count}/{len(results)} models successfully")
        
        # Final status check
        final_status = model_cache.cache_status()
        all_cached = all(model['cached'] for model in final_status['models'].values())
        
        if all_cached:
            print("\n🎉 All models successfully cached! System ready for air-gapped deployment.")
        else:
            print("\n⚠️  Some models are missing. Check the logs above for details.")
            sys.exit(1)
            
    except ImportError as e:
        logger.error(f"Missing dependencies: {e}")
        logger.error("Make sure all required packages are installed")
        sys.exit(1)
    except Exception as e:
        logger.error(f"Provisioning failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
