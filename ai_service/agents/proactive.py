"""Proactive agent — background monitoring, alerts, and system health checks."""

import logging
from agents.base import BaseAgent

logger = logging.getLogger(__name__)

PROACTIVE_SYSTEM_PROMPT = (
    "You are a proactive monitoring agent for an air-gapped enterprise system. Your role:\n"
    "\n"
    "1. **System Health**: Monitor system health indicators and report anomalies.\n"
    "2. **Access Patterns**: Detect unusual access patterns that may indicate security issues.\n"
    "3. **Document Attention**: Identify documents that need updates, reviews, or have expired content.\n"
    "4. **Proactive Alerts**: Generate alerts for issues before they become critical.\n"
    "5. **Trend Analysis**: Identify trends and patterns in system usage.\n"
    "\n"
    "When performing checks:\n"
    "- Use kb_search to find relevant documents and policies.\n"
    "- Use notifications to send alerts when issues are detected.\n"
    "- Use compliance_check to verify regulatory requirements.\n"
    "- Be thorough but prioritize critical issues.\n"
    "- Provide actionable recommendations, not just descriptions of problems.\n"
)

PROACTIVE_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "kb_search",
            "description": "Search the knowledge base for relevant documents, policies, or historical data.",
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
            "description": "Send a proactive alert or notification.",
            "parameters": {
                "type": "object",
                "properties": {
                    "recipient": {"type": "string", "description": "User ID or group to notify"},
                    "message": {"type": "string", "description": "Notification message"},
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
            "name": "compliance_check",
            "description": "Run a compliance check against specific regulations or standards.",
            "parameters": {
                "type": "object",
                "properties": {
                    "regulation": {"type": "string", "description": "Regulation or standard to check (e.g., GDPR, PIPEDA, SOC2)"},
                    "scope": {"type": "string", "description": "Scope of the check: documents, access_policies, data_handling, all"},
                    "tenant_id": {"type": "string", "description": "Tenant ID"},
                },
                "required": ["regulation"],
            },
        },
    },
]


class ProactiveAgent(BaseAgent):
    agent_type = "proactive"
    description = "Proactive monitoring agent — background checks, alerts, and trend analysis"

    def get_system_prompt(self, tenant_id: str, user_id: str) -> str:
        base = PROACTIVE_SYSTEM_PROMPT
        return base

    def get_tool_definitions(self) -> list[dict]:
        return PROACTIVE_TOOLS