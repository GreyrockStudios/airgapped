"""Conversation manager — per-session conversation history management."""

import json
import logging
import os
from datetime import datetime, timezone
from typing import Any

from config import MemoryConfig

logger = logging.getLogger(__name__)

CONVERSATION_ROOT = os.getenv("CONVERSATION_ROOT", "/data/airgapped/ai_service/conversations")


class ConversationManager:
    """Manage conversation history per session and user.

    Conversations are stored as JSON files organized by tenant and user.
    History is trimmed to the configured maximum length.
    """

    def __init__(self, config: MemoryConfig, conversation_root: str = CONVERSATION_ROOT):
        self.config = config
        self.conversation_root = conversation_root
        os.makedirs(conversation_root, exist_ok=True)

    async def load(
        self, session_id: str, tenant_id: str, user_id: str
    ) -> list[dict]:
        """Load conversation history for a session.

        Args:
            session_id: Unique session identifier.
            tenant_id: Tenant ID for scoping.
            user_id: User ID for scoping.

        Returns:
            List of message dicts with role and content.
        """
        filepath = self._get_filepath(tenant_id, user_id, session_id)
        if not os.path.exists(filepath):
            return []

        try:
            with open(filepath, "r", encoding="utf-8") as f:
                data = json.load(f)
            messages = data.get("messages", [])
            # Trim to max length
            if len(messages) > self.config.max_conversation_turns:
                messages = messages[-self.config.max_conversation_turns:]
            return messages
        except (json.JSONDecodeError, OSError) as exc:
            logger.warning("Failed to load conversation %s: %s", session_id, exc)
            return []

    async def save(
        self,
        session_id: str,
        tenant_id: str,
        user_id: str,
        messages: list[dict],
    ):
        """Save conversation history for a session.

        Args:
            session_id: Unique session identifier.
            tenant_id: Tenant ID for scoping.
            user_id: User ID for scoping.
            messages: List of message dicts to save.
        """
        filepath = self._get_filepath(tenant_id, user_id, session_id)
        os.makedirs(os.path.dirname(filepath), exist_ok=True)

        data = {
            "session_id": session_id,
            "tenant_id": tenant_id,
            "user_id": user_id,
            "messages": messages,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
        except OSError as exc:
            logger.error("Failed to save conversation %s: %s", session_id, exc)

    async def delete(self, session_id: str, tenant_id: str, user_id: str) -> bool:
        """Delete a conversation history file.

        Returns True if the file was deleted, False if it didn't exist.
        """
        filepath = self._get_filepath(tenant_id, user_id, session_id)
        if os.path.exists(filepath):
            try:
                os.remove(filepath)
                return True
            except OSError as exc:
                logger.error("Failed to delete conversation %s: %s", session_id, exc)
                return False
        return False

    async def list_sessions(self, tenant_id: str, user_id: str) -> list[dict]:
        """List all conversation sessions for a user.

        Returns:
            List of session metadata dicts.
        """
        user_dir = os.path.join(self.conversation_root, tenant_id, user_id)
        if not os.path.isdir(user_dir):
            return []

        sessions = []
        for filename in os.listdir(user_dir):
            if not filename.endswith(".json"):
                continue
            filepath = os.path.join(user_dir, filename)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    data = json.load(f)
                sessions.append({
                    "session_id": data.get("session_id", filename[:-5]),
                    "tenant_id": data.get("tenant_id", tenant_id),
                    "user_id": data.get("user_id", user_id),
                    "message_count": len(data.get("messages", [])),
                    "updated_at": data.get("updated_at", ""),
                })
            except (json.JSONDecodeError, OSError):
                continue

        return sorted(sessions, key=lambda s: s.get("updated_at", ""), reverse=True)

    def _get_filepath(self, tenant_id: str, user_id: str, session_id: str) -> str:
        """Get the file path for a conversation session."""
        return os.path.join(
            self.conversation_root, tenant_id, user_id, f"{session_id}.json"
        )