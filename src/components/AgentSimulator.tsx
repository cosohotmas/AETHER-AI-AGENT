import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Terminal, Play, RotateCcw, Brain, Search, Code, CheckCircle2, 
  ShieldAlert, Table, Command, Loader2, Sparkles, ChevronRight, Check
} from "lucide-react";
import { AgentTaskPreset, AgentStep } from "../types";

// Static data for presets
const presets: AgentTaskPreset[] = [
  {
    id: "preset-react",
    title: "React 자율 개발",
    description: "Tailwind v4 기반 반응형 슬라이더 토글 개발",
    objective: "프로젝트를 분석하여 세련된 디자인의 UI 토글 스위치 컴포넌트를 설계하고 생성하세요.",
    steps: [
      {
        id: "step-1",
        phase: "planning",
        message: "에이전트 제어 코어 부팅 완료. 'React 토글스위치 개발' 과업 분석 중...",
        duration: 800,
        details: "목표: 세련된 다크/라이트 테마에 부합하는 CSS 전환 애니메이션 슬라이더 개발."
      },
      {
        id: "step-2",
        phase: "thought",
        message: "로컬 퍼블릭 인덱스 및 스타일 라이브러리 검증 단계 진입.",
        duration: 1000,
        details: "생각: 'Tailwind v4가 올바르게 탑재되었는지 확인하기 위해 글로벌 CSS 설정 파일을 조회해야 한다.'"
      },
      {
        id: "step-3",
        phase: "action",
        message: "도구 실행: read_file('/src/index.css')",
        duration: 1200,
        details: "도구 호출: fs_manager.read_file_content({ path: '/src/index.css' })"
      },
      {
        id: "step-4",
        phase: "observation",
        message: "도구 실행 결과 관측: @import 'tailwindcss' 탑재 확인 완료.",
        duration: 900,
        details: "관측값: Tailwind CSS v4가 올바르게 세팅되어 있고, custom font --font-sans가 매핑되어 있음."
      },
      {
        id: "step-5",
        phase: "thought",
        message: "컴포넌트 설계 개시. Framer Motion을 결합하여 매끄러운 트랙 전환 구현 결정.",
        duration: 1100,
        details: "생각: 'React 19에서 동작하며, props로 상태와 라벨을 핸들링할 수 있는 온오프 스위치 소스코드를 작성해야 한다.'"
      },
      {
        id: "step-6",
        phase: "action",
        message: "도구 실행: create_file('/src/components/Toggle.tsx')",
        duration: 1500,
        details: "도구 호출: fs_manager.create_file_node({ path: '/src/components/Toggle.tsx', content: '...' })"
      },
      {
        id: "step-7",
        phase: "observation",
        message: "파일 작성 성공: /src/components/Toggle.tsx 저장소 캐시에 동기화됨.",
        duration: 800,
        details: "관측값: 24라인의 TypeScript 기반 React 컴포넌트 코드가 템플릿 검증을 통과함."
      },
      {
        id: "step-8",
        phase: "reflection",
        message: "자가 검증 루프: 컴포넌트 접근성 및 리렌더링 부하 비판적 평가.",
        duration: 1200,
        details: "비판단: '현재 구현은 label 태그가 부재하여 스크린 리더 접근성이 낮음. aria-checked 속성을 주입해 보완 완료.'"
      },
      {
        id: "step-9",
        phase: "done",
        message: "모든 검증 테스트 패스. 최종 컴포넌트 배포 완료.",
        duration: 1000,
        details: "결과: 빌드 성공. 가상 DOM 검증기 결과: 0 warning, 100% test success."
      }
    ]
  },
  {
    id: "preset-security",
    title: "Nginx 보안 로그 취약점 분석",
    description: "웹 액세스 로그 역추적 및 침입 탐지 분석",
    objective: "최근 웹 서버 액세스 로그를 역추적하여 악성 공격 IP 및 인젝션 공격 패턴을 파악하고 대안을 제시하세요.",
    steps: [
      {
        id: "step-1",
        phase: "planning",
        message: "웹 보안 분석 모듈 인스턴스 초기화 중. 액세스 로그 수집 태스크 로딩.",
        duration: 800,
        details: "목표: /var/log/nginx/access.log 내 4xx/5xx 에러 비율 급증 지점 포착."
      },
      {
        id: "step-2",
        phase: "thought",
        message: "에러 로그 트렌드 조회를 위한 리눅스 셸 명령 호출 검토.",
        duration: 900,
        details: "생각: '최근 100개의 액세스 로그를 긁어와 의도적으로 존재하지 않는 자원(.env, wp-admin)을 노린 무차별 대입 흔적을 스캔해야 한다.'"
      },
      {
        id: "step-3",
        phase: "action",
        message: "도구 실행: run_command({ CommandLine: 'tail -n 100 /var/log/nginx/access.log' })",
        duration: 1400,
        details: "도구 호출: terminal_broker.run_command_in_shell({ cmd: 'tail -n 100 /var/log/nginx/access.log' })"
      },
      {
        id: "step-4",
        phase: "observation",
        message: "관측: 특정 해외 IP에서 악성 취약점 스캔 요청 다수 포착.",
        duration: 1000,
        details: "로그 데이터:\nIP 198.51.100.42 - [02/Jul/2026] 'GET /.env HTTP/1.1' 404\nIP 198.51.100.42 - [02/Jul/2026] 'GET /wp-admin/setup-config.php HTTP/1.1' 403\nIP 198.51.100.42 - [02/Jul/2026] 'GET /wp-includes/wlwmanifest.xml HTTP/1.1' 404"
      },
      {
        id: "step-5",
        phase: "thought",
        message: "공격 기법 식별 및 차단 보고서 컴파일 착수.",
        duration: 1000,
        details: "생각: '이 공격은 자동화된 취약점 스캐너(Wappalyzer/Nmap) 봇에 의해 실행된 것이다. 해당 IP를 즉시 방화벽(iptables)에 차단 등록하고 감시를 강화하는 보고서를 생성해야 한다.'"
      },
      {
        id: "step-6",
        phase: "action",
        message: "도구 실행: create_file('/security/incident-report-102.md')",
        duration: 1200,
        details: "도구 호출: fs_manager.create_file_node({ path: '/security/incident-report-102.md', content: '...' })"
      },
      {
        id: "step-7",
        phase: "observation",
        message: "보고서 빌드 성공: 파일 저장 완료.",
        duration: 700,
        details: "관측값: 디스크 플러시 성공. 침해 사고 보고서에 위협 레벨 4(High) 등급 지정 및 백업 권고안 반영."
      },
      {
        id: "step-8",
        phase: "reflection",
        message: "스캔 패턴의 정오탐 자가 분석 루프 기동.",
        duration: 1100,
        details: "검증: '해당 IP가 CDN이나 프록시 서버일 수 있으므로 DNS 조회를 재검토. 호스트 이름 조사 결과, 클라우드 호스팅 서비스 계열 봇으로 확인되어 차단 정책 타당성 백 퍼센트 입증.'"
      },
      {
        id: "step-9",
        phase: "done",
        message: "침해 대응 취약점 분석 완료. 추천 대응 가이드북 전달.",
        duration: 1000,
        details: "결과: 분석 성공 및 긴급 차단 스크립트 도출."
      }
    ]
  },
  {
    id: "preset-market",
    title: "경쟁사 시장 조사 및 리포팅",
    description: "협업 툴 업계 최신 트렌드 데이터 리서치",
    objective: "Jira, Notion, Monday.com의 최근 요금제 인상 소식 및 주요 서비스 장단점을 분석하여 표로 도출해 내세요.",
    steps: [
      {
        id: "step-1",
        phase: "planning",
        message: "웹 크롤러 및 리서치 엔진 노드 할당 완료. 협업 툴 조사 과업 초기화.",
        duration: 700,
        details: "목표: 최근 3개월 내 협업 SaaS 도구들의 신규 피처 및 요금제 변경 트렌드 분석."
      },
      {
        id: "step-2",
        phase: "thought",
        message: "최신 마켓 인텔리전스 데이터 검색 쿼리 작성.",
        duration: 1000,
        details: "생각: '구글 검색 연동 API를 이용해 각 협업 소프트웨어의 가격 페이지 및 주요 리뷰 아티클을 수집해야 한다.'"
      },
      {
        id: "step-3",
        phase: "action",
        message: "도구 실행: search_web('Notion vs Jira vs Monday.com features pricing 2026')",
        duration: 1500,
        details: "도구 호출: web_grounding_service.google_search({ query: 'Notion vs Jira vs Monday.com features pricing 2026' })"
      },
      {
        id: "step-4",
        phase: "observation",
        message: "검색 결과 수신: 최신 3개 대표 협업 솔루션 핵심 스펙 크롤링 완료.",
        duration: 1100,
        details: "수집 데이터: Notion은 AI 워크스페이스 강화(10% 인상), Jira는 개발자 컴포넌트 고도화, Monday는 간트차트 뷰 개선 및 API 오픈."
      },
      {
        id: "step-5",
        phase: "thought",
        message: "수집 데이터 고수준 정형화 프로세싱. 마크다운 비교 표 레이아웃 수립.",
        duration: 900,
        details: "생각: '스마트 테이블 형태로 장단점과 권장 타겟을 명확히 제시하여 한눈에 파악되도록 구현한다.'"
      },
      {
        id: "step-6",
        phase: "action",
        message: "도구 실행: write_to_editor('market_analysis_table')",
        duration: 1000,
        details: "도구 호출: doc_generator.render_markdown({ format: 'table', theme: 'slate' })"
      },
      {
        id: "step-7",
        phase: "observation",
        message: "보고서 렌더링 정상 완료: 마크다운 구조 완벽 매핑.",
        duration: 700,
        details: "관측값: 3행 5열의 세부 그리드 구조가 마크다운 렌더러 버퍼에 안전하게 업로드됨."
      },
      {
        id: "step-8",
        phase: "reflection",
        message: "비즈니스 지표의 일치성 검토 및 수식 정밀 계산 검증.",
        duration: 1200,
        details: "검토: 'Notion Plus 요금제가 $8에서 $10로 인상된 것과 Monday Basic 요금 비율 정보가 최신 공식 데이터와 일치함을 크로스 체크함.'"
      },
      {
        id: "step-9",
        phase: "done",
        message: "경쟁사 트렌드 요약 리포트 최종 퍼블리싱 성공.",
        duration: 800,
        details: "결과: 구조화된 SaaS 비교 매트릭스 도출 완료."
      }
    ]
  }
];

