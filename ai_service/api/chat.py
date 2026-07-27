"""Chat endpoints — REST and WebSocket for real-time chat streaming."""

import json
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field

from config import ServiceConfig, get_config

logger = logging.getLogger(__name__)
router = APIRouter()


# ------------------------------------------------------------------ #
#  Request/Response Models
# ------------------------------------------------------------------ #

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="User message")
    agent_type: str = Field(default="research", description="Type of agent to use")
    model: Optional[str] = Field(None, description="Ollama model override")
    tenant_id: str = Field(default="default", description="Tenant ID")
    user_id: str = Field(default="anonymous", description="User ID")
    stream: bool = Field(default=False, description="Stream response via SSE")


class ChatResponse(BaseModel):
    response: str
    instance_id: str
    agent_type: str
    model: str
    tool_calls_made: int = 0
    truncated: bool = False


class CreateInstanceRequest(BaseModel):
    agent_type: str = Field(..., description="Type of agent to create")
    tenant_id: str = Field(default="default", description="Tenant ID")
    user_id: str = Field(default="anonymous", description="User ID")
    model: Optional[str] = Field(None, description="Ollama model override")


class CreateInstanceResponse(BaseModel):
    instance_id: str
    agent_type: str
    tenant_id: str
    user_id: str


# ------------------------------------------------------------------ #
#  Dependency injection
# ------------------------------------------------------------------ #

def get_orchestrator():
    """Get the agent orchestrator from app state."""
    from main import orchestrator
    if orchestrator is None:
        raise HTTPException(status_code=503, detail="Service not initialized")
    return orchestrator


# ------------------------------------------------------------------ #
#  REST Endpoints
# ------------------------------------------------------------------ #

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a message and get a response from an agent.

    Creates a temporary agent instance, processes the message, and returns
    the result. For long-running conversations, create an instance first
    and use the instance-specific endpoint.
    """
    orch = get_orchestrator()

    # Create a temporary agent instance
    try:
        instance = await orch.create_agent(
            agent_type=request.agent_type,
            tenant_id=request.tenant_id,
            user_id=request.user_id,
            model=request.model,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    try:
        result = await orch.chat(
            instance_id=instance.instance_id,
            message=request.message,
            stream=False,
        )
        return ChatResponse(
            response=result.get("response", ""),
            instance_id=instance.instance_id,
            agent_type=request.agent_type,
            model=result.get("model", request.model or "unknown"),
            tool_calls_made=result.get("tool_calls_made", 0),
            truncated=result.get("truncated", False),
        )
    except Exception as exc:
        logger.error("Chat request failed: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc))
    finally:
        await orch.remove_agent(instance.instance_id)


@router.post("/chat/create-instance", response_model=CreateInstanceResponse)
async def create_instance(request: CreateInstanceRequest):
    """Create a persistent agent instance for multi-turn conversations."""
    orch = get_orchestrator()

    try:
        instance = await orch.create_agent(
            agent_type=request.agent_type,
            tenant_id=request.tenant_id,
            user_id=request.user_id,
            model=request.model,
        )
        return CreateInstanceResponse(
            instance_id=instance.instance_id,
            agent_type=request.agent_type,
            tenant_id=request.tenant_id,
            user_id=request.user_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@router.post("/chat/{instance_id}", response_model=ChatResponse)
async def chat_with_instance(instance_id: str, request: ChatRequest):
    """Send a message to an existing agent instance."""
    orch = get_orchestrator()

    instance = orch.get_instance(instance_id)
    if not instance:
        raise HTTPException(status_code=404, detail=f"Instance {instance_id} not found")

    try:
        result = await orch.chat(
            instance_id=instance_id,
            message=request.message,
            stream=False,
        )
        return ChatResponse(
            response=result.get("response", ""),
            instance_id=instance_id,
            agent_type=instance.agent_type,
            model=result.get("model", request.model or "unknown"),
            tool_calls_made=result.get("tool_calls_made", 0),
            truncated=result.get("truncated", False),
        )
    except Exception as exc:
        logger.error("Chat with instance %s failed: %s", instance_id, exc)
        raise HTTPException(status_code=500, detail=str(exc))


# ------------------------------------------------------------------ #
#  WebSocket Endpoint
# ------------------------------------------------------------------ #

@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    """WebSocket endpoint for real-time chat streaming.

    Protocol:
    - Client sends: {"message": "...", "agent_type": "research", "tenant_id": "default", "user_id": "anon"}
    - Server streams: {"type": "content", "content": "..."} or {"type": "done", "model": "..."}
    """
    await websocket.accept()
    orch = get_orchestrator()

    instance = None
    try:
        while True:
            data = await websocket.receive_json()
            message = data.get("message", "")
            agent_type = data.get("agent_type", "research")
            tenant_id = data.get("tenant_id", "default")
            user_id = data.get("user_id", "anonymous")

            if not message:
                await websocket.send_json({"type": "error", "message": "Empty message"})
                continue

            # Create instance if needed
            if not instance:
                try:
                    instance = await orch.create_agent(
                        agent_type=agent_type,
                        tenant_id=tenant_id,
                        user_id=user_id,
                    )
                except Exception as exc:
                    await websocket.send_json({"type": "error", "message": str(exc)})
                    continue

            # Stream the response
            try:
                stream_iter = await orch.chat(
                    instance_id=instance.instance_id,
                    message=message,
                    stream=True,
                )
                async for chunk in stream_iter:
                    try:
                        parsed = json.loads(chunk) if isinstance(chunk, str) else chunk
                        await websocket.send_json(parsed)
                    except (json.JSONDecodeError, TypeError):
                        await websocket.send_json({"type": "content", "content": str(chunk)})
            except Exception as exc:
                logger.error("WebSocket streaming error: %s", exc)
                await websocket.send_json({"type": "error", "message": str(exc)})

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    finally:
        if instance:
            await orch.remove_agent(instance.instance_id)