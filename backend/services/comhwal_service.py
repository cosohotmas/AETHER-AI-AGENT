import html
import json
import os
from datetime import datetime, timedelta, timezone
from typing import Any

from google.genai import types

from backend.schemas.models import (
    ComhwalBriefing,
    GradeAnswerRequest,
    GradeAnswerResponse,
)
from backend.services.genai_client import (
    get_genai_client,
    raise_friendly_gemini_error,
)

KST = timezone(timedelta(hours=9))
MODEL_NAME = "gemini-4-hydrogen"

COMHWAL_CURRICULUM: dict[str, Any] = {
    "examName": "컴퓨터활용능력 1급 실기 (대한상공회의소 상시시험)",
    "passingCriteria": "1과목(스프레드시트) 70점 이상 AND 2과목(데이터베이스) 70점 이상 (각 100점 만점)",
    "durationMinutes": 90,
    "subjects": [
        {
            "id": "excel",
            "name": "1과목 · 스프레드시트 실무 (Excel)",
            "timeMinutes": 45,
            "sections": [
                {"name": "기본작업", "weight": 15, "keywords": ["고급 필터", "조건부 서식", "외부 데이터"]},
                {"name": "계산작업", "weight": 30, "keywords": ["배열수식", "INDEX/MATCH", "SUMPRODUCT", "사용자 정의 함수(VBA)"]},
                {"name": "분석작업", "weight": 20, "keywords": ["피벗 테이블", "부분합", "데이터 표", "시나리오"]},
                {"name": "기타작업", "weight": 35, "keywords": ["차트", "매크로", "ADO/UserForm 프로시저"]},
            ],
        },
        {
            "id": "access",
            "name": "2과목 · 데이터베이스 실무 (Access)",
            "timeMinutes": 45,
            "sections": [
                {"name": "DB 구축", "weight": 30, "keywords": ["유효성 검사 규칙", "입력 마스크", "조회 속성", "참조 무결성"]},
                {"name": "입력 및 수정", "weight": 25, "keywords": ["하위 폼", "DoCmd", "DLookup", "이벤트 프로시저"]},
                {"name": "조회 및 출력", "weight": 20, "keywords": ["보고서 그룹화", "누적 합계", "요약 옵션"]},
                {"name": "처리 기능", "weight": 25, "keywords": ["실행 쿼리(업데이트/삭제/추가)", "크로스탭", "매개변수 쿼리", "SQL"]},
            ],
        },
    ],
}


def _get_genai_client():
    return get_genai_client(with_user_agent=True)


def get_comhwal_curriculum() -> dict[str, Any]:
    return COMHWAL_CURRICULUM


def generate_chat_reply(message: str, history: list[dict[str, str]] | None = None) -> dict[str, Any]:
    client = _get_genai_client()
    clean_message = message.lower().strip()

    if client is None:
        local_responses = {
            "hello": (
                "안녕하세요! 저는 Python FastAPI 백엔드 기반 지능형 자율 작업 오케스트레이터 **Aether(에더)**입니다. "
                "ReAct 루프 시뮬레이션과 컴활 1급 실기 일일 브리핑·채점 기능을 지원합니다. 무엇을 도와드릴까요?"
            ),
            "agent": (
                "AI 에이전트(Agent)는 단순한 챗봇과 다릅니다. 사용자의 지시를 받으면 목표를 스스로 분석하여 "
                "**계획(Planning)**을 수립하고, 필요한 **도구(Tools)**를 사용하며, 결과를 스스로 검증하여 피드백하는 "
                "**반성(Self-Reflection) 루프**를 자율적으로 수행합니다."
            ),
            "features": (
                "저는 다음과 같은 핵심 역량을 가지고 있습니다:\n\n"
                "1. **Python FastAPI ReAct 엔진**: `/api/agent/simulate`를 통해 목표 기반 추론 단계를 동적으로 생성합니다.\n"
                "2. **컴활 1급 실기 자동화**: 매일 상시 기출 변형 문제를 생성하고 AI 답안 채점(`/api/comhwal/grade`) 및 이메일 발송을 수행합니다.\n"
                "3. **실시간 대화 샌드박스**: Gemini 4 Hydrogen 모델과 연동된 대화를 제공합니다."
            ),
            "tech": (
                "백엔드는 **Python 3.11 + FastAPI + Pydantic v2** 아키텍처(`backend/routers/`, `backend/services/`, `backend/schemas/`)로 구성되어 있으며, "
                "프론트엔드는 **React 19 + TypeScript + Tailwind CSS v4**, 자동 스케줄링은 **Vercel Cron Jobs**로 동작합니다."
            ),
        }

        if any(k in clean_message for k in ("안녕", "반갑", "hello")):
            reply = local_responses["hello"]
        elif any(k in clean_message for k in ("에이전트", "agent", "차이")):
            reply = local_responses["agent"]
        elif any(k in clean_message for k in ("기능", "역량", "할 수")):
            reply = local_responses["features"]
        elif any(k in clean_message for k in ("기술", "스택", "만들")):
            reply = local_responses["tech"]
        else:
            reply = (
                f"**[데모 모드 알림]** 현재 `GEMINI_API_KEY`가 비어 있어 오프라인 대화 모드로 작동 중입니다.\n\n"
                f"**입력하신 질문**: \"{message}\"\n\n"
                "*팁: \"안녕\", \"에이전트\", \"기능\", \"기술 스택\"을 질문해 보세요!*"
            )
        return {"content": reply, "isMock": True}

    system_instruction = (
        "You are Aether, a cutting-edge autonomous AI Agent powered by a Python FastAPI backend. "
        "You are professional, analytical, helpful, and speak in polite, elegant Korean (해요체/하십시오체). "
        "Explain key AI Agent concepts when asked: Planning, Tool usage, ReAct loops, and Memory. "
        "Always structure your answers beautifully using markdown (bullet points, bold text). Keep responses concise and highly actionable."
    )

    recent_history = (history or [])[-6:]
    formatted_history = "\n".join(
        f"{'User' if msg.get('role') == 'user' else 'Aether'}: {msg.get('content', '')}"
        for msg in recent_history
    )
    prompt = f"{formatted_history}\nUser: {message}\nAether:"

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
        ),
    )

    text = response.text or "답변을 생성하지 못했습니다. 다시 시도해 주세요."
    return {"content": text, "isMock": False}


