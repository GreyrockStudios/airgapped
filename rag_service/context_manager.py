from typing import Dict, List, Tuple, Optional, Any
from dataclasses import dataclass, asdict
from enum import Enum
import re
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class QueryType(Enum):
    DOCUMENT_ANALYSIS = "document_analysis"
    DATA_EXPLORATION = "data_exploration"  
    CONVERSATIONAL = "conversational"
    COMPLIANCE_RESEARCH = "compliance_research"
    STRUCTURED_QUERY = "structured_query"
    COMPARATIVE_ANALYSIS = "comparative_analysis"
    TECHNICAL_QUERY = "technical_query"

@dataclass
class ContextAllocation:
    conversation_tokens: int
    rag_tokens: int
    reasoning: str
    query_type: str
    chunk_selection_strategy: str
    confidence_score: float
    
    def to_dict(self):
        return asdict(self)

class AdaptiveContextManager:
    """Intelligent context allocation system optimized for Llama 2"""
    
    def __init__(self, model_name: str = "llama-2-7b"):
        # Llama 2 context window configuration
        self.total_context = 4096
        self.system_overhead = 200  # System prompts and formatting
        self.output_reserve = 800   # Reserve space for generation
        self.available_context = self.total_context - self.system_overhead - self.output_reserve
        
        # Query classification patterns
        self.query_patterns = {
            'structured_data': {
                'keywords': ['calculate', 'sum', 'average', 'total', 'count', 'trend', 'compare data', 
                            'table', 'excel', 'csv', 'spreadsheet', 'chart', 'graph', 'statistics'],
                'priority': 'high',
                'rag_weight': 0.8
            },
            'document_analysis': {
                'keywords': ['analyze', 'summarize', 'extract', 'review', 'evaluate', 'examine',
                            'key points', 'main findings', 'conclusions', 'recommendations'],
                'priority': 'high', 
                'rag_weight': 0.75
            },
            'compliance_research': {
                'keywords': ['policy', 'regulation', 'compliance', 'requirement', 'standard',
                            'guideline', 'procedure', 'fintrac', 'fsra', 'iso', 'audit'],
                'priority': 'high',
                'rag_weight': 0.7
            },
            'comparative_analysis': {
                'keywords': ['compare', 'contrast', 'difference', 'versus', 'vs', 'between',
                            'similarity', 'relationship', 'correlation'],
                'priority': 'medium',
                'rag_weight': 0.65
            },
            'conversational': {
                'keywords': ['what do you think', 'explain more', 'can you clarify', 'continue',
                            'tell me about', 'how does this relate', 'follow up'],
                'priority': 'low',
                'rag_weight': 0.4
            }
        }
        
        # Statistics tracking
        self.stats = {
            'queries_processed': 0,
            'query_types': {},
            'avg_rag_usage': 0,
            'context_efficiency': {}
        }
    
    def analyze_query_intent(self, query: str, conversation_history: List[Dict]) -> QueryType:
        """Analyze query to determine optimal processing strategy"""
        query_lower = query.lower()
        conversation_length = len(conversation_history)
        
        # Score each query type
        type_scores = {}
        
        for pattern_name, pattern_info in self.query_patterns.items():
            score = 0
            
            # Keyword matching
            for keyword in pattern_info['keywords']:
                if keyword in query_lower:
                    score += 1
                    
            # Weight by priority
            if pattern_info['priority'] == 'high':
                score *= 2
            elif pattern_info['priority'] == 'medium':
                score *= 1.5
                
            type_scores[pattern_name] = score
        
        # Contextual adjustments
        if conversation_length > 8:
            type_scores['conversational'] += 2
            
        if any(word in query_lower for word in ['table', 'excel', 'csv', 'data']):
            type_scores['structured_data'] += 3
            
        # Determine primary query type
        max_score = max(type_scores.values()) if type_scores else 0
        
        if max_score == 0:
            return QueryType.CONVERSATIONAL
            
        primary_type = max(type_scores.items(), key=lambda x: x[1])[0]
        
        # Map to enum
        type_mapping = {
            'structured_data': QueryType.STRUCTURED_QUERY,
            'document_analysis': QueryType.DOCUMENT_ANALYSIS,
            'compliance_research': QueryType.COMPLIANCE_RESEARCH,
            'comparative_analysis': QueryType.COMPARATIVE_ANALYSIS,
            'conversational': QueryType.CONVERSATIONAL
        }
        
        detected_type = type_mapping.get(primary_type, QueryType.CONVERSATIONAL)
        
        # Update stats
        self.stats['queries_processed'] += 1
        self.stats['query_types'][detected_type.value] = self.stats['query_types'].get(detected_type.value, 0) + 1
        
        logger.info(f"Query classified as {detected_type.value} with confidence {max_score}")
        
        return detected_type
    
    def allocate_context(self, 
                        query: str, 
                        conversation_history: List[Dict], 
                        query_type: QueryType,
                        available_chunks: int) -> ContextAllocation:
        """Dynamically allocate context between conversation and RAG"""
        
        conversation_length = len(conversation_history)
        
        # Calculate base allocations based on query type
        if query_type == QueryType.STRUCTURED_QUERY:
            # Data queries need lots of context for tables/calculations
            base_rag_ratio = 0.8
            chunk_strategy = "structured_priority"
            reasoning = "Structured data query detected - prioritizing document context"
            
        elif query_type == QueryType.DOCUMENT_ANALYSIS:
            # Document analysis needs comprehensive context
            base_rag_ratio = 0.75
            chunk_strategy = "comprehensive_coverage"
            reasoning = "Document analysis query - maximizing relevant context"
            
        elif query_type == QueryType.COMPLIANCE_RESEARCH:
            # Compliance queries need authoritative sources
            base_rag_ratio = 0.7
            chunk_strategy = "authoritative_sources"
            reasoning = "Compliance research - prioritizing policy documents"
            
        elif query_type == QueryType.COMPARATIVE_ANALYSIS:
            # Comparisons need balanced information
            base_rag_ratio = 0.65
            chunk_strategy = "balanced_coverage"
            reasoning = "Comparative analysis - balancing multiple sources"
            
        else:  # CONVERSATIONAL
            # Conversational queries need more chat history
            base_rag_ratio = 0.4
            chunk_strategy = "conversational_context"
            reasoning = "Conversational query - maintaining chat flow"
        
        # Adjust based on conversation length
        if conversation_length > 10:
            # Long conversations need more history
            conversation_boost = min(0.2, conversation_length * 0.02)
            base_rag_ratio = max(0.3, base_rag_ratio - conversation_boost)
            reasoning += f" - extended conversation detected ({conversation_length} turns)"
            
        elif conversation_length < 3:
            # Short conversations can use more RAG
            base_rag_ratio = min(0.85, base_rag_ratio + 0.1)
            reasoning += " - early conversation, maximizing document context"
        
        # Calculate actual token allocations
        rag_tokens = int(self.available_context * base_rag_ratio)
        conversation_tokens = self.available_context - rag_tokens
        
        # Ensure minimum allocations
        min_conversation = 200
        min_rag = 300
        
        if conversation_tokens < min_conversation:
            conversation_tokens = min_conversation
            rag_tokens = self.available_context - conversation_tokens
            
        if rag_tokens < min_rag and available_chunks > 0:
            rag_tokens = min_rag
            conversation_tokens = self.available_context - rag_tokens
        
        # Calculate confidence score
        confidence_score = self._calculate_confidence(query_type, conversation_length, available_chunks)
        
        allocation = ContextAllocation(
            conversation_tokens=conversation_tokens,
            rag_tokens=rag_tokens,
            reasoning=reasoning,
            query_type=query_type.value,
            chunk_selection_strategy=chunk_strategy,
            confidence_score=confidence_score
        )
        
        # Update stats
        self.stats['avg_rag_usage'] = (
            (self.stats['avg_rag_usage'] * (self.stats['queries_processed'] - 1) + base_rag_ratio) 
            / self.stats['queries_processed']
        )
        
        logger.info(f"Context allocated: {conversation_tokens} conv + {rag_tokens} RAG tokens")
        
        return allocation
    
    def select_optimal_chunks(self, 
                            chunks: List[Dict], 
                            context_allocation: ContextAllocation,
                            query_type: QueryType) -> List[Dict]:
        """Select and optimize chunks based on context allocation strategy"""
        
        if not chunks:
            return []
        
        strategy = context_allocation.chunk_selection_strategy
        available_tokens = context_allocation.rag_tokens
        
        if strategy == "structured_priority":
            # Prioritize structured data (tables, charts, calculations)
            chunks = self._prioritize_structured_chunks(chunks)
            
        elif strategy == "comprehensive_coverage":
            # Maximize topic coverage
            chunks = self._maximize_coverage(chunks)
            
        elif strategy == "authoritative_sources":
            # Prioritize official documents and policies
            chunks = self._prioritize_authoritative(chunks)
            
        elif strategy == "balanced_coverage":
            # Balance different perspectives/sources
            chunks = self._balance_sources(chunks)
        
        # Fit chunks within token budget
        selected_chunks = self._fit_chunks_to_budget(chunks, available_tokens)
        
        return selected_chunks
    
    def _prioritize_structured_chunks(self, chunks: List[Dict]) -> List[Dict]:
        """Prioritize chunks containing structured data"""
        def structure_score(chunk):
            content = chunk.get('content', '').lower()
            metadata = chunk.get('metadata', {})
            
            score = chunk.get('score', 0)
            
            # Boost for structured data indicators
            if metadata.get('chunk_type') == 'table':
                score += 0.3
            if any(keyword in content for keyword in ['table', '|', 'total:', 'sum:', 'average:']):
                score += 0.2
            if metadata.get('source_type') in ['xlsx', 'csv']:
                score += 0.25
                
            return score
        
        return sorted(chunks, key=structure_score, reverse=True)
    
    def _maximize_coverage(self, chunks: List[Dict]) -> List[Dict]:
        """Select chunks that maximize topic coverage"""
        # Simple diversity-based selection
        selected = []
        used_sources = set()
        
        for chunk in sorted(chunks, key=lambda x: x.get('score', 0), reverse=True):
            source = chunk.get('metadata', {}).get('source_document', '')
            
            # Ensure diversity across sources
            if len(selected) < 3 or source not in used_sources or len(used_sources) < 2:
                selected.append(chunk)
                used_sources.add(source)
                
        return selected
    
    def _prioritize_authoritative(self, chunks: List[Dict]) -> List[Dict]:
        """Prioritize official and policy documents"""
        def authority_score(chunk):
            metadata = chunk.get('metadata', {})
            content = chunk.get('content', '').lower()
            
            score = chunk.get('score', 0)
            
            # Boost for authoritative document types
            if any(term in metadata.get('filename', '').lower() 
                   for term in ['policy', 'regulation', 'standard', 'guideline']):
                score += 0.2
                
            if any(term in content 
                   for term in ['shall', 'must', 'required', 'mandatory']):
                score += 0.1
                
            return score
        
        return sorted(chunks, key=authority_score, reverse=True)
    
    def _balance_sources(self, chunks: List[Dict]) -> List[Dict]:
        """Balance chunks across different sources"""
        source_groups = {}
        
        for chunk in chunks:
            source = chunk.get('metadata', {}).get('source_document', 'unknown')
            if source not in source_groups:
                source_groups[source] = []
            source_groups[source].append(chunk)
        
        # Sort each group by score
        for source in source_groups:
            source_groups[source].sort(key=lambda x: x.get('score', 0), reverse=True)
        
        # Interleave chunks from different sources
        balanced = []
        max_per_source = max(1, 5 // len(source_groups))
        
        for source, source_chunks in source_groups.items():
            balanced.extend(source_chunks[:max_per_source])
        
        return balanced
    
    def _fit_chunks_to_budget(self, chunks: List[Dict], token_budget: int) -> List[Dict]:
        """Fit chunks within the allocated token budget"""
        selected = []
        used_tokens = 0
        
        for chunk in chunks:
            # Estimate tokens (rough approximation: 1 token ≈ 4 characters)
            content_length = len(chunk.get('content', ''))
            estimated_tokens = content_length // 4
            
            if used_tokens + estimated_tokens <= token_budget:
                selected.append(chunk)
                used_tokens += estimated_tokens
            else:
                # Try to fit a truncated version
                remaining_budget = token_budget - used_tokens
                if remaining_budget > 100:  # Minimum useful chunk size
                    truncated_content = chunk.get('content', '')[:remaining_budget * 4]
                    truncated_chunk = chunk.copy()
                    truncated_chunk['content'] = truncated_content
                    truncated_chunk['metadata'] = chunk.get('metadata', {}).copy()
                    truncated_chunk['metadata']['truncated'] = True
                    selected.append(truncated_chunk)
                break
        
        logger.info(f"Selected {len(selected)} chunks using ~{used_tokens} tokens")
        return selected
    
    def _calculate_confidence(self, query_type: QueryType, conversation_length: int, available_chunks: int) -> float:
        """Calculate confidence score for the context allocation"""
        base_confidence = 0.8
        
        # Adjust based on available information
        if available_chunks == 0:
            base_confidence -= 0.3
        elif available_chunks > 5:
            base_confidence += 0.1
            
        # Adjust based on query type certainty
        if query_type in [QueryType.STRUCTURED_QUERY, QueryType.COMPLIANCE_RESEARCH]:
            base_confidence += 0.1  # These are usually clear-cut
        elif query_type == QueryType.CONVERSATIONAL:
            base_confidence -= 0.1  # More ambiguous
            
        return min(1.0, max(0.3, base_confidence))
    
    def get_optimization_recommendations(self, allocation: ContextAllocation) -> Dict[str, str]:
        """Provide recommendations for optimizing context usage"""
        recommendations = []
        
        if allocation.conversation_tokens < 300:
            recommendations.append("Consider shorter conversation history for more document context")
            
        if allocation.rag_tokens < 500:
            recommendations.append("Limited document context - consider more focused queries")
            
        if allocation.confidence_score < 0.6:
            recommendations.append("Query intent unclear - consider more specific phrasing")
            
        return {
            "recommendations": recommendations,
            "confidence": allocation.confidence_score,
            "optimization_tips": {
                "max_conversation_turns": 8,
                "optimal_query_length": "10-30 words",
                "best_practice": "Use specific keywords for document analysis"
            }
        }
    
    def get_stats(self) -> Dict[str, Any]:
        """Get context manager statistics"""
        return {
            "queries_processed": self.stats['queries_processed'],
            "query_type_distribution": self.stats['query_types'],
            "average_rag_usage": round(self.stats['avg_rag_usage'], 3),
            "context_window": {
                "total": self.total_context,
                "available": self.available_context,
                "system_overhead": self.system_overhead,
                "output_reserve": self.output_reserve
            }
        }

