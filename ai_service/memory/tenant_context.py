"""Tenant context manager — loads and caches per-tenant policy knowledge."""

import json
import logging
import os
import time
from typing import Any

from config import MemoryConfig

logger = logging.getLogger(__name__)

TENANT_ROOT = os.getenv("TENANT_ROOT", "/data/airgapped/ai_service/tenants")


class TenantContextManager:
    """Manage per-tenant context including policies, RBAC rules, and interaction history.

    Tenant data is stored as JSON files in the tenant root directory.
    Contexts are cached in memory with a TTL to balance freshness and performance.
    """

    def __init__(self, config: MemoryConfig, tenant_root: str = TENANT_ROOT):
        self.config = config
        self.tenant_root = tenant_root
        self._cache: dict[str, dict] = {}
        self._cache_timestamps: dict[str, float] = {}
        os.makedirs(tenant_root, exist_ok=True)

    async def get(self, tenant_id: str) -> dict | None:
        """Get the full context for a tenant.

        Returns cached context if fresh, otherwise reloads from disk.
        """
        # Check cache
        if tenant_id in self._cache:
            cached_at = self._cache_timestamps.get(tenant_id, 0)
            if time.time() - cached_at < self.config.tenant_context_cache_ttl:
                return self._cache[tenant_id]

        # Load from disk
        context = self._load_tenant(tenant_id)
        if context:
            self._cache[tenant_id] = context
            self._cache_timestamps[tenant_id] = time.time()
        return context

    async def update(self, tenant_id: str, context: dict):
        """Update the context for a tenant (in-memory and on-disk)."""
        self._cache[tenant_id] = context
        self._cache_timestamps[tenant_id] = time.time()
        self._save_tenant(tenant_id, context)

    async def get_policies(self, tenant_id: str) -> list[dict]:
        """Get the list of policies for a tenant."""
        context = await self.get(tenant_id)
        if not context:
            return []
        return context.get("policies", [])

    async def get_rbac_rules(self, tenant_id: str) -> dict:
        """Get RBAC rules for a tenant."""
        context = await self.get(tenant_id)
        if not context:
            return {}
        return context.get("rbac_rules", {})

    async def get_interaction_history(self, tenant_id: str, limit: int = 10) -> list[dict]:
        """Get recent interaction history for a tenant."""
        context = await self.get(tenant_id)
        if not context:
            return []
        history = context.get("interaction_history", [])
        return history[-limit:]

    async def add_interaction(self, tenant_id: str, interaction: dict):
        """Record a new interaction in the tenant's history."""
        context = await self.get(tenant_id) or self._create_default(tenant_id)
        if "interaction_history" not in context:
            context["interaction_history"] = []
        context["interaction_history"].append(interaction)
        # Trim history
        max_history = 100
        if len(context["interaction_history"]) > max_history:
            context["interaction_history"] = context["interaction_history"][-max_history:]
        await self.update(tenant_id, context)

    def _load_tenant(self, tenant_id: str) -> dict | None:
        """Load tenant context from disk."""
        filepath = os.path.join(self.tenant_root, tenant_id, "context.json")
        if not os.path.exists(filepath):
            # Check for default
            default_path = os.path.join(self.tenant_root, "default", "context.json")
            if os.path.exists(default_path):
                filepath = default_path
            else:
                return None

        try:
            with open(filepath, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, OSError) as exc:
            logger.error("Failed to load tenant context for %s: %s", tenant_id, exc)
            return None

    def _save_tenant(self, tenant_id: str, context: dict):
        """Save tenant context to disk."""
        tenant_dir = os.path.join(self.tenant_root, tenant_id)
        os.makedirs(tenant_dir, exist_ok=True)
        filepath = os.path.join(tenant_dir, "context.json")
        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(context, f, indent=2, ensure_ascii=False)
        except OSError as exc:
            logger.error("Failed to save tenant context for %s: %s", tenant_id, exc)

    @staticmethod
    def _create_default(tenant_id: str) -> dict:
        """Create a default context for a new tenant."""
        return {
            "tenant_id": tenant_id,
            "policies": [],
            "rbac_rules": {},
            "interaction_history": [],
            "preferences": {
                "default_language": "en",
                "translation_target": "fr-CA",
            },
        }