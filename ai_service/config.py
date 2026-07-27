"""Environment-based configuration for the AirGapped AI service."""

import os
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class OllamaConfig:
    base_url: str = "http://localhost:11434"
    default_model: str = "llama3.1:8b"
    request_timeout: float = 120.0
    max_retries: int = 3
    retry_delay: float = 2.0


@dataclass
class ServerConfig:
    host: str = "0.0.0.0"
    port: int = 8001
    workers: int = 1
    log_level: str = "info"
    cors_origins: list = field(default_factory=lambda: ["*"])


@dataclass
class AgentConfig:
    max_concurrent_agents: int = 10
    default_temperature: float = 0.7
    max_context_messages: int = 50
    tool_call_timeout: float = 30.0
    max_tool_iterations: int = 10


@dataclass
class SchedulerConfig:
    enabled: bool = True
    compliance_audit_cron: str = "0 2 * * *"
    knowledge_organize_cron: str = "0 3 * * *"
    proactive_check_interval_minutes: int = 30


@dataclass
class MemoryConfig:
    max_conversation_turns: int = 100
    conversation_ttl_hours: int = 168  # 7 days
    tenant_context_cache_ttl: int = 300  # 5 minutes


@dataclass
class TranslationConfig:
    glossary_dir: str = "/data/airgapped/ai_service/glossaries"
    default_source_lang: str = "en"
    default_target_lang: str = "fr-CA"
    preserve_formatting: bool = True


@dataclass
class ServiceConfig:
    ollama: OllamaConfig = field(default_factory=OllamaConfig)
    server: ServerConfig = field(default_factory=ServerConfig)
    agent: AgentConfig = field(default_factory=AgentConfig)
    scheduler: SchedulerConfig = field(default_factory=SchedulerConfig)
    memory: MemoryConfig = field(default_factory=MemoryConfig)
    translation: TranslationConfig = field(default_factory=TranslationConfig)


def load_config() -> ServiceConfig:
    """Load configuration from environment variables."""
    config = ServiceConfig()

    # Ollama
    config.ollama.base_url = os.getenv("OLLAMA_BASE_URL", config.ollama.base_url)
    config.ollama.default_model = os.getenv("OLLAMA_DEFAULT_MODEL", config.ollama.default_model)
    config.ollama.request_timeout = float(os.getenv("OLLAMA_REQUEST_TIMEOUT", config.ollama.request_timeout))
    config.ollama.max_retries = int(os.getenv("OLLAMA_MAX_RETRIES", config.ollama.max_retries))

    # Server
    config.server.host = os.getenv("SERVER_HOST", config.server.host)
    config.server.port = int(os.getenv("SERVER_PORT", config.server.port))
    config.server.workers = int(os.getenv("SERVER_WORKERS", config.server.workers))
    config.server.log_level = os.getenv("SERVER_LOG_LEVEL", config.server.log_level)
    cors_raw = os.getenv("CORS_ORIGINS", "")
    if cors_raw:
        config.server.cors_origins = [o.strip() for o in cors_raw.split(",") if o.strip()]

    # Agent
    config.agent.max_concurrent_agents = int(os.getenv("AGENT_MAX_CONCURRENT", config.agent.max_concurrent_agents))
    config.agent.default_temperature = float(os.getenv("AGENT_DEFAULT_TEMPERATURE", config.agent.default_temperature))
    config.agent.max_context_messages = int(os.getenv("AGENT_MAX_CONTEXT_MESSAGES", config.agent.max_context_messages))

    # Translation
    config.translation.glossary_dir = os.getenv("GLOSSARY_DIR", config.translation.glossary_dir)

    return config


# Global config singleton
_config: Optional[ServiceConfig] = None


def get_config() -> ServiceConfig:
    global _config
    if _config is None:
        _config = load_config()
    return _config