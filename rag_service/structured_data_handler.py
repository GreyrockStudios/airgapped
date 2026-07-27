import os
import json
import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
import logging
from pathlib import Path
import openpyxl
from openpyxl.utils import get_column_letter
import csv

logger = logging.getLogger(__name__)

class StructuredDataHandler:
    """Advanced handler for Excel and CSV files with intelligent data processing"""
    
    def __init__(self):
        self.supported_formats = {
            '.xlsx': self._process_excel,
            '.xls': self._process_excel,
            '.csv': self._process_csv,
            '.tsv': self._process_csv
        }
        
        # Data type detection patterns
        self.data_patterns = {
            'financial': ['amount', 'cost', 'price', 'revenue', 'profit', 'balance', 'total'],
            'temporal': ['date', 'time', 'year', 'month', 'quarter', 'period'],
            'categorical': ['type', 'category', 'status', 'class', 'group'],
            'quantitative': ['count', 'number', 'quantity', 'volume', 'rate', 'percentage'],
            'identifier': ['id', 'key', 'code', 'reference', 'account']
        }
    
    async def process_structured_document(self, 
                                        file_path: str, 
                                        document_id: str, 
                                        metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Process structured document and create optimized chunks"""
        
        file_ext = Path(file_path).suffix.lower()
        
        if file_ext not in self.supported_formats:
            raise ValueError(f"Unsupported file format: {file_ext}")
        
        logger.info(f"Processing structured document: {file_path}")
        
        # Process based on file type
        processor = self.supported_formats[file_ext]
        chunks = await processor(file_path, document_id, metadata)
        
        # Enhance chunks with structured metadata
        enhanced_chunks = []
        for chunk in chunks:
            enhanced_chunk = await self._enhance_chunk_metadata(chunk)
            enhanced_chunks.append(enhanced_chunk)
        
        logger.info(f"Created {len(enhanced_chunks)} structured chunks")
        return enhanced_chunks
    
    async def _process_excel(self, 
                           file_path: str, 
                           document_id: str, 
                           metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Process Excel files with multi-sheet awareness"""
        chunks = []
        
        try:
            # Load Excel file
            excel_file = pd.ExcelFile(file_path)
            workbook = openpyxl.load_workbook(file_path, data_only=True)
            
            # Process each worksheet
            for sheet_name in excel_file.sheet_names:
                logger.info(f"Processing sheet: {sheet_name}")
                
                # Read with pandas for data analysis
                df = pd.read_excel(file_path, sheet_name=sheet_name)
                
                # Get openpyxl worksheet for formatting info
                ws = workbook[sheet_name] if sheet_name in workbook.sheetnames else None
                
                # Analyze sheet structure
                sheet_analysis = self._analyze_sheet_structure(df, ws)
                
                # Create chunks based on sheet analysis
                sheet_chunks = await self._create_excel_chunks(
                    df, sheet_name, sheet_analysis, document_id, metadata
                )
                
                chunks.extend(sheet_chunks)
            
            workbook.close()
            
        except Exception as e:
            logger.error(f"Error processing Excel file: {e}")
            raise
        
        return chunks
    
    async def _process_csv(self, 
                         file_path: str, 
                         document_id: str, 
                         metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Process CSV files with intelligent structure detection"""
        chunks = []
        
        try:
            # Detect delimiter and encoding
            delimiter = self._detect_csv_delimiter(file_path)
            encoding = self._detect_encoding(file_path)
            
            # Read CSV
            df = pd.read_csv(file_path, delimiter=delimiter, encoding=encoding)
            
            # Analyze CSV structure
            csv_analysis = self._analyze_csv_structure(df)
            
            # Create chunks
            chunks = await self._create_csv_chunks(
                df, csv_analysis, document_id, metadata
            )
            
        except Exception as e:
            logger.error(f"Error processing CSV file: {e}")
            raise
        
        return chunks
    
    def _analyze_sheet_structure(self, df: pd.DataFrame, worksheet=None) -> Dict[str, Any]:
        """Analyze Excel sheet structure and content"""
        analysis = {
            'shape': df.shape,
            'columns': list(df.columns),
            'data_types': {},
            'summary_stats': {},
            'has_totals': False,
            'has_headers': True,
            'table_regions': [],
            'chart_references': []
        }
        
        # Analyze columns
        for col in df.columns:
            col_data = df[col].dropna()
            
            if len(col_data) > 0:
                # Detect data type patterns
                analysis['data_types'][col] = self._classify_column_type(col, col_data)
                
                # Calculate summary statistics for numeric columns
                if pd.api.types.is_numeric_dtype(col_data):
                    analysis['summary_stats'][col] = {
                        'mean': float(col_data.mean()) if not col_data.empty else 0,
                        'median': float(col_data.median()) if not col_data.empty else 0,
                        'min': float(col_data.min()) if not col_data.empty else 0,
                        'max': float(col_data.max()) if not col_data.empty else 0,
                        'std': float(col_data.std()) if not col_data.empty else 0,
                        'count': int(col_data.count())
                    }
        
        # Detect total rows
        analysis['has_totals'] = self._detect_total_rows(df)
        
        # Identify table regions (for complex sheets)
        analysis['table_regions'] = self._identify_table_regions(df)
        
        return analysis
    
    def _analyze_csv_structure(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze CSV structure"""
        analysis = {
            'shape': df.shape,
            'columns': list(df.columns),
            'data_types': {},
            'summary_stats': {},
            'relationships': [],
            'data_quality': {}
        }
        
        # Analyze each column
        for col in df.columns:
            col_data = df[col].dropna()
            
            analysis['data_types'][col] = self._classify_column_type(col, col_data)
            
            # Data quality metrics
            analysis['data_quality'][col] = {
                'missing_count': int(df[col].isnull().sum()),
                'missing_percentage': float(df[col].isnull().sum() / len(df) * 100),
                'unique_count': int(col_data.nunique()),
                'duplicate_count': int(col_data.duplicated().sum())
            }
            
            # Summary stats for numeric data
            if pd.api.types.is_numeric_dtype(col_data):
                analysis['summary_stats'][col] = {
                    'mean': float(col_data.mean()) if not col_data.empty else 0,
                    'median': float(col_data.median()) if not col_data.empty else 0,
                    'min': float(col_data.min()) if not col_data.empty else 0,
                    'max': float(col_data.max()) if not col_data.empty else 0
                }
        
        # Detect relationships between columns
        analysis['relationships'] = self._detect_column_relationships(df)
        
        return analysis
    
    def _classify_column_type(self, column_name: str, data: pd.Series) -> Dict[str, Any]:
        """Classify column type based on name and data patterns"""
        col_name_lower = column_name.lower()
        
        # Initialize classification
        classification = {
            'primary_type': 'unknown',
            'semantic_type': 'general',
            'confidence': 0.5,
            'patterns': []
        }
        
        # Detect semantic type from column name
        for semantic_type, keywords in self.data_patterns.items():
            if any(keyword in col_name_lower for keyword in keywords):
                classification['semantic_type'] = semantic_type
                classification['confidence'] += 0.3
                classification['patterns'].append(f"name_pattern_{semantic_type}")
        
        # Detect primary data type
        if pd.api.types.is_numeric_dtype(data):
            classification['primary_type'] = 'numeric'
            
            # Check for currency patterns
            if any(isinstance(val, str) and ('$' in str(val) or '€' in str(val) or '£' in str(val)) 
                   for val in data.head(10)):
                classification['semantic_type'] = 'financial'
                classification['patterns'].append('currency_symbol')
            
        elif pd.api.types.is_datetime64_any_dtype(data):
            classification['primary_type'] = 'datetime'
            classification['semantic_type'] = 'temporal'
            classification['patterns'].append('datetime_format')
            
        elif pd.api.types.is_object_dtype(data):
            classification['primary_type'] = 'text'
            
            # Check for categorical data
            unique_ratio = data.nunique() / len(data)
            if unique_ratio < 0.1:  # Less than 10% unique values
                classification['semantic_type'] = 'categorical'
                classification['patterns'].append('low_cardinality')
        
        return classification
    
    async def _create_excel_chunks(self, 
                                 df: pd.DataFrame, 
                                 sheet_name: str,
                                 analysis: Dict[str, Any], 
                                 document_id: str, 
                                 metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create optimized chunks from Excel sheet"""
        chunks = []
        
        # Chunk 1: Sheet overview and structure
        overview_chunk = await self._create_overview_chunk(
            df, sheet_name, analysis, document_id, metadata
        )
        chunks.append(overview_chunk)
        
        # Chunk 2: Column definitions and data types
        schema_chunk = await self._create_schema_chunk(
            df, sheet_name, analysis, document_id, metadata
        )
        chunks.append(schema_chunk)
        
        # Chunk 3: Summary statistics
        if analysis['summary_stats']:
            stats_chunk = await self._create_statistics_chunk(
                df, sheet_name, analysis, document_id, metadata
            )
            chunks.append(stats_chunk)
        
        # Chunk 4-N: Data segments (for large datasets)
        if len(df) > 50:  # For larger datasets, create data chunks
            data_chunks = await self._create_data_chunks(
                df, sheet_name, analysis, document_id, metadata
            )
            chunks.extend(data_chunks)
        else:
            # For smaller datasets, include all data in one chunk
            full_data_chunk = await self._create_full_data_chunk(
                df, sheet_name, analysis, document_id, metadata
            )
            chunks.append(full_data_chunk)
        
        return chunks
    
    async def _create_csv_chunks(self, 
                               df: pd.DataFrame, 
                               analysis: Dict[str, Any], 
                               document_id: str, 
                               metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Create optimized chunks from CSV data"""
        chunks = []
        
        # CSV overview chunk
        overview_content = f"""CSV Data Overview:
Rows: {analysis['shape'][0]:,}
Columns: {analysis['shape'][1]}
Column Names: {', '.join(analysis['columns'])}

Data Types Summary:
"""
        for col, type_info in analysis['data_types'].items():
            overview_content += f"- {col}: {type_info['primary_type']} ({type_info['semantic_type']})\n"
        
        chunks.append({
            'content': overview_content,
            'metadata': {
                **metadata,
                'chunk_type': 'overview',
                'data_source': 'csv',
                'contains_summary': True
            }
        })
        
        # Data quality chunk
        quality_content = "Data Quality Assessment:\n\n"
        for col, quality_info in analysis['data_quality'].items():
            quality_content += f"{col}:\n"
            quality_content += f"  - Missing values: {quality_info['missing_count']} ({quality_info['missing_percentage']:.1f}%)\n"
            quality_content += f"  - Unique values: {quality_info['unique_count']}\n"
            quality_content += f"  - Duplicates: {quality_info['duplicate_count']}\n\n"
        
        chunks.append({
            'content': quality_content,
            'metadata': {
                **metadata,
                'chunk_type': 'data_quality',
                'data_source': 'csv'
            }
        })
        
        # Sample data chunk
        if len(df) > 0:
            sample_size = min(10, len(df))
            sample_content = f"Sample Data ({sample_size} rows):\n\n"
            sample_content += df.head(sample_size).to_string(index=False)
            
            chunks.append({
                'content': sample_content,
                'metadata': {
                    **metadata,
                    'chunk_type': 'sample_data',
                    'data_source': 'csv',
                    'sample_size': sample_size
                }
            })
        
        return chunks
    
    async def _create_overview_chunk(self, df, sheet_name, analysis, document_id, metadata):
        """Create overview chunk for Excel sheet"""
        content = f"""Excel Sheet Overview: {sheet_name}

Dimensions: {analysis['shape'][0]} rows × {analysis['shape'][1]} columns

Columns:
"""
        for col in analysis['columns']:
            data_type_info = analysis['data_types'].get(col, {})
            content += f"- {col} ({data_type_info.get('primary_type', 'unknown')})\n"
        
        if analysis['has_totals']:
            content += "\nNote: This sheet contains summary/total rows."
        
        return {
            'content': content,
            'metadata': {
                **metadata,
                'chunk_type': 'overview',
                'sheet_name': sheet_name,
                'data_source': 'excel',
                'contains_schema': True
            }
        }
    
    async def _create_schema_chunk(self, df, sheet_name, analysis, document_id, metadata):
        """Create schema definition chunk"""
        content = f"Data Schema for {sheet_name}:\n\n"
        
        for col, type_info in analysis['data_types'].items():
            content += f"{col}:\n"
            content += f"  Type: {type_info['primary_type']}\n"
            content += f"  Semantic: {type_info['semantic_type']}\n"
            content += f"  Confidence: {type_info['confidence']:.2f}\n"
            if type_info['patterns']:
                content += f"  Patterns: {', '.join(type_info['patterns'])}\n"
            content += "\n"
        
        return {
            'content': content,
            'metadata': {
                **metadata,
                'chunk_type': 'schema',
                'sheet_name': sheet_name,
                'data_source': 'excel'
            }
        }
    
    async def _create_statistics_chunk(self, df, sheet_name, analysis, document_id, metadata):
        """Create statistical summary chunk"""
        content = f"Statistical Summary for {sheet_name}:\n\n"
        
        for col, stats in analysis['summary_stats'].items():
            content += f"{col}:\n"
            content += f"  Mean: {stats['mean']:.2f}\n"
            content += f"  Median: {stats['median']:.2f}\n"
            content += f"  Min: {stats['min']:.2f}\n"
            content += f"  Max: {stats['max']:.2f}\n"
            if 'std' in stats:
                content += f"  Std Dev: {stats['std']:.2f}\n"
            content += f"  Count: {stats['count']}\n\n"
        
        return {
            'content': content,
            'metadata': {
                **metadata,
                'chunk_type': 'statistics',
                'sheet_name': sheet_name,
                'data_source': 'excel',
                'contains_calculations': True
            }
        }
    
    async def _create_data_chunks(self, df, sheet_name, analysis, document_id, metadata):
        """Create data chunks for large datasets"""
        chunks = []
        chunk_size = 100  # rows per chunk
        
        for i in range(0, len(df), chunk_size):
            chunk_df = df.iloc[i:i+chunk_size]
            
            content = f"Data from {sheet_name} (rows {i+1} to {min(i+chunk_size, len(df))}):\n\n"
            content += chunk_df.to_string(index=False)
            
            chunks.append({
                'content': content,
                'metadata': {
                    **metadata,
                    'chunk_type': 'data_segment',
                    'sheet_name': sheet_name,
                    'data_source': 'excel',
                    'row_range': [i+1, min(i+chunk_size, len(df))],
                    'contains_data': True
                }
            })
        
        return chunks
    
    async def _create_full_data_chunk(self, df, sheet_name, analysis, document_id, metadata):
        """Create single data chunk for smaller datasets"""
        content = f"Complete data from {sheet_name}:\n\n"
        content += df.to_string(index=False)
        
        return {
            'content': content,
            'metadata': {
                **metadata,
                'chunk_type': 'full_data',
                'sheet_name': sheet_name,
                'data_source': 'excel',
                'contains_data': True,
                'row_count': len(df)
            }
        }
    
    def _detect_csv_delimiter(self, file_path: str) -> str:
        """Detect CSV delimiter"""
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as file:
            sample = file.read(1024)
            sniffer = csv.Sniffer()
            try:
                dialect = sniffer.sniff(sample, delimiters=',;\t|')
                return dialect.delimiter
            except:
                return ','  # Default fallback
    
    def _detect_encoding(self, file_path: str) -> str:
        """Detect file encoding"""
        try:
            import chardet
        except ImportError:
            return 'utf-8'
        
        with open(file_path, 'rb') as file:
            raw_data = file.read(10000)
            encoding_result = chardet.detect(raw_data)
            return encoding_result.get('encoding', 'utf-8')
    
    def _detect_total_rows(self, df: pd.DataFrame) -> bool:
        """Detect if the sheet contains total/summary rows"""
        # Look for common total indicators in the last few rows
        last_rows = df.tail(5)
        
        for _, row in last_rows.iterrows():
            row_text = ' '.join([str(val).lower() for val in row.values if pd.notna(val)])
            if any(keyword in row_text for keyword in ['total', 'sum', 'subtotal', 'grand total']):
                return True
        
        return False
    
    def _identify_table_regions(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Identify distinct table regions in complex sheets"""
        # Simple implementation - can be enhanced for complex layouts
        return [{
            'start_row': 0,
            'end_row': len(df) - 1,
            'start_col': 0,
            'end_col': len(df.columns) - 1,
            'type': 'main_table'
        }]
    
    def _detect_column_relationships(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Detect relationships between columns"""
        relationships = []
        
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        # Look for sum relationships
        for col in numeric_cols:
            for other_col in numeric_cols:
                if col != other_col:
                    # Simple correlation check
                    try:
                        correlation = df[col].corr(df[other_col])
                        if abs(correlation) > 0.8:
                            relationships.append({
                                'type': 'correlation',
                                'columns': [col, other_col],
                                'strength': float(correlation)
                            })
                    except:
                        pass
        
        return relationships
    
    async def _enhance_chunk_metadata(self, chunk: Dict[str, Any]) -> Dict[str, Any]:
        """Enhance chunk with structured data metadata"""
        enhanced_chunk = chunk.copy()
        
        # Add structured data indicators
        enhanced_chunk['metadata']['is_structured'] = True
        enhanced_chunk['metadata']['processing_timestamp'] = datetime.utcnow().isoformat()
        
        # Analyze content for query optimization
        content = chunk['content'].lower()
        
        # Add searchable indicators
        indicators = []
        if any(word in content for word in ['total', 'sum', 'average', 'mean']):
            indicators.append('contains_calculations')
        if any(word in content for word in ['table', 'column', 'row']):
            indicators.append('contains_structure')
        if any(word in content for word in ['$', 'cost', 'price', 'amount']):
            indicators.append('contains_financial')
        
        enhanced_chunk['metadata']['content_indicators'] = indicators
        
        return enhanced_chunk
