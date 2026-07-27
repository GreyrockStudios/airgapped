"""AirGapped AI Service — FastAPI application entry point."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_config
from api.chat import router as chat_router
from api.agents import router as agents_router
from api.health import router as health_router
from ollama_proxy import OllamaProxy
from agent_orchestrator import AgentOrchestrator
from scheduler import TaskScheduler

logger = logging.getLogger(__name__)

# Global singletons
orchestrator: AgentOrchestrator | None = None
scheduler: TaskScheduler | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize services on startup, tear down on shutdown."""
    global orchestrator, scheduler

    cfg = get_config()
    proxy = OllamaProxy(cfg.ollama)
    orchestrator = AgentOrchestrator(cfg, proxy)
    await orchestrator.start()

    scheduler = TaskScheduler(cfg.scheduler, orchestrator)
    if cfg.scheduler.enabled:
        scheduler.start()

    # Store references on app.state for dependency injection
    app.state.orchestrator = orchestrator
    app.state.proxy = proxy
    app.state.scheduler = scheduler
    app.state.config = cfg

    logger.info("AirGapped AI service started - Ollama at %s", cfg.ollama.base_url)
    yield

    # Shutdown
    if scheduler:
        scheduler.shutdown()
    if orchestrator:
        await orchestrator.shutdown()
    logger.info("AirGapped AI service stopped")


app = FastAPI(
    title="AirGapped AI Service",
    description="Ollama proxy + agent runtime for air-gapped deployments",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_config().server.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router, prefix="/api/v1", tags=["chat"])
app.include_router(agents_router, prefix="/api/v1", tags=["agents"])
app.include_router(health_router, tags=["health"])


if __name__ == "__main__":
    import uvicorn

    cfg = get_config()
    uvicorn.run(
        "main:app",
        host=cfg.server.host,
        port=cfg.server.port,
        workers=cfg.server.workers,
        log_level=cfg.server.log_level,
    )