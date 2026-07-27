"""Tests for the translation agent and glossary tool."""

import os
import json
import tempfile
import pytest

from tools.glossary import GlossaryTool
from agents.translation import TranslationAgent, TRANSLATION_SYSTEM_PROMPT


class TestGlossaryTool:
    """Test the glossary lookup functionality."""

    @pytest.fixture
    def glossary_dir(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            yield tmpdir

    @pytest.fixture
    def glossary(self, glossary_dir):
        return GlossaryTool(glossary_dir)

    @pytest.mark.asyncio
    async def test_lookup_exact_en_to_fr(self, glossary):
        """Look up an English term and get the Canadian French translation."""
        result = await glossary.execute(term="email", direction="en_to_fr")
        assert result["match_type"] == "exact"
        assert result["translation"] == "courriel"

    @pytest.mark.asyncio
    async def test_lookup_case_insensitive(self, glossary):
        """Glossary lookup should be case-insensitive."""
        result = await glossary.execute(term="Email", direction="en_to_fr")
        assert result["match_type"] == "exact"
        assert result["translation"] == "courriel"

    @pytest.mark.asyncio
    async def test_lookup_fr_to_en(self, glossary):
        """Reverse lookup: French to English."""
        result = await glossary.execute(term="courriel", direction="fr_to_en")
        assert result["match_type"] == "exact"
        assert result["translation"] == "email"

    @pytest.mark.asyncio
    async def test_lookup_unknown_term(self, glossary):
        """Unknown terms should return no translation with a helpful message."""
        result = await glossary.execute(term="quantum_computing")
        assert result["match_type"] == "none"
        assert result["translation"] is None

    @pytest.mark.asyncio
    async def test_tenant_specific_glossary(self, glossary, glossary_dir):
        """Tenant-specific glossaries should override defaults."""
        # Create a tenant-specific glossary
        tenant_glossary = {
            "tenant_id": "acme_corp",
            "language_pair": "en-fr-CA",
            "entries": [
                {"en": "AcmeOS", "fr": "AcmeOS", "context": "Product name — do not translate"},
                {"en": "widget", "fr": "widget", "context": "Acme uses the English term"},
            ],
        }
        filepath = os.path.join(glossary_dir, "acme_corp.json")
        with open(filepath, "w") as f:
            json.dump(tenant_glossary, f)

        result = await glossary.execute(term="AcmeOS", tenant_id="acme_corp", direction="en_to_fr")
        assert result["match_type"] == "exact"
        assert result["translation"] == "AcmeOS"

    @pytest.mark.asyncio
    async def test_default_glossary_created(self, glossary, glossary_dir):
        """Default glossary should be auto-created on first access."""
        default_path = os.path.join(glossary_dir, "default.json")
        assert not os.path.exists(default_path)

        await glossary.execute(term="email")

        assert os.path.exists(default_path)
        with open(default_path, "r") as f:
            data = json.load(f)
        assert data["language_pair"] == "en-fr-CA"
        assert len(data["entries"]) > 0


class TestTranslationAgent:
    """Test the translation agent configuration."""

    def test_agent_type(self):
        assert TranslationAgent.agent_type == "translation"

    def test_system_prompt_contains_key_info(self):
        prompt = TranslationAgent.get_system_prompt(None, "default", "user")
        assert "Canadian French" in prompt or "fr-CA" in prompt
        assert "glossary" in prompt.lower() or "terminology" in prompt.lower()

    def test_tool_definitions(self):
        proxy = AsyncMock()
        tools = {}
        config = AgentConfig()
        agent = TranslationAgent(proxy=proxy, tools=tools, config=config)
        tool_defs = agent.get_tool_definitions()
        tool_names = [t["function"]["name"] for t in tool_defs]
        assert "glossary" in tool_names
        assert "document_parse" in tool_names
        assert "document_reconstruct" in tool_names


# Import for the TranslationAgent test
from unittest.mock import AsyncMock
from config import AgentConfig