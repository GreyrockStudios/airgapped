"""BaseAgent — foundation class with tool use, memory, and per-tenant context."""

import json
import logging
import uuid
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any, AsyncIterator

from config import AgentConfig
from ollama_proxy import OllamaProxy
from memory.tenant_context import TenantContextManager
from memory.conversation import ConversationManager

logger = logging.getLogger(__name__)


class BaseAgent(ABC):
    """Base class for all AI agents.

    Provides:
    - Tool use via Ollama function calling
    - Conversation memory per session
    - Per-tenant context injection
    - Streaming support
    - Tool call loop with max iterations
    """

    agent_type: str = "base"
    description: str = "Base agent"

    def __init__(
        self,
        proxy: OllamaProxy,
        tools: dict[str, Any],
        config: AgentConfig,
        model: str | None = None,
        tenant_ctx_mgr: TenantContextManager | None = None,
        conversation_mgr: ConversationManager | None = None,
    ):
        self.proxy = proxy
        self.available_tools = tools
        self.config = config
        self.model = model
        self.tenant_ctx_mgr = tenant_ctx_mgr
        self.conversation_mgr = conversation_mgr
        self.session_id = str(uuid.uuid4())

    @abstractmethod
    def get_system_prompt(self, tenant_id: str, user_id: str) -> str:
        """Return the system prompt for this agent."""
        ...

    @abstractmethod
    def get_tool_definitions(self) -> list[dict]:
        """Return Ollama function-calling tool definitions this agent can use."""
        ...

    async def chat(
        self,
        message: str,
        tenant_id: str = "default",
        user_id: str = "anonymous",
    ) -> dict:
        """Send a message through the full tool-use loop and return final response."""
        system_prompt = self.get_system_prompt(tenant_id, user_id)
        tool_defs = self.get_tool_definitions()

        conversation = await self._load_conversation(tenant_id, user_id)
        conversation.append({"role": "user", "content": message})
        await self._save_conversation(tenant_id, user_id, conversation)

        messages = [{"role": "system", "content": system_prompt}] + conversation
        iterations = 0

        while iterations < self.config.max_tool_iterations:
            iterations += 1

            response = await self.proxy.chat(
                messages=messages,
                model=self.model,
                temperature=self.config.default_temperature,
                tools=tool_defs if tool_defs else None,
                stream=False,
            )

            tool_calls = self._extract_tool_calls(response)

            if not tool_calls:
                assistant_content = self._extract_content(response)
                conversation.append({"role": "assistant", "content": assistant_content})
                conversation = self._trim_conversation(conversation)
                await self._save_conversation(tenant_id, user_id, conversation)
                return {
                    "response": assistant_content,
                    "tool_calls_made": iterations - 1,
                    "model": response.get("model", self.model or "unknown"),
                }

            assistant_message = self._build_assistant_message(response, tool_calls)
            messages.append(assistant_message)
            conversation.append(assistant_message)

            for tool_call in tool_calls:
                tool_result = await self._execute_tool_call(tool_call)
                result_message = {
                    "role": "tool",
                    "name": tool_call["name"],
                    "content": json.dumps(tool_result) if isinstance(tool_result, dict) else str(tool_result),
                }
                messages.append(result_message)
                conversation.append(result_message)

        assistant_content = self._extract_content(response) if response else "Unable to complete within tool-use iteration limit."
        return {
            "response": assistant_content,
            "tool_calls_made": iterations,
            "model": response.get("model", self.model or "unknown") if response else "unknown",
            "truncated": True,
        }

    async def chat_stream(
        self,
        message: str,
        tenant_id: str = "default",
        user_id: str = "anonymous",
    ) -> AsyncIterator[str]:
        """Stream a chat response (without tool calls)."""
        system_prompt = self.get_system_prompt(tenant_id, user_id)
        conversation = await self._load_conversation(tenant_id, user_id)
        conversation.append({"role": "user", "content": message})
        await self._save_conversation(tenant_id, user_id, conversation)

        messages = [{"role": "system", "content": system_prompt}] + conversation

        stream_iter = await self.proxy.chat(
            messages=messages,
            model=self.model,
            temperature=self.config.default_temperature,
            stream=True,
        )

        full_response = []
        async for chunk_str in stream_iter:
            try:
                chunk = json.loads(chunk_str)
                content = chunk.get("message", {}).get("content", "")
                if content:
                    full_response.append(content)
                    yield json.dumps({"type": "content", "content": content})
                if chunk.get("done", False):
                    conversation.append({"role": "assistant", "content": "".join(full_response)})
                    conversation = self._trim_conversation(conversation)
                    await self._save_conversation(tenant_id, user_id, conversation)
                    yield json.dumps({"type": "done", "model": chunk.get("model", "")})
            except json.JSONDecodeError:
                continue

    @staticmethod
    def _extract_tool_calls(response: dict) -> list[dict]:
        """Extract tool calls from an Ollama response."""
        message = response.get("message", {})
        tool_calls = message.get("tool_calls", [])
        result = []
        for tc in tool_calls:
            func = tc.get("function", {})
            result.append({
                "name": func.get("name", ""),
                "arguments": func.get("arguments", {}),
            })
        return result

    @staticmethod
    def _extract_content(response: dict) -> str:
        """Extract text content from an Ollama response."""
        message = response.get("message", {})
        return message.get("content", "")

    @staticmethod
    def _build_assistant_message(response: dict, tool_calls: list[dict]) -> dict:
        """Build the assistant message including tool calls for conversation history."""
        message = response.get("message", {})
        msg: dict = {"role": "assistant"}
        if message.get("content"):
            msg["content"] = message["content"]
        if tool_calls:
            msg["tool_calls"] = response.get("message", {}).get("tool_calls", [])
        return msg

    async def _execute_tool_call(self, tool_call: dict) -> Any:
        """Execute a single tool call and return the result."""
        tool_name = tool_call["name"]
        arguments = tool_call.get("arguments", {})

        logger.info("Executing tool: %s with args: %s", tool_name, json.dumps(arguments)[:200])

        tool = self.available_tools.get(tool_name)
        if not tool:
            return {"error": f"Unknown tool: {tool_name}"}

        try:
            result = await tool.execute(**arguments)
            return result
        except Exception as exc:
            logger.error("Tool %s execution failed: %s", tool_name, exc)
            return {"error": f"Tool execution failed: {str(exc)}"}

    async def _load_conversation(self, tenant_id: str, user_id: str) -> list[dict]:
        """Load conversation history."""
        if not self.conversation_mgr:
            return []
        return await self.conversation_mgr.load(self.session_id, tenant_id, user_id)

    async def _save_conversation(self, tenant_id: str, user_id: str, messages: list[dict]):
        """Save conversation history."""
        if not self.conversation_mgr:
            return
        await self.conversation_mgr.save(self.session_id, tenant_id, user_id, messages)

    def _trim_conversation(self, messages: list[dict]) -> list[dict]:
        """Trim conversation to max context length."""
        if len(messages) <= self.config.max_context_messages:
            return messages
        system_msgs = [m for m in messages if m.get("role") == "system"]
        other_msgs = [m for m in messages if m.get("role") != "system"]
        keep = other_msgs[-(self.config.max_context_messages - len(system_msgs)):]
        return system_msgs + keep

    async def _get_tenant_context(self, tenant_id: str) -> dict | None:
        """Load per-tenant context."""
        if not self.tenant_ctx_mgr:
            return None
        return await self.tenant_ctx_mgr.get(tenant_id)