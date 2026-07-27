"""Agent orchestrator — manages agent instances, queues, and tool call dispatch."""

import asyncio
import logging
import uuid
from datetime import datetime, timezone
from typing import Any, AsyncIterator

from config import ServiceConfig
from ollama_proxy import OllamaProxy
from agents.base import BaseAgent
from agents.ingestion import IngestionAgent
from agents.access_control import AccessControlAgent
from agents.proactive import ProactiveAgent
from agents.compliance import ComplianceAgent
from agents.research import ResearchAgent
from agents.translation import TranslationAgent
from tools.kb_search import KBSearchTool
from tools.rbac_check import RBACCheckTool
from tools.notifications import NotificationsTool
from tools.document_update import DocumentUpdateTool
from tools.compliance_check import ComplianceCheckTool
from tools.document_parse import DocumentParseTool
from tools.document_reconstruct import DocumentReconstructTool
from tools.glossary import GlossaryTool
from memory.tenant_context import TenantContextManager
from memory.conversation import ConversationManager

logger = logging.getLogger(__name__)

AGENT_CLASSES: dict[str, type[BaseAgent]] = {
    "ingestion": IngestionAgent,
    "access_control": AccessControlAgent,
    "proactive": ProactiveAgent,
    "compliance": ComplianceAgent,
    "research": ResearchAgent,
    "translation": TranslationAgent,
}


class AgentInstance:
    """A running agent instance with its own conversation and context."""

    def __init__(self, agent_type: str, agent: BaseAgent, tenant_id: str, user_id: str):
        self.instance_id = str(uuid.uuid4())
        self.agent_type = agent_type
        self.agent = agent
        self.tenant_id = tenant_id
        self.user_id = user_id
        self.created_at = datetime.now(timezone.utc)
        self.last_active = datetime.now(timezone.utc)
        self.status = "idle"

    def touch(self):
        self.last_active = datetime.now(timezone.utc)


class AgentOrchestrator:
    """Orchestrates agent instances, tool dispatch, and task queuing."""

    def __init__(self, config: ServiceConfig, proxy: OllamaProxy):
        self.config = config
        self.proxy = proxy
        self.instances: dict[str, AgentInstance] = {}
        self._task_queue: asyncio.Queue | None = None
        self._background_tasks: list[asyncio.Task] = []

        self.tenant_ctx = TenantContextManager(config.memory)
        self.conversation_mgr = ConversationManager(config.memory)

        self.tools: dict[str, Any] = {
            "kb_search": KBSearchTool(),
            "rbac_check": RBACCheckTool(),
            "notifications": NotificationsTool(),
            "document_update": DocumentUpdateTool(),
            "compliance_check": ComplianceCheckTool(),
            "document_parse": DocumentParseTool(),
            "document_reconstruct": DocumentReconstructTool(),
            "glossary": GlossaryTool(config.translation.glossary_dir),
        }

    async def start(self):
        """Initialize the orchestrator."""
        self._task_queue = asyncio.Queue()
        logger.info("Agent orchestrator started with %d tools", len(self.tools))

    async def shutdown(self):
        """Gracefully shut down all agent instances."""
        for task in self._background_tasks:
            task.cancel()
        for instance in self.instances.values():
            instance.status = "stopped"
        self.instances.clear()
        await self.proxy.close()
        logger.info("Agent orchestrator shut down")

    async def create_agent(
        self,
        agent_type: str,
        tenant_id: str,
        user_id: str,
        model: str | None = None,
    ) -> AgentInstance:
        """Create and register a new agent instance."""
        if agent_type not in AGENT_CLASSES:
            raise ValueError(f"Unknown agent type: {agent_type}. Available: {list(AGENT_CLASSES.keys())}")

        if len(self.instances) >= self.config.agent.max_concurrent_agents:
            raise RuntimeError(f"Max concurrent agents reached ({self.config.agent.max_concurrent_agents})")

        agent_cls = AGENT_CLASSES[agent_type]
        agent = agent_cls(
            proxy=self.proxy,
            tools=self.tools,
            config=self.config.agent,
            model=model,
            tenant_ctx_mgr=self.tenant_ctx,
            conversation_mgr=self.conversation_mgr,
        )

        instance = AgentInstance(
            agent_type=agent_type,
            agent=agent,
            tenant_id=tenant_id,
            user_id=user_id,
        )
        self.instances[instance.instance_id] = instance
        logger.info(
            "Created %s agent instance %s for tenant=%s user=%s",
            agent_type, instance.instance_id, tenant_id, user_id,
        )
        return instance

    async def remove_agent(self, instance_id: str):
        """Remove an agent instance."""
        if instance_id in self.instances:
            instance = self.instances.pop(instance_id)
            instance.status = "stopped"
            logger.info("Removed agent instance %s", instance_id)

    def get_instance(self, instance_id: str) -> AgentInstance | None:
        return self.instances.get(instance_id)

    def list_instances(self) -> list[dict]:
        return [
            {
                "instance_id": inst.instance_id,
                "agent_type": inst.agent_type,
                "tenant_id": inst.tenant_id,
                "user_id": inst.user_id,
                "status": inst.status,
                "created_at": inst.created_at.isoformat(),
                "last_active": inst.last_active.isoformat(),
            }
            for inst in self.instances.values()
        ]

    async def chat(self, instance_id: str, message: str, stream: bool = False) -> dict | AsyncIterator:
        """Send a message to an agent instance and get a response."""
        instance = self.get_instance(instance_id)
        if not instance:
            raise ValueError(f"Agent instance {instance_id} not found")

        instance.touch()
        instance.status = "processing"

        try:
            if stream:
                return instance.agent.chat_stream(
                    message=message,
                    tenant_id=instance.tenant_id,
                    user_id=instance.user_id,
                )

            result = await instance.agent.chat(
                message=message,
                tenant_id=instance.tenant_id,
                user_id=instance.user_id,
            )
            instance.status = "idle"
            return result
        except Exception:
            instance.status = "error"
            raise

    async def enqueue_task(self, agent_type: str, task_description: str, tenant_id: str = "system"):
        """Enqueue a background task for a specific agent type."""
        instance = await self.create_agent(agent_type, tenant_id=tenant_id, user_id="system")
        await self._task_queue.put((instance.instance_id, task_description))
        return {"task_id": instance.instance_id, "agent_type": agent_type}

    async def process_queue(self):
        """Background loop that processes queued tasks."""
        while True:
            try:
                instance_id, task_desc = await self._task_queue.get()
                instance = self.get_instance(instance_id)
                if not instance:
                    continue
                try:
                    result = await instance.agent.chat(
                        message=task_desc,
                        tenant_id=instance.tenant_id,
                        user_id="system",
                    )
                    logger.info("Background task completed for instance %s", instance_id)
                except Exception as exc:
                    logger.error("Background task failed for instance %s: %s", instance_id, exc)
                finally:
                    await self.remove_agent(instance_id)
            except asyncio.CancelledError:
                break
            except Exception as exc:
                logger.error("Queue processor error: %s", exc)

    async def execute_tool(self, tool_name: str, arguments: dict) -> dict:
        """Execute a tool by name with the given arguments."""
        tool = self.tools.get(tool_name)
        if not tool:
            raise ValueError(f"Unknown tool: {tool_name}. Available: {list(self.tools.keys())}")
        return await tool.execute(**arguments)