"""Ollama proxy — forwards chat requests to Ollama API with streaming support."""

import json
import logging
from typing import AsyncIterator

import httpx

from config import OllamaConfig

logger = logging.getLogger(__name__)


class OllamaProxy:
    """Simple proxy to Ollama API with streaming, system prompts, and model selection."""

    def __init__(self, config: OllamaConfig):
        self.config = config
        self._client: httpx.AsyncClient | None = None

    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            self._client = httpx.AsyncClient(
                base_url=self.config.base_url,
                timeout=httpx.Timeout(self.config.request_timeout, connect=10.0),
            )
        return self._client

    async def close(self):
        if self._client and not self._client.is_closed:
            await self._client.aclose()
            self._client = None

    async def chat(
        self,
        messages: list[dict],
        model: str | None = None,
        temperature: float | None = None,
        system_prompt: str | None = None,
        tools: list[dict] | None = None,
        stream: bool = False,
    ) -> dict | AsyncIterator:
        """Send a chat request to Ollama."""
        model = model or self.config.default_model
        payload: dict = {
            "model": model,
            "messages": self._build_messages(messages, system_prompt),
            "stream": stream,
            "options": {},
        }
        if temperature is not None:
            payload["options"]["temperature"] = temperature
        if tools:
            payload["tools"] = tools

        client = await self._get_client()

        if stream:
            return self._stream_chat(client, payload)

        for attempt in range(self.config.max_retries):
            try:
                resp = await client.post("/api/chat", json=payload)
                resp.raise_for_status()
                return resp.json()
            except httpx.HTTPStatusError as exc:
                logger.warning("Ollama chat error (attempt %d): %s", attempt + 1, exc)
                if attempt == self.config.max_retries - 1:
                    raise
            except httpx.ConnectError:
                logger.error("Cannot connect to Ollama at %s", self.config.base_url)
                raise

        raise RuntimeError("Unreachable")

    async def _stream_chat(self, client: httpx.AsyncClient, payload: dict) -> AsyncIterator:
        """Yield newline-delimited JSON chunks from Ollama streaming."""
        async with client.stream("POST", "/api/chat", json=payload) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if line.strip():
                    yield line

    async def generate(
        self,
        prompt: str,
        model: str | None = None,
        system_prompt: str | None = None,
        temperature: float | None = None,
        stream: bool = False,
    ) -> dict | AsyncIterator:
        """Send a generate request to Ollama."""
        model = model or self.config.default_model
        payload: dict = {
            "model": model,
            "prompt": prompt,
            "stream": stream,
            "options": {},
        }
        if system_prompt:
            payload["system"] = system_prompt
        if temperature is not None:
            payload["options"]["temperature"] = temperature

        client = await self._get_client()

        if stream:
            return self._stream_generate(client, payload)

        for attempt in range(self.config.max_retries):
            try:
                resp = await client.post("/api/generate", json=payload)
                resp.raise_for_status()
                return resp.json()
            except httpx.HTTPStatusError as exc:
                logger.warning("Ollama generate error (attempt %d): %s", attempt + 1, exc)
                if attempt == self.config.max_retries - 1:
                    raise

        raise RuntimeError("Unreachable")

    async def _stream_generate(self, client: httpx.AsyncClient, payload: dict) -> AsyncIterator:
        async with client.stream("POST", "/api/generate", json=payload) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if line.strip():
                    yield line

    async def list_models(self) -> list[dict]:
        """List available Ollama models."""
        client = await self._get_client()
        resp = await client.get("/api/tags")
        resp.raise_for_status()
        data = resp.json()
        return data.get("models", [])

    async def health_check(self) -> dict:
        """Check Ollama connectivity and return status."""
        try:
            models = await self.list_models()
            return {
                "status": "healthy",
                "ollama_url": self.config.base_url,
                "models_available": len(models),
                "default_model": self.config.default_model,
            }
        except Exception as exc:
            return {
                "status": "unhealthy",
                "ollama_url": self.config.base_url,
                "error": str(exc),
            }

    @staticmethod
    def _build_messages(messages: list[dict], system_prompt: str | None = None) -> list[dict]:
        """Prepend system prompt if provided."""
        result = []
        if system_prompt:
            result.append({"role": "system", "content": system_prompt})
        result.extend(messages)
        return result