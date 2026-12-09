import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Mail,
  Sparkles,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileSpreadsheet,
  Database,
  Server,
} from "lucide-react";
import { BackendHealth, ComhwalBriefing } from "../types";

export default function ComhwalMailer() {
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [focusTopic, setFocusTopic] = useState("");
  const [briefing, setBriefing] = useState<ComhwalBriefing | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [sendResult, setSendResult] = useState<{
    subject: string;
    recipient: string;
    provider: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: BackendHealth | null) => {
        if (active && data) setHealth(data);
      })
      .catch(() => {
        // Ignore transient health polling failure
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGenerate = async () => {
    if (isGenerating || isSending) return;
    setIsGenerating(true);
    setErrorMsg("");
    setSendResult(null);

    try {
      const response = await fetch("/api/comhwal/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focus_topic: focusTopic.trim() || null }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || data.error || "문제 생성에 실패했습니다.");
      }

      setBriefing(data.briefing);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "문제 생성 중 오류가 발생했습니다."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendEmail = async () => {
    if (isSending || isGenerating) return;
    setIsSending(true);
    setErrorMsg("");
    setSendResult(null);

    try {
      const response = await fetch("/api/comhwal/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: health?.recipientEmail || "cosohotmas@gmail.com",
          focus_topic: focusTopic.trim() || null,
          briefing: briefing || null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || data.error || "이메일 발송에 실패했습니다.");
      }

      if (data.briefing) {
        setBriefing(data.briefing);
      }
      setSendResult({
        subject: data.subject,
        recipient: data.recipient,
        provider: data.provider,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "이메일 발송 중 오류가 발생했습니다."
      );
    } finally {
      setIsSending(false);
    }
  };

  const recipientLabel = health?.recipientEmail || "cosohotmas@gmail.com";

  return (
    <section
      className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-900"
      id="comhwal-section"
    >
      <div className="text-center mb-12">
        <h2 className="text-xs font-mono tracking-widest text-emerald-400 uppercase mb-3">
          Daily Automation Agent · Python FastAPI + Vercel Cron
        </h2>
        <h3 className="text-3xl sm:text-4xl font-bold font-sans text-white">
          컴활 1급 실기 상시시험 매일 이메일 브리핑
        </h3>
        <p className="text-slate-400 max-w-2xl mx-auto mt-4 text-sm sm:text-base">
          Python FastAPI 백엔드와 Vercel Cron(매일 오전 08:00 KST)이 최신 상시시험 핵심 유형(엑셀·액세스 실전 문제 및 풀이)을 생성해{" "}
          <span className="text-sky-400 font-mono">{recipientLabel}</span> 으로 자동 발송합니다.
        </p>
      </div>

      {/* Status Bar */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-4 rounded-xl border border-slate-900 bg-slate-950/60 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sky-400">
            <Server className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase">Backend Engine</p>
            <p className="text-xs font-semibold text-slate-200 mt-0.5">
              FastAPI (`api/index.py`)
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-900 bg-slate-950/60 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-indigo-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase">Daily Schedule</p>
            <p className="text-xs font-semibold text-slate-200 mt-0.5">
              {health?.scheduleKst || "매일 오전 08:00 (UTC 23:00)"}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-900 bg-slate-950/60 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase">Mail Delivery</p>
            <p className="text-xs font-semibold text-slate-200 mt-0.5">
              {health?.emailConfigured
                ? `연동 완료 (${health.emailProvider.toUpperCase()})`
                : "SMTP / Resend 환경변수 대기"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Workspace Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto rounded-2xl border border-slate-900 bg-slate-950/60 p-6 sm:p-8 shadow-2xl space-y-6"
      >
        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-end">
          <div className="flex-1">
            <label
              htmlFor="comhwal-focus-input"
              className="block text-xs font-mono text-slate-400 mb-2"
            >
              집중 출제 테마 (선택 사항 · 비워두면 오늘의 상시 빈출 유형 자동 선정)
            </label>
            <input
              id="comhwal-focus-input"
              type="text"
              value={focusTopic}
              disabled={isGenerating || isSending}
              onChange={(e) => setFocusTopic(e.target.value)}
              placeholder="예: 배열수식 INDEX/MATCH + 액세스 실행 쿼리"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-sky-500/50 placeholder:text-slate-600"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating || isSending}
              className="px-5 py-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
              id="btn-generate-comhwal"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
              ) : (
                <Sparkles className="w-4 h-4 text-sky-400" />
              )}
              <span>{isGenerating ? "문제 생성 중..." : "오늘의 상시 문제 생성"}</span>
            </button>

            <button
              type="button"
              onClick={handleSendEmail}
              disabled={isSending || isGenerating}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-white text-xs sm:text-sm font-medium transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
              id="btn-send-comhwal"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{isSending ? "발송 중..." : `${recipientLabel} 로 즉시 발송`}</span>
            </button>
          </div>
        </div>

        {/* Feedback Banners */}
        {errorMsg && (
          <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 flex items-start gap-3 text-xs text-rose-300 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-200">실행 안내</p>
              <p className="mt-1">{errorMsg}</p>
            </div>
          </div>
        )}

        {sendResult && (
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-start gap-3 text-xs text-emerald-300 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-200">이메일 발송 완료</p>
              <p className="mt-1">
                <strong>{sendResult.recipient}</strong> 으로{" "}
                <span className="font-mono">{sendResult.subject}</span> 발송이 완료되었습니다. (Provider:{" "}
                {sendResult.provider.toUpperCase()})
              </p>
            </div>
          </div>
        )}

        {/* Briefing Preview */}
        {briefing ? (
          <div className="space-y-5 pt-2">
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/80">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-mono text-sky-400 font-bold">
                  {briefing.date} · DAILY BRIEFING
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  수신 대상: {recipientLabel}
                </span>
              </div>
              <h4 className="text-lg font-bold text-white">{briefing.round_title}</h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                {briefing.trend_focus}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Excel Problem */}
              <div className="p-5 rounded-xl border border-slate-800 bg-slate-950/90 space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>1과목 Excel · {briefing.excel_problem.category}</span>
                </div>
                <h5 className="text-sm font-bold text-white">
                  {briefing.excel_problem.title}
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {briefing.excel_problem.question}
                </p>
                <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-sky-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                  {briefing.excel_problem.formula_or_code}
                </pre>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong className="text-slate-200">해설 & 감점 포인트:</strong>{" "}
                  {briefing.excel_problem.explanation}
                </p>
              </div>

              {/* Access Problem */}
              <div className="p-5 rounded-xl border border-slate-800 bg-slate-950/90 space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono text-purple-400">
                  <Database className="w-4 h-4" />
                  <span>2과목 Access · {briefing.access_problem.category}</span>
                </div>
                <h5 className="text-sm font-bold text-white">
                  {briefing.access_problem.title}
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {briefing.access_problem.question}
                </p>
                <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-purple-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                  {briefing.access_problem.formula_or_code}
                </pre>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong className="text-slate-200">해설 & 감점 포인트:</strong>{" "}
                  {briefing.access_problem.explanation}
                </p>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/70">
              <p className="text-xs font-mono text-amber-400 font-bold mb-2">
                시험장 직전 체크리스트
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
                {briefing.quick_tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-xl border border-dashed border-slate-800 text-center text-xs text-slate-500">
            상단의 <strong>오늘의 상시 문제 생성</strong> 버튼을 눌러 오늘자 컴활 1급 실기(엑셀·액세스) 브리핑을 미리 확인하거나,{" "}
            <strong>즉시 발송</strong>을 실행해 보세요.
          </div>
        )}
      </motion.div>
    </section>
  );
}
