"""AirGapped RAG Service — Ingest, Embed, Retrieve."""
import os
import logging
from contextlib import asynccontextmanager
from typing import Optional

import httpx
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://host.docker.internal:11434")
BACKEND_URL = os.getenv("BACKEND_URL", "http://backend:8000")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "llama3.1:8b")
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "512"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "50"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown."""
    logger.info("RAG service starting — Ollama at %s", OLLAMA_BASE_URL)
    yield
    logger.info("RAG service shutting down")


app = FastAPI(title="AirGapped RAG Service", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Models ---

class IngestRequest(BaseModel):
    document_id: str
    category_id: Optional[str] = None
    force_reingest: bool = False


class SearchRequest(BaseModel):
    query: str
    category_ids: Optional[list[str]] = None
    limit: int = 10
    min_relevance: float = 0.5


class SearchResult(BaseModel):
    chunk_id: str
    document_id: str
    content: str
    score: float
    metadata: dict


class HealthResponse(BaseModel):
    status: str
    ollama_connected: bool
    model: str
    documents_indexed: int


# --- Endpoints ---

@app.get("/health", response_model=HealthResponse)
async def health():
    """Health check — tests Ollama connectivity."""
    ollama_ok = False
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{OLLAMA_BASE_URL}/api/version")
            ollama_ok = resp.status_code == 200
    except Exception:
        pass

    return HealthResponse(
        status="ok" if ollama_ok else "degraded",
        ollama_connected=ollama_ok,
        model=EMBEDDING_MODEL,
        documents_indexed=0,
    )


@app.post("/ingest", status_code=202)
async def ingest_document(request: IngestRequest):
    """
    Ingest a document into the vector store.
    1. Fetch document from backend
    2. Chunk the content
    3. Generate embeddings via Ollama
    4. Store in pgvector
    """
    # TODO: Implement full pipeline — for now, return accepted
    logger.info("Ingest request for document %s", request.document_id)
    return {"status": "accepted", "document_id": request.document_id}


@app.post("/ingest/upload", status_code=202)
async def ingest_upload(
    file: UploadFile = File(...),
    category_id: Optional[str] = Form(None),
):
    """Upload and ingest a file directly."""
    content = await file.read()
    logger.info("Received upload: %s (%d bytes)", file.filename, len(content))
    return {"status": "accepted", "filename": file.filename, "size": len(content)}


@app.post("/search", response_model=list[SearchResult])
async def search(request: SearchRequest):
    """
    Search the knowledge base.
    1. Embed the query via Ollama
    2. Vector similarity search in pgvector
    3. Return top-k results filtered by category and RBAC
    """
    # TODO: Implement vector search — for now, return empty
    logger.info("Search query: %s (limit=%d)", request.query, request.limit)
    return []


@app.delete("/documents/{document_id}")
async def delete_document(document_id: str):
    """Remove a document and its chunks from the vector store."""
    logger.info("Delete request for document %s", document_id)
    return {"status": "deleted", "document_id": document_id}


@app.post("/reindex")
async def reindex(category_id: Optional[str] = None):
    """Re-index all documents, optionally filtered by category."""
    logger.info("Reindex request (category=%s)", category_id)
    return {"status": "accepted", "category_id": category_id}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)