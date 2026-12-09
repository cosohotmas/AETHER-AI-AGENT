import json
import os
from typing import Any

from google import genai
from google.genai import types
from pydantic import BaseModel

from backend.schemas.models import AgentStepSchema, AgentTaskPresetSchema

MODEL_NAME = "gemini-4-hydrogen"


class DynamicReActPlan(BaseModel):
    steps: list[AgentStepSchema]


AGENT_PRESETS: list[AgentTaskPresetSchema] = [
    AgentTaskPresetSchema(
        id="preset-react",
        title="React 자율 개발",
        description="Tailwind v4 기반 반응형 슬라이더 토글 개발",
        objective="프로젝트를 분석하여 세련된 디자인의 UI 토글 스위치 컴포넌트를 설계하고 생성하세요.",
        steps=[
            AgentStepSchema(
                id="step-1",
                phase="planning",
                message="에이전트 제어 코어 부팅 완료. 'React 토글스위치 개발' 과업 분석 중...",
                duration=800,
                details="목표: 세련된 다크/라이트 테마에 부합하는 CSS 전환 애니메이션 슬라이더 개발.",
            ),
            AgentStepSchema(
                id="step-2",
                phase="thought",
                message="로컬 퍼블릭 인덱스 및 스타일 라이브러리 검증 단계 진입.",
                duration=1000,
                details="생각: 'Tailwind v4가 올바르게 탑재되었는지 확인하기 위해 글로벌 CSS 설정 파일을 조회해야 한다.'",
            ),
            AgentStepSchema(
                id="step-3",
                phase="action",
                message="도구 실행: read_file('./src/index.css')",
                duration=1200,
                details="도구 호출: fs_manager.read_file_content({ path: './src/index.css' })",
            ),
            AgentStepSchema(
                id="step-4",
                phase="observation",
                message="도구 실행 결과 관측: @import 'tailwindcss' 탑재 확인 완료.",
                duration=900,
                details="관측값: Tailwind CSS v4가 올바르게 세팅되어 있고, custom font --font-sans가 매핑되어 있음.",
            ),
            AgentStepSchema(
                id="step-5",
                phase="thought",
                message="컴포넌트 설계 개시. Motion 스프링 애니메이션을 결합하여 매끄러운 트랙 전환 구현 결정.",
                duration=1100,
                details="생각: 'React 19에서 동작하며 props로 상태와 라벨을 핸들링할 수 있는 온오프 스위치 소스코드를 작성해야 한다.'",
            ),
            AgentStepSchema(
                id="step-6",
                phase="action",
                message="도구 실행: create_file('./src/components/Toggle.tsx')",
                duration=1500,
                details="도구 호출: fs_manager.create_file_node({ path: './src/components/Toggle.tsx', content: '...' })",
            ),
            AgentStepSchema(
                id="step-7",
                phase="observation",
                message="파일 작성 성공: ./src/components/Toggle.tsx 저장소 캐시에 동기화됨.",
                duration=800,
                details="관측값: 24라인의 TypeScript 기반 React 컴포넌트 코드가 템플릿 검증을 통과함.",
            ),
            AgentStepSchema(
                id="step-8",
                phase="reflection",
                message="자가 검증 루프: 컴포넌트 접근성 및 리렌더링 부하 비판적 평가.",
                duration=1200,
                details="비판단: '현재 구현은 label/role 속성이 보완되어야 함. role=\"switch\" 및 aria-checked 속성을 주입해 보완 완료.'",
            ),
            AgentStepSchema(
                id="step-9",
                phase="done",
                message="모든 검증 테스트 패스. 최종 컴포넌트 배포 완료.",
                duration=1000,
                details="결과: 빌드 성공. 가상 DOM 검증기 결과: 0 warning, 100% test success.",
            ),
        ],
    ),
    AgentTaskPresetSchema(
        id="preset-security",
        title="Nginx 보안 로그 취약점 분석",
        description="웹 액세스 로그 역추적 및 침입 탐지 분석",
        objective="최근 웹 서버 액세스 로그를 역추적하여 악성 공격 IP 및 인젝션 공격 패턴을 파악하고 대안을 제시하세요.",
        steps=[
            AgentStepSchema(
                id="step-1",
                phase="planning",
                message="웹 보안 분석 모듈 인스턴스 초기화 중. 액세스 로그 수집 태스크 로딩.",
                duration=800,
                details="목표: access.log 내 4xx/5xx 에러 비율 급증 지점 포착.",
            ),
            AgentStepSchema(
                id="step-2",
                phase="thought",
                message="에러 로그 트렌드 조회를 위한 셸 명령 호출 검토.",
                duration=900,
                details="생각: '최근 100개의 액세스 로그를 조회해 민감 자원(.env, wp-admin)을 노린 무차별 스캔 흔적을 탐지해야 한다.'",
            ),
            AgentStepSchema(
                id="step-3",
                phase="action",
                message="도구 실행: run_command('tail -n 100 ./logs/access.log')",
                duration=1400,
                details="도구 호출: terminal_broker.run_command_in_shell({ cmd: 'tail -n 100 ./logs/access.log' })",
            ),
            AgentStepSchema(
                id="step-4",
                phase="observation",
                message="관측: 특정 외부 IP에서 악성 취약점 스캔 요청 다수 포착.",
                duration=1000,
                details="로그 데이터:\nIP 198.51.100.42 - 'GET /.env HTTP/1.1' 404\nIP 198.51.100.42 - 'GET /wp-admin/setup-config.php HTTP/1.1' 403",
            ),
            AgentStepSchema(
                id="step-5",
                phase="thought",
                message="공격 기법 식별 및 차단 보고서 컴파일 착수.",
                duration=1000,
                details="생각: '자동화된 취약점 스캐너 봇에 의해 실행됨. 해당 IP를 방화벽 차단 등록하고 Nginx 규칙을 보강해야 한다.'",
            ),
            AgentStepSchema(
                id="step-6",
                phase="action",
                message="도구 실행: create_file('./security/incident-report-102.md')",
                duration=1200,
                details="도구 호출: fs_manager.create_file_node({ path: './security/incident-report-102.md', content: '...' })",
            ),
            AgentStepSchema(
                id="step-7",
                phase="observation",
                message="보고서 빌드 성공: 파일 저장 완료.",
                duration=700,
                details="관측값: 침해 사고 보고서에 위협 레벨 High 지정 및 방화벽 완화 권고안 반영.",
            ),
            AgentStepSchema(
                id="step-8",
                phase="reflection",
                message="스캔 패턴의 정오탐 자가 분석 루프 기동.",
                duration=1100,
                details="검증: 'CDN 프록시 오탐 가능성 재확인 완료. 비정상 경로 연속 스캔 봇으로 차단 정책 타당성 입증.'",
            ),
            AgentStepSchema(
                id="step-9",
                phase="done",
                message="침해 대응 취약점 분석 완료. 추천 대응 가이드북 전달.",
                duration=1000,
                details="결과: 분석 성공 및 긴급 차단 스크립트 도출.",
            ),
        ],
    ),
    AgentTaskPresetSchema(
        id="preset-market",
        title="경쟁사 시장 조사 및 리포팅",
        description="협업 툴 업계 최신 트렌드 데이터 리서치",
        objective="Jira, Notion, Monday.com의 최근 요금제 변화 및 주요 서비스 장단점을 분석하여 표로 도출해 내세요.",
        steps=[
            AgentStepSchema(
                id="step-1",
                phase="planning",
                message="웹 리서치 엔진 노드 할당 완료. 협업 툴 조사 과업 초기화.",
                duration=700,
                details="목표: 최근 협업 SaaS 도구들의 신규 피처 및 요금제 변경 트렌드 분석.",
            ),
            AgentStepSchema(
                id="step-2",
                phase="thought",
                message="최신 마켓 인텔리전스 데이터 검색 쿼리 작성.",
                duration=1000,
                details="생각: '검색 연동 API를 이용해 각 협업 소프트웨어의 요금제 및 주요 장단점 지표를 수집해야 한다.'",
            ),
            AgentStepSchema(
                id="step-3",
                phase="action",
                message="도구 실행: search_web('Notion vs Jira vs Monday.com features pricing 2026')",
                duration=1500,
                details="도구 호출: web_grounding_service.search({ query: 'Notion vs Jira vs Monday.com features pricing 2026' })",
            ),
            AgentStepSchema(
                id="step-4",
                phase="observation",
                message="검색 결과 수신: 최신 3개 대표 협업 솔루션 핵심 스펙 수집 완료.",
                duration=1100,
                details="수집 데이터: Notion(AI 워크스페이스), Jira(개발 라이프사이클), Monday(시각적 워크플로우 자동화).",
            ),
            AgentStepSchema(
                id="step-5",
                phase="thought",
                message="수집 데이터 정형화 프로세싱. 마크다운 비교 표 레이아웃 수립.",
                duration=900,
                details="생각: '장단점과 권장 타겟을 명확히 대비시켜 한눈에 파악되도록 매트릭스를 구성한다.'",
            ),
            AgentStepSchema(
                id="step-6",
                phase="action",
                message="도구 실행: render_report('market_analysis_table')",
                duration=1000,
                details="도구 호출: doc_generator.render_markdown({ format: 'table', theme: 'slate' })",
            ),
            AgentStepSchema(
                id="step-7",
                phase="observation",
                message="보고서 렌더링 정상 완료: 마크다운 구조 매핑 성공.",
                duration=700,
                details="관측값: 3행 5열 비교 테이블 데이터 정합성 검증 통과.",
            ),
            AgentStepSchema(
                id="step-8",
                phase="reflection",
                message="비즈니스 지표 일치성 검토 및 추천 근거 교차 검증.",
                duration=1200,
                details="검토: '팀 규모와 개발/비개발 직군 비중에 따른 권장 기준이 일관되게 반영됨을 확인.'",
            ),
            AgentStepSchema(
                id="step-9",
                phase="done",
                message="경쟁사 트렌드 요약 리포트 최종 퍼블리싱 성공.",
                duration=800,
                details="결과: 구조화된 SaaS 비교 매트릭스 도출 완료.",
            ),
        ],
    ),
]


