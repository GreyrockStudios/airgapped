"""Document update tool — CRUD operations on knowledge base documents."""

import json
import logging
import os
from datetime import datetime, timezone
from typing import Any

logger = logging.getLogger(__name__)

KB_ROOT = os.getenv("KB_ROOT", "/data/airgapped/ai_service/knowledge_base")


class DocumentUpdateTool:
    """Create, update, and delete documents in the knowledge base.

    Documents are stored as JSON files organized by tenant ID.
    """

    def __init__(self, kb_root: str = KB_ROOT):
        self.kb_root = kb_root
        os.makedirs(kb_root, exist_ok=True)

    async def execute(
        self,
        title: str,
        content: str,
        doc_id: str = "",
        tags: list[str] | None = None,
        tenant_id: str = "default",
    ) -> dict:
        """Create or update a document in the knowledge base.

        Args:
            title: Document title.
            content: Document content (markdown or plain text).
            doc_id: Existing document ID to update, or empty to create new.
            tags: List of tags for categorization.
            tenant_id: Owning tenant ID.

        Returns:
            Dict with the document ID and status.
        """
        tags = tags or []
        now = datetime.now(timezone.utc).isoformat()

        if doc_id:
            # Update existing document
            filepath = os.path.join(self.kb_root, tenant_id, f"{doc_id}.json")
            if not os.path.exists(filepath):
                return {"error": f"Document {doc_id} not found", "status": "not_found"}

            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    existing = json.load(f)
            except (json.JSONDecodeError, OSError) as exc:
                return {"error": f"Failed to read document {doc_id}: {exc}", "status": "error"}

            existing["title"] = title
            existing["content"] = content
            existing["tags"] = tags
            existing["updated_at"] = now
            doc_data = existing
        else:
            # Create new document
            import uuid
            doc_id = f"doc_{uuid.uuid4().hex[:12]}"
            doc_data = {
                "doc_id": doc_id,
                "title": title,
                "content": content,
                "tags": tags,
                "tenant_id": tenant_id,
                "created_at": now,
                "updated_at": now,
            }

        # Ensure tenant directory exists
        tenant_dir = os.path.join(self.kb_root, tenant_id)
        os.makedirs(tenant_dir, exist_ok=True)

        filepath = os.path.join(tenant_dir, f"{doc_id}.json")
        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(doc_data, f, indent=2, ensure_ascii=False)
        except OSError as exc:
            logger.error("Failed to write document %s: %s", doc_id, exc)
            return {"error": str(exc), "status": "error"}

        logger.info("Document %s %s: %s", doc_id, "updated" if doc_id else "created", title)
        return {
            "doc_id": doc_id,
            "title": title,
            "status": "updated" if doc_id else "created",
            "updated_at": now,
        }