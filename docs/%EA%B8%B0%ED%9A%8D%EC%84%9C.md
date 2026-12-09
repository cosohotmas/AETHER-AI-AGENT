# 서비스 기획서 — AETHER Autonomous AI Agent Showcase

> **문서 버전**: v1.0  
> **작성일**: 2026-12-09  
> **프로젝트명**: AETHER (AI Agent Showcase & ReAct Loop Simulator)

---

## 1. 기획 배경 및 문제 정의 (Background & Problem Statement)

### 1.1 시장 및 기술 배경
생성형 AI가 단순 텍스트 완성을 넘어 **목표 수립 → 도구 실행 → 결과 검증**을 스스로 반복하는 **자율형 에이전트(Autonomous AI Agent)** 패러다임으로 빠르게 전환되고 있습니다. 그러나 많은 사용자와 이해관계자들은 여전히 "AI 에이전트"를 단순 프롬프트 기반의 챗봇과 동일시합니다.

### 1.2 해결하고자 하는 문제
1. **추상적인 에이전트 개념의 시각화 부재**: ReAct(Reasoning + Acting), Self-Reflection, Tool Execution과 같은 내부 인지 루프가 블랙박스로 남아 있어 직관적 이해가 어렵습니다.
2. **안전하고 즉각적인 체험 환경 부족**: API 키 설정이나 복잡한 로컬 에이전트 프레임워크 설치 없이도 웹 브라우저에서 즉시 에이전트 동작 원리와 실시간 대화를 테스트할 수 있는 쇼케이스가 필요합니다.

---

## 2. 타겟 사용자 및 페르소나 (Target Users)

| 페르소나 | 핵심 니즈 | Aether에서의 경험 |
| :--- | :--- | :--- |
| **프로덕트 엔지니어 / 개발자** | ReAct 루프의 단계별 로그와 도구 호출 구조를 빠르게 파악하고 싶음 | 3종 실전 프리셋(React 개발, Nginx 보안 분석, 시장 조사)의 단계별 터미널 로그 & 최종 아티팩트 확인 |
| **PM / 테크 리더 / 클라이언트** | 챗봇과 AI 에이전트의 구조적 차이를 직관적으로 이해하고 팀/고객에 공유하고 싶음 | Core Architecture 4대 역량 카드 및 `Chatbot vs Aether Agent` 비교 패널 탐색 |
| **AI 입문자 / 체험자** | 별도 설치 없이 실제 AI 에이전트와 질의응답하며 개념을 묻고 싶음 | `Live Interactive Chat` 샌드박스에서 스타터 프롬프트 클릭 한 번으로 즉시 대화 |

---

## 3. 핵심 가치 제안 (Value Proposition)

1. **투명한 인지 루프 시각화 (Transparent Cognitive Loop)**: `Planning → Thought → Action → Observation → Reflection → Done` 6단계 상태 전이를 실시간 로그 스트림과 함께 시각화합니다.
2. **이중 체험 모드 (Simulator + Live AI Sandbox)**: 정교하게 설계된 ReAct 시뮬레이터와 실제 Google Gemini 3.5 Flash 기반 대화형 샌드박스를 단일 화면 흐름(Single-Page Showcase)으로 연결합니다.
3. **무중단 데모 보장 (Zero-Key Graceful Fallback)**: 백엔드 `GEMINI_API_KEY`가 없는 배포/로컬 환경에서도 자동으로 지능형 데모 응답으로 폴백하여 포트폴리오 및 쇼케이스 가용성 100%를 유지합니다.

---

## 4. 서비스 구성 및 유저 저니 (Information Architecture & User Journey)

```text
[1. Hero Section]
  └─ 핵심 메시지 전달 & CTA ("시뮬레이터 시작하기" / "실시간 샌드박스 대화")
        │
        ▼
[2. Capabilities Section]
  └─ 4대 에이전트 역량 (자율 계획 / 도구 실행 / 자가 평가 / 하이브리드 메모리)
  └─ Chatbot vs Aether Agent 패러다임 비교
        │
        ▼
[3. Agent Simulator Section]
  ├─ 좌측: 시나리오 선택 (React 개발 / 보안 로그 분석 / 시장 조사 / 직접 입력)
  └─ 우측: ReAct Loop 모니터링 (인지 단계 카드 + 실시간 로그) ↔ 최종 Artifact 탭 전환
        │
        ▼
[4. Live Chat Sandbox Section]
  ├─ 좌측: 빠른 시작 질문(Quick Starters) 4종
  └─ 우측: Gemini 3.5 Flash 연동 실시간 채팅 (API 키 미설정 시 Demo Mode 배너 안내)
```

---

## 5. 운영 및 배포 전략 (Deployment & Security Strategy)

- **API 키 보안 격리**: `GEMINI_API_KEY`는 클라이언트 번들(`VITE_*`)에 절대 포함하지 않고, 서버사이드(`/api/chat`) 프록시를 통해서만 호출합니다.
- **하이브리드 런타임 지원**: 로컬 및 컨테이너 환경에서는 `Express(server.ts)`, Vercel 배포 환경에서는 `Serverless Function(api/chat.ts)`이 동일한 API 계약으로 동작합니다.

---

## 6. 마일스톤 및 확장 로드맵 (Roadmap)

- **Phase 1 (현재 — v1.0 MVP)**:
  - 다크 엔지니어링 UI/UX 구축
  - ReAct 루프 시뮬레이터 (프리셋 3종 + 커스텀 목표 입력 + 아티팩트 라이브 프리뷰)
  - Gemini 3.5 Flash 기반 실시간 챗 샌드박스 및 오프라인 데모 폴백
  - GitHub + Vercel 원클릭 배포 구조 완비
- **Phase 2 (v1.5 고도화)**:
  - 커스텀 목표 입력 시 실제 Gemini Function Calling(Tool Use)을 연동한 동적 ReAct 스트리밍(SSE) 실행
  - 시뮬레이션 실행 이력 및 대화 세션 영속 저장 (Firestore / LocalStorage 선택 지원)
- **Phase 3 (v2.0 확장)**:
  - 다중 에이전트(Multi-Agent Orchestration) 협업 시각화 모드 추가
  - 사용자 정의 도구(Webhook / REST API) 플러그인 샌드박스 지원
