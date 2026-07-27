"""Tests for the agent orchestrator."""

import pytest
from unittest.mock import AsyncMock, MagicMock

from config import ServiceConfig, OllamaConfig, AgentConfig, SchedulerConfig, MemoryConfig, TranslationConfig
from agent_orchestrator import AgentOrchestrator, AGENT_CLASSES


@pytest.fixture
def config():
    return ServiceConfig(
        ollama=OllamaConfig(base_url="http://localhost:11434"),
        agent=AgentConfig(max_concurrent_agents=10),
        scheduler=SchedulerConfig(enabled=False),
        memory=MemoryConfig(),
        translation=TranslationConfig(),
    )


@pytest.fixture
def proxy():
    proxy = MagicMock()
    proxy.health_check = AsyncMock(return_value={"status": "healthy"})
    proxy.close = AsyncMock()
    return proxy


@pytest.fixture
def orchestrator(config, proxy):
    return AgentOrchestrator(config, proxy)


class TestAgentOrchestrator:
    """Test agent orchestrator functionality."""

    def test_agent_classes_registered(self):
        """All expected agent types are registered."""
        expected = {"ingestion", "access_control", "proactive", "compliance", "research", "translation"}
        assert set(AGENT_CLASSES.keys()) == expected

    @pytest.mark.asyncio
    async def test_create_agent(self, orchestrator):
        """Create an agent instance of each type."""
        for agent_type in AGENT_CLASSES:
            instance = await orchestrator.create_agent(
                agent_type=agent_type,
                tenant_id="test",
                user_id="test_user",
            )
            assert instance.agent_type == agent_type
            assert instance.tenant_id == "test"
            assert instance.user_id == "test_user"
            assert instance.status == "idle"

    @pytest.mark.asyncio
    async def test_create_unknown_agent_type(self, orchestrator):
        """Creating an unknown agent type raises ValueError."""
        with pytest.raises(ValueError, match="Unknown agent type"):
            await orchestrator.create_agent(
                agent_type="nonexistent",
                tenant_id="test",
                user_id="test_user",
            )

    @pytest.mark.asyncio
    async def test_list_instances(self, orchestrator):
        """List all created instances."""
        await orchestrator.create_agent("research", tenant_id="t1", user_id="u1")
        await orchestrator.create_agent("translation", tenant_id="t2", user_id="u2")

        instances = orchestrator.list_instances()
        assert len(instances) == 2
        types = {inst["agent_type"] for inst in instances}
        assert types == {"research", "translation"}

    @pytest.mark.asyncio
    async def test_remove_agent(self, orchestrator):
        """Remove an agent instance."""
        instance = await orchestrator.create_agent("research", tenant_id="t1", user_id="u1")
        assert orchestrator.get_instance(instance.instance_id) is not None

        await orchestrator.remove_agent(instance.instance_id)
        assert orchestrator.get_instance(instance.instance_id) is None

    @pytest.mark.asyncio
    async def test_get_instance(self, orchestrator):
        """Get a specific instance by ID."""
        instance = await orchestrator.create_agent("research", tenant_id="t1", user_id="u1")
        found = orchestrator.get_instance(instance.instance_id)
        assert found is not None
        assert found.agent_type == "research"

    @pytest.mark.asyncio
    async def test_tools_initialized(self, orchestrator):
        """All tools are initialized."""
        from tools.kb_search import KBSearchTool
        from tools.rbac_check import RBACCheckTool
        from tools.notifications import NotificationsTool
        from tools.document_update import DocumentUpdateTool
        from tools.compliance_check import ComplianceCheckTool
        from tools.document_parse import DocumentParseTool
        from tools.document_reconstruct import DocumentReconstructTool
        from tools.glossary import GlossaryTool

        expected_tools = {
            "kb_search", "rbac_check", "notifications", "document_update",
            "compliance_check", "document_parse", "document_reconstruct", "glossary",
        }
        assert set(orchestrator.tools.keys()) == expected_tools

    @pytest.mark.asyncio
    async def test_execute_tool(self, orchestrator):
        """Execute a tool by name."""
        result = await orchestrator.execute_tool("kb_search", {"query": "test"})
        assert "results" in result or "error" in result