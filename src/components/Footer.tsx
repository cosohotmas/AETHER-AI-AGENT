import { Bot, Github, Cpu, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950/80 py-12 px-6" id="footer-section">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand identity */}
        <div className="flex items-center gap-2.5 text-slate-300">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center border border-sky-400/10">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold font-sans tracking-wide">AETHER AI AGENT</p>
            <p className="text-[10px] font-mono text-slate-500">Autonomous Workspace Core</p>
          </div>
        </div>

        {/* Info or Quick summary links */}
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <Cpu className="w-3.5 h-3.5" />
          <span>TypeScript · Express · React 19 · Tailwind v4 · Gemini API</span>
        </div>

        {/* copyright and details */}
        <div className="text-right">
          <p className="text-[11px] text-slate-500 font-sans">
            &copy; 2026 Aether Agent Showcase. All rights reserved.
          </p>
          <p className="text-[10px] text-slate-600 font-mono mt-0.5">
            Designed with absolute visual craft & single-view elegance.
          </p>
        </div>

      </div>
    </footer>
  );
}