def generate_comhwal_briefing(focus_topic: str | None = None) -> ComhwalBriefing:
    client = _get_genai_client()
    if client is None:
        raise RuntimeError(
            "GEMINI_API_KEY가 설정되지 않아 컴활 1급 실기 문제를 생성할 수 없습니다. "
            "환경변수(GEMINI_API_KEY)를 설정해 주세요."
        )

    today_kst = datetime.now(KST).strftime("%Y-%m-%d")
    weekday_ko = ["월", "화", "수", "목", "금", "토", "일"][datetime.now(KST).weekday()]
    topic_hint = (
        f"오늘의 집중 테마는 '{focus_topic.strip()}' 입니다."
        if focus_topic and focus_topic.strip()
        else "최근 대한상공회의소 컴퓨터활용능력 1급 실기 상시시험 고빈도 출제 유형을 균형 있게 선정하세요."
    )

    system_instruction = (
        "당신은 대한민국 대한상공회의소 '컴퓨터활용능력 1급 실기(상시시험)' 전문 강사입니다. "
        "수험생이 매일 아침 이메일로 받아보고 바로 실전 감각을 익힐 수 있도록 정확하고 실무적인 한국어 시험 브리핑을 작성하세요. "
        "1과목(엑셀: 배열수식, INDEX/MATCH, SUMPRODUCT, 사용자 정의 함수 VBA, 피벗테이블, ADO/UserForm 프로시저 등) 1문제와 "
        "2과목(액세스: 실행 쿼리, 크로스탭/매개변수 쿼리, DLookup/DoCmd 이벤트 프로시저, 보고서 그룹화/요약 등) 1문제를 반드시 포함하세요. "
        "수식/SQL/VBA 코드는 실제 시험에서 채점 기준에 맞게 정확히 작성하고, 감점 주의 포인트를 구체적으로 짚어주세요."
    )

    prompt = (
        f"날짜: {today_kst} ({weekday_ko}요일)\n"
        f"{topic_hint}\n"
        "오늘자 컴활 1급 실기 상시 시험 대비 데일리 문제 세트를 JSON 스키마에 맞춰 생성해 주세요."
    )

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                response_schema=ComhwalBriefing,
            ),
        )
    except Exception as exc:
        raise_friendly_gemini_error(exc, "컴활 1급 실기 문제 생성 중 오류가 발생했습니다")

    raw_text = (response.text or "").strip()
    if not raw_text:
        raise RuntimeError("Gemini API로부터 유효한 응답을 받지 못했습니다.")

    data = json.loads(raw_text)
    data["date"] = today_kst
    return ComhwalBriefing.model_validate(data)


def grade_comhwal_answer(payload: GradeAnswerRequest) -> GradeAnswerResponse:
    client = _get_genai_client()
    if client is None:
        raise RuntimeError(
            "GEMINI_API_KEY가 설정되지 않아 AI 답안 채점을 수행할 수 없습니다. "
            "환경변수(GEMINI_API_KEY)를 설정해 주세요."
        )

    subject_label = "1과목 스프레드시트(Excel)" if payload.subject == "excel" else "2과목 데이터베이스(Access)"
    system_instruction = (
        "당신은 대한상공회의소 컴퓨터활용능력 1급 실기 채점위원입니다. "
        "수험생이 작성한 Excel 수식/VBA 또는 Access SQL/식/프로시저 답안을 모범 답안과 비교하여 엄격하게 채점하세요. "
        "절대/상대 참조($), 괄호 짝, 함수 인수 순서, 문자열 따옴표(\"), 세미콜론/VBA 구문 오류 등 실기 감점 요인을 정확히 지적하고 "
        "0~100점 점수와 합격 기준(70점 이상) 여부를 JSON으로 반환하세요."
    )

    prompt = (
        f"[과목] {subject_label}\n"
        f"[문제 제목] {payload.problem_title}\n"
        f"[문제 지문]\n{payload.problem_question}\n\n"
        f"[모범 답안]\n{payload.reference_answer}\n\n"
        f"[수험생 제출 답안]\n{payload.user_answer}\n"
    )

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                response_schema=GradeAnswerResponse,
            ),
        )
    except Exception as exc:
        raise_friendly_gemini_error(exc, "답안 채점 중 오류가 발생했습니다")

    raw_text = (response.text or "").strip()
    if not raw_text:
        raise RuntimeError("채점 결과를 생성하지 못했습니다.")

    return GradeAnswerResponse.model_validate(json.loads(raw_text))


