from typing import Any

from fastapi import APIRouter, HTTPException

from backend.schemas.models import ChatRequest, SimulateAgentRequest
from backend.services.agent_service import get_presets, simulate_react_plan
from backend.services.comhwal_service import generate_chat_reply

router = APIRouter(prefix="/api", tags=["agent"])


@router.get("/agent/presets")
def list_agent_presets() -> dict[str, Any]:
    return {"presets": get_presets()}


@router.post("/agent/simulate")
def simulate_agent_endpoint(payload: SimulateAgentRequest) -> dict[str, Any]:
    try:
        return simulate_react_plan(payload.goal)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"ReAct 시뮬레이션 플랜 생성 중 오류가 발생했습니다: {exc}",
        ) from exc


@router.post("/chat")
def chat_endpoint(payload: ChatRequest) -> dict[str, Any]:
    try:
        history_dicts = [{"role": item.role, "content": item.content} for item in payload.history]
        return generate_chat_reply(payload.message, history_dicts)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Gemini API 호출 중 오류가 발생했습니다: {exc}",
        ) from exc
