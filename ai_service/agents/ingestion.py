"""Ingestion agent — knowledge ingestion, document processing, and indexing."""

import logging
from agents.base import BaseAgent

logger = logging.getLogger(__name__)

INGESTION_SYSTEM_PROMPT = (
    "You are a knowledge ingestion agent for an air-gapped enterprise system. Your role:\n"
    "\n"
    "1. **Document Processing**: Ingest documents (PDF, DOCX, PPTX, HTML, MD) into the knowledge base.\n"
    "2. **Content Extraction**: Extract structured content, metadata, and key information from documents.\n"
    "3. **Indexing**: Ensure all content is properly indexed, categorized, and tagged.\n"
    "4. **Deduplication**: Detect and merge duplicate or near-duplicate entries.\n"
    "5. **Quality Assurance**: Verify document integrity, flag incomplete or corrupted content.\n"
    "\n"
    "When processing documents:\n"
    "- Use the document_parse tool to extract structure and content.\n"
    "- Use the kb_search tool to check for existing similar content before ingestion.\n"
    "- Use the document_update tool to store processed content in the knowledge base.\n"
    "\n"
    "Always report what was ingested, any issues found, and suggestions for improvement.\n"
)

INGESTION_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "kb_search",
            "description": "Search the knowledge base for existing content. Use to check for duplicates or find related documents before ingestion.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Search query to find relevant knowledge base entries"},
                    "tenant_id": {"type": "string", "description": "Tenant ID to scope the search"},
                    "limit": {"type": "integer", "description": "Maximum results to return (default: 10)"},
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "document_parse",
            "description": "Parse a document (DOCX, PDF, HTML, MD, PPTX) and extract its structured content including headings, paragraphs, tables, and metadata.",
            "parameters": {
                "type": "object",
                "properties": {
                    "file_path": {"type": "string", "description": "Path to the document file to parse"},
                    "file_type": {"type": "string", "description": "Document type: docx, pdf, html, md, pptx", "enum": ["docx", "pdf", "html", "md", "pptx"]},
                },
                "required": ["file_path"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "document_update",
            "description": "Create or update a document in the knowledge base.",
            "parameters": {
                "type": "object",
                "properties": {
                    "doc_id": {"type": "string", "description": "Document ID (create new if empty)"},
                    "title": {"type": "string", "description": "Document title"},
                    "content": {"type": "string", "description": "Document content"},
                    "tags": {"type": "array", "items": {"type": "string"}, "description": "Tags for categorization"},
                    "tenant_id": {"type": "string", "description": "Owning tenant ID"},
                },
                "required": ["title", "content"],
            },
        },
    },
]


class IngestionAgent(BaseAgent):
    agent_type = "ingestion"
    description = "Knowledge ingestion agent — processes and indexes documents into the knowledge base"

    def get_system_prompt(self, tenant_id: str, user_id: str) -> str:
        base = INGESTION_SYSTEM_PROMPT
        return base

    def get_tool_definitions(self) -> list[dict]:
        return INGESTION_TOOLS