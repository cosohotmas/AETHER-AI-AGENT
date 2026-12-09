# UI & Design System Specification

## 1. 디자인 철학 (Design Direction)
- **컨셉**: Deep Dark Engineering Console (정밀한 계측 감성과 네온 글로우 포인트가 조화된 단일 뷰 쇼케이스)
- **레이아웃 원칙**: Hero → Capabilities → Interactive Simulator → Live Chat Sandbox → Footer 수직 내러티브 구성

---

## 2. 컬러 팔레트 & 타이포그래피 (`src/index.css`)

| 토큰 / 용도 | 값 / Tailwind 클래스 | 사용처 |
| :--- | :--- | :--- |
| **Background Base** | `#020617` (`bg-slate-950`) | 전체 페이지 배경 및 터미널 내부 배경 |
| **Surface / Card** | `bg-slate-950/60`, `border-slate-900` | 기능 카드, 시뮬레이터 패널, 채팅 프레임 |
| **Primary Accent** | `sky-500` → `indigo-500` 그라데이션 | 주요 CTA 버튼, 진행률 바, 활성 토글 |
| **Secondary Accent** | `indigo-400`, `purple-400`, `emerald-400` | 섹션 라벨, 인지 단계 배지, 성공 상태 |
| **Primary Font** | `"Inter", ui-sans-serif, system-ui` | 본문 및 헤딩 |
| **Monospace Font** | `"JetBrains Mono", ui-monospace` | 터미널 로그, 상태 배지, 시스템 지표 라벨 |

---

## 3. 컴포넌트 구조 및 식별자 규격

| 컴포넌트 | 주요 DOM ID | 핵심 인터랙션 |
| :--- | :--- | :--- |
| `Hero.tsx` | `#hero-badge`, `#hero-title`, `#cta-simulator`, `#cta-chat`, `#hero-preview-frame` | CTA 클릭 시 대상 섹션으로 스무스 스크롤 이동 |
| `Capabilities.tsx` | `#capabilities-section`, `#capability-card-0..3`, `#capabilities-comparison-panel` | 뷰포트 진입 애니메이션(`whileInView`) 및 카드 호버 리프트(`y: -4`) |
| `AgentSimulator.tsx` | `#simulator-section`, `#preset-btn-*`, `#custom-goal-input`, `#btn-run-sim`, `#terminal-logs`, `#artifact-view-container` | 프리셋/커스텀 선택, 루프 재생/중단, `loop` ↔ `artifact` 탭 전환, `InteractiveToggleSandbox` 스위치 조작 |
| `ChatSandbox.tsx` | `#chat-section`, `#api-status-banner`, `#starter-prompt-0..3`, `#chat-messages-stream`, `#chat-input-form` | 빠른 질문 전송, 실시간 메시지 스트림 자동 스크롤, 인라인 마크다운 파싱 |
| `Footer.tsx` | `#footer-section` | 브랜드 요약 및 사용 기술 스택 표시 |

---

## 4. 인라인 마크다운 렌더링 규칙 (`ChatSandbox.tsx`)
보안상 안전한 렌더링을 위해 문자열을 React 노드 배열로 직접 파싱합니다:
- `**텍스트**` → `<strong className="text-white font-semibold">`
- `` `코드` `` → `<code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-sky-400 font-mono">`
- `1. 항목` → 숫자 강조(`text-sky-400 font-mono`)가 포함된 순서 리스트 단락
- `- 항목` / `* 항목` → 인디고 도트(`●`)가 포함된 비순서 리스트 단락
