import os
import asyncio
import json
import uuid
import numpy as np
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime
import logging

import asyncpg
import sqlalchemy as sa
from sqlalchemy import create_engine, text
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
# Import model cache for air-gapped deployments
from model_cache import ModelCache

logger = logging.getLogger(__name__)

class VectorStore:
    """PostgreSQL + pgvector implementation for RAG vector storage"""
    
    def __init__(self):
        self.database_url = os.getenv("VECTOR_DB_URL", "postgresql://ai_user:ai_password_2024@db:5432/ai_platform")
        self.embedding_model = None
        self.engine = None
        self.async_engine = None
        self.embedding_dimension = 768  # all-mpnet-base-v2 dimension
        self.model_cache = ModelCache()
        
        # Table definitions
        self.schema = {
            'knowledge_bases': '''
                CREATE TABLE IF NOT EXISTS knowledge_bases (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    kb_type VARCHAR(20) NOT NULL CHECK (kb_type IN ('user', 'team', 'global')),
                    owner_id VARCHAR(255), -- user_id for user KB, team_id for team KB, null for global
                    name VARCHAR(255) NOT NULL,
                    description TEXT,
                    is_active BOOLEAN DEFAULT true,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(kb_type, owner_id) -- Ensures one KB per user/team, one global KB
                )
            ''',
            'kb_permissions': '''
                CREATE TABLE IF NOT EXISTS kb_permissions (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    kb_id UUID REFERENCES knowledge_bases(id) ON DELETE CASCADE,
                    user_id VARCHAR(255) NOT NULL,
                    permission_type VARCHAR(20) NOT NULL CHECK (permission_type IN ('read', 'write', 'admin')),
                    granted_by VARCHAR(255), -- who granted this permission
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(kb_id, user_id, permission_type)
                )
            ''',
            'documents': '''
                CREATE TABLE IF NOT EXISTS documents (
                    id UUID PRIMARY KEY,
                    kb_id UUID REFERENCES knowledge_bases(id) ON DELETE CASCADE,
                    user_id VARCHAR(255) NOT NULL, -- who uploaded the document
                    filename VARCHAR(500) NOT NULL,
                    content_type VARCHAR(100),
                    file_size BIGINT,
                    document_type VARCHAR(50),
                    metadata JSONB,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''',
            'chunks': '''
                CREATE TABLE IF NOT EXISTS document_chunks (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
                    kb_id UUID REFERENCES knowledge_bases(id) ON DELETE CASCADE,
                    user_id VARCHAR(255) NOT NULL, -- who created/uploaded the chunk
                    content TEXT NOT NULL,
                    content_hash VARCHAR(32) UNIQUE,
                    chunk_index INTEGER NOT NULL,
                    chunk_type VARCHAR(50) DEFAULT 'text',
                    embedding VECTOR(768),
                    metadata JSONB,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                CREATE INDEX IF NOT EXISTS idx_chunks_document_id ON document_chunks(document_id);
                CREATE INDEX IF NOT EXISTS idx_chunks_kb_id ON document_chunks(kb_id);
                CREATE INDEX IF NOT EXISTS idx_chunks_user_id ON document_chunks(user_id);
                CREATE INDEX IF NOT EXISTS idx_chunks_type ON document_chunks(chunk_type);
                CREATE INDEX IF NOT EXISTS idx_chunks_hash ON document_chunks(content_hash);
                
                -- Vector similarity index (cosine distance)
                CREATE INDEX IF NOT EXISTS idx_chunks_embedding_cosine 
                ON document_chunks USING ivfflat (embedding vector_cosine_ops)
                WITH (lists = 100);
            '''
        }
        
        # Query templates
        self.queries = {
            'semantic_search': '''
                SELECT DISTINCT
                    dc.id,
                    dc.document_id,
                    dc.kb_id,
                    dc.content,
                    dc.metadata,
                    dc.chunk_type,
                    kb.kb_type,
                    kb.name as kb_name,
                    1 - (dc.embedding <=> $1::vector) as similarity_score
                FROM document_chunks dc
                JOIN knowledge_bases kb ON dc.kb_id = kb.id
                LEFT JOIN kb_permissions kp ON kb.id = kp.kb_id AND kp.user_id = $2
                WHERE kb.is_active = true
                AND (
                    -- User's own KB
                    (kb.kb_type = 'user' AND kb.owner_id = $2)
                    OR
                    -- Team KB where user has access (via team membership - will be handled by application)
                    (kb.kb_type = 'team' AND kp.permission_type IN ('read', 'write', 'admin'))
                    OR
                    -- Global KB (accessible to all)
                    (kb.kb_type = 'global')
                )
                AND ($3::text IS NULL OR dc.chunk_type = $3)
                AND ($4::jsonb IS NULL OR dc.metadata @> $4)
                AND ($5::uuid[] IS NULL OR dc.kb_id = ANY($5))  -- Optional KB filter
                AND (dc.embedding <=> $1::vector) < $6
                ORDER BY dc.embedding <=> $1::vector
                LIMIT $7;
            ''',
            'hybrid_search': '''
                WITH semantic_results AS (
                    SELECT 
                        id, document_id, content, metadata, chunk_type,
                        1 - (embedding <=> $1::vector) as similarity_score
                    FROM document_chunks 
                    WHERE user_id = $2
                    ORDER BY embedding <=> $1::vector
                    LIMIT $3
                ),
                text_results AS (
                    SELECT 
                        id, document_id, content, metadata, chunk_type,
                        ts_rank(to_tsvector('english', content), plainto_tsquery('english', $4)) as text_score
                    FROM document_chunks 
                    WHERE user_id = $2
                    AND to_tsvector('english', content) @@ plainto_tsquery('english', $4)
                    ORDER BY text_score DESC
                    LIMIT $3
                )
                SELECT DISTINCT 
                    COALESCE(s.id, t.id) as id,
                    COALESCE(s.document_id, t.document_id) as document_id,
                    COALESCE(s.content, t.content) as content,
                    COALESCE(s.metadata, t.metadata) as metadata,
                    COALESCE(s.chunk_type, t.chunk_type) as chunk_type,
                    COALESCE(s.similarity_score, 0) + COALESCE(t.text_score, 0) as combined_score
                FROM semantic_results s
                FULL OUTER JOIN text_results t ON s.id = t.id
                ORDER BY combined_score DESC
                LIMIT $5;
            ''',
            'create_kb': '''
                INSERT INTO knowledge_bases (kb_type, owner_id, name, description)
                VALUES ($1, $2, $3, $4)
                RETURNING id, kb_type, owner_id, name, description, created_at;
            ''',
            'get_user_accessible_kbs': '''
                SELECT DISTINCT kb.id, kb.kb_type, kb.owner_id, kb.name, kb.description, kb.created_at
                FROM knowledge_bases kb
                LEFT JOIN kb_permissions kp ON kb.id = kp.kb_id AND kp.user_id = $1
                WHERE kb.is_active = true
                AND (
                    (kb.kb_type = 'user' AND kb.owner_id = $1)
                    OR (kb.kb_type = 'team' AND kp.permission_type IN ('read', 'write', 'admin'))
                    OR (kb.kb_type = 'global')
                )
                ORDER BY kb.kb_type, kb.name;
            ''',
            'grant_kb_permission': '''
                INSERT INTO kb_permissions (kb_id, user_id, permission_type, granted_by)
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (kb_id, user_id, permission_type) DO NOTHING
                RETURNING id;
            ''',
            'revoke_kb_permission': '''
                DELETE FROM kb_permissions 
                WHERE kb_id = $1 AND user_id = $2 AND permission_type = $3;
            ''',
            'check_kb_permission': '''
                SELECT permission_type FROM kb_permissions
                WHERE kb_id = $1 AND user_id = $2
                UNION
                SELECT 'read' as permission_type FROM knowledge_bases
                WHERE id = $1 AND (
                    (kb_type = 'user' AND owner_id = $2)
                    OR (kb_type = 'global')
                );
            '''
        }
    
    async def initialize(self):
        """Initialize vector store with database setup"""
        logger.info("Initializing vector store...")
        
        # Try to load embedding model from cache or download if available
        self.embedding_model = self.model_cache.load_model('embedding')
        
        if self.embedding_model:
            logger.info("Embedding model loaded successfully from cache")
        else:
            logger.warning("Embedding model not available - vector operations disabled")
        
        # Create database engines
        self.engine = create_engine(self.database_url)
        self.async_engine = create_async_engine(self.database_url.replace('postgresql://', 'postgresql+asyncpg://'))
        
        # Setup database schema
        await self._setup_database()
        
        logger.info("Vector store initialized successfully")
    
    async def _setup_database(self):
        """Setup database tables and extensions"""
        
        # Enable pgvector extension (in separate transaction to avoid abort issues)
        try:
            async with self.async_engine.begin() as conn:
                await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector;"))
                logger.info("pgvector extension enabled")
        except Exception as e:
            logger.warning(f"pgvector extension not available, skipping vector operations: {e}")
        
        # Create tables in dependency order (each in separate transaction)
        table_order = ['knowledge_bases', 'kb_permissions', 'documents']
        for table_name in table_order:
            if table_name in self.schema:
                try:
                    async with self.async_engine.begin() as conn:
                        logger.info(f"Creating table schema for {table_name}")
                        await conn.execute(text(self.schema[table_name]))
                except Exception as e:
                    logger.error(f"Failed to create table {table_name}: {e}")
                    raise
        
        # Try to create chunks table (may fail without pgvector) - separate transaction
        try:
            if 'chunks' in self.schema:
                async with self.async_engine.begin() as conn:
                    logger.info("Creating chunks table schema")
                    await conn.execute(text(self.schema['chunks']))
        except Exception as e:
            logger.warning(f"Could not create chunks table (pgvector required): {e}")
        
        # Create indexes separately (each in its own transaction)
        indexes = [
            "CREATE INDEX IF NOT EXISTS idx_kb_type ON knowledge_bases(kb_type)",
            "CREATE INDEX IF NOT EXISTS idx_kb_owner ON knowledge_bases(owner_id)",
            "CREATE INDEX IF NOT EXISTS idx_kb_active ON knowledge_bases(is_active)",
            "CREATE INDEX IF NOT EXISTS idx_kb_perms_kb_id ON kb_permissions(kb_id)",
            "CREATE INDEX IF NOT EXISTS idx_kb_perms_user_id ON kb_permissions(user_id)",
            "CREATE INDEX IF NOT EXISTS idx_kb_perms_type ON kb_permissions(permission_type)",
            "CREATE INDEX IF NOT EXISTS idx_documents_kb_id ON documents(kb_id)",
            "CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id)",
            "CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at)",
            "CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(document_type)",
            "CREATE INDEX IF NOT EXISTS idx_chunks_kb_id ON document_chunks(kb_id)",
            "CREATE INDEX IF NOT EXISTS idx_chunks_user_id ON document_chunks(user_id)"
        ]
        
        for index_sql in indexes:
            try:
                async with self.async_engine.begin() as conn:
                    await conn.execute(text(index_sql))
                    logger.debug(f"Created/verified index")
            except Exception as e:
                logger.warning(f"Failed to create index: {e}")
        
        # Create global knowledge base if it doesn't exist - separate transaction
        try:
            async with self.async_engine.begin() as conn:
                await self._ensure_global_kb(conn)
        except Exception as e:
            logger.warning(f"Failed to ensure global KB: {e}")
    
    async def _ensure_global_kb(self, conn):
        """Ensure global knowledge base exists"""
        try:
            await conn.execute(text("""
                INSERT INTO knowledge_bases (kb_type, owner_id, name, description)
                VALUES ('global', NULL, 'Global Knowledge Base', 'Organization-wide shared knowledge')
                ON CONFLICT (kb_type, owner_id) DO NOTHING;
            """))
            logger.info("Global knowledge base ensured")
        except Exception as e:
            logger.error(f"Error ensuring global KB: {e}")

    async def create_knowledge_base(self, kb_type: str, owner_id: str, name: str, description: str) -> Dict[str, Any]:
        """Create a new knowledge base"""
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text("""
                    INSERT INTO knowledge_bases (kb_type, owner_id, name, description)
                    VALUES (:kb_type, :owner_id, :name, :description)
                    RETURNING id, kb_type, owner_id, name, description, created_at;
                """), {
                    "kb_type": kb_type,
                    "owner_id": owner_id,
                    "name": name,
                    "description": description
                })
                row = result.fetchone()
                if row:
                    return {
                        "id": str(row.id),
                        "kb_type": row.kb_type,
                        "owner_id": row.owner_id,
                        "name": row.name,
                        "description": row.description,
                        "created_at": row.created_at.isoformat()
                    }
                else:
                    raise Exception("Failed to create knowledge base")
        except Exception as e:
            logger.error(f"Error creating KB: {e}")
            raise

    async def get_user_accessible_kbs(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all knowledge bases accessible to a user"""
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text("""
                    SELECT DISTINCT kb.id, kb.kb_type, kb.owner_id, kb.name, kb.description, kb.created_at
                    FROM knowledge_bases kb
                    LEFT JOIN kb_permissions kp ON kb.id = kp.kb_id AND kp.user_id = :user_id
                    WHERE kb.is_active = true
                    AND (
                        (kb.kb_type = 'user' AND kb.owner_id = :user_id)
                        OR (kb.kb_type = 'team' AND kp.permission_type IN ('read', 'write', 'admin'))
                        OR (kb.kb_type = 'global')
                    )
                    ORDER BY kb.kb_type, kb.name;
                """), {"user_id": user_id})
                
                kbs = []
                for row in result:
                    kbs.append({
                        "id": str(row.id),
                        "kb_type": row.kb_type,
                        "owner_id": row.owner_id,
                        "name": row.name,
                        "description": row.description,
                        "created_at": row.created_at.isoformat()
                    })
                return kbs
        except Exception as e:
            logger.error(f"Error getting accessible KBs: {e}")
            return []

    async def get_kb_details(self, kb_id: str) -> Optional[Dict[str, Any]]:
        """Get detailed information about a knowledge base"""
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text("""
                    SELECT id, kb_type, owner_id, name, description, is_active, created_at, updated_at
                    FROM knowledge_bases
                    WHERE id = :kb_id;
                """), {"kb_id": kb_id})
                
                row = result.fetchone()
                if row:
                    return {
                        "id": str(row.id),
                        "kb_type": row.kb_type,
                        "owner_id": row.owner_id,
                        "name": row.name,
                        "description": row.description,
                        "is_active": row.is_active,
                        "created_at": row.created_at.isoformat(),
                        "updated_at": row.updated_at.isoformat()
                    }
                return None
        except Exception as e:
            logger.error(f"Error getting KB details: {e}")
            return None

    async def get_kb_by_type_and_owner(self, kb_type: str, owner_id: Optional[str]) -> Optional[Dict[str, Any]]:
        """Get a knowledge base by type and owner"""
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text("""
                    SELECT id, kb_type, owner_id, name, description, created_at
                    FROM knowledge_bases
                    WHERE kb_type = :kb_type AND owner_id = :owner_id
                    LIMIT 1;
                """), {"kb_type": kb_type, "owner_id": owner_id})
                
                row = result.fetchone()
                if row:
                    return {
                        "id": str(row.id),
                        "kb_type": row.kb_type,
                        "owner_id": row.owner_id,
                        "name": row.name,
                        "description": row.description,
                        "created_at": row.created_at.isoformat()
                    }
                return None
        except Exception as e:
            logger.error(f"Error getting KB by type and owner: {e}")
            return None

    async def grant_kb_permission(self, kb_id: str, user_id: str, permission_type: str, granted_by: str) -> bool:
        """Grant permission to a user for a knowledge base"""
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text("""
                    INSERT INTO kb_permissions (kb_id, user_id, permission_type, granted_by)
                    VALUES (:kb_id, :user_id, :permission_type, :granted_by)
                    ON CONFLICT (kb_id, user_id, permission_type) DO NOTHING
                    RETURNING id;
                """), {
                    "kb_id": kb_id,
                    "user_id": user_id,
                    "permission_type": permission_type,
                    "granted_by": granted_by
                })
                return result.fetchone() is not None
        except Exception as e:
            logger.error(f"Error granting KB permission: {e}")
            return False

    async def revoke_kb_permission(self, kb_id: str, user_id: str, permission_type: str) -> bool:
        """Revoke permission from a user for a knowledge base"""
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text("""
                    DELETE FROM kb_permissions
                    WHERE kb_id = :kb_id AND user_id = :user_id AND permission_type = :permission_type;
                """), {
                    "kb_id": kb_id,
                    "user_id": user_id,
                    "permission_type": permission_type
                })
                return result.rowcount > 0
        except Exception as e:
            logger.error(f"Error revoking KB permission: {e}")
            return False

    async def check_kb_permission(self, kb_id: str, user_id: str) -> List[Dict[str, str]]:
        """Check what permissions a user has for a knowledge base"""
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text("""
                    SELECT permission_type FROM kb_permissions
                    WHERE kb_id = :kb_id AND user_id = :user_id
                    UNION
                    SELECT 'read' as permission_type FROM knowledge_bases
                    WHERE id = :kb_id AND (
                        (kb_type = 'user' AND owner_id = :user_id)
                        OR (kb_type = 'global')
                    );
                """), {"kb_id": kb_id, "user_id": user_id})
                
                permissions = []
                for row in result:
                    permissions.append({"permission_type": row.permission_type})
                return permissions
        except Exception as e:
            logger.error(f"Error checking KB permission: {e}")
            return []
    
    async def store_chunks(self, chunks: List[Dict[str, Any]], user_id: str):
        """Store document chunks with embeddings"""
        
        if not chunks:
            return
        
        logger.info(f"Storing {len(chunks)} chunks for user {user_id}")
        
        async with self.async_engine.begin() as conn:
            # First, store document metadata (if not exists)
            document_id = chunks[0]['metadata']['document_id']
            
            await conn.execute(
                text('''
                    INSERT INTO documents (id, user_id, filename, content_type, document_type, metadata)
                    VALUES (:doc_id, :user_id, :filename, :content_type, :doc_type, :metadata)
                    ON CONFLICT (id) DO UPDATE SET
                        updated_at = CURRENT_TIMESTAMP,
                        metadata = EXCLUDED.metadata;
                '''),
                {
                    'doc_id': document_id,
                    'user_id': user_id,
                    'filename': chunks[0]['metadata'].get('filename', 'unknown'),
                    'content_type': chunks[0]['metadata'].get('content_type', 'unknown'),
                    'doc_type': chunks[0]['metadata'].get('data_source', 'unknown'),
                    'metadata': json.dumps(chunks[0]['metadata'])
                }
            )
            
            # Store chunks
            for chunk in chunks:
                await self._store_chunk(conn, chunk, user_id)
    
    async def _store_chunk(self, conn, chunk: Dict[str, Any], user_id: str):
        """Store individual chunk"""
        
        embedding = chunk.get('embedding')
        if embedding is None:
            # Generate embedding if not provided
            embedding = self.embedding_model.encode(
                chunk['content'], 
                normalize_embeddings=True
            ).tolist()
        
        try:
            await conn.execute(
                text('''
                    INSERT INTO document_chunks 
                    (document_id, user_id, content, content_hash, chunk_index, chunk_type, embedding, metadata)
                    VALUES (:doc_id, :user_id, :content, :hash, :index, :type, :embedding, :metadata)
                    ON CONFLICT (content_hash) DO UPDATE SET
                        updated_at = CURRENT_TIMESTAMP;
                '''),
                {
                    'doc_id': chunk['metadata']['document_id'],
                    'user_id': user_id,
                    'content': chunk['content'],
                    'hash': chunk['metadata'].get('content_hash', ''),
                    'index': chunk['metadata'].get('chunk_index', 0),
                    'type': chunk['metadata'].get('chunk_type', 'text'),
                    'embedding': embedding,
                    'metadata': json.dumps(chunk['metadata'])
                }
            )
            
        except Exception as e:
            logger.warning(f"Failed to store chunk: {e}")
    
    async def semantic_search(self, 
                            query: str, 
                            user_id: str,
                            max_results: int = 5,
                            min_score: float = 0.6,
                            filters: Optional[Dict[str, Any]] = None,
                            query_type: Optional[str] = None) -> List[Dict[str, Any]]:
        """Perform semantic search using vector similarity"""
        
        # Generate query embedding
        query_embedding = self.embedding_model.encode(
            query, 
            normalize_embeddings=True
        ).tolist()
        
        # Determine search strategy based on query type
        if query_type and 'structured' in query_type.lower():
            return await self._structured_search(
                query_embedding, query, user_id, max_results, min_score, filters
            )
        elif len(query.split()) > 8:  # Longer queries benefit from hybrid search
            return await self._hybrid_search(
                query_embedding, query, user_id, max_results, min_score, filters
            )
        else:
            return await self._pure_semantic_search(
                query_embedding, user_id, max_results, min_score, filters
            )
    
    async def _pure_semantic_search(self,
                                  query_embedding: List[float],
                                  user_id: str,
                                  max_results: int,
                                  min_score: float,
                                  filters: Optional[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Pure vector similarity search"""
        
        chunk_type_filter = filters.get('chunk_type') if filters else None
        metadata_filter = json.dumps(filters.get('metadata', {})) if filters and filters.get('metadata') else None
        
        async with self.async_engine.connect() as conn:
            result = await conn.execute(
                text(self.queries['semantic_search']),
                (
                    query_embedding,
                    user_id,
                    chunk_type_filter,
                    metadata_filter,
                    1 - min_score,  # Convert similarity to distance
                    max_results
                )
            )
            
            chunks = []
            for row in result:
                chunk = {
                    'id': str(row.id),
                    'content': row.content,
                    'metadata': row.metadata if isinstance(row.metadata, dict) else {},
                    'score': float(row.similarity_score),
                    'source_document': str(row.document_id),
                    'chunk_type': row.chunk_type
                }
                chunks.append(chunk)
            
            return chunks
    
    async def _hybrid_search(self,
                           query_embedding: List[float],
                           query_text: str,
                           user_id: str,
                           max_results: int,
                           min_score: float,
                           filters: Optional[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Hybrid semantic + text search"""
        
        async with self.async_engine.connect() as conn:
            result = await conn.execute(
                text(self.queries['hybrid_search']),
                (
                    query_embedding,
                    user_id,
                    max_results // 2,  # Split between semantic and text
                    query_text,
                    max_results
                )
            )
            
            chunks = []
            for row in result:
                chunk = {
                    'id': str(row.id),
                    'content': row.content,
                    'metadata': row.metadata if isinstance(row.metadata, dict) else {},
                    'score': float(row.combined_score),
                    'source_document': str(row.document_id),
                    'chunk_type': row.chunk_type
                }
                chunks.append(chunk)
            
            return chunks
    
    async def _structured_search(self,
                               query_embedding: List[float],
                               query_text: str,
                               user_id: str,
                               max_results: int,
                               min_score: float,
                               filters: Optional[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Specialized search for structured data queries"""
        
        # Prioritize structured data chunks
        structured_filters = {
            'chunk_type': ['table', 'structured', 'statistics', 'schema'],
            'contains_data': True
        }
        
        async with self.async_engine.connect() as conn:
            # First, search for structured data chunks
            structured_query = '''
                SELECT 
                    id, document_id, content, metadata, chunk_type,
                    1 - (embedding <=> $1::vector) as similarity_score
                FROM document_chunks 
                WHERE user_id = $2
                AND (
                    chunk_type = ANY($3) OR
                    metadata->>'contains_calculations' = 'true' OR
                    metadata->>'contains_data' = 'true' OR
                    metadata->>'is_structured' = 'true'
                )
                ORDER BY embedding <=> $1::vector
                LIMIT $4;
            '''
            
            result = await conn.execute(
                text(structured_query),
                (
                    query_embedding,
                    user_id,
                    structured_filters['chunk_type'],
                    max_results
                )
            )
            
            chunks = []
            for row in result:
                chunk = {
                    'id': str(row.id),
                    'content': row.content,
                    'metadata': row.metadata if isinstance(row.metadata, dict) else {},
                    'score': float(row.similarity_score),
                    'source_document': str(row.document_id),
                    'chunk_type': row.chunk_type
                }
                chunks.append(chunk)
            
            # If not enough structured results, supplement with regular search
            if len(chunks) < max_results:
                remaining = max_results - len(chunks)
                regular_chunks = await self._pure_semantic_search(
                    query_embedding, user_id, remaining, min_score, filters
                )
                
                # Avoid duplicates
                existing_ids = {chunk['id'] for chunk in chunks}
                for chunk in regular_chunks:
                    if chunk['id'] not in existing_ids:
                        chunks.append(chunk)
            
            return chunks
    
    async def delete_document(self, document_id: str, user_id: str) -> int:
        """Delete a document and all its chunks"""
        
        async with self.async_engine.begin() as conn:
            # Count chunks to be deleted
            count_result = await conn.execute(
                text('''
                    SELECT COUNT(*) FROM document_chunks 
                    WHERE document_id = :doc_id AND user_id = :user_id
                '''),
                {'doc_id': document_id, 'user_id': user_id}
            )
            
            chunk_count = count_result.scalar()
            
            # Delete chunks first (due to foreign key)
            await conn.execute(
                text('''
                    DELETE FROM document_chunks 
                    WHERE document_id = :doc_id AND user_id = :user_id
                '''),
                {'doc_id': document_id, 'user_id': user_id}
            )
            
            # Delete document
            await conn.execute(
                text('''
                    DELETE FROM documents 
                    WHERE id = :doc_id AND user_id = :user_id
                '''),
                {'doc_id': document_id, 'user_id': user_id}
            )
            
            return chunk_count
    
    async def list_user_documents(self, user_id: str) -> List[Dict[str, Any]]:
        """List all documents for a user"""
        
        async with self.async_engine.connect() as conn:
            result = await conn.execute(
                text('''
                    SELECT 
                        d.id,
                        d.filename,
                        d.content_type,
                        d.document_type,
                        d.metadata,
                        d.created_at,
                        COUNT(c.id) as chunk_count
                    FROM documents d
                    LEFT JOIN document_chunks c ON d.id = c.document_id
                    WHERE d.user_id = :user_id
                    GROUP BY d.id, d.filename, d.content_type, d.document_type, d.metadata, d.created_at
                    ORDER BY d.created_at DESC
                '''),
                {'user_id': user_id}
            )
            
            documents = []
            for row in result:
                doc = {
                    'id': str(row.id),
                    'filename': row.filename,
                    'content_type': row.content_type,
                    'document_type': row.document_type,
                    'metadata': row.metadata if isinstance(row.metadata, dict) else {},
                    'created_at': row.created_at.isoformat() if row.created_at else None,
                    'chunk_count': row.chunk_count
                }
                documents.append(doc)
            
            return documents
    
    async def get_statistics(self) -> Dict[str, Any]:
        """Get vector store statistics"""
        
        async with self.async_engine.connect() as conn:
            # Document count by type
            doc_stats = await conn.execute(
                text('''
                    SELECT document_type, COUNT(*) as count
                    FROM documents 
                    GROUP BY document_type
                ''')
            )
            
            # Chunk statistics
            chunk_stats = await conn.execute(
                text('''
                    SELECT 
                        chunk_type,
                        COUNT(*) as count,
                        AVG(LENGTH(content)) as avg_content_length
                    FROM document_chunks 
                    GROUP BY chunk_type
                ''')
            )
            
            # Total counts
            totals = await conn.execute(
                text('''
                    SELECT 
                        (SELECT COUNT(*) FROM documents) as total_documents,
                        (SELECT COUNT(*) FROM document_chunks) as total_chunks,
                        (SELECT COUNT(DISTINCT user_id) FROM documents) as unique_users
                ''')
            )
            
            total_row = totals.first()
            
            return {
                'total_documents': total_row.total_documents,
                'total_chunks': total_row.total_chunks,
                'unique_users': total_row.unique_users,
                'document_types': {row.document_type: row.count for row in doc_stats},
                'chunk_types': {
                    row.chunk_type: {
                        'count': row.count,
                        'avg_content_length': int(row.avg_content_length)
                    } for row in chunk_stats
                },
                'embedding_dimension': self.embedding_dimension
            }
    
    async def health_check(self) -> str:
        """Check vector store health"""
        
        try:
            async with self.async_engine.connect() as conn:
                await conn.execute(text("SELECT 1"))
                return "healthy"
                
        except Exception as e:
            logger.error(f"Vector store health check failed: {e}")
            return "unhealthy"
    
    async def optimize_indexes(self):
        """Optimize vector indexes for better performance"""
        
        async with self.async_engine.begin() as conn:
            # Analyze tables for better query planning
            await conn.execute(text("ANALYZE documents;"))
            await conn.execute(text("ANALYZE document_chunks;"))
            
            # Update vector index statistics
            await conn.execute(text('''
                REINDEX INDEX CONCURRENTLY idx_chunks_embedding_cosine;
            '''))
            
        logger.info("Vector store indexes optimized")
    
    async def cleanup_orphaned_chunks(self):
        """Clean up chunks without parent documents"""
        
        async with self.async_engine.begin() as conn:
            result = await conn.execute(
                text('''
                    DELETE FROM document_chunks 
                    WHERE document_id NOT IN (SELECT id FROM documents);
                ''')
            )
            
            deleted_count = result.rowcount
            logger.info(f"Cleaned up {deleted_count} orphaned chunks")
            
            return deleted_count
    
    # Knowledge Base Aware Search Methods
    
    async def kb_semantic_search(
        self,
        query: str,
        user_id: str,
        max_results: int = 5,
        min_score: float = 0.6,
        kb_ids: Optional[List[str]] = None,
        kb_types: Optional[List[str]] = None,
        include_global: bool = True,
        filters: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """Knowledge base aware search (fallback to text search in air-gapped mode)"""
        
        try:
            # In air-gapped mode, fallback to text search
            if not self.embedding_model:
                logger.info("Using text search fallback (air-gapped mode)")
                return await self.kb_text_search(
                    query=query,
                    user_id=user_id,
                    max_results=max_results,
                    kb_ids=kb_ids,
                    kb_types=kb_types,
                    include_global=include_global
                )
            
            # Original vector search code would go here when embeddings are available
            query_embedding = self.embedding_model.encode(query).tolist()
            
            # Build KB filter conditions
            kb_conditions = []
            params = [query_embedding, user_id]
            param_count = 2
            
            if kb_ids:
                param_count += 1
                kb_conditions.append(f"AND dc.kb_id = ANY(${param_count}::uuid[])")
                params.append(kb_ids)
            
            if kb_types:
                param_count += 1
                kb_conditions.append(f"AND kb.kb_type = ANY(${param_count}::text[])")
                params.append(kb_types)
            
            if not include_global:
                kb_conditions.append("AND kb.kb_type != 'global'")
            
            # Build the query
            kb_filter_sql = " ".join(kb_conditions)
            
            search_query = f'''
                SELECT DISTINCT
                    dc.id,
                    dc.document_id,
                    dc.kb_id,
                    dc.content,
                    dc.metadata,
                    dc.chunk_type,
                    kb.kb_type,
                    kb.name as kb_name,
                    1 - (dc.embedding <=> $1::vector) as similarity_score
                FROM document_chunks dc
                JOIN knowledge_bases kb ON dc.kb_id = kb.id
                LEFT JOIN kb_permissions kp ON kb.id = kp.kb_id AND kp.user_id = $2
                WHERE kb.is_active = true
                AND (
                    -- User's own KB
                    (kb.kb_type = 'user' AND kb.owner_id = $2)
                    OR
                    -- Team KB where user has access
                    (kb.kb_type = 'team' AND kp.permission_type IN ('read', 'write', 'admin'))
                    OR
                    -- Global KB (accessible to all)
                    (kb.kb_type = 'global')
                )
                {kb_filter_sql}
                AND (dc.embedding <=> $1::vector) < {min_score}
                ORDER BY dc.embedding <=> $1::vector
                LIMIT {max_results};
            '''
            
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text(search_query), params)
                
                chunks = []
                for row in result.fetchall():
                    chunk = {
                        'id': str(row.id),
                        'document_id': str(row.document_id),
                        'kb_id': str(row.kb_id),
                        'content': row.content,
                        'metadata': row.metadata or {},
                        'chunk_type': row.chunk_type,
                        'kb_type': row.kb_type,
                        'kb_name': row.kb_name,
                        'similarity_score': float(row.similarity_score)
                    }
                    chunks.append(chunk)
                
                logger.info(f"KB semantic search returned {len(chunks)} chunks for user {user_id}")
                return chunks
                
        except Exception as e:
            logger.error(f"KB semantic search failed: {e}")
            return []
    
    async def kb_text_search(
        self,
        query: str,
        user_id: str,
        max_results: int = 5,
        kb_ids: Optional[List[str]] = None,
        kb_types: Optional[List[str]] = None,
        include_global: bool = True
    ) -> List[Dict[str, Any]]:
        """Knowledge base aware full-text search"""
        
        try:
            # Build KB filter conditions
            kb_conditions = []
            params = [query, user_id]
            param_count = 2
            
            if kb_ids:
                param_count += 1
                kb_conditions.append(f"AND dc.kb_id = ANY(${param_count}::uuid[])")
                params.append(kb_ids)
            
            if kb_types:
                param_count += 1
                kb_conditions.append(f"AND kb.kb_type = ANY(${param_count}::text[])")
                params.append(kb_types)
            
            if not include_global:
                kb_conditions.append("AND kb.kb_type != 'global'")
            
            kb_filter_sql = " ".join(kb_conditions)
            
            search_query = f'''
                SELECT DISTINCT
                    dc.id,
                    dc.document_id,
                    dc.kb_id,
                    dc.content,
                    dc.metadata,
                    dc.chunk_type,
                    kb.kb_type,
                    kb.name as kb_name,
                    ts_rank(to_tsvector('english', dc.content), plainto_tsquery('english', $1)) as text_score
                FROM document_chunks dc
                JOIN knowledge_bases kb ON dc.kb_id = kb.id
                LEFT JOIN kb_permissions kp ON kb.id = kp.kb_id AND kp.user_id = $2
                WHERE kb.is_active = true
                AND (
                    (kb.kb_type = 'user' AND kb.owner_id = $2)
                    OR (kb.kb_type = 'team' AND kp.permission_type IN ('read', 'write', 'admin'))
                    OR (kb.kb_type = 'global')
                )
                AND to_tsvector('english', dc.content) @@ plainto_tsquery('english', $1)
                {kb_filter_sql}
                ORDER BY text_score DESC
                LIMIT {max_results};
            '''
            
            async with self.async_engine.begin() as conn:
                result = await conn.execute(text(search_query), params)
                
                chunks = []
                for row in result.fetchall():
                    chunk = {
                        'id': str(row.id),
                        'document_id': str(row.document_id),
                        'kb_id': str(row.kb_id),
                        'content': row.content,
                        'metadata': row.metadata or {},
                        'chunk_type': row.chunk_type,
                        'kb_type': row.kb_type,
                        'kb_name': row.kb_name,
                        'text_score': float(row.text_score)
                    }
                    chunks.append(chunk)
                
                logger.info(f"KB text search returned {len(chunks)} chunks for user {user_id}")
                return chunks
                
        except Exception as e:
            logger.error(f"KB text search failed: {e}")
            return []
    
    async def get_accessible_kb_ids(self, user_id: str) -> List[str]:
        """Get list of KB IDs accessible to a user"""
        
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(
                    text(self.queries['get_user_accessible_kbs']),
                    (user_id,)
                )
                
                return [str(row.id) for row in result.fetchall()]
                
        except Exception as e:
            logger.error(f"Error getting accessible KB IDs: {e}")
            return []
    
    # Knowledge Base Aware Document Storage
    
    async def store_document_in_kb(
        self,
        kb_id: str,
        document_id: str,
        filename: str,
        content_type: str,
        file_size: int,
        document_type: str,
        metadata: Dict[str, Any],
        user_id: str
    ) -> bool:
        """Store document metadata in a specific knowledge base"""
        
        try:
            async with self.async_engine.begin() as conn:
                await conn.execute(
                    text('''
                        INSERT INTO documents (
                            id, kb_id, user_id, filename, content_type, 
                            file_size, document_type, metadata
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                        ON CONFLICT (id) DO UPDATE SET
                            kb_id = EXCLUDED.kb_id,
                            filename = EXCLUDED.filename,
                            content_type = EXCLUDED.content_type,
                            file_size = EXCLUDED.file_size,
                            document_type = EXCLUDED.document_type,
                            metadata = EXCLUDED.metadata,
                            updated_at = CURRENT_TIMESTAMP
                    '''),
                    (document_id, kb_id, user_id, filename, content_type, 
                     file_size, document_type, metadata)
                )
                
                logger.info(f"Stored document {document_id} in KB {kb_id}")
                return True
                
        except Exception as e:
            logger.error(f"Error storing document in KB: {e}")
            return False
    
    async def store_chunks_in_kb(
        self,
        chunks: List[Dict[str, Any]],
        kb_id: str,
        user_id: str
    ) -> int:
        """Store document chunks in a specific knowledge base"""
        
        if not chunks:
            return 0
        
        try:
            stored_count = 0
            
            async with self.async_engine.begin() as conn:
                for chunk in chunks:
                    # Generate embedding if not provided (skip in air-gapped mode)
                    embedding = chunk.get('embedding')
                    if not embedding and self.embedding_model:
                        embedding = self.embedding_model.encode(chunk['content']).tolist()
                    else:
                        embedding = None  # No embeddings in air-gapped mode
                    
                    # Store chunk (with or without embedding)
                    await conn.execute(
                        text('''
                            INSERT INTO document_chunks (
                                id, document_id, kb_id, user_id, content, 
                                content_hash, chunk_index, chunk_type, 
                                embedding, metadata
                            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                            ON CONFLICT (content_hash) DO NOTHING
                        '''),
                        (
                            chunk.get('id', str(uuid.uuid4())),
                            chunk['metadata']['document_id'],
                            kb_id,
                            user_id,
                            chunk['content'],
                            chunk.get('content_hash'),
                            chunk.get('chunk_index', 0),
                            chunk.get('chunk_type', 'text'),
                            embedding,
                            chunk.get('metadata', {})
                        )
                    )
                    stored_count += 1
                
                logger.info(f"Stored {stored_count} chunks in KB {kb_id}")
                return stored_count
                
        except Exception as e:
            logger.error(f"Error storing chunks in KB: {e}")
            return 0
    
    async def get_kb_document_count(self, kb_id: str) -> int:
        """Get document count for a specific knowledge base"""
        
        try:
            async with self.async_engine.begin() as conn:
                result = await conn.execute(
                    text("SELECT COUNT(*) as count FROM documents WHERE kb_id = $1"),
                    (kb_id,)
                )
                
                row = result.fetchone()
                return row.count if row else 0
                
        except Exception as e:
            logger.error(f"Error getting KB document count: {e}")
            return 0
    
    async def get_kb_stats(self, kb_id: str) -> Dict[str, Any]:
        """Get statistics for a specific knowledge base"""
        
        try:
            async with self.async_engine.begin() as conn:
                # Document stats
                doc_result = await conn.execute(
                    text('''
                        SELECT 
                            COUNT(*) as document_count,
                            COUNT(DISTINCT document_type) as unique_types,
                            AVG(file_size) as avg_file_size,
                            SUM(file_size) as total_size
                        FROM documents 
                        WHERE kb_id = $1
                    '''),
                    (kb_id,)
                )
                
                # Chunk stats
                chunk_result = await conn.execute(
                    text('''
                        SELECT 
                            COUNT(*) as chunk_count,
                            COUNT(DISTINCT chunk_type) as unique_chunk_types,
                            AVG(LENGTH(content)) as avg_content_length
                        FROM document_chunks 
                        WHERE kb_id = $1
                    '''),
                    (kb_id,)
                )
                
                doc_row = doc_result.fetchone()
                chunk_row = chunk_result.fetchone()
                
                return {
                    'kb_id': kb_id,
                    'document_count': doc_row.document_count if doc_row else 0,
                    'unique_document_types': doc_row.unique_types if doc_row else 0,
                    'avg_file_size': float(doc_row.avg_file_size) if doc_row and doc_row.avg_file_size else 0,
                    'total_size': doc_row.total_size if doc_row else 0,
                    'chunk_count': chunk_row.chunk_count if chunk_row else 0,
                    'unique_chunk_types': chunk_row.unique_chunk_types if chunk_row else 0,
                    'avg_content_length': float(chunk_row.avg_content_length) if chunk_row and chunk_row.avg_content_length else 0
                }
                
        except Exception as e:
            logger.error(f"Error getting KB stats: {e}")
            return {'kb_id': kb_id, 'error': str(e)}
    
    async def delete_document_from_kb(self, document_id: str, kb_id: str, user_id: str) -> bool:
        """Delete a document and its chunks from a knowledge base"""
        
        try:
            async with self.async_engine.begin() as conn:
                # Delete chunks first (due to foreign key constraint)
                await conn.execute(
                    text("DELETE FROM document_chunks WHERE document_id = $1 AND kb_id = $2"),
                    (document_id, kb_id)
                )
                
                # Delete document
                result = await conn.execute(
                    text("DELETE FROM documents WHERE id = $1 AND kb_id = $2 AND user_id = $3"),
                    (document_id, kb_id, user_id)
                )
                
                deleted = result.rowcount > 0
                if deleted:
                    logger.info(f"Deleted document {document_id} from KB {kb_id}")
                
                return deleted
                
        except Exception as e:
            logger.error(f"Error deleting document from KB: {e}")
            return False

