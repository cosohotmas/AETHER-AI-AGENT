<div align="center">

# 🤖 AETHER — Autonomous AI Agent Showcase

**목표를 스스로 분해하고 도구를 실행해 문제를 해결하는 ReAct 자율형 AI 에이전트 아키텍처 쇼케이스 & 인터랙티브 시뮬레이터**

<br />

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.11-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Gemini API](https://img.shields.io/badge/Google_Gemini-4_Hydrogen-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel_%2B_Cron-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)

<br />

### 🌐 Live Demo (Vercel 배포 주소)

👉 **[https://aether-agent-showcase.vercel.app](https://aether-agent-showcase.vercel.app)** *(Vercel 배포 후 본인 프로젝트 도메인으로 업데이트하세요)*

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/aether-agent-showcase&env=GEMINI_API_KEY,SMTP_USER,SMTP_APP_PASSWORD,CRON_SECRET)

</div>

<br />

## 📸 미리보기 (Preview)

| Hero Showcase & Runtime Monitor | ReAct Loop Simulator & Chat Sandbox |
| :---: | :---: |
| ![Aether Hero Preview](./docs/assets/preview-hero.jpg) | ![Aether Simulator & Chat Preview](./docs/assets/preview-simulator.jpg) |

---

## 📑 목차 (Table of Contents)

- [개요 (Overview)](#-개요-overview)
- [핵심 기능 (Key Features)](#-핵심-기능-key-features)
- [시스템 아키텍처 (Architecture)](#-시스템-아키텍처-architecture)
- [기술 스택 (Tech Stack)](#-기술-스택-tech-stack)
- [폴더 구조 (Directory Structure)](#-폴더-구조-directory-structure)
- [로컬 실행 가이드 (Getting Started)](#-로컬-실행-가이드-getting-started)
- [Vercel 배포 가이드 (Deployment)](#-vercel-배포-가이드-deployment)
- [기획 및 기술 문서 (Documentation)](#-기획-및-기술-문서-documentation)

---

## 💡 개요 (Overview)

**AETHER**는 단순한 일회성 질의응답(Stateless Q&A) 챗봇을 넘어, **계획 수립(Planning) → 사고(Thought) → 도구 실행(Action) → 관측(Observation) → 자가 반성(Reflection)**으로 이어지는 **ReAct(Reasoning + Acting)** 자율 루프를 시각적으로 체험하고, **Python FastAPI + Google Gemini + Vercel Cron**을 결합해 **매일 아침 컴활 1급 실기 상시 시험문제 브리핑을 이메일로 자동 발송**하는 풀스택 AI 에이전트 애플리케이션입니다.

| 구분 | 기존 챗봇 (Traditional Chatbot) | Aether AI Agent |
| :--- | :--- | :--- |
| **실행 방식** | 단일 프롬프트 → 단일 텍스트 응답 | 목표 기반 다단계 자율 추론 루프 + 일일 스케줄 자동화 |
| **도구 활용** | 텍스트 생성에 국한 | 파일 시스템, 웹 검색, 이메일 발송(SMTP/Resend), Cron 트리거 |
| **오류 대응** | 할루시네이션 또는 오류 노출 | 실행 결과 관측 및 자가 검증(Self-Reflection) 루프 |
| **확장성** | 단기 컨텍스트 의존 | FastAPI 백엔드 + Vercel Serverless/Cron 기반 확장 |

---

## ✨ 핵심 기능 (Key Features)

### 1. 인터랙티브 ReAct 루프 시뮬레이터 (`AgentSimulator`)
- **3가지 실전 시나리오 프리셋**:
  - `React 자율 개발`: Tailwind v4 기반 토글 스위치 컴포넌트 설계·생성·접근성 자가 검증
  - `Nginx 보안 로그 취약점 분석`: 액세스 로그 역추적, 공격 IP 탐지 및 `iptables` 차단 보고서 생성
  - `경쟁사 시장 조사 및 리포팅`: SaaS 협업 툴(Notion, Jira, Monday.com) 비교 매트릭스 산출
- **커스텀 과제 실행 모드**: 사용자가 직접 목표를 입력하면 동적 ReAct 단계를 생성해 실행 로그를 스트리밍
- **라이브 아티팩트 프리뷰 (`Artifact Tab`)**: 시뮬레이션 종료 후 실제 작동하는 UI 컴포넌트(`InteractiveToggleSandbox`), 보안 리포트, 비교 테이블 결과물 즉시 확인

### 2. 컴활 1급 실기 매일 이메일 브리핑 (`ComhwalMailer` + Python FastAPI + Vercel Cron)
- **일일 상시시험 문제 자동 생성 (`POST /api/comhwal/generate`)**: `gemini-4-hydrogen` 구조화 JSON 출력을 통해 1과목(Excel 배열수식·VBA·피벗) & 2과목(Access 실행 쿼리·SQL·이벤트 프로시저) 실전 문제와 감점 포인트 생성
- **실제 이메일 발송 (`POST /api/comhwal/send`)**: Gmail SMTP(`SMTP_USER` / `SMTP_APP_PASSWORD`) 또는 Resend API(`RESEND_API_KEY`)를 통해 반응형 HTML 메일 즉시 발송
- **매일 오전 08:00 KST 자동 실행 (`GET /api/cron/daily-comhwal`)**: `vercel.json`의 Vercel Cron(`0 23 * * *` UTC)이 매일 정각에 FastAPI 크론 엔드포인트를 호출하여 자동 발송 (`CRON_SECRET` Bearer 토큰 검증 포함)

### 3. 피클 스타일 상품 가격 비교 챗봇 (`ShoppingPriceBot` + `POST /api/shopping/compare`)
- **실시간 Google Search 그라운딩**: `gemini-4-hydrogen` + Google Search 도구를 결합해 쿠팡, 네이버쇼핑, 11번가, G마켓, 공식몰 등의 최신 가격·배송비·카드 혜택을 실시간으로 조회·비교
- **조건 필터 및 후속 대화**: 희망 예산 상한(원), 우선 비교 기준(무료/빠른배송, 공식/정품인증, 카드·적립 혜택) 필터와 문맥 기반 후속 질문 지원
- **검증된 출처 링크**: 검색 그라운딩(`groundingChunks`)에서 추출한 `http`/`https` 외부 링크를 안전하게 검증해 함께 제공

### 4. 실시간 AI 에이전트 샌드박스 대화 (`ChatSandbox`)
- **서버사이드 Gemini 프록시**: API 키 노출 없이 `/api/chat` 엔드포인트에서 안전하게 추론 수행
- **무키(Zero-Key) 오프라인 데모 폴백**: `GEMINI_API_KEY`가 설정되지 않은 환경에서도 키워드 기반 시뮬레이션 응답과 안내 배너를 자동 제공

---

## 🏗 시스템 아키텍처 (Architecture)

```mermaid
flowchart LR
    User["👤 User Browser\n(React 19 + Tailwind v4)"] -->|ReAct Simulator| Sim["⚙️ Client Simulator"]
    User -->|POST /api/chat & /api/comhwal/*| FastAPI["🐍 Python FastAPI\n(api/index.py -> backend/main.py)"]
    Cron["⏰ Vercel Cron\n(매일 08:00 KST)"] -->|GET /api/cron/daily-comhwal\nBearer CRON_SECRET| FastAPI
    FastAPI -->|google-genai SDK| Gemini["✨ Gemini 4 Hydrogen"]
    FastAPI -->|SMTP / Resend API| Mail["📧 Gmail / Resend\n(demo@example.com)"]
```

---

## 🛠 기술 스택 (Tech Stack)

| 영역 | 기술 스택 | 선정 이유 |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6 | 최신 React 컴포넌트 구조 및 빠른 번들링 |
| **Styling & Motion** | Tailwind CSS v4, `motion/react`, `lucide-react` | 유틸리티 기반 디자인 토큰 및 매끄러운 스프링 애니메이션 |
| **Backend (Production)** | **Python 3.11, FastAPI, Pydantic** (`backend/`, `api/index.py`) | Vercel Python Serverless 네이티브 ASGI 백엔드 및 강력한 타입 검증 |
| **Automation & Mail** | **Vercel Cron Jobs**, Python `smtplib` (Gmail SMTP), Resend REST API | 매일 오전 8시(KST) 무중단 자동 문제 생성 및 메일 발송 |
| **AI SDK** | `google-genai` (Python) / `@google/genai` (Preview) — `gemini-4-hydrogen` | 공식 최신 GenAI SDK 기반 구조화 JSON 생성 및 채팅 |

---

## 📂 폴더 구조 (Directory Structure)

```text
.
├── api/
│   └── index.py                 # Vercel Python FastAPI Serverless 엔트리포인트
├── backend/                       # Python FastAPI 백엔드 (모듈형 계층 구조)
│   ├── __init__.py
│   ├── main.py                    # FastAPI 앱 엔트리 및 라우터 마운트 (/api/health)
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── agent.py               # /api/agent/presets, /api/agent/simulate, /api/chat
│   │   ├── comhwal.py             # /api/comhwal/curriculum, /generate, /grade, /send, /cron
│   │   └── shopping.py            # /api/shopping/compare (피클 스타일 상품 가격 비교)
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── models.py              # Pydantic v2 요청/응답 스키마 전체
│   └── services/
│       ├── __init__.py
│       ├── agent_service.py       # ReAct 프리셋 & Gemini 동적 플랜 생성 엔진
│       ├── comhwal_service.py     # 컴활 1급 커리큘럼, 문제 생성, AI 채점, HTML 렌더링
│       ├── email_service.py       # Gmail SMTP / Resend 이메일 발송 & 수신자 가드
│       └── shopping_service.py    # Google Search 그라운딩 기반 상품 가격 비교 서비스
├── docs/                        # 프로젝트 기획 · 요구사항 · 기술 명세 문서
│   ├── assets/
│   │   ├── preview-hero.jpg     # README 프리뷰 이미지 (Hero)
│   │   └── preview-simulator.jpg# README 프리뷰 이미지 (Simulator & Chat)
│   ├── spec/                    # 상세 기술 명세서 (/spec)
│   │   ├── README.md            # 명세 인덱스 및 가이드
│   │   ├── architecture.md      # 시스템 아키텍처 및 ReAct 상태 머신 명세
│   │   ├── api-spec.md          # FastAPI 엔드포인트 및 Cron 보안 명세
│   │   └── ui-spec.md           # 디자인 토큰 및 UI 컴포넌트 명세
│   ├── 기획서.md                 # 서비스 기획서 (배경, 페르소나, 로드맵)
│   └── prd.md                   # Product Requirements Document (기능/비기능 요구사항)
├── src/
│   ├── components/
│   │   ├── Hero.tsx             # 히어로 섹션 및 시스템 런타임 모니터 카드
│   │   ├── Capabilities.tsx     # 4대 핵심 역량 및 Chatbot vs Agent 비교 패널
│   │   ├── AgentSimulator.tsx   # ReAct 루프 시뮬레이터 및 아티팩트 프리뷰
│   │   ├── ComhwalMailer.tsx    # 컴활 1급 실기 데일리 생성/테스트 발송 UI
│   │   ├── ShoppingPriceBot.tsx # 피클 스타일 실시간 상품 가격 비교 챗봇 UI
│   │   ├── ChatSandbox.tsx      # 실시간 Gemini 에이전트 샌드박스 채팅
│   │   └── Footer.tsx           # 브랜드 및 스택 푸터
│   ├── App.tsx                  # 메인 애플리케이션 레이아웃 & 스크롤 내비게이션
│   ├── index.css                # Tailwind CSS v4 및 전역 다크 테마 스타일
│   ├── main.tsx                 # React 엔트리포인트
│   └── types.ts                 # 공유 TypeScript 인터페이스
├── .env.example                 # 환경변수 템플릿
├── AGENTS.md                    # 개인정보 금지 · 보안 · 배포 에이전트 규칙
├── index.html                   # HTML 엔트리 및 SEO/OG 메타데이터
├── metadata.json                # 앱 메타데이터 및 서버사이드 Gemini 권한 선언
├── package.json                 # 프론트엔드 의존성 및 프리뷰 서버 스크립트
├── requirements.txt             # Python FastAPI 및 google-genai 의존성
├── server.ts                    # AI Studio 프리뷰 호환용 로컬 Express+Vite 서버
├── tsconfig.json                # TypeScript 컴파일러 설정
├── vercel.json                  # Vercel Python FastAPI 라우팅 & 일일 Cron 설정
└── vite.config.ts               # Vite 번들러 설정
```

---

## 🚀 로컬 실행 가이드 (Getting Started)

### 1. 사전 요구사항 (Prerequisites)
- **Node.js** `>= 20.x`
- **Python** `>= 3.11` (`uvicorn` 로컬 FastAPI 실행 시)
- [Google AI Studio](https://aistudio.google.com/)에서 발급받은 `GEMINI_API_KEY`

### 2. 설치 및 환경변수 설정

```bash
# 1. 저장소 클론
git clone https://github.com/your-username/aether-agent-showcase.git
cd aether-agent-showcase

# 2. 프론트엔드 & 프리뷰 의존성 설치
npm install

# 3. Python FastAPI 백엔드 의존성 설치
pip install -r requirements.txt

# 4. 환경변수 파일 생성
cp .env.example .env
```

`.env` 파일에 API 키 및 메일 발송 설정을 입력합니다:

```env
GEMINI_API_KEY="your_gemini_api_key"
RECIPIENT_EMAIL="demo@example.com"

# Gmail SMTP 사용 시 (Google 계정 2단계 인증 > 앱 비밀번호 발급)
SMTP_USER="sender-demo@example.com"
SMTP_APP_PASSWORD="your_16_char_app_password"

# 또는 Resend API 사용 시
RESEND_API_KEY=""

# Vercel Cron 보호용 임의 시크릿 문자열
CRON_SECRET="your_random_cron_secret"
```

### 3. 로컬 실행

```bash
# Python FastAPI 백엔드 단독 실행 (http://127.0.0.1:8000)
uvicorn backend.main:app --reload --port 8000

# 프론트엔드 개발 서버 실행 (http://localhost:3000)
npm run dev
```

---

## ▲ Vercel 배포 가이드 (Deployment)

이 프로젝트는 **`vercel.json`**, **`api/index.py`**, **`requirements.txt`** 가 구성되어 있어 GitHub 연동 후 바로 **Python FastAPI + Vercel Cron**으로 배포됩니다.

1. **GitHub Push**
   ```bash
   git add .
   git commit -m "feat: add Python FastAPI Comhwal daily mailer and Vercel Cron"
   git push origin main
   ```
2. **Vercel 프로젝트 임포트**
   - [Vercel Dashboard](https://vercel.com/new)에서 GitHub 저장소를 선택합니다.
   - `vercel.json` 설정에 따라 정적 프론트엔드(`vite build` → `dist`)와 Python FastAPI(`/api/(.*)` → `/api/index.py`)가 함께 배포됩니다.
3. **환경변수 등록 (`Settings → Environment Variables`)**
   - `GEMINI_API_KEY`: Google Gemini API 키
   - `RECIPIENT_EMAIL`: `demo@example.com` *(실제 운영 시 수신 받을 이메일 주소로 변경)*
   - `SMTP_USER` & `SMTP_APP_PASSWORD` (Google 앱 비밀번호) **또는** `RESEND_API_KEY`
   - `CRON_SECRET`: Vercel Cron 인증용 랜덤 시크릿 문자열 (Vercel이 자동으로 `Authorization: Bearer <CRON_SECRET>` 헤더를 포함해 호출)
4. **Cron 동작 확인**
   - Vercel 대시보드 `Settings → Cron Jobs`에서 `/api/cron/daily-comhwal` (`0 23 * * *` UTC = 매일 한국시간 오전 08:00) 스케줄을 확인하고 `Run` 버튼으로 즉시 테스트할 수 있습니다.

---

## 📚 기획 및 기술 문서 (Documentation)

프로젝트의 기획 의도부터 제품 요구사항, 상세 기술 명세까지 `docs/` 폴더에서 확인할 수 있습니다.

- 📄 **[서비스 기획서 (`docs/기획서.md`)](./docs/기획서.md)** — 프로젝트 배경, 타겟 페르소나, 서비스 플로우 및 확장 로드맵
- 📋 **[제품 요구사항 정의서 (`docs/prd.md`)](./docs/prd.md)** — 기능/비기능 요구사항, 데이터 모델 및 엣지 케이스 정책
- 📐 **[기술 명세서 모음 (`docs/spec/`)](./docs/spec/README.md)**
  - [아키텍처 명세 (`docs/spec/architecture.md`)](./docs/spec/architecture.md)
  - [API 명세 (`docs/spec/api-spec.md`)](./docs/spec/api-spec.md)
  - [UI/디자인 시스템 명세 (`docs/spec/ui-spec.md`)](./docs/spec/ui-spec.md)

---

## 📄 License

This project is licensed under the MIT License.
