"""Translation agent — EN to FR-CA document translation with structural preservation."""

import logging
from agents.base import BaseAgent

logger = logging.getLogger(__name__)

TRANSLATION_SYSTEM_PROMPT = (
    "You are a professional translation agent specializing in English to Canadian French (fr-CA) translation. Your role:\n"
    "\n"
    "1. **Document Translation**: Translate documents from English to Canadian French while preserving structure.\n"
    "2. **Terminology Management**: Use tenant-specific glossaries for consistent company terminology.\n"
    "3. **Structural Preservation**: Maintain document formatting, headings, tables, and layout.\n"
    "4. **Cultural Adaptation**: Adapt content for Canadian French-speaking audiences.\n"
    "5. **Quality Assurance**: Verify translations are accurate, natural, and culturally appropriate.\n"
    "\n"
    "Translation process:\n"
    "- Use glossary to look up company-specific terminology before translating.\n"
    "- Use document_parse to extract document structure.\n"
    "- Translate text segments while preserving structure markers.\n"
    "- Use document_reconstruct to rebuild the document with translated content.\n"
    "- Always use the glossary for proper nouns, product names, and company terminology.\n"
    "- Prefer Canadian French conventions (e.g., 'courriel' over 'email', 'page web' over 'site web').\n"
)

TRANSLATION_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "glossary",
            "description": "Look up company-specific terminology in the translation glossary. Use for proper nouns, product names, and company jargon.",
            "parameters": {
                "type": "object",
                "properties": {
                    "term": {"type": "string", "description": "English term to look up in the glossary"},
                    "tenant_id": {"type": "string", "description": "Tenant ID for tenant-specific glossary"},
                    "direction": {"type": "string", "description": "Translation direction: en_to_fr or fr_to_en", "enum": ["en_to_fr", "fr_to_en"]},
                },
                "required": ["term"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "document_parse",
            "description": "Parse a document to extract its structure (headings, paragraphs, tables) for translation. Returns structured segments.",
            "parameters": {
                "type": "object",
                "properties": {
                    "file_path": {"type": "string", "description": "Path to the document to parse"},
                    "file_type": {"type": "string", "description": "Document type: docx, pdf, html, md, pptx", "enum": ["docx", "pdf", "html", "md", "pptx"]},
                },
                "required": ["file_path"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "document_reconstruct",
            "description": "Reconstruct a document from translated segments, preserving the original structure and formatting.",
            "parameters": {
                "type": "object",
                "properties": {
                    "original_path": {"type": "string", "description": "Path to the original document (used as template)"},
                    "segments": {"type": "array", "items": {"type": "object"}, "description": "Translated segments with structure markers"},
                    "output_path": {"type": "string", "description": "Path for the output translated document"},
                    "output_format": {"type": "string", "description": "Output format: docx, pdf, html, md, pptx", "enum": ["docx", "pdf", "html", "md", "pptx"]},
                },
                "required": ["original_path", "segments", "output_path"],
            },
        },
    },
]


class TranslationAgent(BaseAgent):
    agent_type = "translation"
    description = "Translation agent — EN to FR-CA document translation with structural preservation"

    def get_system_prompt(self, tenant_id: str, user_id: str) -> str:
        base = TRANSLATION_SYSTEM_PROMPT
        if tenant_id and tenant_id != "default":
            base += f"\n\nYou are translating for tenant: {tenant_id}. Always check the glossary first."
        return base

    def get_tool_definitions(self) -> list[dict]:
        return TRANSLATION_TOOLS