# PRD (Product Requirements Document) — AETHER AI Agent Showcase

| 항목 | 내용 |
| :--- | :--- |
| **제품명** | AETHER — Autonomous AI Agent Showcase |
| **문서 버전** | v1.0 |
| **최종 수정일** | 2026-12-09 |
| **대상 플랫폼** | Web (Desktop / Tablet / Mobile Responsive SPA + Serverless API) |

---

## 1. 제품 목적 및 성공 지표 (Goals & Success Metrics)

### 1.1 제품 목적
사용자가 자율형 AI 에이전트(Aether)의 핵심 아키텍처와 ReAct 추론 루프를 직접 시뮬레이션하고, 서버사이드 Gemini API 기반 에이전트와 실시간 대화할 수 있는 인터랙티브 쇼케이스를 제공합니다.

### 1.2 핵심 성공 지표 (KPI)
- **시뮬레이터 완주율**: 시뮬레이션 시작 후 최종 `Artifact` 탭 도달 비율 ≥ 85%
- **API 안전성 및 가용성**: 키 미설정 환경 포함 `/api/chat` 정상 응답률 100% (데모 폴백 포함)
- **초기 인터랙션 응답성**: UI 전환 및 시뮬레이터 반응 지연 `< 100ms`, 첫 페이지 빌드 번들 경량화 유지

---

## 2. 기능 요구사항 (Functional Requirements)

### FR-01. Hero & Smooth Navigation (`src/components/Hero.tsx`, `src/App.tsx`)
- **FR-01.1**: 서비스 정체성("스스로 생각하고 행동하는 자율형 AI 에이전트, AETHER") 및 기술 배지를 최상단에 노출한다.
- **FR-01.2**: "시뮬레이터 시작하기" 버튼 클릭 시 `AgentSimulator` 섹션으로 부드럽게 스크롤(`scrollIntoView({ behavior: "smooth" })`)한다.
- **FR-01.3**: "실시간 샌드박스 대화" 버튼 클릭 시 `ChatSandbox` 섹션으로 부드럽게 스크롤한다.
- **FR-01.4**: `system_runtime_monitor_v1.4` 장식 프레임을 통해 에이전트의 Decision Core, Integrations, Convergence Speed 지표를 시각적으로 요약한다.

### FR-02. Core Capabilities & Paradigm Comparison (`src/components/Capabilities.tsx`)
- **FR-02.1**: 4대 핵심 역량 카드(자율적 계획 수립, 도구 호출 및 실행, 자가 평가 및 오류 정정, 장단기 메모리 아키텍처)를 그리드 레이아웃으로 제공한다.
- **FR-02.2**: 각 카드 하단에 `HOW IT WORKS` 세부 메커니즘 설명을 포함한다.
- **FR-02.3**: 하단 비교 패널에서 기존 `Chatbot(Stateless Q&A)`과 `Aether Agent(Stateful Loops)`의 구조적 차이를 대비하여 보여준다.

### FR-03. ReAct Loop Simulator (`src/components/AgentSimulator.tsx`)
- **FR-03.1 (프리셋 선택)**: 아래 3가지 사전 정의 시나리오 중 1개를 선택할 수 있어야 한다.
  1. `preset-react`: React 자율 개발 (`Toggle.tsx` 생성 및 접근성 검증)
  2. `preset-security`: Nginx 보안 로그 취약점 분석 (침해 탐지 및 `iptables` 차단 가이드)
  3. `preset-market`: 경쟁사 시장 조사 및 리포팅 (Notion vs Jira vs Monday.com 비교표)
- **FR-03.2 (커스텀 과제 입력)**: 체크박스 활성화 시 사용자가 직접 과제(Objective)를 입력해 동적 ReAct 단계를 실행할 수 있어야 한다.
- **FR-03.3 (실행 제어)**: "자율 실행 루프 작동" 클릭 시 단계별 `duration`에 따라 순차 진행하며, 실행 중에는 "중단 및 리셋" 버튼으로 전환된다.
- **FR-03.4 (루프 모니터링 UI)**:
  - 좌측 `COGNITIVE PHASE`: 현재 단계 배지(`planning`, `thought`, `action`, `observation`, `reflection`, `done`), 진행 번호(`Step N of M`), 상세 설명 및 진행률 바(%) 표시
  - 우측 `RUNTIME LOGGER STREAM`: 단계별 색상 구분 로그 출력 및 자동 스크롤
- **FR-03.5 (최종 아티팩트 뷰)**: 시뮬레이션 완료 시 자동으로 `최종 획득물 (Artifact)` 탭으로 전환되어 결과물(인터랙티브 토글 스위치 데모 / 보안 보고서 / 마크다운 비교 테이블 / 커스텀 리포트)을 렌더링한다.

