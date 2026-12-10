import hmac
import os
from typing import Any

from fastapi import APIRouter, Header, HTTPException

from backend.schemas.models import (
    GenerateComhwalRequest,
    GradeAnswerRequest,
    SendComhwalRequest,
)
from backend.services.comhwal_service import (
    generate_comhwal_briefing,
    get_comhwal_curriculum,
    grade_comhwal_answer,
    render_briefing_html,
    render_briefing_text,
)
from backend.services.email_service import (
    get_allowed_recipient,
    mask_email,
    send_email_message,
)
from backend.services.genai_client import GeminiServiceError

router = APIRouter(prefix="/api", tags=["comhwal"])


@router.get("/comhwal/curriculum")
def comhwal_curriculum_endpoint() -> dict[str, Any]:
    return get_comhwal_curriculum()


@router.post("/comhwal/generate")
def generate_comhwal_endpoint(payload: GenerateComhwalRequest | None = None) -> dict[str, Any]:
    try:
        topic = payload.focus_topic if payload else None
        briefing = generate_comhwal_briefing(topic)
        return {
            "briefing": briefing.model_dump(),
            "recipientEmail": mask_email(get_allowed_recipient()),
        }
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"컴활 1급 실기 문제 생성 중 오류가 발생했습니다: {exc}",
        ) from exc


@router.post("/comhwal/grade")
def grade_comhwal_endpoint(payload: GradeAnswerRequest) -> dict[str, Any]:
    try:
        result = grade_comhwal_answer(payload)
        return result.model_dump()
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"답안 채점 중 오류가 발생했습니다: {exc}",
        ) from exc


@router.post("/comhwal/send")
def send_comhwal_endpoint(payload: SendComhwalRequest | None = None) -> dict[str, Any]:
    try:
        briefing = (
            payload.briefing
            if payload and payload.briefing
            else generate_comhwal_briefing(payload.focus_topic if payload else None)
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
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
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


@router.get("/cron/daily-comhwal")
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
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"일일 자동 발송 작업 중 오류가 발생했습니다: {exc}",
        ) from exc
