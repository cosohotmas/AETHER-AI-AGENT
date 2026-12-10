# System Architecture Specification

## 1. 하이브리드 런타임 아키텍처 (Python FastAPI + AI Studio Preview)

AETHER는 **Vercel 프로덕션 환경의 Python FastAPI 서버리스 백엔드**와 **AI Studio/로컬 Node 프리뷰 환경**을 모두 지원합니다.

```text
+-----------------------------------------------------------------------+
|                           Client SPA (React 19)                       |
| Hero -> Capabilities -> AgentSimulator -> ComhwalMailer -> ShoppingBot |
+-----------------------------------+-----------------------------------+
                                    | /api/*
                   +----------------+----------------+
                   |                                 |
                   v                                 v
+---------------------------------+   +---------------------------------+
|   Vercel Production (FastAPI)   |   |  AI Studio Preview Runtime      |
|   api/index.py -> backend/      |   |  server.ts (Express + Vite)     |
|   + Vercel Cron (0 23 * * * UTC)|   |                                 |
+----------------+----------------+   +----------------+----------------+
                 |                                     |
                 +------------------+------------------+
                                    |
          +-------------------------+-------------------------+
          |                                                   |
          v                                                   v
+---------------------------+                     +---------------------------+
| Google Gemini 4 Hydrogen  |                     | Outbound Mail Service     |
| (google-genai / @google)  |                     | (Gmail SMTP / Resend API) |
+---------------------------+                     +---------------------------+
```

### 1.1 런타임별 동작 비교

| 항목 | Vercel 프로덕션 (Python FastAPI) | 로컬 FastAPI 단독 실행 | AI Studio 프리뷰 (`npm run dev`) |
| :--- | :--- | :--- | :--- |
| **진입점** | `api/index.py` → `backend/main.py` | `uvicorn backend.main:app` | `server.ts` (`tsx`) |
| **정적 에셋** | Vercel CDN (`vite build` → `dist`) | Vite Dev Server | Vite Dev Middleware |
| **일일 스케줄러** | `vercel.json` `crons` (`0 23 * * *`) | 외부 Cron / 수동 호출 | `GET /api/cron/daily-comhwal` |
| **이메일 전송** | Python `smtplib` / `urllib` (Resend) | Python `smtplib` / `urllib` | `nodemailer` / `fetch` (Resend) |

---

## 2. ReAct Simulator 상태 머신 명세

`AgentSimulator.tsx`는 클라이언트 측 비동기 상태 루프를 통해 6단계 에이전트 인지 과정을 재현합니다.

```text
IDLE (currentStepIndex = -1)
  │
  ▼ [자율 실행 루프 작동 클릭]
PLANNING ──► THOUGHT ──► ACTION ──► OBSERVATION ──► REFLECTION ──► DONE ──► Artifact Tab
```

---

## 3. 보안 설계 원칙

1. **서버사이드 시크릿 격리**: `GEMINI_API_KEY`, `SMTP_APP_PASSWORD`, `RESEND_API_KEY`, `CRON_SECRET`은 서버 환경변수로만 관리하며 클라이언트 번들에 절대 노출하지 않습니다.
2. **오픈 릴레이 차단**: 메일 발송 엔드포인트는 `RECIPIENT_EMAIL`(데모 기본 `demo@example.com`) 외 임의 주소 발송을 `403`으로 차단하며, 데모 주소 상태에서는 실제 외부 발송을 차단합니다.
3. **Cron 인증**: `CRON_SECRET` 검증 시 타이밍 공격을 방지하는 `hmac.compare_digest` / `crypto.timingSafeEqual`을 사용합니다.
4. **HTML 인젝션 방지**: 이메일 HTML 생성 시 모든 동적 텍스트에 `html.escape`를 적용하고, 웹 UI에서는 `dangerouslySetInnerHTML` 없이 React JSX로 직접 렌더링합니다.