### FR-04. Live AI Chat Sandbox (`src/components/ChatSandbox.tsx`)
- **FR-04.1 (빠른 시작 질문)**: 좌측 사이드바에 4개의 스타터 프롬프트(`에이전트란?`, `지원 역량`, `기술 스택`, `메모리 구조`)를 제공하며, 클릭 시 즉시 전송한다.
- **FR-04.2 (실시간 AI 연동)**: `POST /api/chat` 호출을 통해 최근 6개 대화 히스토리와 사용자 메시지를 전달하고, 서버사이드 `gemini-4-hydrogen` 응답을 수신한다.
- **FR-04.3 (무키 데모 폴백 및 상태 표시)**: 서버가 `isMock: true`를 반환하거나 네트워크 장애 시 데모 모드 배너(`DEMO MODE`)와 안내 문구를 표시하고 오프라인 폴백 응답을 제공한다.
- **FR-04.4 (안전한 마크다운 렌더링)**: `dangerouslySetInnerHTML`을 사용하지 않고 React JSX 파서를 통해 `**굵게**`, `` `인라인 코드` ``, 순서/비순서 리스트를 안전하게 렌더링한다.

### FR-05. 컴활 1급 실기 매일 이메일 브리핑 (`ComhwalMailer.tsx` + `backend/main.py`)
- **FR-05.1 (FastAPI 백엔드 & Vercel Cron)**: Python FastAPI 기반 `/api/comhwal/generate`, `/api/comhwal/send`, `/api/cron/daily-comhwal` 엔드포인트를 제공하고, Vercel Cron(`0 23 * * *` UTC = 매일 오전 08:00 KST)으로 자동 실행한다.
- **FR-05.2 (실전 문제 세트 생성)**: 1과목(Excel) 1문제 + 2과목(Access) 1문제 + 감점 포인트 해설 + 시험장 체크리스트 3종을 구조화 JSON으로 생성한다.
- **FR-05.3 (이메일 발송 및 보안 가드)**: Gmail SMTP 또는 Resend API로 HTML/텍스트 메일을 발송하며, `RECIPIENT_EMAIL`(데모 기본 `demo@example.com`) 외 임의 주소 발송을 차단한다.

### FR-06. 피클 스타일 상품 가격 비교 챗봇 (`ShoppingPriceBot.tsx` + `backend/routers/shopping.py`)
- **FR-06.1 (실시간 검색 그라운딩)**: `POST /api/shopping/compare`를 통해 Gemini 4 Hydrogen + Google Search 도구로 쇼핑몰별 가격·배송비·카드 혜택을 실시간 조회한다.
- **FR-06.2 (예산·조건 필터 & 후속 대화)**: 희망 예산 상한(`budget_krw`), 우선 비교 기준(`condition`), 최근 대화 문맥(`history`)을 반영해 최적 추천 판매처(`best_pick`)와 비교 표를 렌더링한다.
- **FR-06.3 (안전한 외부 링크 검증)**: 반환되는 모든 판매처 및 검색 출처 URL은 `http:`/`https:` 스킴만 허용하고 `target="_blank" rel="noopener noreferrer"`로 연다.

---

## 3. 비기능 요구사항 (Non-Functional Requirements)

| 분류 | 요구사항 | 구현 기준 |
| :--- | :--- | :--- |
| **보안 (Security)** | API 키 서버사이드 격리 | `GEMINI_API_KEY`는 `server.ts` / `api/chat.ts`에서만 참조하며 클라이언트 번들에 미포함 |
| **XSS 방어** | Raw HTML 바인딩 금지 | 사용자 및 AI 출력 텍스트는 React Virtual DOM 이스케이핑을 거쳐 렌더링 |
| **반응형 (Responsive)** | 모바일~데스크톱 대응 | Tailwind CSS 브레이크포인트(`sm`, `md`, `lg`) 기반 1단/2단/12컬럼 그리드 |
| **접근성 (A11y)** | 시맨틱 태그 및 ARIA 준수 | `role="switch"`, `aria-checked`, 버튼 `disabled` 상태 명확화 |
| **호환성 (Deploy)** | 로컬 & Vercel 동시 지원 | Express(`server.ts`) 및 Vercel Serverless(`api/chat.ts`) 이중 지원 |

---

## 4. 핵심 데이터 모델 (`src/types.ts`)

```typescript
export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isMock?: boolean;
}

export interface AgentStep {
  id: string;
  phase: "planning" | "thought" | "action" | "observation" | "reflection" | "done";
  message: string;
  duration: number;
  details?: string;
}

export interface AgentTaskPreset {
  id: string;
  title: string;
  description: string;
  objective: string;
  steps: AgentStep[];
}
```

---

## 5. 엣지 케이스 및 예외 처리 정책 (Edge Cases)

1. **커스텀 과제 미입력 상태로 실행 시도**: `isCustom && !customGoal.trim()` 조건일 때 실행 버튼 비활성화(`disabled`).
2. **시뮬레이션 진행 중 프리셋 변경 방지**: `isPlaying === true` 상태에서 프리셋 버튼, 체크박스, 입력 필드를 잠금 처리하여 상태 충돌 차단.
3. **빈 채팅 메시지 전송 방지**: `!inputValue.trim() || isLoading` 조건에서 전송 버튼 비활성화 및 중복 요청 차단.
4. **`GEMINI_API_KEY` 누락 또는 유효하지 않음**: 에러 페이지 대신 `isMock: true` 응답과 데모 안내 배너를 반환하여 사용자 체험 연속성 보장.