def _get_genai_client() -> genai.Client | None:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "MY_GEMINI_API_KEY":
        return None
    return genai.Client(api_key=api_key)


def get_presets() -> list[dict[str, Any]]:
    return [preset.model_dump() for preset in AGENT_PRESETS]


def _build_deterministic_steps(goal: str) -> list[dict[str, Any]]:
    clean_goal = goal.strip() or "커스텀 목표 분석"
    steps = [
        AgentStepSchema(
            id="c-1",
            phase="planning",
            message=f"FastAPI 에이전트 코어 초기화: '{clean_goal}' 목표 접수 완료.",
            duration=800,
            details="목표 분할: 하위 작업 그래프 생성 및 필요 도구(검색, 코드, 검증) 바인딩.",
        ),
        AgentStepSchema(
            id="c-2",
            phase="thought",
            message="사용자 요구사항의 핵심 제약 조건과 산출물 스키마 추론 중.",
            duration=900,
            details=f"생각: '{clean_goal}' 달성을 위해 사전 지식과 외부 컨텍스트를 결합해야 한다.",
        ),
        AgentStepSchema(
            id="c-3",
            phase="action",
            message=f"도구 실행: search_context(query='{clean_goal}')",
            duration=1100,
            details=f"FastAPI Tool Router -> context_retriever.search({{ 'q': '{clean_goal}' }})",
        ),
        AgentStepSchema(
            id="c-4",
            phase="observation",
            message="도구 결과 수집: 관련 기술 문서 및 아키텍처 패턴 3건 확보.",
            duration=850,
            details="관측값: 백엔드 Pydantic 스키마 및 API 연동 패턴 매칭 완료.",
        ),
        AgentStepSchema(
            id="c-5",
            phase="thought",
            message="수집 컨텍스트 기반 실행 계획 구체화 및 초안 합성.",
            duration=900,
            details="생각: '예외 처리와 테스트 케이스까지 포함한 실행 가능한 최종 결과물을 생성한다.'",
        ),
        AgentStepSchema(
            id="c-6",
            phase="action",
            message="도구 실행: generate_artifact('./results/custom_artifact.md')",
            duration=1000,
            details="FastAPI Artifact Builder -> artifact_writer.commit({ 'target': './results/custom_artifact.md' })",
        ),
        AgentStepSchema(
            id="c-7",
            phase="observation",
            message="산출물 버퍼 검증 완료: 구조적 무결성 통과.",
            duration=700,
            details="관측값: 생성된 산출물이 요구사항 체크리스트 항목을 모두 포함함.",
        ),
        AgentStepSchema(
            id="c-8",
            phase="reflection",
            message="자가 검증 루프: 보안 경계 및 실행 가능성 최종 검토.",
            duration=950,
            details="비판 검증: '입력 검증, 민감정보 분리, 오류 폴백 조건이 누락 없이 반영되었음을 확인.'",
        ),
        AgentStepSchema(
            id="c-9",
            phase="done",
            message="FastAPI ReAct 오케스트레이션 루프 완료.",
            duration=800,
            details="결과: 과업 달성 및 최종 리포트 전달 완료.",
        ),
    ]
    return [step.model_dump() for step in steps]


