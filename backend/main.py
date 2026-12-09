import hmac
import os
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.services.comhwal_service import (
    ComhwalBriefing,
    generate_chat_reply,
    generate_comhwal_briefing,
    render_briefing_html,
    render_briefing_text,
)
from backend.services.email_service import (
    get_allowed_recipient,
    get_email_provider_status,
    send_email_message,
)

load_dotenv()

app = FastAPI(
    title="Aether & Comhwal Daily FastAPI Backend",
    version="1.0.0",
    description="Python FastAPI backend for Aether AI chat and daily Comhwal Level 1 practical exam email briefings.",
)

allowed_origin = os.getenv("APP_URL", "").strip()
cors_origins = [allowed_origin] if allowed_origin and allowed_origin != "MY_APP_URL" else [
    "http://localhost:3000",
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class ChatHistoryItem(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    history: list[ChatHistoryItem] = Field(default_factory=list)


class GenerateComhwalRequest(BaseModel):
    focus_topic: str | None = None


class SendComhwalRequest(BaseModel):
    recipient: str | None = None
    focus_topic: str | None = None
    briefing: ComhwalBriefing | None = None


@app.get("/api/health")
def health_check() -> dict[str, Any]:
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_configured = bool(gemini_key and gemini_key != "MY_GEMINI_API_KEY")
    email_status = get_email_provider_status()
    cron_configured = bool(os.getenv("CRON_SECRET", "").strip())

    return {
        "status": "ok",
        "backend": "python-fastapi",
        "geminiConfigured": gemini_configured,
        "emailConfigured": email_status["configured"],
        "emailProvider": email_status["provider"],
        "cronSecretConfigured": cron_configured,
        "recipientEmail": get_allowed_recipient(),
        "scheduleKst": "매일 오전 08:00 (UTC 23:00)",
    }


@app.post("/api/chat")
def chat_endpoint(payload: ChatRequest) -> dict[str, Any]:
    try:
        history_dicts = [{"role": item.role, "content": item.content} for item in payload.history]
        return generate_chat_reply(payload.message, history_dicts)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Gemini API 호출 중 오류가 발생했습니다: {exc}",
        ) from exc


@app.post("/api/comhwal/generate")
def generate_comhwal_endpoint(payload: GenerateComhwalRequest | None = None) -> dict[str, Any]:
    try:
        topic = payload.focus_topic if payload else None
        briefing = generate_comhwal_briefing(topic)
        return {
            "briefing": briefing.model_dump(),
            "recipientEmail": get_allowed_recipient(),
        }
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"컴활 1급 실기 문제 생성 중 오류가 발생했습니다: {exc}",
        ) from exc


@app.post("/api/comhwal/send")
def send_comhwal_endpoint(payload: SendComhwalRequest | None = None) -> dict[str, Any]:
    try:
        briefing = payload.briefing if payload and payload.briefing else generate_comhwal_briefing(
            payload.focus_topic if payload else None
        )
        subject = f"[컴활 1급 실기 데일리] {briefing.round_title}"
        html_body = render_briefing_html(briefing)
        text_body = render_briefing_text(briefing)

        result = send_email_message(
            subject=subject,
            html_body=html_body,
            text_body=text_body,
            recipient=payload.recipient if payload else None,
        )
        return {
            "sent": True,
            "subject": subject,
            "briefing": briefing.model_dump(),
            **result,
        }
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"이메일 발송 중 오류가 발생했습니다: {exc}",
        ) from exc


@app.get("/api/cron/daily-comhwal")
def daily_comhwal_cron(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    cron_secret = os.getenv("CRON_SECRET", "").strip()
    if cron_secret:
        expected = f"Bearer {cron_secret}"
        if not authorization or not hmac.compare_digest(authorization, expected):
            raise HTTPException(status_code=401, detail="Unauthorized cron invocation")

    try:
        briefing = generate_comhwal_briefing()
        subject = f"[컴활 1급 실기 데일리] {briefing.round_title}"
        result = send_email_message(
            subject=subject,
            html_body=render_briefing_html(briefing),
            text_body=render_briefing_text(briefing),
        )
        return {
            "ok": True,
            "date": briefing.date,
            "subject": subject,
            **result,
        }
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"일일 자동 발송 작업 중 오류가 발생했습니다: {exc}",
        ) from exc
