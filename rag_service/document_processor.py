import os
import asyncio
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging
from pathlib import Path
import hashlib

# Document processing libraries
import PyPDF2
import pdfplumber
from docx import Document
import pandas as pd
import json
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Import model cache for air-gapped deployments
from model_cache import ModelCache

logger = logging.getLogger(__name__)

class DocumentProcessor:
    """Advanced document processing with intelligent chunking strategies"""
    
    def __init__(self):
        self.embedding_model = None
        self.text_splitter = None
        self.model_cache = ModelCache()
        
        # Document type mappings
        self.document_types = {
            'application/pdf': 'pdf',
            'application/msword': 'doc',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
            'text/plain': 'txt',
            'text/markdown': 'md',
            'text/html': 'html',
            'application/json': 'json'
        }
        
        # Processing strategies by document type
        self.processors = {
            'pdf': self._process_pdf,
            'docx': self._process_docx,
            'txt': self._process_text,
            'md': self._process_markdown,
            'html': self._process_html,
            'json': self._process_json
        }
        
        # Chunking strategies
        self.chunking_strategies = {
            'semantic': self._semantic_chunking,
            'fixed': self._fixed_size_chunking,
            'adaptive': self._adaptive_chunking
        }
    
    async def warm_up(self):
        """Initialize models and components with caching support"""
        logger.info("Warming up document processor...")
        
        # Try to load embedding model from cache or download if available
        self.embedding_model = self.model_cache.load_model('embedding')
        
        if self.embedding_model:
            logger.info("Embedding model loaded successfully")
        else:
            logger.warning("Embedding model not available - using text-only mode")
        
        # Initialize text splitter
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=200,
            length_function=len,
            separators=["\n\n", "\n", ".", "!", "?", ";", ":", " ", ""]
        )
        
        logger.info("Document processor warmed up successfully")
    
    def detect_document_type(self, mime_type: str, filename: str) -> str:
        """Detect document type from mime type and filename"""
        
        # Try mime type first
        if mime_type in self.document_types:
            return self.document_types[mime_type]
        
        # Fallback to file extension
        ext = Path(filename).suffix.lower()
        extension_map = {
            '.pdf': 'pdf',
            '.docx': 'docx',
            '.doc': 'doc',
            '.txt': 'txt',
            '.md': 'md',
            '.html': 'html',
            '.htm': 'html',
            '.json': 'json'
        }
        
        return extension_map.get(ext, 'unknown')
    
    async def process_document(self, 
                             file_path: str, 
                             document_id: str, 
                             metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Process document and create optimized chunks"""
        
        doc_type = self.detect_document_type(
            metadata.get('content_type', ''), 
            metadata.get('filename', '')
        )
        
        if doc_type not in self.processors:
            raise ValueError(f"Unsupported document type: {doc_type}")
        
        logger.info(f"Processing {doc_type} document: {file_path}")
        
        # Extract content using appropriate processor
        processor = self.processors[doc_type]
        extracted_content = await processor(file_path)
        
        # Determine optimal chunking strategy
        chunking_strategy = self._determine_chunking_strategy(extracted_content, doc_type)
        
        # Create chunks
        chunks = await self._create_chunks(
            extracted_content, 
            chunking_strategy, 
            document_id, 
            metadata
        )
        
        # Generate embeddings
        chunks_with_embeddings = await self._generate_embeddings(chunks)
        
        logger.info(f"Created {len(chunks_with_embeddings)} chunks for document {document_id}")
        return chunks_with_embeddings
    
    async def _process_pdf(self, file_path: str) -> Dict[str, Any]:
        """Process PDF files with advanced text extraction"""
        
        content = {
            'text': '',
            'pages': [],
            'metadata': {},
            'structure': {}
        }
        
        try:
            # Try pdfplumber first for better table extraction
            with pdfplumber.open(file_path) as pdf:
                content['metadata']['page_count'] = len(pdf.pages)
                content['metadata']['has_tables'] = False
                
                for i, page in enumerate(pdf.pages):
                    page_content = {
                        'page_number': i + 1,
                        'text': '',
                        'tables': [],
                        'images': []
                    }
                    
                    # Extract text
                    page_text = page.extract_text()
                    if page_text:
                        page_content['text'] = page_text
                        content['text'] += f"\n--- Page {i + 1} ---\n{page_text}\n"
                    
                    # Extract tables
                    tables = page.extract_tables()
                    if tables:
                        content['metadata']['has_tables'] = True
                        page_content['tables'] = tables
                        
                        # Convert tables to text representation
                        for j, table in enumerate(tables):
                            table_text = f"\nTable {j + 1} on page {i + 1}:\n"
                            for row in table:
                                if row:
                                    table_text += " | ".join([str(cell) if cell else "" for cell in row]) + "\n"
                            content['text'] += table_text
                    
                    content['pages'].append(page_content)
            
        except Exception as e:
            logger.warning(f"pdfplumber failed, trying PyPDF2: {e}")
            
            # Fallback to PyPDF2
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                content['metadata']['page_count'] = len(pdf_reader.pages)
                
                for i, page in enumerate(pdf_reader.pages):
                    try:
                        page_text = page.extract_text()
                        if page_text:
                            content['text'] += f"\n--- Page {i + 1} ---\n{page_text}\n"
                            content['pages'].append({
                                'page_number': i + 1,
                                'text': page_text
                            })
                    except Exception as page_error:
                        logger.warning(f"Failed to extract page {i + 1}: {page_error}")
        
        return content
    
    async def _process_docx(self, file_path: str) -> Dict[str, Any]:
        """Process DOCX files with structure preservation"""
        
        content = {
            'text': '',
            'paragraphs': [],
            'tables': [],
            'metadata': {},
            'structure': {}
        }
        
        try:
            doc = Document(file_path)
            
            # Extract paragraphs
            for i, paragraph in enumerate(doc.paragraphs):
                if paragraph.text.strip():
                    para_content = {
                        'index': i,
                        'text': paragraph.text,
                        'style': paragraph.style.name if paragraph.style else 'Normal'
                    }
                    content['paragraphs'].append(para_content)
                    content['text'] += paragraph.text + '\n'
            
            # Extract tables
            for i, table in enumerate(doc.tables):
                table_data = []
                for row in table.rows:
                    row_data = [cell.text.strip() for cell in row.cells]
                    table_data.append(row_data)
                
                content['tables'].append({
                    'index': i,
                    'data': table_data,
                    'rows': len(table_data),
                    'columns': len(table_data[0]) if table_data else 0
                })
                
                # Add table to text content
                table_text = f"\nTable {i + 1}:\n"
                for row in table_data:
                    table_text += " | ".join(row) + "\n"
                content['text'] += table_text
            
            content['metadata']['paragraph_count'] = len(content['paragraphs'])
            content['metadata']['table_count'] = len(content['tables'])
            content['metadata']['has_tables'] = len(content['tables']) > 0
            
        except Exception as e:
            logger.error(f"Error processing DOCX: {e}")
            raise
        
        return content
    
    async def _process_text(self, file_path: str) -> Dict[str, Any]:
        """Process plain text files"""
        
        content = {
            'text': '',
            'lines': [],
            'metadata': {},
            'structure': {}
        }
        
        try:
            # Try different encodings
            encodings = ['utf-8', 'utf-16', 'latin-1', 'cp1252']
            
            for encoding in encodings:
                try:
                    with open(file_path, 'r', encoding=encoding) as file:
                        text = file.read()
                        content['text'] = text
                        content['lines'] = text.split('\n')
                        content['metadata']['line_count'] = len(content['lines'])
                        content['metadata']['encoding'] = encoding
                    break
                except UnicodeDecodeError:
                    continue
            
            if not content['text']:
                raise ValueError("Could not decode text file with any supported encoding")
                
        except Exception as e:
            logger.error(f"Error processing text file: {e}")
            raise
        
        return content
    
    async def _process_markdown(self, file_path: str) -> Dict[str, Any]:
        """Process Markdown files with structure preservation"""
        
        # For now, treat as text but preserve markdown structure
        content = await self._process_text(file_path)
        
        # Analyze markdown structure
        text = content['text']
        content['structure'] = {
            'headers': self._extract_markdown_headers(text),
            'code_blocks': self._extract_code_blocks(text),
            'lists': self._extract_lists(text)
        }
        
        return content
    
    async def _process_html(self, file_path: str) -> Dict[str, Any]:
        """Process HTML files"""
        
        # Basic HTML processing - could be enhanced with BeautifulSoup
        content = await self._process_text(file_path)
        
        # Simple HTML tag removal for text extraction
        import re
        clean_text = re.sub('<[^<]+?>', '', content['text'])
        content['text'] = clean_text
        
        return content
    
    async def _process_json(self, file_path: str) -> Dict[str, Any]:
        """Process JSON files"""
        
        content = {
            'text': '',
            'json_data': {},
            'metadata': {},
            'structure': {}
        }
        
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                json_data = json.load(file)
                content['json_data'] = json_data
                
                # Convert JSON to searchable text
                content['text'] = self._json_to_text(json_data)
                
                content['metadata']['json_keys'] = list(json_data.keys()) if isinstance(json_data, dict) else []
                content['metadata']['data_type'] = type(json_data).__name__
                
        except Exception as e:
            logger.error(f"Error processing JSON file: {e}")
            raise
        
        return content
    
    def _determine_chunking_strategy(self, content: Dict[str, Any], doc_type: str) -> str:
        """Determine optimal chunking strategy based on document characteristics"""
        
        text_length = len(content.get('text', ''))
        
        # For very long documents, use adaptive chunking
        if text_length > 50000:
            return 'adaptive'
        
        # For documents with clear structure (headers, tables), use semantic chunking
        if (content.get('structure') or 
            content.get('metadata', {}).get('has_tables', False) or
            doc_type in ['md', 'html']):
            return 'semantic'
        
        # Default to fixed size chunking
        return 'fixed'
    
    async def _create_chunks(self, 
                           content: Dict[str, Any], 
                           strategy: str, 
                           document_id: str, 
                           metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create chunks using specified strategy"""
        
        chunker = self.chunking_strategies[strategy]
        chunks = await chunker(content, document_id, metadata)
        
        return chunks
    
    async def _semantic_chunking(self, 
                               content: Dict[str, Any], 
                               document_id: str, 
                               metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create semantically meaningful chunks"""
        
        chunks = []
        text = content.get('text', '')
        
        # Use the text splitter for semantic chunking
        text_chunks = self.text_splitter.split_text(text)
        
        for i, chunk_text in enumerate(text_chunks):
            if chunk_text.strip():
                chunk = {
                    'content': chunk_text.strip(),
                    'metadata': {
                        **metadata,
                        'document_id': document_id,
                        'chunk_index': i,
                        'chunk_type': 'semantic',
                        'chunking_method': 'recursive_character_splitter',
                        'created_at': datetime.utcnow().isoformat()
                    }
                }
                chunks.append(chunk)
        
        return chunks
    
    async def _fixed_size_chunking(self, 
                                 content: Dict[str, Any], 
                                 document_id: str, 
                                 metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create fixed-size chunks"""
        
        chunks = []
        text = content.get('text', '')
        
        chunk_size = 1000
        overlap = 200
        
        for i in range(0, len(text), chunk_size - overlap):
            chunk_text = text[i:i + chunk_size]
            
            if chunk_text.strip():
                chunk = {
                    'content': chunk_text.strip(),
                    'metadata': {
                        **metadata,
                        'document_id': document_id,
                        'chunk_index': i // (chunk_size - overlap),
                        'chunk_type': 'fixed_size',
                        'chunk_size': len(chunk_text),
                        'start_position': i,
                        'end_position': min(i + chunk_size, len(text)),
                        'created_at': datetime.utcnow().isoformat()
                    }
                }
                chunks.append(chunk)
        
        return chunks
    
    async def _adaptive_chunking(self, 
                               content: Dict[str, Any], 
                               document_id: str, 
                               metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create adaptive chunks based on content structure"""
        
        # For now, use semantic chunking with different parameters
        # Could be enhanced with more sophisticated algorithms
        
        adaptive_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1200,  # Larger chunks for long documents
            chunk_overlap=300,  # More overlap for better context
            length_function=len,
            separators=["\n\n\n", "\n\n", "\n", ".", "!", "?", ";", ":", " ", ""]
        )
        
        chunks = []
        text = content.get('text', '')
        text_chunks = adaptive_splitter.split_text(text)
        
        for i, chunk_text in enumerate(text_chunks):
            if chunk_text.strip():
                chunk = {
                    'content': chunk_text.strip(),
                    'metadata': {
                        **metadata,
                        'document_id': document_id,
                        'chunk_index': i,
                        'chunk_type': 'adaptive',
                        'chunking_method': 'adaptive_recursive',
                        'created_at': datetime.utcnow().isoformat()
                    }
                }
                chunks.append(chunk)
        
        return chunks
    
    async def _generate_embeddings(self, chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Generate embeddings for chunks"""
        
        if not self.embedding_model:
            await self.warm_up()
        
        enhanced_chunks = []
        
        for chunk in chunks:
            content = chunk['content']
            
            # Generate embedding
            embedding = self.embedding_model.encode(content, normalize_embeddings=True)
            
            # Create content hash for deduplication
            content_hash = hashlib.sha256(content.encode()).hexdigest()[:16]
            
            enhanced_chunk = {
                **chunk,
                'embedding': embedding.tolist(),
                'content_hash': content_hash,
                'metadata': {
                    **chunk['metadata'],
                    'embedding_model': 'all-mpnet-base-v2',
                    'embedding_dimension': len(embedding),
                    'content_hash': content_hash
                }
            }
            
            enhanced_chunks.append(enhanced_chunk)
        
        return enhanced_chunks
    
    def _extract_markdown_headers(self, text: str) -> List[Dict[str, Any]]:
        """Extract markdown headers"""
        import re
        
        headers = []
        for match in re.finditer(r'^(#{1,6})\s+(.+)$', text, re.MULTILINE):
            headers.append({
                'level': len(match.group(1)),
                'text': match.group(2),
                'position': match.start()
            })
        
        return headers
    
    def _extract_code_blocks(self, text: str) -> List[Dict[str, Any]]:
        """Extract markdown code blocks"""
        import re
        
        code_blocks = []
        for match in re.finditer(r'```(\w+)?\n(.*?)```', text, re.DOTALL):
            code_blocks.append({
                'language': match.group(1) or 'unknown',
                'code': match.group(2),
                'position': match.start()
            })
        
        return code_blocks
    
    def _extract_lists(self, text: str) -> List[Dict[str, Any]]:
        """Extract markdown lists"""
        import re
        
        lists = []
        for match in re.finditer(r'^(\s*[-*+]\s+.+)$', text, re.MULTILINE):
            lists.append({
                'text': match.group(1),
                'position': match.start()
            })
        
        return lists
    
    def _json_to_text(self, json_data: Any, prefix: str = "") -> str:
        """Convert JSON data to searchable text"""
        
        text_parts = []
        
        if isinstance(json_data, dict):
            for key, value in json_data.items():
                current_prefix = f"{prefix}.{key}" if prefix else key
                text_parts.append(f"{current_prefix}: {self._json_to_text(value, current_prefix)}")
        
        elif isinstance(json_data, list):
            for i, item in enumerate(json_data):
                current_prefix = f"{prefix}[{i}]" if prefix else f"[{i}]"
                text_parts.append(f"{current_prefix}: {self._json_to_text(item, current_prefix)}")
        
        else:
            return str(json_data)
        
        return "\n".join(text_parts)