def render_briefing_html(briefing: ComhwalBriefing) -> str:
    esc = html.escape
    tips_html = "".join(
        f"<li style='margin-bottom:6px;color:#cbd5e1;'>{esc(tip)}</li>"
        for tip in briefing.quick_tips
    )

    return f"""<!DOCTYPE html>
<html lang="ko">
<head><meta charset="UTF-8"><title>{esc(briefing.round_title)}</title></head>
<body style="margin:0;padding:24px;background-color:#020617;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:680px;margin:0 auto;background-color:#0f172a;border:1px solid #1e293b;border-radius:16px;padding:28px;">
    <p style="margin:0 0 8px 0;font-size:12px;color:#38bdf8;font-weight:700;letter-spacing:0.08em;">DAILY COMHWAL LV.1 PRACTICAL BRIEFING</p>
    <h1 style="margin:0 0 12px 0;font-size:22px;color:#ffffff;">{esc(briefing.round_title)}</h1>
    <p style="margin:0 0 20px 0;font-size:13px;color:#94a3b8;">발행일: {esc(briefing.date)} (KST)</p>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:16px;margin-bottom:20px;">
      <p style="margin:0 0 6px 0;font-size:12px;color:#818cf8;font-weight:700;">최근 상시시험 핵심 트렌드</p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#e2e8f0;">{esc(briefing.trend_focus)}</p>
    </div>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:18px;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:12px;color:#34d399;font-weight:700;">1과목 · 스프레드시트 (Excel) | {esc(briefing.excel_problem.category)}</p>
      <h2 style="margin:0 0 10px 0;font-size:16px;color:#ffffff;">{esc(briefing.excel_problem.title)}</h2>
      <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#cbd5e1;white-space:pre-line;">{esc(briefing.excel_problem.question)}</p>
      <pre style="margin:0 0 12px 0;padding:12px;background-color:#0f172a;border:1px solid #334155;border-radius:8px;color:#38bdf8;font-size:13px;overflow-x:auto;white-space:pre-wrap;">{esc(briefing.excel_problem.formula_or_code)}</pre>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;"><strong style="color:#f8fafc;">해설 & 감점 포인트:</strong> {esc(briefing.excel_problem.explanation)}</p>
    </div>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:18px;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:12px;color:#c084fc;font-weight:700;">2과목 · 데이터베이스 (Access) | {esc(briefing.access_problem.category)}</p>
      <h2 style="margin:0 0 10px 0;font-size:16px;color:#ffffff;">{esc(briefing.access_problem.title)}</h2>
      <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#cbd5e1;white-space:pre-line;">{esc(briefing.access_problem.question)}</p>
      <pre style="margin:0 0 12px 0;padding:12px;background-color:#0f172a;border:1px solid #334155;border-radius:8px;color:#c084fc;font-size:13px;overflow-x:auto;white-space:pre-wrap;">{esc(briefing.access_problem.formula_or_code)}</pre>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;"><strong style="color:#f8fafc;">해설 & 감점 포인트:</strong> {esc(briefing.access_problem.explanation)}</p>
    </div>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:16px;">
      <p style="margin:0 0 8px 0;font-size:12px;color:#fbbf24;font-weight:700;">시험장 직전 체크리스트</p>
      <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6;">{tips_html}</ul>
    </div>
  </div>
</body>
</html>"""


def render_briefing_text(briefing: ComhwalBriefing) -> str:
    tips_text = "\n".join(f"- {tip}" for tip in briefing.quick_tips)
    return (
        f"[{briefing.round_title}] ({briefing.date})\n\n"
        f"■ 최근 상시시험 핵심 트렌드\n{briefing.trend_focus}\n\n"
        f"■ 1과목 Excel ({briefing.excel_problem.category}): {briefing.excel_problem.title}\n"
        f"{briefing.excel_problem.question}\n"
        f"[정답 수식/코드]\n{briefing.excel_problem.formula_or_code}\n"
        f"[해설] {briefing.excel_problem.explanation}\n\n"
        f"■ 2과목 Access ({briefing.access_problem.category}): {briefing.access_problem.title}\n"
        f"{briefing.access_problem.question}\n"
        f"[정답 SQL/코드]\n{briefing.access_problem.formula_or_code}\n"
        f"[해설] {briefing.access_problem.explanation}\n\n"
        f"■ 체크리스트\n{tips_text}\n"
    )