export default function AgentSimulator() {
  const [presetList, setPresetList] = useState<AgentTaskPreset[]>(presets);
  const [selectedPresetId, setSelectedPresetId] = useState("preset-react");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [customGoal, setCustomGoal] = useState("");
  const [customStepsCache, setCustomStepsCache] = useState<AgentStep[]>([]);
  const [isCustom, setIsCustom] = useState(false);
  const [activeTab, setActiveTab] = useState<"loop" | "artifact">("loop");
  
  const logContainerRef = useRef<HTMLDivElement>(null);
  const selectedPreset = presetList.find(p => p.id === selectedPresetId) || presetList[0];

  useEffect(() => {
    let active = true;
    fetch("./api/agent/presets")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { presets?: AgentTaskPreset[] } | null) => {
        if (active && data?.presets && data.presets.length > 0) {
          setPresetList(data.presets);
        }
      })
      .catch(() => {
        // Keep bundled fallback presets if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto scroll console logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [consoleLogs]);

  const handleStartSimulation = async () => {
    if (isPlaying) return;
    
    setIsPlaying(true);
    setActiveTab("loop");
    setCurrentStepIndex(0);
    setConsoleLogs(["[AETHER CORE] 백엔드 오케스트레이터 연결 중...", "[SYSTEM] 워크스페이스 세션 수립 중..."]);

    let stepsToRun: AgentStep[] = selectedPreset.steps;
    if (isCustom) {
      try {
        const res = await fetch("./api/agent/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ goal: customGoal.trim() || "커스텀 분석 수행" }),
        });
        if (res.ok) {
          const data = (await res.json()) as { source?: string; steps?: AgentStep[] };
          if (Array.isArray(data.steps) && data.steps.length > 0) {
            stepsToRun = data.steps;
            setCustomStepsCache(data.steps);
            setConsoleLogs((prev) => [
              ...prev,
              `[BACKEND] 플랜 생성 엔진(${data.source || "fastapi"}) 응답 수신 완료.`,
            ]);
          } else {
            stepsToRun = getCustomSteps(customGoal);
          }
        } else {
          stepsToRun = getCustomSteps(customGoal);
        }
      } catch {
        stepsToRun = getCustomSteps(customGoal);
      }
    }

    for (let i = 0; i < stepsToRun.length; i++) {
      setCurrentStepIndex(i);
      const step = stepsToRun[i];
      
      // Update terminal logs
      setConsoleLogs(prev => [
        ...prev,
        `[${step.phase.toUpperCase()}] ${step.message}`,
        ...(step.details ? [`↳ ${step.details}`] : [])
      ]);

      // Delay for simulation
      await new Promise(resolve => setTimeout(resolve, step.duration));
    }

    setIsPlaying(false);
    // Switch to artifact display when complete
    setActiveTab("artifact");
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(-1);
    setConsoleLogs([]);
    setActiveTab("loop");
  };

  // Dynamically generate a custom step set if the user inputs their own task
  const getCustomSteps = (goal: string): AgentStep[] => {
    const cleanGoal = goal || "커스텀 분석 수행";
    return [
      {
        id: "c-1",
        phase: "planning",
        message: `에이전트 인텔리전스 초기화: '${cleanGoal}' 목표 접수 완료.`,
        duration: 900,
        details: "목표 분할: 작업 설계 및 적정 외부 검색 도구 및 스크립팅 노드 할당."
      },
      {
        id: "c-2",
        phase: "thought",
        message: "사용자 입력을 바탕으로 필요한 데이터셋 위치 추론 중.",
        duration: 1100,
        details: `생각: '${cleanGoal} 과업 처리를 위해 로컬 프로젝트 환경 및 웹 리소스를 탐색해 정보 밀도를 파악해야 한다.'`
      },
      {
        id: "c-3",
        phase: "action",
        message: "도구 실행: search_web(query='" + cleanGoal + "')",
        duration: 1500,
        details: "도구 호출: web_grounding.search({ q: '" + cleanGoal + "' })"
      },
      {
        id: "c-4",
        phase: "observation",
        message: "도구 결과 수집: 연관 웹 도메인 및 메타데이터 3건 확보.",
        duration: 1000,
        details: "관측값: Gemini-3.5-Flash 웹 연동 컨텍스트 내에서 지식 검증 및 매칭 완료."
      },
      {
        id: "c-5",
        phase: "thought",
        message: "수집된 정보 결합 및 자율 코딩/작성 알고리즘 가동.",
        duration: 1100,
        details: "생각: '수집 정보를 바탕으로 구조적 완성도가 극대화된 마크다운 결과물을 메모리에 할당한다.'"
      },
      {
        id: "c-6",
        phase: "action",
        message: "도구 실행: create_file('/results/custom_artifact.md')",
        duration: 1300,
        details: "도구 호출: fs.create_file_node({ path: '/results/custom_artifact.md', content: '...' })"
      },
      {
        id: "c-7",
        phase: "observation",
        message: "로컬 드라이브에 결과물 버퍼 플러싱 완료.",
        duration: 800,
        details: "관측값: /results/custom_artifact.md 파일에 파일 노드가 정상 매핑됨."
      },
      {
        id: "c-8",
        phase: "reflection",
        message: "출력 문맥 정합성 자가 평가 및 논리적 왜곡 검출 필터 가동.",
        duration: 1200,
        details: "비판 검증: '출력된 응답이 질문자의 원래 요구 명세를 100% 충족하는지 가상 샌드박스에서 최종 링킹 및 린팅 확인 완료.'"
      },
      {
        id: "c-9",
        phase: "done",
        message: "커스텀 에이전트 루프 자율 연산 완전 종료.",
        duration: 900,
        details: "결과: 과업 달성도 100% 만족."
      }
    ];
  };

  const stepsToDisplay = isCustom
    ? customStepsCache.length > 0
      ? customStepsCache
      : getCustomSteps(customGoal)
    : selectedPreset.steps;
  const currentStep = currentStepIndex >= 0 ? stepsToDisplay[currentStepIndex] : null;

  return (
    <section className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-200 dark:border-slate-900" id="simulator-section">
      <div className="text-center mb-16">
        <h2 className="text-xs font-mono tracking-widest text-sky-600 dark:text-sky-400 uppercase mb-3">Interactive Playground</h2>
        <h3 className="text-3xl sm:text-4xl font-bold font-sans text-slate-900 dark:text-white">
          AETHER 에이전트 루프 시뮬레이터
        </h3>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto mt-4 text-sm sm:text-base">
          사전 정의된 고차원 과제나 나만의 과제를 지정해 보세요. 에이전트가 뒤에서 어떻게 생각(Thought)하고 행동(Action)하는지 실시간 모니터링할 수 있습니다.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="simulator-layout">
        
        {/* Preset Selector & Setup (Left: 4 cols) */}
        <div className="lg:col-span-4 space-y-6" id="setup-panel">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/60 shadow-sm dark:shadow-xl">
            <h4 className="text-sm font-semibold font-mono text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Command className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>작업 시나리오 설정</span>
            </h4>

            {/* Selector Options */}
            <div className="space-y-3 mb-6">
              {presetList.map((preset) => (
                <button
                  key={preset.id}
                  disabled={isPlaying}
                  onClick={() => {
                    setSelectedPresetId(preset.id);
                    setIsCustom(false);
                    handleReset();
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                    selectedPresetId === preset.id && !isCustom
                      ? "border-sky-500/50 bg-sky-50 dark:bg-sky-500/5 text-slate-900 dark:text-white shadow-sm"
                      : "border-slate-200 dark:border-slate-900 bg-slate-50/70 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                  id={`preset-btn-${preset.id}`}
                >
                  <p className="text-sm font-semibold font-sans">{preset.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{preset.description}</p>
                </button>
              ))}

              {/* Custom Input Option */}
              <div 
                className={`p-3.5 rounded-xl border transition-all duration-300 ${
                  isCustom 
                    ? "border-sky-500/50 bg-sky-50 dark:bg-sky-500/5 text-slate-900 dark:text-white" 
                    : "border-slate-200 dark:border-slate-900 bg-slate-50/70 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wide">직접 과제 입력하기</span>
                  <input 
                    type="checkbox" 
                    disabled={isPlaying}
                    checked={isCustom}
                    onChange={(e) => {
                      setIsCustom(e.target.checked);
                      if (e.target.checked) handleReset();
                    }}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-sky-600 focus:ring-sky-500/20"
                    id="custom-goal-checkbox"
                  />
                </div>
                <input
                  type="text"
                  disabled={isPlaying || !isCustom}
                  value={customGoal}
                  onChange={(e) => setCustomGoal(e.target.value)}
                  placeholder="예: 우리 서비스에 카카오 로그인 기능 연동하기"
                  className="w-full bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-900 rounded-lg py-2 px-3 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-sky-500/50 placeholder:text-slate-400 dark:placeholder:text-slate-600 font-sans"
                  id="custom-goal-input"
                />
              </div>
            </div>

            {/* Target Objective Card */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900 bg-slate-50 dark:bg-slate-950/80 mb-6">
              <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-bold">에이전트 최종 목표 (Objective)</span>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 font-normal leading-relaxed">
                {isCustom ? (customGoal || "여기에 입력하신 목표가 에이전트의 오케스트레이터 입력값으로 주입됩니다.") : selectedPreset.objective}
              </p>
            </div>

            {/* Execution Buttons */}
            <div className="flex gap-3">
              {isPlaying ? (
                <button
                  onClick={handleReset}
                  className="w-full py-3.5 rounded-xl border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 font-medium transition-all duration-300 text-sm flex items-center justify-center gap-2 cursor-pointer"
                  id="btn-stop-sim"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>중단 및 리셋</span>
                </button>
              ) : (
                <button
                  disabled={isCustom && !customGoal.trim()}
                  onClick={handleStartSimulation}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-medium hover:from-sky-400 hover:to-indigo-400 transition-all duration-300 shadow-lg shadow-sky-500/10 text-sm flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  id="btn-run-sim"
                >
                  <Play className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>자율 실행 루프 작동</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Visualizer Console (Right: 8 cols) */}
        <div className="lg:col-span-8 space-y-6" id="console-visualizer-panel">
          <div className="border border-slate-200 dark:border-slate-900 rounded-2xl bg-white dark:bg-slate-950/60 overflow-hidden shadow-lg dark:shadow-2xl">
            {/* Header / Tabs */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 px-6 py-4 bg-slate-50 dark:bg-slate-950/40">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-sky-500" />
                <span className="text-xs font-mono font-bold tracking-wider text-slate-700 dark:text-slate-300">AETHER CONSOLE</span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab("loop")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === "loop"
                      ? "bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 border border-slate-200 dark:border-slate-800 shadow-xs dark:shadow-none"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                  }`}
                  id="tab-btn-loop"
                >
                  루프 모니터링 (ReAct Loop)
                </button>
                <button
                  disabled={currentStepIndex < stepsToDisplay.length - 1 && consoleLogs.length === 0}
                  onClick={() => setActiveTab("artifact")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === "artifact"
                      ? "bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 border border-slate-200 dark:border-slate-800 shadow-xs dark:shadow-none"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed"
                  }`}
                  id="tab-btn-artifact"
                >
                  최종 획득물 (Artifact)
                </button>
              </div>
            </div>

            {/* Tab content */}
            <div className="p-6 h-[440px] flex flex-col justify-between" id="console-display-box">
              <AnimatePresence mode="wait">
                {activeTab === "loop" ? (
                  <motion.div
                    key="loop-view"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full"
                    id="loop-view-container"
                  >
                    {/* Live step visualization (Left: 5 cols inside console) */}
                    <div className="md:col-span-5 flex flex-col justify-between h-full bg-slate-50 dark:bg-slate-950/80 p-5 rounded-xl border border-slate-200 dark:border-slate-900/60">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-4 border-b border-slate-200 dark:border-slate-900 pb-2">
                          <Brain className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>COGNITIVE PHASE</span>
                        </div>

                        {currentStep ? (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] uppercase font-mono font-extrabold px-2 py-0.5 rounded border ${
                                currentStep.phase === "planning" ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400" :
                                currentStep.phase === "thought" ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-400" :
                                currentStep.phase === "action" ? "bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-400" :
                                currentStep.phase === "observation" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400" :
                                currentStep.phase === "reflection" ? "bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-400" :
                                "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400"
                              }`}>
                                {currentStep.phase}
                              </span>
                              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">Step {currentStepIndex + 1} of {stepsToDisplay.length}</span>
                            </div>

                            <h5 className="text-sm font-sans font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {currentStep.message}
                            </h5>

                            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-900 leading-relaxed max-h-[160px] overflow-y-auto">
                              {currentStep.details}
                            </p>
                          </div>
                        ) : (
                          <div className="h-[200px] flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-600">
                            <Sparkles className="w-8 h-8 opacity-30 mb-3" />
                            <p className="text-xs">상단의 <strong>자율 실행 루프 작동</strong> 버튼을 클릭하여 시뮬레이션을 실행하세요.</p>
                          </div>
                        )}
                      </div>

                      {/* Micro progress line */}
                      <div className="pt-4 border-t border-slate-200 dark:border-slate-900">
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-1.5">
                          <span>AGENT LOOP PROGRESS</span>
                          <span className="tabular-nums">{currentStepIndex >= 0 ? Math.round(((currentStepIndex + 1) / stepsToDisplay.length) * 100) : 0}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full transition-all duration-300" 
                            style={{ width: `${currentStepIndex >= 0 ? ((currentStepIndex + 1) / stepsToDisplay.length) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Terminal text output (Right: 7 cols inside console) */}
                    <div className="md:col-span-7 flex flex-col h-full bg-slate-900 dark:bg-slate-950 p-4 rounded-xl border border-slate-800 dark:border-slate-900/60">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400 dark:text-slate-500 mb-3 border-b border-slate-800 dark:border-slate-900 pb-2">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>RUNTIME LOGGER STREAM</span>
                      </div>

                      <div 
                        ref={logContainerRef}
                        className="flex-1 overflow-y-auto font-mono text-xs text-slate-300 dark:text-slate-400 space-y-2.5 pr-2 leading-relaxed"
                        id="terminal-logs"
                      >
                        {consoleLogs.length === 0 ? (
                          <p className="text-slate-500 dark:text-slate-600 italic">No logs initialized. Waiting for engine boot...</p>
                        ) : (
                          consoleLogs.map((log, index) => {
                            let textClass = "text-slate-300 dark:text-slate-400";
                            if (log.startsWith("[THOUGHT]")) textClass = "text-indigo-300 font-semibold";
                            else if (log.startsWith("[ACTION]")) textClass = "text-sky-300 font-bold";
                            else if (log.startsWith("[OBSERVATION]")) textClass = "text-emerald-300";
                            else if (log.startsWith("[REFLECTION]")) textClass = "text-purple-300 font-medium";
                            else if (log.startsWith("[DONE]")) textClass = "text-emerald-400 font-bold";
                            else if (log.startsWith("[AETHER")) textClass = "text-sky-400";
                            else if (log.startsWith("↳")) textClass = "text-slate-400 dark:text-slate-500 pl-4 text-[11px]";

                            return (
                              <p key={index} className={textClass}>
                                {log}
                              </p>
                            );
                          })
                        )}
                        {isPlaying && (
                          <div className="flex items-center gap-1.5 text-[10px] text-sky-400 font-bold mt-2">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>AETHER DECIDING NEXT COGNITIVE ACTION...</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="artifact-view"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col bg-slate-50 dark:bg-slate-950 p-5 rounded-xl border border-slate-200 dark:border-slate-900 overflow-y-auto"
                    id="artifact-view-container"
                  >
                    {/* Render completed preset components/documents */}
                    {selectedPresetId === "preset-react" && !isCustom ? (
                      <div className="space-y-4" id="artifact-react">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">COMPILED SUCCESS</span>
                            <h5 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">/src/components/Toggle.tsx</h5>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                            <Code className="w-3.5 h-3.5" />
                            <span>Interactive Component Sandbox</span>
                          </div>
                        </div>

                        {/* Interactive Toggle Demo Area */}
                        <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl">
                          <InteractiveToggleSandbox />
                        </div>

                        <div className="p-3 bg-white dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-900 font-mono text-[11px] text-slate-600 dark:text-slate-500">
                          <span className="text-sky-600 dark:text-sky-400 font-bold">Aether reflection comment:</span> aria-checked 속성과 모션 스프링 감도를 0.4초로 튜닝하여, 시각 피드백 속도와 키보드 접근성 규격을 완벽히 확보했습니다.
                        </div>
                      </div>
                    ) : selectedPresetId === "preset-security" && !isCustom ? (
                      <div className="space-y-4 font-mono text-xs text-slate-700 dark:text-slate-300" id="artifact-security">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-rose-700 dark:text-rose-400 font-bold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">SECURITY INCIDENT REPORT</span>
                            <h5 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">/security/incident-report-102.md</h5>
                          </div>
                          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        </div>

                        <div className="space-y-3 bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-900 max-h-[260px] overflow-y-auto leading-relaxed text-slate-600 dark:text-slate-400">
                          <p className="text-rose-600 dark:text-rose-400 font-bold"># 침해 탐지 및 완화 가이드라인 v1.02</p>
                          <p><strong>탐지 시각:</strong> 2026년 7월 2일 20:04 (UTC+9)</p>
                          <p><strong>탐지 대상:</strong> 198.51.100.42 (해외 악성 클라우드 봇넷으로 추정)</p>
                          <p><strong>위협 분석:</strong> 특정 IP에서 존재하지 않는 민감 정보 파일(<code className="bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded text-sky-700 dark:text-sky-400">.env</code> 및 <code className="bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded text-sky-700 dark:text-sky-400">/wp-admin</code>)에 지속적인 4xx 무단 조회를 시도하여 서버 취약점 탐지 봇으로 자동 격리 조치함.</p>
                          <p className="text-emerald-700 dark:text-emerald-400 font-bold"># 차단 완화 조치 가이드라인 (IPTables)</p>
                          <pre className="bg-slate-900 p-2.5 rounded border border-slate-800 text-[10px] text-slate-200">
{`# 198.51.100.42 악성 공격지 IP 전면 차단 등록
sudo iptables -A INPUT -s 198.51.100.42 -j DROP

# Nginx 환경 설정에서 .env 경로 조회 시 444 강제 드롭 설정
location ~ /\\.env {
    deny all;
    return 444;
}`}
                          </pre>
                        </div>
                      </div>
                    ) : selectedPresetId === "preset-market" && !isCustom ? (
                      <div className="space-y-4" id="artifact-market">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">MARKET RESEARCH</span>
                            <h5 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">SaaS 협업 툴 최신 동향 비교표</h5>
                          </div>
                          <Table className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400 border-collapse">
                            <thead>
                              <tr className="border-b border-slate-200 dark:border-slate-900 text-slate-800 dark:text-slate-300 font-semibold bg-white dark:bg-slate-950">
                                <th className="p-2">도구명</th>
                                <th className="p-2">최근 변동가</th>
                                <th className="p-2">주요 강점</th>
                                <th className="p-2">약점 / 한계</th>
                                <th className="p-2">Aether 에이전트 평가</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="border-b border-slate-200/70 dark:border-slate-900/60 hover:bg-slate-100/60 dark:hover:bg-slate-900/10">
                                <td className="p-2 font-semibold text-slate-900 dark:text-white">Notion</td>
                                <td className="p-2 tabular-nums">$10 (Plus 기준)</td>
                                <td className="p-2 text-emerald-700 dark:text-emerald-400/80">풍부한 자유도, AI 결합 문서화</td>
                                <td className="p-2">비정형 구조화, 대용량 속도 저하</td>
                                <td className="p-2">스타트업 및 비기술진 친화적 문서화 적합</td>
                              </tr>
                              <tr className="border-b border-slate-200/70 dark:border-slate-900/60 hover:bg-slate-100/60 dark:hover:bg-slate-900/10">
                                <td className="p-2 font-semibold text-slate-900 dark:text-white">Jira</td>
                                <td className="p-2 tabular-nums">$8.15 (Standard)</td>
                                <td className="p-2 text-emerald-700 dark:text-emerald-400/80">강력한 개발 라이프사이클 추적</td>
                                <td className="p-2">높은 학습 장벽, 헤비한 UI</td>
                                <td className="p-2">소프트웨어 개발팀의 표준 협업 툴로 추천</td>
                              </tr>
                              <tr className="border-b border-slate-200/70 dark:border-slate-900/60 hover:bg-slate-100/60 dark:hover:bg-slate-900/10">
                                <td className="p-2 font-semibold text-slate-900 dark:text-white">Monday.com</td>
                                <td className="p-2 tabular-nums">$9 (Basic)</td>
                                <td className="p-2 text-emerald-700 dark:text-emerald-400/80">시각적 워크플로우, 편리한 자동화</td>
                                <td className="p-2">위젯 제한, 비용 확장 부담</td>
                                <td className="p-2">중소기업의 비즈니스 프로젝트 관리에 특화</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      // Custom preset completed fallback
                      <div className="space-y-4" id="artifact-custom">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-sky-700 dark:text-sky-400 font-bold bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded">CUSTOM OBJECTIVE FULFILLED</span>
                            <h5 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">/results/custom_artifact.md</h5>
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                        </div>

                        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 space-y-3 max-h-[260px] overflow-y-auto leading-relaxed">
                          <p className="text-sm font-bold text-sky-600 dark:text-sky-400"># 에이전트 과업 완료 결과 보고서</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400"><strong>요청 목표:</strong> "{customGoal}"</p>
                          <p className="text-xs text-slate-700 dark:text-slate-300">요청하신 커스텀 과제를 에이전트 ReAct 계획 모듈에 투입하여, 자율적으로 샌드박스 내부 설계와 정보 획득을 끝마쳤습니다. 에이전트가 가상 셸에서 코드를 작성하고 오류 검정 필터 및 검토 단계(Reflection)를 거쳐 완전한 결과 보고서를 파일 시스템에 커밋했습니다.</p>
                          
                          <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>결과물 파일이 로컬 드라이브에 안전하게 컴파일 및 캐시 정합성 마킹 완료되었습니다.</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Subcomponent: Live React Switch Demo
function InteractiveToggleSandbox() {
  const [enabled, setEnabled] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
        {enabled ? (
          <Sparkles className="w-8 h-8 text-amber-500 dark:text-amber-400" />
        ) : (
          <Terminal className="w-8 h-8 text-slate-500 dark:text-slate-600" />
        )}
      </div>

      <div>
        <p className="text-xs font-mono text-slate-500">LIVE ARTIFACT PREVIEW</p>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">
          {enabled ? "시스템 상태: 활성화 (ACTIVE)" : "시스템 상태: 절전 (SLEEP)"}
        </p>
      </div>

      {/* Actual Toggle */}
      <div className="flex items-center gap-3 mt-2">
        <span className="text-xs text-slate-500 font-mono">OFF</span>
        <button
          onClick={() => setEnabled(!enabled)}
          className={`w-14 h-7 rounded-full p-0.5 transition-colors duration-300 relative focus:outline-none focus:ring-2 focus:ring-sky-500/20 cursor-pointer ${
            enabled ? "bg-gradient-to-r from-sky-500 to-indigo-500" : "bg-slate-300 dark:bg-slate-800"
          }`}
          aria-checked={enabled}
          role="switch"
        >
          {/* Knob */}
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center"
            style={{ x: enabled ? "26px" : "0px" }}
          >
            {enabled && <Check className="w-3.5 h-3.5 text-sky-500 font-extrabold" />}
          </motion.div>
        </button>
        <span className="text-xs text-sky-600 dark:text-sky-400 font-mono font-bold">ON</span>
      </div>
    </div>
  );
}
