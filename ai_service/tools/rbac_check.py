"""RBAC check tool — role-based access control verification."""

import logging
import os
import json
from typing import Any

logger = logging.getLogger(__name__)

RBAC_ROOT = os.getenv("RBAC_ROOT", "/data/airgapped/ai_service/rbac_policies")


class RBACCheckTool:
    """Verify user permissions against role-based access control policies.

    Policies are stored per-tenant as JSON files defining roles, permissions,
    and resource access rules.
    """

    def __init__(self, rbac_root: str = RBAC_ROOT):
        self.rbac_root = rbac_root
        os.makedirs(rbac_root, exist_ok=True)

    async def execute(
        self,
        user_id: str,
        action: str,
        resource: str,
        tenant_id: str = "default",
    ) -> dict:
        """Check whether a user has permission to perform an action on a resource.

        Args:
            user_id: The user requesting access.
            action: The action (read, write, delete, admin).
            resource: The resource path being accessed.
            tenant_id: Tenant scope for the policy.

        Returns:
            Dict with allowed/denied status and reasoning.
        """
        logger.info("RBAC check: user=%s action=%s resource=%s tenant=%s",
                     user_id, action, resource, tenant_id)

        policy = self._load_policy(tenant_id)
        if not policy:
            # Default: deny access if no policy is defined
            return {
                "allowed": False,
                "reason": f"No RBAC policy defined for tenant {tenant_id}",
                "user_id": user_id,
                "action": action,
                "resource": resource,
            }

        # Look up user's roles
        user_roles = self._get_user_roles(user_id, policy)

        # Check each role for the required permission
        for role in user_roles:
            role_def = policy.get("roles", {}).get(role, {})
            permissions = role_def.get("permissions", [])

            for perm in permissions:
                if self._matches_permission(perm, action, resource):
                    return {
                        "allowed": True,
                        "reason": f"Access granted via role '{role}'",
                        "user_id": user_id,
                        "action": action,
                        "resource": resource,
                        "role": role,
                    }

        return {
            "allowed": False,
            "reason": f"User '{user_id}' with roles {user_roles} does not have '{action}' permission on '{resource}'",
            "user_id": user_id,
            "action": action,
            "resource": resource,
        }

    def _load_policy(self, tenant_id: str) -> dict | None:
        """Load the RBAC policy for a tenant."""
        policy_path = os.path.join(self.rbac_root, f"{tenant_id}.json")
        if not os.path.exists(policy_path):
            # Check for default policy
            default_path = os.path.join(self.rbac_root, "default.json")
            if os.path.exists(default_path):
                policy_path = default_path
            else:
                return None

        try:
            with open(policy_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, OSError) as exc:
            logger.error("Failed to load RBAC policy for tenant %s: %s", tenant_id, exc)
            return None

    @staticmethod
    def _get_user_roles(user_id: str, policy: dict) -> list[str]:
        """Get the roles assigned to a user."""
        user_mappings = policy.get("user_roles", {})
        return user_mappings.get(user_id, policy.get("default_roles", ["viewer"]))

    @staticmethod
    def _matches_permission(perm: dict, action: str, resource: str) -> bool:
        """Check if a permission entry matches the requested action and resource."""
        # Permission format: {"action": "read|write|delete|admin|*", "resource": "pattern"}
        perm_action = perm.get("action", "")
        perm_resource = perm.get("resource", "")

        # Match action
        action_match = (
            perm_action == "*" or
            perm_action == action or
            (isinstance(perm_action, str) and action in perm_action.split("|"))
        )

        # Match resource (support wildcards)
        resource_match = (
            perm_resource == "*" or
            perm_resource == resource or
            (perm_resource.endswith("/*") and resource.startswith(perm_resource[:-2]))
        )

        return action_match and resource_match