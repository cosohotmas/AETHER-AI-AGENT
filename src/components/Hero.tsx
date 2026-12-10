import { motion } from "motion/react";
import { Bot, Sparkles, Terminal, ChevronRight } from "lucide-react";

interface HeroProps {
  onScrollToSimulator: () => void;
  onScrollToChat: () => void;
}

export default function Hero({ onScrollToSimulator, onScrollToChat }: HeroProps) {
  return (
    <section
      id="hero-section"
      className="relative min-h-[85vh] flex flex-col items-center justify-center px-6 py-20 text-center overflow-hidden"
    >
      {/* Dynamic Ambient Blur Backdrops */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-sky-500/10 rounded-full glow-blur -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-indigo-500/10 rounded-full glow-blur -z-10" />

      {/* Decorative Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] -z-20 opacity-60 dark:opacity-50" />

      {/* Top Kicker */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 dark:bg-sky-500/5 text-sky-700 dark:text-sky-400 text-xs font-mono mb-8"
        id="hero-badge"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Gemini 4 Hydrogen Powered · Autonomous Loop Agent</span>
      </motion.div>

      {/* Main Title */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="text-4xl sm:text-6xl lg:text-7xl font-sans font-bold tracking-tight text-slate-900 dark:text-white max-w-4xl leading-tight mb-6"
        style={{ textWrap: "balance" }}
        id="hero-title"
      >
        스스로 생각하고 행동하는 <br />
        <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 dark:from-sky-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
          자율형 AI 에이전트, AETHER
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="text-slate-600 dark:text-slate-400 text-lg sm:text-xl max-w-2xl font-sans font-normal leading-relaxed mb-12 px-2"
        id="hero-subtitle"
      >
        단순한 챗봇이 아닙니다. Aether는 목표를 분석하여 스스로 행동 계획을 수립하고,
        다양한 개발 도구를 실행하며, 결과를 직접 자율적으로 검증하는{" "}
        <strong className="text-slate-900 dark:text-slate-200 font-semibold">
          ReAct 오케스트레이터
        </strong>
        입니다.
      </motion.p>

      {/* Call to Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center px-4"
        id="hero-cta-group"
      >
        <button
          onClick={onScrollToSimulator}
          className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 dark:from-sky-500 dark:to-indigo-500 text-white font-medium hover:from-sky-500 hover:to-indigo-500 dark:hover:from-sky-400 dark:hover:to-indigo-400 transition-all duration-300 shadow-lg shadow-sky-500/15 flex items-center justify-center gap-2 group cursor-pointer whitespace-nowrap shrink-0"
          id="cta-simulator"
        >
          <Terminal className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span>시뮬레이터 시작하기</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={onScrollToChat}
          className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-sm dark:shadow-none"
          id="cta-chat"
        >
          <Bot className="w-5 h-5" />
          <span>실시간 샌드박스 대화</span>
        </button>
      </motion.div>

      {/* Architecture Preview Frame */}
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="mt-20 w-full max-w-5xl border border-slate-200 dark:border-slate-800/80 rounded-2xl bg-white/90 dark:bg-slate-950/40 p-4 shadow-xl dark:shadow-2xl shadow-slate-200/70 dark:shadow-indigo-500/5 relative group"
        id="hero-preview-frame"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[1px] bg-gradient-to-r from-transparent via-sky-500 to-transparent" />
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3 mb-4 text-xs font-mono text-slate-500 px-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
          </div>
          <span className="bg-slate-100 dark:bg-slate-900 px-2.5 py-0.5 rounded-md text-slate-600 dark:text-slate-400">
            system_runtime_monitor
          </span>
          <span className="text-sky-600 dark:text-sky-400 font-medium">ACTIVE</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left p-2">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900 bg-slate-50 dark:bg-slate-950/60">
            <p className="text-xs font-mono text-slate-500 mb-1">DECISION CORE</p>
            <p className="text-sm text-slate-800 dark:text-slate-300 font-medium">
              ReAct Reasoning Engine
            </p>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-900 mt-3 rounded-full overflow-hidden">
              <div className="w-4/5 h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full" />
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900 bg-slate-50 dark:bg-slate-950/60">
            <p className="text-xs font-mono text-slate-500 mb-1">INTEGRATIONS</p>
            <p className="text-sm text-slate-800 dark:text-slate-300 font-medium">
              Web Context & Filesystem API
            </p>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-900 mt-3 rounded-full overflow-hidden">
              <div className="w-11/12 h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" />
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-900 bg-slate-50 dark:bg-slate-950/60">
            <p className="text-xs font-mono text-slate-500 mb-1">CONVERGENCE SPEED</p>
            <p className="text-sm text-slate-800 dark:text-slate-300 font-medium tabular-nums">
              &lt; 340ms Cognitive Latency
            </p>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-900 mt-3 rounded-full overflow-hidden">
              <div className="w-2/3 h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
