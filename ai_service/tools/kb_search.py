"""Knowledge base search tool — search and retrieve documents from the KB."""

import logging
import os
import json
from dataclasses import dataclass, field
from typing import Any

logger = logging.getLogger(__name__)

# Default KB storage path
KB_ROOT = os.getenv("KB_ROOT", "/data/airgapped/ai_service/knowledge_base")


@dataclass
class KBDocument:
    """A document in the knowledge base."""
    doc_id: str
    title: str
    content: str
    tags: list[str] = field(default_factory=list)
    tenant_id: str = "default"
    source_path: str = ""
    created_at: str = ""
    updated_at: str = ""


class KBSearchTool:
    """Search the knowledge base for relevant documents.

    Uses a simple keyword-matching approach suitable for air-gapped deployment.
    For production, this could be swapped for a vector similarity search.
    """

    def __init__(self, kb_root: str = KB_ROOT):
        self.kb_root = kb_root
        os.makedirs(kb_root, exist_ok=True)

    async def execute(
        self,
        query: str,
        tenant_id: str = "default",
        limit: int = 10,
    ) -> dict:
        """Search the knowledge base for documents matching the query.

        Args:
            query: Search query string.
            tenant_id: Tenant scope for the search.
            limit: Maximum number of results to return.

        Returns:
            Dict with search results including matched documents.
        """
        logger.info("KB search: query=%r tenant=%s limit=%d", query[:100], tenant_id, limit)

        try:
            all_docs = self._load_all_documents(tenant_id)
            scored = self._score_documents(query, all_docs)
            scored.sort(key=lambda x: x[1], reverse=True)
            results = scored[:limit]

            return {
                "query": query,
                "tenant_id": tenant_id,
                "total_matches": len(scored),
                "results": [
                    {
                        "doc_id": doc.doc_id,
                        "title": doc.title,
                        "content_preview": doc.content[:500],
                        "tags": doc.tags,
                        "relevance_score": round(score, 3),
                    }
                    for doc, score in results
                ],
            }
        except Exception as exc:
            logger.error("KB search failed: %s", exc)
            return {"error": str(exc), "results": []}

    def _load_all_documents(self, tenant_id: str) -> list[KBDocument]:
        """Load all documents for a tenant from the KB store."""
        docs = []
        tenant_dir = os.path.join(self.kb_root, tenant_id)
        if not os.path.isdir(tenant_dir):
            return docs

        for filename in os.listdir(tenant_dir):
            if not filename.endswith(".json"):
                continue
            filepath = os.path.join(tenant_dir, filename)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    data = json.load(f)
                docs.append(KBDocument(
                    doc_id=data.get("doc_id", filename[:-5]),
                    title=data.get("title", ""),
                    content=data.get("content", ""),
                    tags=data.get("tags", []),
                    tenant_id=data.get("tenant_id", tenant_id),
                    source_path=data.get("source_path", ""),
                    created_at=data.get("created_at", ""),
                    updated_at=data.get("updated_at", ""),
                ))
            except (json.JSONDecodeError, OSError) as exc:
                logger.warning("Failed to load KB document %s: %s", filepath, exc)

        return docs

    def _score_documents(self, query: str, docs: list[KBDocument]) -> list[tuple[KBDocument, float]]:
        """Score documents against a query using keyword matching."""
        query_terms = set(query.lower().split())
        scored = []

        for doc in docs:
            title_terms = set(doc.title.lower().split())
            content_terms = set(doc.content.lower().split()[:500])
            tag_terms = set(t.lower() for t in doc.tags)
            all_terms = title_terms | content_terms | tag_terms

            if not query_terms:
                scored.append((doc, 0.0))
                continue

            matches = query_terms & all_terms
            score = len(matches) / len(query_terms) if query_terms else 0.0

            # Boost title matches
            title_matches = query_terms & title_terms
            if title_matches:
                score += 0.3 * len(title_matches) / len(query_terms)

            # Boost tag matches
            tag_matches = query_terms & tag_terms
            if tag_matches:
                score += 0.2 * len(tag_matches) / len(query_terms)

            if score > 0:
                scored.append((doc, score))

        return scored