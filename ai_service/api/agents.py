"""Agent management endpoints — create, list, and manage agent instances."""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)
router = APIRouter()


def get_orchestrator():
    from main import orchestrator
    if orchestrator is None:
        raise HTTPException(status_code=503, detail="Service not initialized")
    return orchestrator


# ------------------------------------------------------------------ #
#  Models
# ------------------------------------------------------------------ #

class CreateAgentRequest(BaseModel):
    agent_type: str = Field(..., description="Type of agent to create")
    tenant_id: str = Field(default="default", description="Tenant ID")
    user_id: str = Field(default="anonymous", description="User ID")
    model: Optional[str] = Field(None, description="Ollama model override")


class AgentInstanceResponse(BaseModel):
    instance_id: str
    agent_type: str
    tenant_id: str
    user_id: str
    status: str
    created_at: str
    last_active: str


class AgentTypeResponse(BaseModel):
    agent_types: list[dict]


# ------------------------------------------------------------------ #
#  Endpoints
# ------------------------------------------------------------------ #

@router.get("/agents/types", response_model=AgentTypeResponse)
async def list_agent_types():
    """List all available agent types and their descriptions."""
    from agent_orchestrator import AGENT_CLASSES
    types = [
        {"type": name, "description": cls.description}
        for name, cls in AGENT_CLASSES.items()
    ]
    return AgentTypeResponse(agent_types=types)


@router.post("/agents", response_model=AgentInstanceResponse)
async def create_agent(request: CreateAgentRequest):
    """Create a new agent instance."""
    orch = get_orchestrator()
    try:
        instance = await orch.create_agent(
            agent_type=request.agent_type,
            tenant_id=request.tenant_id,
            user_id=request.user_id,
            model=request.model,
        )
        return AgentInstanceResponse(
            instance_id=instance.instance_id,
            agent_type=instance.agent_type,
            tenant_id=instance.tenant_id,
            user_id=instance.user_id,
            status=instance.status,
            created_at=instance.created_at.isoformat(),
            last_active=instance.last_active.isoformat(),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@router.get("/agents", response_model=list[AgentInstanceResponse])
async def list_agents():
    """List all active agent instances."""
    orch = get_orchestrator()
    instances = orch.list_instances()
    return [AgentInstanceResponse(**inst) for inst in instances]


@router.get("/agents/{instance_id}", response_model=AgentInstanceResponse)
async def get_agent(instance_id: str):
    """Get details of a specific agent instance."""
    orch = get_orchestrator()
    instance = orch.get_instance(instance_id)
    if not instance:
        raise HTTPException(status_code=404, detail=f"Instance {instance_id} not found")
    return AgentInstanceResponse(
        instance_id=instance.instance_id,
        agent_type=instance.agent_type,
        tenant_id=instance.tenant_id,
        user_id=instance.user_id,
        status=instance.status,
        created_at=instance.created_at.isoformat(),
        last_active=instance.last_active.isoformat(),
    )


@router.delete("/agents/{instance_id}")
async def delete_agent(instance_id: str):
    """Remove an agent instance."""
    orch = get_orchestrator()
    instance = orch.get_instance(instance_id)
    if not instance:
        raise HTTPException(status_code=404, detail=f"Instance {instance_id} not found")
    await orch.remove_agent(instance_id)
    return {"status": "deleted", "instance_id": instance_id}