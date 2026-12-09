# API Specification (Python FastAPI Backend)

## 1. 엔드포인트 개요

- **프로덕션 런타임**: Python 3.11 + FastAPI (`api/index.py` → `backend/main.py`)
- **프리뷰 호환 런타임**: Express (`server.ts`, AI Studio 포트 3000)

| Method | Path | 인증 / 보안 | 설명 |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | 백엔드 상태, 메일/Cron/Gemini 설정 여부(boolean) 조회 |
| `POST` | `/api/chat` | Public | Aether AI 에이전트 실시간 채팅 (`gemini-4-hydrogen` / 데모 폴백) |
| `POST` | `/api/comhwal/generate` | Public | 컴활 1급 실기 상시시험 대비 문제 세트(Excel + Access) JSON 생성 |
| `POST` | `/api/comhwal/send` | Recipient Guard | 생성된 브리핑을 등록된 수신자(`RECIPIENT_EMAIL`)로 즉시 이메일 발송 |
| `GET` | `/api/cron/daily-comhwal` | `CRON_SECRET` Bearer | Vercel Cron(매일 08:00 KST) 자동 생성 및 이메일 발송 |

---

## 2. 주요 엔드포인트 스키마

### 2.1 `POST /api/comhwal/generate`
**Request**
```json
{
  "focus_topic": "배열수식 INDEX/MATCH + 액세스 실행 쿼리"
}
```
**Response (`200 OK`)**
```json
{
  "briefing": {
    "date": "2026-12-09",
    "round_title": "2026-12-09 컴활 1급 실기 상시 핵심 대비",
    "trend_focus": "...",
    "excel_problem": {
      "category": "계산작업 - 배열수식",
      "title": "...",
      "question": "...",
      "formula_or_code": "...",
      "explanation": "..."
    },
    "access_problem": {
      "category": "처리 기능 - 실행 쿼리",
      "title": "...",
      "question": "...",
      "formula_or_code": "...",
      "explanation": "..."
    },
    "quick_tips": ["..."]
  },
  "recipientEmail": "demo@example.com"
}
```

### 2.2 `POST /api/comhwal/send`
- `briefing` 객체를 함께 전달하면 재사용하고, 생략하면 새로 생성한 뒤 이메일 발송합니다.
- **오픈 릴레이 방지 정책**: `RECIPIENT_EMAIL`(데모 기본 `demo@example.com`) 외 다른 주소로 발송 시도 시 `403 Forbidden`을 반환하며, 데모 기본값 상태에서는 실제 메일을 발송하지 않고 `503` 안내를 반환합니다.
- **발송 제공자 우선순위**:
  1. `RESEND_API_KEY` 설정 시 Resend REST API 사용
  2. `SMTP_USER` + `SMTP_APP_PASSWORD` 설정 시 Gmail SMTP(`smtp.gmail.com:465`) 사용
  3. 둘 다 미설정 시 `503 Service Unavailable` 반환

### 2.3 `GET /api/cron/daily-comhwal`
- `vercel.json` 스케줄: `"0 23 * * *"` (UTC 23:00 = **매일 KST 08:00**)
- `CRON_SECRET`이 설정된 경우 `Authorization: Bearer <CRON_SECRET>` 헤더를 상수 시간 비교(`hmac.compare_digest`)로 검증합니다.

### 2.4 `POST /api/chat`
- `message`(필수), `history`(선택, 최근 6개 메시지 사용)를 받아 `gemini-4-hydrogen` 모델로 응답을 생성하며, `GEMINI_API_KEY` 미설정 시 로컬 데모 응답(`isMock: true`)을 반환합니다.
