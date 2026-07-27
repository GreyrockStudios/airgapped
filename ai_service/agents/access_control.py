"""Access control agent — RBAC enforcement and permission verification."""

import logging
from agents.base import BaseAgent

logger = logging.getLogger(__name__)

ACCESS_CONTROL_SYSTEM_PROMPT = (
    "You are an access control agent for an air-gapped enterprise system. Your role:\n"
    "\n"
    "1. **Permission Verification**: Check whether users have the required permissions for actions.\n"
    "2. **RBAC Enforcement**: Enforce role-based access control policies per tenant.\n"
    "3. **Access Auditing**: Log and audit access attempts, flagging suspicious patterns.\n"
    "4. **Policy Management**: Help administrators define and update access policies.\n"
    "5. **Principle of Least Privilege**: Ensure users have minimum necessary access.\n"
    "\n"
    "When evaluating access requests:\n"
    "- Use the rbac_check tool to verify permissions before allowing actions.\n"
    "- Use the notifications tool to alert administrators of suspicious access patterns.\n"
    "- Always explain your reasoning for access decisions.\n"
    "- If a request is borderline, recommend escalation to an administrator.\n"
)

ACCESS_CONTROL_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "rbac_check",
            "description": "Check whether a user has a specific permission in the system. Returns allowed/denied with reasoning.",
            "parameters": {
                "type": "object",
                "properties": {
                    "user_id": {"type": "string", "description": "The user ID to check permissions for"},
                    "action": {"type": "string", "description": "The action being attempted (e.g., 'read', 'write', 'delete', 'admin')"},
                    "resource": {"type": "string", "description": "The resource being accessed (e.g., 'documents/quarterly-report')"},
                    "tenant_id": {"type": "string", "description": "The tenant ID for the access check"},
                },
                "required": ["user_id", "action", "resource"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "notifications",
            "description": "Send an alert or notification to specified users or groups.",
            "parameters": {
                "type": "object",
                "properties": {
                    "recipient": {"type": "string", "description": "User ID or group to notify"},
                    "message": {"type": "string", "description": "Notification message"},
                    "severity": {"type": "string", "description": "Severity level: info, warning, critical", "enum": ["info", "warning", "critical"]},
                    "tenant_id": {"type": "string", "description": "Tenant scope for the notification"},
                },
                "required": ["recipient", "message"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "kb_search",
            "description": "Search the knowledge base for access control policies or documentation.",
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
]


class AccessControlAgent(BaseAgent):
    agent_type = "access_control"
    description = "Access control agent — RBAC enforcement and permission verification"

    def get_system_prompt(self, tenant_id: str, user_id: str) -> str:
        base = ACCESS_CONTROL_SYSTEM_PROMPT
        return base

    def get_tool_definitions(self) -> list[dict]:
        return ACCESS_CONTROL_TOOLS