import { motion } from "motion/react";
import { Brain, RefreshCw, Terminal, Database, ArrowRight } from "lucide-react";

export default function Capabilities() {
  const list = [
    {
      icon: Brain,
      title: "자율적 계획 수립 (Autonomous Planning)",
      desc: "목표를 수립하면 스스로 그에 필요한 단계별 작업을 분할합니다. 하위 작업을 하나씩 해결해 가며 수시로 성공 여부를 자가 평가합니다.",
      details: "ReAct, Tree-of-Thoughts 등 고급 에이전트 추론 기법을 탑재하여 미지의 과제에도 유연하게 대처합니다.",
      color: "from-sky-500/15 to-sky-400/5",
      iconColor: "text-sky-600 dark:text-sky-400",
    },
    {
      icon: Terminal,
      title: "도구 호출 및 실행 (Dynamic Tool Execution)",
      desc: "단순 텍스트 출력을 넘어 필요한 라이브러리를 임포트하고, 파일 시스템을 제어하며, 웹 검색 API나 데이터 분석 도구를 호출하여 현실 문제를 직접 처리합니다.",
      details: "샌드박스 실행 환경에서 가상 파일 브라우저와 연동되어 실행 결과를 관측하고 검증하는 피드백 루프를 갖추고 있습니다.",
      color: "from-indigo-500/15 to-indigo-400/5",
      iconColor: "text-indigo-600 dark:text-indigo-400",
    },
    {
      icon: RefreshCw,
      title: "자가 평가 및 오류 정정 (Self-Correction)",
      desc: "작업 중 에러 로그를 발견하면 회피하지 않고, 스스로 에러의 원인을 분석하여 수정안을 도출한 후 코드를 재컴파일 및 테스트합니다.",
      details: "에이전트가 완벽한 결과물을 보증할 수 있도록 릴리즈 전에 엄격한 디버깅 세션을 자율적으로 거치게 설계되었습니다.",
      color: "from-purple-500/15 to-purple-400/5",
      iconColor: "text-purple-600 dark:text-purple-400",
    },
    {
      icon: Database,
      title: "장단기 메모리 아키텍처 (Hybrid Memory Stack)",
      desc: "진행 중인 멀티 태스킹 정보를 기억하는 단기 메모리(Context)와, 사용자의 과거 의사결정 성향 및 피드백을 축적하는 장기 메모리(Vector DB)를 운용합니다.",
      details: "자체 파일 시스템 저장 형태의 캐시 테이블과 분산 영속 계층을 모두 지원합니다.",
      color: "from-pink-500/15 to-pink-400/5",
      iconColor: "text-pink-600 dark:text-pink-400",
    },
  ];

  return (
    <section
      className="py-24 px-6 max-w-7xl mx-auto border-t border-slate-200 dark:border-slate-900"
      id="capabilities-section"
    >
      <div className="text-center mb-16">
        <h2 className="text-xs font-mono tracking-widest text-indigo-600 dark:text-indigo-400 uppercase mb-3">
          Core Architecture
        </h2>
        <h3
          className="text-3xl sm:text-4xl font-bold font-sans tracking-tight text-slate-900 dark:text-white"
          style={{ textWrap: "balance" }}
        >
          챗봇과 에이전트는 무엇이 다른가요?
        </h3>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto mt-4 text-sm sm:text-base">
          질문에 고정된 대답만 하는 단순 챗봇을 넘어, 스스로 지능적 오케스트레이션 루프를 돌며 현실 문제를 종단간 해결하는 Aether의 역량입니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="capabilities-grid">
        {list.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="group relative p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/40 hover:bg-white dark:hover:bg-slate-950 shadow-sm dark:shadow-none transition-all duration-300 overflow-hidden flex flex-col justify-between"
              id={`capability-card-${index}`}
            >
              {/* Card Color overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`}
              />

              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className={`p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${item.iconColor} group-hover:scale-110 transition-transform duration-300`}
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white font-sans transition-colors">
                    {item.title}
                  </h4>
                </div>

                <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed mb-6 group-hover:text-slate-800 dark:group-hover:text-slate-300 transition-colors">
                  {item.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-900/60 flex flex-col gap-2">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-400 transition-colors">
                  HOW IT WORKS
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-300 leading-relaxed font-sans">
                  {item.details}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Comparison Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mt-16 p-8 rounded-2xl border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/20 shadow-sm dark:shadow-none relative overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
        id="capabilities-comparison-panel"
      >
        <div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
            종합 비교: 챗봇 vs AI 에이전트
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
            단순 생성(Generative) 기술과 자율 작업(Agentic) 기술의 구조적 패러다임 변화를 한눈에 볼 수 있습니다.
          </p>
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-mono">
            <span>자율 의사결정 프로세스 탑재</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900 bg-slate-50 dark:bg-slate-950/60 flex items-start gap-4">
            <span className="text-rose-700 dark:text-rose-400 text-xs font-mono bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20 shrink-0">
              Chatbot
            </span>
            <div>
              <p className="text-xs font-mono text-slate-700 dark:text-slate-400">
                전통적인 일회성 질의응답 (Stateless Q&A)
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-500 mt-1">
                사용자 입력에 즉시 반응해 한 번의 텍스트를 출력하면 작동이 완전히 끝납니다.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-900/30 bg-sky-50/70 dark:bg-sky-950/10 flex items-start gap-4">
            <span className="text-sky-700 dark:text-sky-400 text-xs font-mono bg-sky-500/10 px-2 py-1 rounded border border-sky-500/20 shrink-0">
              Aether Agent
            </span>
            <div>
              <p className="text-xs font-mono text-sky-700 dark:text-sky-300">
                자율 추론 및 도구 중심의 문제해결 (Stateful Loops)
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                목표 수립 후 백엔드에서 반복적으로 사고하고, 수십 번의 도구 호출을 거쳐 최종 결과를 도출해 냅니다.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
