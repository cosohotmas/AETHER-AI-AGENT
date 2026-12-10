import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import Hero from "./components/Hero";
import Capabilities from "./components/Capabilities";
import AgentSimulator from "./components/AgentSimulator";
import ComhwalMailer from "./components/ComhwalMailer";
import ShoppingPriceBot from "./components/ShoppingPriceBot";
import ChatSandbox from "./components/ChatSandbox";
import Footer from "./components/Footer";

type ThemeMode = "light" | "dark";

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem("aether-theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const simulatorRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("aether-theme", theme);
    } catch {
      // Ignore storage failures in restricted frames
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const scrollToSimulator = () => {
    simulatorRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToChat = () => {
    chatRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors duration-200"
      id="app-wrapper"
    >
      {/* Top Navigation Bar (3-Zone Contract) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-900/90 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#hero-section"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            AETHER
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            <a
              href="#capabilities-section"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              아키텍처
            </a>
            <a
              href="#simulator-section"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              시뮬레이터
            </a>
            <a
              href="#comhwal-section"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              컴활 자동화
            </a>
            <a
              href="#shopping-section"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              가격 비교
            </a>
            <a
              href="#chat-section"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              에이전트 대화
            </a>
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "다크 모드로 전환" : "라이트 모드로 전환"}
            aria-pressed={theme === "dark"}
            id="theme-toggle-btn"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === "light" ? (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span>다크 모드</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>라이트 모드</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative w-full">
        <Hero
          onScrollToSimulator={scrollToSimulator}
          onScrollToChat={scrollToChat}
        />

        <Capabilities />

        <div ref={simulatorRef}>
          <AgentSimulator />
        </div>

        <ComhwalMailer />

        <ShoppingPriceBot />

        <div ref={chatRef}>
          <ChatSandbox />
        </div>
      </main>

      <Footer />
    </div>
  );
}
