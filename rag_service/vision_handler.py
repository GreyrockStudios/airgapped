import os
import cv2
import numpy as np
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
import logging
from pathlib import Path
import pytesseract
from PIL import Image, ImageEnhance, ImageFilter
import json
import chardet

logger = logging.getLogger(__name__)

class VisionHandler:
    """Vision processing handler with OCR and future multimodal model support"""
    
    def __init__(self):
        self.supported_formats = {
            '.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.tif', '.webp'
        }
        
        # OCR configuration
        self.tesseract_config = '--oem 3 --psm 6 -c tessedit_char_whitelist=0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,!?@#$%^&*()_+-=[]{}|;:,.<>/~` '
        
        # Future vision model configuration
        self.vision_models = {
            'ocr_only': True,  # Current capability
            'blip2_available': False,  # Future: Image captioning
            'layoutlm_available': False,  # Future: Document layout understanding
            'table_transformer_available': False  # Future: Table detection
        }
        
        # Document type detection patterns
        self.document_patterns = {
            'table': ['table', 'row', 'column', 'cell', 'header'],
            'chart': ['chart', 'graph', 'plot', 'axis', 'legend'],
            'form': ['form', 'field', 'checkbox', 'signature'],
            'receipt': ['receipt', 'total', 'tax', 'subtotal'],
            'invoice': ['invoice', 'bill', 'amount', 'due'],
            'report': ['report', 'summary', 'analysis', 'findings']
        }
    
    async def process_visual_document(self, 
                                    file_path: str, 
                                    document_id: str, 
                                    metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Process visual documents with OCR and future vision model integration"""
        
        file_ext = Path(file_path).suffix.lower()
        
        if file_ext not in self.supported_formats:
            raise ValueError(f"Unsupported image format: {file_ext}")
        
        logger.info(f"Processing visual document: {file_path}")
        
        # Load and preprocess image
        image = await self._load_and_preprocess_image(file_path)
        
        # Extract text using OCR
        ocr_results = await self._extract_text_ocr(image, file_path)
        
        # Analyze document structure
        structure_analysis = await self._analyze_document_structure(image, ocr_results)
        
        # Create chunks based on analysis
        chunks = await self._create_vision_chunks(
            ocr_results, structure_analysis, document_id, metadata
        )
        
        # Future: Add multimodal model processing
        if self.vision_models['blip2_available']:
            vision_chunks = await self._process_with_vision_model(image, document_id, metadata)
            chunks.extend(vision_chunks)
        
        logger.info(f"Created {len(chunks)} vision-processed chunks")
        return chunks
    
    async def _load_and_preprocess_image(self, file_path: str) -> np.ndarray:
        """Load and preprocess image for optimal OCR"""
        
        # Load image
        image = cv2.imread(file_path)
        if image is None:
            raise ValueError(f"Could not load image: {file_path}")
        
        # Preprocessing pipeline for better OCR
        processed_image = await self._enhance_image_for_ocr(image)
        
        return processed_image
    
    async def _enhance_image_for_ocr(self, image: np.ndarray) -> np.ndarray:
        """Enhance image quality for better OCR results"""
        
        # Convert to PIL for advanced processing
        pil_image = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        
        # Enhance contrast
        enhancer = ImageEnhance.Contrast(pil_image)
        pil_image = enhancer.enhance(1.2)
        
        # Enhance sharpness
        enhancer = ImageEnhance.Sharpness(pil_image)
        pil_image = enhancer.enhance(1.1)
        
        # Convert back to OpenCV format
        enhanced_image = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)
        
        # Noise reduction
        enhanced_image = cv2.bilateralFilter(enhanced_image, 9, 75, 75)
        
        # Convert to grayscale for OCR
        gray = cv2.cvtColor(enhanced_image, cv2.COLOR_BGR2GRAY)
        
        # Adaptive thresholding for better text extraction
        binary = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
        )
        
        return binary
    
    async def _extract_text_ocr(self, image: np.ndarray, file_path: str) -> Dict[str, Any]:
        """Extract text using Tesseract OCR with detailed information"""
        
        try:
            # Get detailed OCR data
            ocr_data = pytesseract.image_to_data(
                image, 
                config=self.tesseract_config,
                output_type=pytesseract.Output.DICT
            )
            
            # Extract plain text
            text_content = pytesseract.image_to_string(
                image, 
                config=self.tesseract_config
            ).strip()
            
            # Process OCR results
            words = []
            lines = []
            
            current_line = []
            current_line_num = -1
            
            for i in range(len(ocr_data['text'])):
                word = ocr_data['text'][i].strip()
                confidence = int(ocr_data['conf'][i])
                
                if word and confidence > 30:  # Filter low-confidence detections
                    word_info = {
                        'text': word,
                        'confidence': confidence,
                        'bbox': {
                            'x': ocr_data['left'][i],
                            'y': ocr_data['top'][i], 
                            'width': ocr_data['width'][i],
                            'height': ocr_data['height'][i]
                        },
                        'line_num': ocr_data['line_num'][i],
                        'word_num': ocr_data['word_num'][i]
                    }
                    
                    words.append(word_info)
                    
                    # Group words into lines
                    if ocr_data['line_num'][i] != current_line_num:
                        if current_line:
                            lines.append(current_line)
                        current_line = [word_info]
                        current_line_num = ocr_data['line_num'][i]
                    else:
                        current_line.append(word_info)
            
            # Add the last line
            if current_line:
                lines.append(current_line)
            
            return {
                'text_content': text_content,
                'words': words,
                'lines': lines,
                'word_count': len(words),
                'line_count': len(lines),
                'avg_confidence': np.mean([w['confidence'] for w in words]) if words else 0
            }
            
        except Exception as e:
            logger.error(f"OCR extraction failed: {e}")
            return {
                'text_content': '',
                'words': [],
                'lines': [],
                'word_count': 0,
                'line_count': 0,
                'avg_confidence': 0,
                'error': str(e)
            }
    
    async def _analyze_document_structure(self, 
                                        image: np.ndarray, 
                                        ocr_results: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze document structure and type"""
        
        analysis = {
            'document_type': 'unknown',
            'confidence': 0.0,
            'structure_elements': [],
            'text_regions': [],
            'potential_tables': [],
            'layout_analysis': {}
        }
        
        text_content = ocr_results['text_content'].lower()
        
        # Detect document type based on content
        type_scores = {}
        for doc_type, patterns in self.document_patterns.items():
            score = sum(1 for pattern in patterns if pattern in text_content)
            if score > 0:
                type_scores[doc_type] = score
        
        if type_scores:
            best_type = max(type_scores.items(), key=lambda x: x[1])
            analysis['document_type'] = best_type[0]
            analysis['confidence'] = min(1.0, best_type[1] / 3.0)  # Normalize confidence
        
        # Analyze layout structure
        analysis['layout_analysis'] = await self._analyze_layout(image, ocr_results)
        
        # Detect potential table structures
        analysis['potential_tables'] = await self._detect_tables(image, ocr_results)
        
        return analysis
    
    async def _analyze_layout(self, image: np.ndarray, ocr_results: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze document layout structure"""
        
        height, width = image.shape[:2]
        
        layout_info = {
            'image_dimensions': {'width': width, 'height': height},
            'text_distribution': {},
            'white_space_analysis': {},
            'column_detection': {}
        }
        
        if not ocr_results['words']:
            return layout_info
        
        # Analyze text distribution
        word_positions = [(w['bbox']['x'], w['bbox']['y']) for w in ocr_results['words']]
        
        if word_positions:
            x_positions = [pos[0] for pos in word_positions]
            y_positions = [pos[1] for pos in word_positions]
            
            layout_info['text_distribution'] = {
                'left_margin': min(x_positions),
                'right_margin': width - max(x_positions),
                'top_margin': min(y_positions),
                'bottom_margin': height - max(y_positions),
                'text_width': max(x_positions) - min(x_positions),
                'text_height': max(y_positions) - min(y_positions)
            }
        
        # Simple column detection
        layout_info['column_detection'] = await self._detect_columns(ocr_results['words'])
        
        return layout_info
    
    async def _detect_tables(self, image: np.ndarray, ocr_results: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Detect potential table structures"""
        
        tables = []
        
        # Simple table detection based on text alignment
        if len(ocr_results['lines']) >= 3:  # Need at least 3 lines for a table
            
            # Look for aligned text that might indicate columns
            line_starts = []
            for line in ocr_results['lines']:
                if line:  # Non-empty line
                    line_start = min(word['bbox']['x'] for word in line)
                    line_starts.append(line_start)
            
            # If multiple lines start at similar x-coordinates, might be a table
            if len(set(line_starts)) < len(line_starts) * 0.7:  # Some alignment
                tables.append({
                    'type': 'aligned_text_table',
                    'confidence': 0.6,
                    'estimated_rows': len(ocr_results['lines']),
                    'estimated_columns': self._estimate_columns(ocr_results['lines'])
                })
        
        return tables
    
    async def _detect_columns(self, words: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Detect column structure in document"""
        
        if not words:
            return {'column_count': 0, 'columns': []}
        
        # Group words by approximate x-position
        x_positions = [w['bbox']['x'] for w in words]
        
        # Simple clustering to detect columns
        column_threshold = 50  # pixels
        columns = []
        
        sorted_x = sorted(set(x_positions))
        
        current_column_start = sorted_x[0]
        column_words = []
        
        for x in sorted_x:
            if x - current_column_start > column_threshold:
                if column_words:
                    columns.append({
                        'start_x': current_column_start,
                        'end_x': max(column_words),
                        'word_count': len(column_words)
                    })
                current_column_start = x
                column_words = [x]
            else:
                column_words.append(x)
        
        # Add the last column
        if column_words:
            columns.append({
                'start_x': current_column_start,
                'end_x': max(column_words),
                'word_count': len(column_words)
            })
        
        return {
            'column_count': len(columns),
            'columns': columns
        }
    
    def _estimate_columns(self, lines: List[List[Dict[str, Any]]]) -> int:
        """Estimate number of columns based on word distribution"""
        
        if not lines:
            return 0
        
        # Count words per line
        words_per_line = [len(line) for line in lines if line]
        
        if not words_per_line:
            return 0
        
        # Use median words per line as column estimate
        median_words = np.median(words_per_line)
        return max(1, int(median_words))
    
    async def _create_vision_chunks(self, 
                                  ocr_results: Dict[str, Any], 
                                  structure_analysis: Dict[str, Any], 
                                  document_id: str, 
                                  metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create optimized chunks from vision processing"""
        
        chunks = []
        
        # Chunk 1: Document overview and metadata
        overview_content = f"""Visual Document Analysis:

Document Type: {structure_analysis['document_type']} (confidence: {structure_analysis['confidence']:.2f})
Text Quality: {ocr_results['avg_confidence']:.1f}% average confidence
Content Statistics:
- Words detected: {ocr_results['word_count']}
- Lines detected: {ocr_results['line_count']}

Layout Information:
- Image dimensions: {structure_analysis['layout_analysis'].get('image_dimensions', {})}
- Column detection: {structure_analysis['layout_analysis'].get('column_detection', {})}
"""
        
        if structure_analysis['potential_tables']:
            overview_content += f"\nTable Detection:\n"
            for i, table in enumerate(structure_analysis['potential_tables']):
                overview_content += f"- Table {i+1}: {table['estimated_rows']} rows × {table['estimated_columns']} columns\n"
        
        chunks.append({
            'content': overview_content,
            'metadata': {
                **metadata,
                'chunk_type': 'vision_overview',
                'document_type': structure_analysis['document_type'],
                'processing_method': 'ocr',
                'ocr_confidence': ocr_results['avg_confidence']
            }
        })
        
        # Chunk 2: Full extracted text
        if ocr_results['text_content']:
            chunks.append({
                'content': f"Extracted Text Content:\n\n{ocr_results['text_content']}",
                'metadata': {
                    **metadata,
                    'chunk_type': 'extracted_text',
                    'processing_method': 'ocr',
                    'word_count': ocr_results['word_count'],
                    'searchable': True
                }
            })
        
        # Chunk 3: Structured data (if tables detected)
        if structure_analysis['potential_tables']:
            table_content = "Detected Table Structures:\n\n"
            
            for i, table in enumerate(structure_analysis['potential_tables']):
                table_content += f"Table {i+1} ({table['type']}):\n"
                table_content += f"- Estimated dimensions: {table['estimated_rows']} rows × {table['estimated_columns']} columns\n"
                table_content += f"- Confidence: {table['confidence']:.2f}\n\n"
            
            chunks.append({
                'content': table_content,
                'metadata': {
                    **metadata,
                    'chunk_type': 'table_detection',
                    'processing_method': 'layout_analysis',
                    'contains_tables': True
                }
            })
        
        return chunks
    
    async def _process_with_vision_model(self, 
                                       image: np.ndarray, 
                                       document_id: str, 
                                       metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Future: Process with advanced vision models (BLIP-2, LayoutLM, etc.)"""
        
        # Placeholder for future vision model integration
        chunks = []
        
        if self.vision_models['blip2_available']:
            # Image captioning with BLIP-2
            caption = await self._generate_image_caption(image)
            chunks.append({
                'content': f"Image Description: {caption}",
                'metadata': {
                    **metadata,
                    'chunk_type': 'image_caption',
                    'processing_method': 'blip2',
                    'model_generated': True
                }
            })
        
        if self.vision_models['layoutlm_available']:
            # Document layout understanding
            layout_info = await self._analyze_with_layoutlm(image)
            chunks.append({
                'content': f"Layout Analysis: {layout_info}",
                'metadata': {
                    **metadata,
                    'chunk_type': 'layout_analysis',
                    'processing_method': 'layoutlm',
                    'model_generated': True
                }
            })
        
        return chunks
    
    async def _generate_image_caption(self, image: np.ndarray) -> str:
        """Future: Generate image captions using BLIP-2"""
        # Placeholder for BLIP-2 integration
        return "Advanced image captioning will be available when BLIP-2 model is integrated."
    
    async def _analyze_with_layoutlm(self, image: np.ndarray) -> str:
        """Future: Analyze document layout with LayoutLM"""
        # Placeholder for LayoutLM integration
        return "Advanced layout analysis will be available when LayoutLM is integrated."
    
    def prepare_for_future_models(self) -> Dict[str, Any]:
        """Prepare configuration for future vision model integration"""
        
        return {
            'recommended_models': {
                'image_captioning': {
                    'model': 'Salesforce/blip2-opt-2.7b',
                    'purpose': 'Generate descriptions of images and charts',
                    'integration_priority': 'high'
                },
                'document_understanding': {
                    'model': 'microsoft/layoutlm-base-uncased', 
                    'purpose': 'Understand document layout and structure',
                    'integration_priority': 'medium'
                },
                'table_detection': {
                    'model': 'microsoft/table-transformer-detection',
                    'purpose': 'Detect and extract table structures',
                    'integration_priority': 'high'
                }
            },
            'current_capabilities': [
                'OCR text extraction',
                'Basic layout analysis',
                'Document type detection',
                'Simple table detection'
            ],
            'future_capabilities': [
                'Advanced image understanding',
                'Chart and graph interpretation', 
                'Form field extraction',
                'Handwriting recognition',
                'Multi-language OCR'
            ]
        }
