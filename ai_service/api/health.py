"""Health check endpoints — service and Ollama connectivity."""

import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Request

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health")
async def health_check(request: Request):
    """Health check endpoint. Tests Ollama connectivity and returns service status."""
    proxy = request.app.state.proxy
    config = request.app.state.config
    scheduler = request.app.state.scheduler

    # Check Ollama
    ollama_status = await proxy.health_check()

    # Check scheduler
    scheduler_jobs = scheduler.get_jobs() if scheduler else []

    overall = "healthy" if ollama_status.get("status") == "healthy" else "degraded"

    return {
        "status": overall,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "service": "airgapped-ai",
        "version": "1.0.0",
        "ollama": ollama_status,
        "scheduler": {
            "enabled": config.scheduler.enabled,
            "jobs": scheduler_jobs,
        },
        "agents": {
            "active_instances": len(request.app.state.orchestrator.instances),
            "max_instances": config.agent.max_concurrent_agents,
        },
    }


@router.get("/health/ollama")
async def ollama_health(request: Request):
    """Detailed Ollama health check including available models."""
    proxy = request.app.state.proxy
    status = await proxy.health_check()
    if status["status"] == "healthy":
        models = await proxy.list_models()
        status["models"] = [
            {"name": m.get("name"), "size": m.get("size"), "details": m.get("details", {})}
            for m in models
        ]
    return status


@router.get("/health/ready")
async def readiness_check(request: Request):
    """Readiness check — returns 200 only if the service is ready to accept requests."""
    proxy = request.app.state.proxy
    ollama_status = await proxy.health_check()

    if ollama_status.get("status") != "healthy":
        return {"status": "not_ready", "reason": "Ollama not available", "ollama": ollama_status}

    return {"status": "ready"}