import os
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routers.agent import router as agent_router
from backend.routers.comhwal import router as comhwal_router
from backend.routers.shopping import router as shopping_router
from backend.services.email_service import (
    get_allowed_recipient,
    get_email_provider_status,
    mask_email,
)

load_dotenv()

app = FastAPI(
    title="Aether & Comhwal Daily FastAPI Backend",
    version="2.0.0",
    description="Modular Python FastAPI backend for Aether ReAct orchestration, chat, shopping price comparison, and Comhwal Level 1 automation.",
    redirect_slashes=False,
)

allowed_origin = os.getenv("APP_URL", "").strip()
cors_origins = (
    [allowed_origin]
    if allowed_origin and allowed_origin != "MY_APP_URL"
    else ["http://localhost:3000", "http://localhost:5173"]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(agent_router)
app.include_router(comhwal_router)
app.include_router(shopping_router)


@app.get("/api/health")
def health_check() -> dict[str, Any]:
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_configured = bool(gemini_key and gemini_key != "MY_GEMINI_API_KEY")
    email_status = get_email_provider_status()
    cron_configured = bool(os.getenv("CRON_SECRET", "").strip())

    return {
        "status": "ok",
        "backend": "python-fastapi",
        "version": "2.0.0",
        "routers": ["agent", "comhwal", "shopping"],
        "geminiConfigured": gemini_configured,
        "emailConfigured": email_status["configured"],
        "emailProvider": email_status["provider"],
        "cronSecretConfigured": cron_configured,
        "recipientEmail": mask_email(get_allowed_recipient()),
        "scheduleKst": "매일 오전 08:00 (UTC 23:00)",
    }
