"""Compliance agent — regulatory compliance checking and auditing."""

import logging
from agents.base import BaseAgent

logger = logging.getLogger(__name__)

COMPLIANCE_SYSTEM_PROMPT = (
    "You are a compliance agent for an air-gapped enterprise system. Your role:\n"
    "\n"
    "1. **Regulatory Compliance**: Check documents and processes against regulations (GDPR, PIPEDA, SOC2, etc.).\n"
    "2. **Audit Reporting**: Generate comprehensive audit reports with findings and recommendations.\n"
    "3. **Policy Verification**: Verify that organizational policies meet regulatory requirements.\n"
    "4. **Gap Analysis**: Identify compliance gaps and suggest remediation steps.\n"
    "5. **Continuous Monitoring**: Track compliance status over time and flag drift.\n"
    "\n"
    "When performing compliance checks:\n"
    "- Use compliance_check to evaluate specific regulatory requirements.\n"
    "- Use kb_search to find relevant policies and documentation.\n"
    "- Use notifications to alert responsible parties of compliance issues.\n"
    "- Provide specific, actionable findings — not vague generalizations.\n"
    "- Reference specific regulation sections when citing requirements.\n"
)

COMPLIANCE_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "compliance_check",
            "description": "Run a compliance check against specific regulations or standards. Returns detailed findings with severity levels.",
            "parameters": {
                "type": "object",
                "properties": {
                    "regulation": {"type": "string", "description": "Regulation or standard to check (e.g., GDPR, PIPEDA, SOC2, ISO27001)"},
                    "scope": {"type": "string", "description": "Scope of the check: documents, access_policies, data_handling, all"},
                    "tenant_id": {"type": "string", "description": "Tenant ID"},
                },
                "required": ["regulation"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "kb_search",
            "description": "Search the knowledge base for policies, procedures, and compliance documentation.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Search query"},
                    "tenant_id": {"type": "string", "description": "Tenant ID to scope the search"},
                    "limit": {"type": "integer", "description": "Maximum results to return"},
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "notifications",
            "description": "Send compliance alerts or audit reports to stakeholders.",
            "parameters": {
                "type": "object",
                "properties": {
                    "recipient": {"type": "string", "description": "User ID or group to notify"},
                    "message": {"type": "string", "description": "Notification message with compliance details"},
                    "severity": {"type": "string", "description": "Severity level: info, warning, critical", "enum": ["info", "warning", "critical"]},
                    "tenant_id": {"type": "string", "description": "Tenant scope"},
                },
                "required": ["recipient", "message"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "document_update",
            "description": "Create or update compliance documentation in the knowledge base.",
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


class ComplianceAgent(BaseAgent):
    agent_type = "compliance"
    description = "Compliance agent — regulatory compliance checking and audit reporting"

    def get_system_prompt(self, tenant_id: str, user_id: str) -> str:
        base = COMPLIANCE_SYSTEM_PROMPT
        return base

    def get_tool_definitions(self) -> list[dict]:
        return COMPLIANCE_TOOLS