# API Specification (Python FastAPI Modular Backend v2.0)

## 1. 엔드포인트 개요

- **프로덕션 런타임**: Python 3.11 + FastAPI (`api/index.py` → `backend/main.py`)
- **라우터 구성**: `backend/routers/agent.py`, `backend/routers/comhwal.py`, `backend/routers/shopping.py`

| Method | Path | 라우터 | 설명 |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/health` | `main.py` | 백엔드 버전, 라우터 목록, 메일/Cron/Gemini 설정 여부 조회 |
| `GET` | `/api/agent/presets` | `agent.py` | ReAct 시뮬레이터 기본 시나리오 프리셋 목록 제공 |
| `POST` | `/api/agent/simulate` | `agent.py` | 커스텀 목표 기반 동적 ReAct 루프 단계 생성 (`gemini-4-hydrogen` / 결정론적 폴백) |
| `POST` | `/api/chat` | `agent.py` | Aether AI 에이전트 실시간 채팅 (`gemini-4-hydrogen` / 데모 폴백) |
| `GET` | `/api/comhwal/curriculum` | `comhwal.py` | 컴활 1급 실기 출제 기준, 과목별 가중치 및 핵심 키워드 카탈로그 |
| `POST` | `/api/comhwal/generate` | `comhwal.py` | 컴활 1급 실기 상시시험 대비 문제 세트(Excel + Access) JSON 생성 |
| `POST` | `/api/comhwal/grade` | `comhwal.py` | 수험생 제출 수식/SQL/VBA 답안 AI 자동 채점(0~100점) 및 감점 요인 피드백 |
| `POST` | `/api/comhwal/send` | `comhwal.py` | 생성된 브리핑을 등록된 수신자(`RECIPIENT_EMAIL`)로 즉시 이메일 발송 |
| `GET` | `/api/cron/daily-comhwal` | `comhwal.py` | Vercel Cron(매일 08:00 KST) 자동 생성 및 이메일 발송 (`CRON_SECRET` Bearer) |
| `POST` | `/api/shopping/compare` | `shopping.py` | Google Search 그라운딩 기반 실시간 상품 가격·배송·혜택 비교 |

---

## 2. 주요 엔드포인트 스키마

### 2.1 `POST /api/agent/simulate`
**Request**
```json
{
  "goal": "우리 서비스에 OAuth 로그인 연동하기"
}
```
**Response (`200 OK`)**
```json
{
  "source": "fastapi-gemini",
  "goal": "우리 서비스에 OAuth 로그인 연동하기",
  "steps": [
    {
      "id": "dyn-1",
      "phase": "planning",
      "message": "...",
      "duration": 800,
      "details": "..."
    }
  ]
}
```

### 2.2 `POST /api/comhwal/grade`
**Request**
```json
{
  "subject": "excel",
  "problem_title": "배열수식을 이용한 부서별 평균 계산",
  "problem_question": "...",
  "reference_answer": "=AVERAGE(IF($B$2:$B$20=\"영업부\", $D$2:$D$20))",
  "user_answer": "=AVERAGE(IF(B2:B20=\"영업부\", D2:D20))"
}
```
**Response (`200 OK`)**
```json
{
  "score": 85,
  "is_pass": true,
  "summary": "배열수식 구조는 정확하나 채우기 핸들 복사 시 절대참조($) 누락 주의가 필요합니다.",
  "deduction_points": ["범위 참조($B$2:$B$20)에 절대참조 미지정"],
  "improved_answer": "=AVERAGE(IF($B$2:$B$20=\"영업부\", $D$2:$D$20))"
}
```

### 2.3 `POST /api/comhwal/send` & `GET /api/cron/daily-comhwal`
- **오픈 릴레이 방지 정책**: `RECIPIENT_EMAIL`(데모 기본 `demo@example.com`) 외 다른 주소로 발송 시도 시 `403 Forbidden`을 반환하며, 데모 기본값 상태에서는 실제 메일을 발송하지 않고 `503` 안내를 반환합니다.
- **Cron 인증**: `vercel.json` 스케줄 `"0 23 * * *"` (UTC 23:00 = 매일 KST 08:00)으로 호출되며, `CRON_SECRET`이 설정된 경우 `Authorization: Bearer <CRON_SECRET>` 헤더를 상수 시간 비교(`hmac.compare_digest`)로 검증합니다.

### 2.4 `POST /api/shopping/compare`
- **Google Search 그라운딩**: `gemini-4-hydrogen` 모델에 `GoogleSearch` 도구를 연결해 실제 쇼핑몰 판매가·배송비·카드 혜택을 조회하고, `grounding_chunks`의 `http`/`https` 검증 URL을 함께 반환합니다.
- **요청 필드**: `query` (1~500자), `budget_krw` (선택, 0 이상 정수), `condition` (선택, 우선 기준), `history` (최근 6턴 문맥).
