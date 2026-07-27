"""Tests for the Ollama proxy module."""

import json
import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from ollama_proxy import OllamaProxy
from config import OllamaConfig


@pytest.fixture
def config():
    return OllamaConfig(base_url="http://localhost:11434", default_model="llama3.1:8b")


@pytest.fixture
def proxy(config):
    return OllamaProxy(config)


class TestOllamaProxy:
    """Test Ollama proxy functionality."""

    def test_build_messages_no_system(self):
        messages = [{"role": "user", "content": "Hello"}]
        result = OllamaProxy._build_messages(messages)
        assert result == messages

    def test_build_messages_with_system(self):
        messages = [{"role": "user", "content": "Hello"}]
        result = OllamaProxy._build_messages(messages, system_prompt="You are helpful.")
        assert result[0] == {"role": "system", "content": "You are helpful."}
        assert result[1] == {"role": "user", "content": "Hello"}

    def test_build_messages_empty(self):
        result = OllamaProxy._build_messages([])
        assert result == []

    @pytest.mark.asyncio
    async def test_health_check_success(self, proxy):
        mock_response = MagicMock()
        mock_response.json.return_value = {"models": [{"name": "llama3.1:8b"}]}
        mock_response.raise_for_status = MagicMock()

        with patch.object(proxy, "_get_client") as mock_client:
            client = AsyncMock()
            client.get = AsyncMock(return_value=mock_response)
            mock_client.return_value = client

            # Reset client so it's re-fetched
            proxy._client = None
            status = await proxy.health_check()

        assert status["status"] == "healthy"
        assert status["ollama_url"] == "http://localhost:11434"

    @pytest.mark.asyncio
    async def test_health_check_failure(self, proxy):
        with patch.object(proxy, "_get_client") as mock_client:
            client = AsyncMock()
            client.get = AsyncMock(side_effect=Exception("Connection refused"))
            mock_client.return_value = client

            proxy._client = None
            status = await proxy.health_check()

        assert status["status"] == "unhealthy"
        assert "Connection refused" in status["error"]

    def test_extract_tool_calls_with_calls(self):
        response = {
            "message": {
                "tool_calls": [
                    {"function": {"name": "kb_search", "arguments": {"query": "test"}}}
                ],
                "content": "",
            }
        }
        calls = OllamaProxy._extract_tool_calls(response)
        assert len(calls) == 1
        assert calls[0]["name"] == "kb_search"
        assert calls[0]["arguments"] == {"query": "test"}

    def test_extract_tool_calls_empty(self):
        response = {"message": {"content": "No tools needed"}}
        calls = OllamaProxy._extract_tool_calls(response)
        assert len(calls) == 0

    def test_extract_content(self):
        response = {"message": {"content": "Hello world"}}
        content = OllamaProxy._extract_content(response)
        assert content == "Hello world"

    def test_extract_content_empty(self):
        response = {"message": {}}
        content = OllamaProxy._extract_content(response)
        assert content == ""