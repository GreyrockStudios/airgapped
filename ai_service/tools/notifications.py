"""Notifications tool — send alerts and notifications."""

import logging
import os
import json
from datetime import datetime, timezone
from typing import Any

logger = logging.getLogger(__name__)

NOTIFICATIONS_DIR = os.getenv("NOTIFICATIONS_DIR", "/data/airgapped/ai_service/notifications")


class NotificationsTool:
    """Send alerts and notifications to users or groups.

    Notifications are stored as JSON files for processing by the
    notification delivery system. In a full deployment, this would
    integrate with email, Slack, or other delivery channels.
    """

    def __init__(self, notifications_dir: str = NOTIFICATIONS_DIR):
        self.notifications_dir = notifications_dir
        os.makedirs(notifications_dir, exist_ok=True)

    async def execute(
        self,
        recipient: str,
        message: str,
        severity: str = "info",
        tenant_id: str = "default",
    ) -> dict:
        """Send a notification to a user or group.

        Args:
            recipient: User ID or group name to notify.
            message: The notification message.
            severity: Severity level (info, warning, critical).
            tenant_id: Tenant scope for the notification.

        Returns:
            Dict with notification ID and delivery status.
        """
        logger.info("Notification: recipient=%s severity=%s tenant=%s msg=%s",
                     recipient, severity, tenant_id, message[:100])

        if severity not in ("info", "warning", "critical"):
            severity = "info"

        notification_id = f"notif_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}_{recipient}"
        notification = {
            "id": notification_id,
            "recipient": recipient,
            "message": message,
            "severity": severity,
            "tenant_id": tenant_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "status": "pending",
        }

        # Store notification for delivery
        tenant_dir = os.path.join(self.notifications_dir, tenant_id)
        os.makedirs(tenant_dir, exist_ok=True)

        filepath = os.path.join(tenant_dir, f"{notification_id}.json")
        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(notification, f, indent=2, ensure_ascii=False)
        except OSError as exc:
            logger.error("Failed to store notification %s: %s", notification_id, exc)
            return {
                "id": notification_id,
                "status": "failed",
                "error": str(exc),
            }

        return {
            "id": notification_id,
            "status": "delivered",
            "recipient": recipient,
            "severity": severity,
        }