def simulate_react_plan(goal: str) -> dict[str, Any]:
    client = _get_genai_client()
    clean_goal = goal.strip()

    if client is None:
        return {
            "source": "fastapi-deterministic",
            "goal": clean_goal,
            "steps": _build_deterministic_steps(clean_goal),
        }

    system_instruction = (
        "당신은 Python FastAPI 기반 자율형 AI 에이전트 'Aether'의 ReAct 오케스트레이션 플래너입니다. "
        "사용자의 목표를 달성하기 위한 6~8단계의 현실적인 ReAct 실행 계획(planning -> thought -> action -> observation -> reflection -> done)을 "
        "한국어로 생성하세요. 각 단계의 duration은 600~1300 사이의 정수(ms)로 설정하고, id는 'dyn-1', 'dyn-2' 형식으로 부여하세요."
    )

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=f"목표: {clean_goal}\n이 목표를 완수하는 ReAct 루프 단계 목록을 JSON으로 생성하세요.",
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                response_schema=DynamicReActPlan,
            ),
        )
        raw_text = (response.text or "").strip()
        if raw_text:
            parsed = DynamicReActPlan.model_validate(json.loads(raw_text))
            if parsed.steps:
                return {
                    "source": "fastapi-gemini",
                    "goal": clean_goal,
                    "steps": [s.model_dump() for s in parsed.steps],
                }
    except Exception:
        pass

    return {
        "source": "fastapi-deterministic",
        "goal": clean_goal,
        "steps": _build_deterministic_steps(clean_goal),
    }
