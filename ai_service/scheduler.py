"""Background task scheduler using APScheduler."""

import logging
from typing import TYPE_CHECKING

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from apscheduler.triggers.interval import IntervalTrigger

from config import SchedulerConfig

if TYPE_CHECKING:
    from agent_orchestrator import AgentOrchestrator

logger = logging.getLogger(__name__)


class TaskScheduler:
    """Schedules periodic background tasks."""

    def __init__(self, config: SchedulerConfig, orchestrator: "AgentOrchestrator"):
        self.config = config
        self.orchestrator = orchestrator
        self._scheduler = AsyncIOScheduler()
        self._running = False

    def start(self):
        """Register and start all scheduled tasks."""
        if self._running:
            return

        self._scheduler.add_job(
            self._run_compliance_audit,
            CronTrigger.from_crontab(self.config.compliance_audit_cron),
            id="compliance_audit",
            name="Compliance Audit",
            replace_existing=True,
        )

        self._scheduler.add_job(
            self._run_knowledge_organize,
            CronTrigger.from_crontab(self.config.knowledge_organize_cron),
            id="knowledge_organize",
            name="Knowledge Organization",
            replace_existing=True,
        )

        self._scheduler.add_job(
            self._run_proactive_check,
            IntervalTrigger(minutes=self.config.proactive_check_interval_minutes),
            id="proactive_check",
            name="Proactive Monitoring",
            replace_existing=True,
        )

        self._scheduler.start()
        self._running = True
        logger.info(
            "Task scheduler started: compliance=%s, knowledge=%s, proactive=%dm",
            self.config.compliance_audit_cron,
            self.config.knowledge_organize_cron,
            self.config.proactive_check_interval_minutes,
        )

    def shutdown(self):
        """Gracefully shut down the scheduler."""
        if self._running:
            self._scheduler.shutdown(wait=False)
            self._running = False
            logger.info("Task scheduler shut down")

    def get_jobs(self) -> list[dict]:
        """Return info about all scheduled jobs."""
        return [
            {
                "id": job.id,
                "name": job.name,
                "next_run": str(job.next_run_time) if job.next_run_time else None,
            }
            for job in self._scheduler.get_jobs()
        ]

    async def _run_compliance_audit(self):
        """Run a compliance audit across all tenants."""
        logger.info("Starting scheduled compliance audit")
        try:
            await self.orchestrator.enqueue_task(
                agent_type="compliance",
                task_description=(
                    "Run a comprehensive compliance audit. Check all documents for regulatory "
                    "compliance, flag any issues, and generate a summary report of findings. "
                    "Review access control policies and data handling procedures."
                ),
                tenant_id="system",
            )
        except Exception as exc:
            logger.error("Compliance audit failed: %s", exc)

    async def _run_knowledge_organize(self):
        """Organize and index the knowledge base."""
        logger.info("Starting scheduled knowledge organization")
        try:
            await self.orchestrator.enqueue_task(
                agent_type="ingestion",
                task_description=(
                    "Review and organize the knowledge base. Check for duplicate entries, "
                    "update stale content, re-index all documents, and ensure proper "
                    "categorization. Generate a summary of changes."
                ),
                tenant_id="system",
            )
        except Exception as exc:
            logger.error("Knowledge organization failed: %s", exc)

    async def _run_proactive_check(self):
        """Run proactive monitoring checks."""
        logger.info("Starting proactive monitoring check")
        try:
            await self.orchestrator.enqueue_task(
                agent_type="proactive",
                task_description=(
                    "Check for pending alerts, review system health indicators, "
                    "examine access patterns for anomalies, and identify any "
                    "documents requiring attention or updates."
                ),
                tenant_id="system",
            )
        except Exception as exc:
            logger.error("Proactive check failed: %s", exc)