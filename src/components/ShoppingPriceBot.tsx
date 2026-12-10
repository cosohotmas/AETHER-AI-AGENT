import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  Tag,
  Truck,
  User,
} from "lucide-react";
import { PriceCompareResponse, ShoppingChatMessage } from "../types";

const INITIAL_ASSISTANT_MESSAGE: ShoppingChatMessage = {
  id: "shopping-welcome",
  role: "assistant",
  content:
    "안녕하세요! 피클 스타일 AI 쇼핑 어시스턴트입니다. 찾으시는 상품명이나 예산을 말씀해 주시면 실시간 웹 검색으로 주요 쇼핑몰 가격, 배송비, 카드·적립 혜택을 한눈에 비교해 드립니다.",
  timestamp: new Date(),
};

const QUICK_SHOPPING_PRESETS = [
  {
    label: "에어팟 프로 2세대",
    query: "애플 에어팟 프로 2세대 USB-C 정품 쇼핑몰별 최저가 비교해줘",
  },
  {
    label: "27인치 QHD 모니터",
    query: "30만원대 27인치 QHD IPS 모니터 가성비 모델별 가격 비교해줘",
  },
  {
    label: "헤어 스타일러 비교",
    query: "다이슨 에어랩 vs 샤크 플렉스타일 가격과 구성품 차이 비교해줘",
  },
  {
    label: "로봇청소기 추천",
    query: "로보락 vs 드리미 올인원 로봇청소기 실구매가와 혜택 비교해줘",
  },
];

const CONDITION_OPTIONS = [
  { id: "", label: "전체 비교" },
  { id: "무료배송 및 빠른배송 우선", label: "무료/빠른배송" },
  { id: "브랜드 공식몰 및 정품 인증 우선", label: "공식/정품인증" },
  { id: "카드 즉시할인 및 적립 혜택 포함 실구매가 우선", label: "카드·적립 혜택" },
];

const BUDGET_PRESETS = [
  { label: "제한 없음", value: "" },
  { label: "10만원 이하", value: "100000" },
  { label: "30만원 이하", value: "300000" },
  { label: "50만원 이하", value: "500000" },
];

const FOLLOW_UP_PROMPTS = [
  "배송비 포함 실구매가 기준으로 제일 저렴한 곳만 추려줘",
  "비슷한 성능에 더 저렴한 대안 상품도 비교해줘",
  "카드 할인이나 무이자 할부 조건이 좋은 판매처는 어디야?",
];

function isSafeHttpUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function ShoppingPriceBot() {
  const [messages, setMessages] = useState<ShoppingChatMessage[]>([
    INITIAL_ASSISTANT_MESSAGE,
  ]);
  const [queryInput, setQueryInput] = useState("");
  const [budgetInput, setBudgetInput] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const streamEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleReset = () => {
    if (isLoading) return;
    setMessages([{ ...INITIAL_ASSISTANT_MESSAGE, timestamp: new Date() }]);
    setQueryInput("");
  };

  const handleCompare = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ShoppingChatMessage = {
      id: `shop-user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    const historyPayload = messages
      .filter((m) => m.id !== "shopping-welcome" && !m.error)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setQueryInput("");
    setIsLoading(true);

    const parsedBudget =
      budgetInput.trim() && Number(budgetInput) > 0
        ? Math.round(Number(budgetInput))
        : null;

    try {
      const response = await fetch("./api/shopping/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          budget_krw: parsedBudget,
          condition: selectedCondition || null,
          history: historyPayload,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "가격 비교 요청 처리에 실패했습니다."
        );
      }

      const comparison = data as PriceCompareResponse;
      const assistantMsg: ShoppingChatMessage = {
        id: `shop-bot-${Date.now()}`,
        role: "assistant",
        content: comparison.summary,
        timestamp: new Date(),
        comparison,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "실시간 가격 비교 중 오류가 발생했습니다.";
      const errMsg: ShoppingChatMessage = {
        id: `shop-err-${Date.now()}`,
        role: "assistant",
        content: message,
        timestamp: new Date(),
        error: message,
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const lastHasComparison = messages.some(
    (m) => m.role === "assistant" && Boolean(m.comparison)
  );

  return (
    <section
      className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-200 dark:border-slate-900"
      id="shopping-section"
    >
      <div className="max-w-3xl mx-auto text-center mb-12">
        <p className="text-xs font-medium tracking-wide text-emerald-700 dark:text-emerald-400 mb-3">
          실시간 웹 검색 기반 AI 쇼핑 어시스턴트
        </p>
        <h2
          className="text-3xl sm:text-4xl font-bold font-sans text-slate-900 dark:text-white tracking-tight"
          style={{ textWrap: "balance" }}
        >
          피클 스타일 대화형 상품 가격 비교 챗봇
        </h2>
        <p className="text-slate-600 dark:text-slate-400 mt-4 text-sm sm:text-base leading-relaxed">
          원하는 상품이나 예산, 배송 조건을 채팅으로 입력하면 실시간 웹 검색을 통해
          주요 쇼핑몰의 판매가와 배송·카드 혜택을 비교하고 최적 구매처를 제안합니다.
        </p>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Sidebar: Filters & Quick Presets */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950/70 shadow-sm dark:shadow-none p-6 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                검색 조건 설정
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                예산과 우선 조건을 고르면 대화 답변에 반영됩니다.
              </p>
            </div>

            {/* Budget Filter */}
            <div className="space-y-2.5">
              <label
                htmlFor="shopping-budget-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                희망 예산 상한 (원)
              </label>
              <input
                id="shopping-budget-input"
                type="number"
                min={0}
                step={10000}
                value={budgetInput}
                disabled={isLoading}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="예: 350000 (미입력 시 전체)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 tabular-nums placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
              />
              <div className="grid grid-cols-2 gap-1.5">
                {BUDGET_PRESETS.map((preset) => {
                  const isActive = budgetInput === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={isLoading}
                      onClick={() => setBudgetInput(preset.value)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                        isActive
                          ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40"
                          : "bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority Condition */}
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                우선 비교 기준
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {CONDITION_OPTIONS.map((opt) => {
                  const isActive = selectedCondition === opt.id;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={isLoading}
                      onClick={() => setSelectedCondition(opt.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                        isActive
                          ? "bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/40"
                          : "bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Starter Queries */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800/80 space-y-2.5">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              빠른 비교 예시 질문
            </p>
            <div className="space-y-2">
              {QUICK_SHOPPING_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleCompare(preset.query)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 hover:border-emerald-500/50 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">
                      {preset.label}
                    </span>
                    <Search className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {preset.query}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Panel: Conversational Comparison Stream */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950/70 shadow-sm dark:shadow-none flex flex-col h-[640px] overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-transparent flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  쇼핑 가격 비교 어시스턴트
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  실시간 웹 검색 그라운딩 · 판매처별 가격 및 혜택 비교
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>대화 초기화</span>
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg) => {
              const isAssistant = msg.role === "assistant";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${
                    isAssistant ? "justify-start" : "justify-end"
                  }`}
                >
                  {isAssistant && (
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                      <ShoppingBag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    </div>
                  )}

                  <div
                    className={`rounded-2xl p-4 text-sm leading-relaxed ${
                      isAssistant
                        ? "w-full max-w-[92%] bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 text-slate-800 dark:text-slate-200 space-y-4"
                        : "max-w-[82%] bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/25 text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {msg.error ? (
                      <div className="flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-rose-800 dark:text-rose-200">
                            가격 비교를 완료할 수 없습니다
                          </p>
                          <p className="mt-1 leading-relaxed">{msg.error}</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Metadata Header when product comparison exists */}
                        {msg.comparison &&
                          (msg.comparison.product_name ||
                            msg.comparison.price_range) && (
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800/80">
                              {msg.comparison.product_name && (
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {msg.comparison.product_name}
                                </span>
                              )}
                              {msg.comparison.product_name &&
                                msg.comparison.price_range && (
                                  <span aria-hidden="true">·</span>
                                )}
                              {msg.comparison.price_range && (
                                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                                  {msg.comparison.price_range}
                                </span>
                              )}
                            </div>
                          )}

                        {/* Conversational summary */}
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                          {msg.content}
                        </p>

                        {/* Best Pick Recommendation */}
                        {msg.comparison?.best_pick && (
                          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                              <Tag className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                추천 판매처 · {msg.comparison.best_pick.mall_name}
                              </span>
                            </div>
                            {msg.comparison.best_pick.reason && (
                              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                {msg.comparison.best_pick.reason}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Offers Comparison List */}
                        {msg.comparison && msg.comparison.offers.length > 0 && (
                          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950/70">
                            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-transparent flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                              <span>쇼핑몰별 가격 비교</span>
                              <span className="tabular-nums">
                                {msg.comparison.offers.length}곳 조회
                              </span>
                            </div>
                            <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                              {msg.comparison.offers.map((offer, idx) => {
                                const validUrl = isSafeHttpUrl(offer.url);
                                return (
                                  <div
                                    key={idx}
                                    className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                      offer.is_best
                                        ? "bg-emerald-500/[0.06] dark:bg-emerald-500/[0.04]"
                                        : ""
                                    }`}
                                  >
                                    <div className="space-y-1 min-w-0">
                                      <div className="flex flex-wrap items-center gap-2 text-xs">
                                        <span className="font-semibold text-slate-900 dark:text-white">
                                          {offer.mall_name}
                                        </span>
                                        {offer.is_best && (
                                          <>
                                            <span
                                              aria-hidden="true"
                                              className="text-slate-400 dark:text-slate-600"
                                            >
                                              ·
                                            </span>
                                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                              최적 추천
                                            </span>
                                          </>
                                        )}
                                        {offer.shipping_info && (
                                          <>
                                            <span
                                              aria-hidden="true"
                                              className="text-slate-400 dark:text-slate-600"
                                            >
                                              ·
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                              <Truck className="w-3 h-3 shrink-0" />
                                              <span>{offer.shipping_info}</span>
                                            </span>
                                          </>
                                        )}
                                      </div>

                                      <p className="text-xs text-slate-700 dark:text-slate-300 truncate">
                                        {offer.product_title}
                                      </p>

                                      {(offer.benefits || offer.note) && (
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                          {[offer.benefits, offer.note]
                                            .filter(Boolean)
                                            .join(" · ")}
                                        </p>
                                      )}
                                    </div>

                                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                                      <span className="text-sm font-bold font-mono tabular-nums text-sky-700 dark:text-sky-300">
                                        {offer.price_text}
                                      </span>
                                      {validUrl && (
                                        <a
                                          href={offer.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                                        >
                                          <span>판매처 이동</span>
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Buying Tips */}
                        {msg.comparison &&
                          msg.comparison.buying_tips.length > 0 && (
                            <div className="pt-1 space-y-1.5">
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-300">
                                구매 전 체크 포인트
                              </p>
                              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                                {msg.comparison.buying_tips.map((tip, i) => (
                                  <li key={i}>{tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                        {/* Grounding Sources */}
                        {msg.comparison && msg.comparison.sources.length > 0 && (
                          <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 space-y-1.5">
                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              실시간 웹 검색 출처
                            </p>
                            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                              {msg.comparison.sources.map(
                                (src, sIdx) =>
                                  isSafeHttpUrl(src.url) && (
                                    <a
                                      key={sIdx}
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-sky-700 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 hover:underline max-w-[260px]"
                                    >
                                      <span className="truncate">
                                        {src.title}
                                      </span>
                                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                    </a>
                                  )
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    <div className="flex justify-end text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 pt-1">
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>

                  {!isAssistant && (
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <div className="rounded-2xl p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2.5">
                  <Loader2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 animate-spin" />
                  <span>
                    실시간 웹 검색으로 쇼핑몰별 가격과 혜택을 비교하고 있습니다...
                  </span>
                </div>
              </div>
            )}

            <div ref={streamEndRef} />
          </div>

          {/* Contextual Follow-up Prompts */}
          {lastHasComparison && !isLoading && (
            <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800/60 bg-slate-50/70 dark:bg-slate-950/60 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                후속 질문:
              </span>
              {FOLLOW_UP_PROMPTS.map((followUp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCompare(followUp)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-900 hover:border-emerald-500/40 text-xs text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {followUp}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCompare(queryInput);
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/80 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={queryInput}
              disabled={isLoading}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="비교할 상품명, 모델명, 예산을 자유롭게 입력해 보세요 (예: 소니 WH-1000XM5 최저가 비교)"
              className="flex-1 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
            />
            <button
              type="submit"
              disabled={!queryInput.trim() || isLoading}
              className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>가격 비교</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
