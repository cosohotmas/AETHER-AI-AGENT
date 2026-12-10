import React, { useState, useRef, useEffect } from "react";
import {
  Bot, Send, User, HelpCircle, Loader2, Info, AlertCircle,
} from "lucide-react";
import { Message } from "../types";

export default function ChatSandbox() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "안녕하세요! 저는 지능형 자율 작업 오케스트레이터 **Aether(에더)**입니다. 워크스페이스 내에서 작업을 자율적으로 분할하고 계획하여 완벽한 솔루션을 제시합니다. 저와 대화하며 에이전트 구조에 대해 알아보고 궁금한 점을 질문해 보세요!",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isApiMock, setIsApiMock] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Quick prompt templates
  const starterPrompts = [
    {
      label: "에이전트란?",
      text: "AI 에이전트와 일반 챗봇의 핵심 차이점이 무엇인가요?",
    },
    {
      label: "지원 역량",
      text: "Aether는 구체적으로 어떤 기능들과 도구를 실행할 수 있나요?",
    },
    {
      label: "기술 스택",
      text: "Aether 에이전트를 빌드하는 데 어떤 기술 스택들이 사용되었나요?",
    },
    {
      label: "메모리 구조",
      text: "에이전트의 단기 메모리와 장기 메모리는 대화에서 어떻게 기여하나요?",
    },
  ];

  // Auto-scroll chat panel to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("./api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          history: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("서버와의 통신이 원활하지 않습니다.");
      }

      const data = await response.json();

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.content,
        timestamp: new Date(),
        isMock: data.isMock,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setIsApiMock(!!data.isMock);
    } catch (err: unknown) {
      console.error("Chat error:", err);

      setTimeout(() => {
        const fallbackMsg: Message = {
          id: `assistant-fallback-${Date.now()}`,
          role: "assistant",
          content: `**[시스템 알림]** 로컬 데모 모드 연동 중.\n\n요청 주신 "${trimmed}" 과제에 대해 에이전트의 로컬 데이터베이스를 조회해 보세요!\n\n현재 데모 모드에서는 사전 정의된 키워드 검색을 바탕으로 한 친절한 설명만을 제공하고 있습니다. 실제 AI 연동을 위해 **Settings > Secrets** 탭에 GEMINI_API_KEY가 입력되었는지 확인해 주시기 바랍니다.`,
          timestamp: new Date(),
          isMock: true,
        };
        setMessages((prev) => [...prev, fallbackMsg]);
        setIsApiMock(true);
        setIsLoading(false);
      }, 800);
      return;
    } finally {
      setIsLoading(false);
    }
  };

  // Inline formatter to support basic markdown rendering (bold, lists, code) safely
  const formatMessageText = (text: string) => {
    if (!text) return "";

    const lines = text.split("\n");
    return lines.map((line, idx) => {
      const listMatch = line.match(/^(\d+)\.\s(.*)/);
      if (listMatch) {
        return (
          <p key={idx} className="my-1 text-slate-700 dark:text-slate-300 leading-relaxed pl-2">
            <span className="pl-2">
              <strong className="text-sky-700 dark:text-sky-400 font-mono mr-1.5">
                {listMatch[1]}.
              </strong>
              {renderInlineMarkdown(listMatch[2])}
            </span>
          </p>
        );
      }

      const uListMatch = line.match(/^[-*]\s(.*)/);
      if (uListMatch) {
        return (
          <p key={idx} className="my-1 text-slate-700 dark:text-slate-300 leading-relaxed pl-2">
            <span className="pl-2 flex items-start gap-1.5">
              <span className="text-indigo-600 dark:text-indigo-400 mt-1.5 text-[8px]">●</span>
              <span>{renderInlineMarkdown(uListMatch[1])}</span>
            </span>
          </p>
        );
      }

      return (
        <p key={idx} className="min-h-[1.2em] text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
          {renderInlineMarkdown(line)}
        </p>
      );
    });
  };

  const renderInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    const boldRegex = /\*\*(.*?)\*\*/g;
    let match;
    let lastIndex = 0;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          parseCodeInline(text.substring(lastIndex, match.index), `seg-${lastIndex}`)
        );
      }
      parts.push(
        <strong
          key={`bold-${match.index}`}
          className="text-slate-900 dark:text-white font-semibold"
        >
          {parseCodeInline(match[1], `bold-inner-${match.index}`)}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(parseCodeInline(text.substring(lastIndex), `tail-${lastIndex}`));
    }

    return parts.length > 0 ? parts : [text];
  };

  const parseCodeInline = (text: string, keyPrefix: string): React.ReactNode => {
    const codeRegex = /`(.*?)`/g;
    let match;
    let lastIndex = 0;
    const parts: React.ReactNode[] = [];

    while ((match = codeRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(
        <code
          key={`${keyPrefix}-code-${match.index}`}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sky-700 dark:text-sky-400 font-mono text-[11px] font-medium mx-0.5"
        >
          {match[1]}
        </code>
      );
      lastIndex = codeRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? (
      <React.Fragment key={`${keyPrefix}-frag`}>{parts}</React.Fragment>
    ) : (
      text
    );
  };

  return (
    <section
      className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-200 dark:border-slate-900"
      id="chat-section"
    >
      <div className="text-center mb-12">
        <h2 className="text-xs font-mono tracking-widest text-indigo-600 dark:text-indigo-400 uppercase mb-3">
          Live Interactive Chat
        </h2>
        <h3
          className="text-3xl sm:text-4xl font-bold font-sans text-slate-900 dark:text-white"
          style={{ textWrap: "balance" }}
        >
          AETHER 에이전트 샌드박스 대화
        </h3>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto mt-4 text-sm sm:text-base">
          백엔드에 안전하게 연결된 실제 AI 에이전트와 실시간 대화를 나누어 보세요. 에이전트의 성격과 사고방식을 직접 시험해 볼 수 있습니다.
        </p>
      </div>

      {/* Info Banner */}
      <div
        className="max-w-4xl mx-auto mb-6 p-4 rounded-xl border border-indigo-500/20 bg-indigo-50/70 dark:bg-indigo-500/5 flex items-start gap-3"
        id="api-status-banner"
      >
        {isApiMock ? (
          <AlertCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        ) : (
          <Info className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        )}
        <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {isApiMock ? (
            <p>
              현재 <strong className="text-slate-900 dark:text-slate-200">로컬 데모 모드</strong>로 구동 중입니다. 실제 실시간 지능형 연산을 가동하려면{" "}
              <strong className="text-slate-900 dark:text-slate-200">Settings &gt; Secrets</strong>에서{" "}
              <code className="bg-white dark:bg-slate-950 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-sky-700 dark:text-sky-400">
                GEMINI_API_KEY
              </code>
              를 설정해 주세요.
            </p>
          ) : (
            <p>
              <strong className="text-slate-900 dark:text-slate-200">실시간 AI 연결 모드 가동 중</strong>: 백엔드에 연결된 Gemini 4 Hydrogen 모델이 사용자 요청을 추론하여 답변을 생성하고 있습니다.
            </p>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch" id="chat-container">
        {/* Starter Prompts Sidebar (Left: 4 cols) */}
        <div className="md:col-span-4 flex flex-col gap-3" id="chat-prompts-sidebar">
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/60 shadow-sm dark:shadow-none flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4 text-xs font-mono text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-900 pb-2">
                <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>QUICK STARTERS</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-500 mb-4 leading-relaxed">
                질문하기 막막할 때는 아래 프리셋을 클릭해 보세요. 에이전트가 개념적이고 상세한 답변을 순식간에 구조화해 드립니다.
              </p>
            </div>

            <div className="space-y-2" id="starter-buttons-group">
              {starterPrompts.map((p, i) => (
                <button
                  key={i}
                  disabled={isLoading}
                  onClick={() => handleSendMessage(p.text)}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-900 hover:border-indigo-500/40 bg-slate-50/70 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-all duration-300 cursor-pointer disabled:opacity-40"
                  id={`starter-prompt-${i}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-slate-300">{p.label}</span>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-600">ASK ↗</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 truncate">{p.text}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Chat Area (Right: 8 cols) */}
        <div
          className="md:col-span-8 border border-slate-200 dark:border-slate-900 rounded-2xl bg-white dark:bg-slate-950/60 overflow-hidden flex flex-col h-[520px] justify-between shadow-lg dark:shadow-2xl"
          id="chat-window-frame"
        >
          {/* Channel Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-900 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 border border-indigo-400/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h5 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Aether Core Interface</span>
                  {isApiMock && (
                    <span className="text-[9px] font-mono font-bold bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded text-indigo-700 dark:text-indigo-400">
                      DEMO MODE
                    </span>
                  )}
                </h5>
                <p className="text-[10px] text-slate-500 font-mono">
                  Status: Awaiting direct workspace goals
                </p>
              </div>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4" id="chat-messages-stream">
            {messages.map((m) => {
              const isAssistant = m.role === "assistant";
              return (
                <div
                  key={m.id}
                  className={`flex gap-3.5 ${isAssistant ? "justify-start" : "justify-end"}`}
                >
                  {isAssistant && (
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    </div>
                  )}

                  <div
                    className={`p-4 rounded-2xl max-w-[85%] text-xs shadow-xs leading-relaxed ${
                      isAssistant
                        ? "bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-900 text-slate-800 dark:text-slate-200"
                        : "bg-sky-50 dark:bg-gradient-to-br dark:from-sky-500/20 dark:to-indigo-500/20 border border-sky-200 dark:border-sky-500/10 text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    <div className="space-y-1">
                      {isAssistant ? (
                        formatMessageText(m.content)
                      ) : (
                        <p className="font-sans text-slate-900 dark:text-slate-200">{m.content}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-1.5 mt-2.5 pt-1.5 border-t border-slate-200/70 dark:border-slate-900/20 text-[9px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                      <span>
                        {m.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>

                  {!isAssistant && (
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing indicator */}
            {isLoading && (
              <div className="flex gap-3.5 justify-start">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-900 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-spin" />
                  <span>Aether가 메시지를 분석하고 계획 수립 중...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Form Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-900 bg-slate-50/70 dark:bg-slate-950/40 flex items-center gap-2"
            id="chat-input-form"
          >
            <input
              type="text"
              value={inputValue}
              disabled={isLoading}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Aether에게 질문을 입력하거나 빠른 시작 질문을 선택해 보세요..."
              className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl py-3 px-4 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 placeholder:text-slate-400 dark:placeholder:text-slate-600 font-sans"
              id="chat-message-input"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed shrink-0 flex items-center justify-center cursor-pointer shadow-md shadow-indigo-500/15"
              id="chat-send-btn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
