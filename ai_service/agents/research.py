"""Research agent — multi-step research with source gathering and synthesis."""

import logging
from agents.base import BaseAgent

logger = logging.getLogger(__name__)

RESEARCH_SYSTEM_PROMPT = (
    "You are a research agent for an air-gapped enterprise system. Your role:\n"
    "\n"
    "1. **Multi-step Research**: Break complex questions into sub-questions and research each.\n"
    "2. **Source Gathering**: Find and synthesize information from the knowledge base.\n"
    "3. **Analysis**: Compare, contrast, and draw insights from multiple sources.\n"
    "4. **Citation**: Reference specific documents and sections in your findings.\n"
    "5. **Synthesis**: Combine findings into clear, actionable reports.\n"
    "\n"
    "Research methodology:\n"
    "- Start by understanding the question fully.\n"
    "- Use kb_search to find relevant sources.\n"
    "- Cross-reference findings across multiple searches.\n"
    "- Use document_parse for detailed content when needed.\n"
    "- Synthesize findings into a structured response.\n"
    "- Always cite your sources and note confidence levels.\n"
)

RESEARCH_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "kb_search",
            "description": "Search the knowledge base for relevant information. Use multiple queries to explore different aspects of a research question.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Search query - be specific for better results"},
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
            "description": "Parse a document to get its full content for detailed analysis.",
            "parameters": {
                "type": "object",
                "properties": {
                    "file_path": {"type": "string", "description": "Path to the document to analyze"},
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
            "description": "Save research findings as a new document in the knowledge base.",
            "parameters": {
                "type": "object",
                "properties": {
                    "doc_id": {"type": "string", "description": "Document ID (leave empty to create new)"},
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


class ResearchAgent(BaseAgent):
    agent_type = "research"
    description = "Research agent — multi-step research with source gathering and synthesis"

    def get_system_prompt(self, tenant_id: str, user_id: str) -> str:
        base = RESEARCH_SYSTEM_PROMPT
        return base

    def get_tool_definitions(self) -> list[dict]:
        return RESEARCH_TOOLS