import crypto from "crypto";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const MODEL_NAME = "gemini-4-hydrogen";
const DEFAULT_DEMO_RECIPIENT = "demo@example.com";
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

app.use(express.json());

// Initialize Gemini AI securely server-side if key is present
const PLACEHOLDER_GEMINI_KEYS = new Set([
  "",
  "MY_GEMINI_API_KEY",
  "your_gemini_api_key",
  "구글_AI_Studio_API_키",
]);
const rawApiKey = (process.env.GEMINI_API_KEY || "")
  .trim()
  .replace(/^["']+|["']+$/g, "")
  .trim();
const apiKey = PLACEHOLDER_GEMINI_KEYS.has(rawApiKey) ? "" : rawApiKey;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini AI client successfully initialized on the server.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY found, running in local simulated mode for chat.");
}

const FALLBACK_MODEL_NAME = "gemini-3.5-flash-lite";

function isRateLimitError(error: unknown): boolean {
  const status = (error as { status?: number; statusCode?: number; code?: number } | null)?.status
    ?? (error as { statusCode?: number } | null)?.statusCode
    ?? (error as { code?: number } | null)?.code;
  if (status === 429) return true;
  const raw = error instanceof Error ? error.message : String(error || "");
  const upper = raw.toUpperCase();
  return upper.includes("RESOURCE_EXHAUSTED") || upper.includes("TOO MANY REQUESTS") || /\b429\b/.test(upper);
}

async function generateShoppingWithRetry(
  client: GoogleGenAI,
  contents: string,
  systemInstruction: string
) {
  try {
    return await client.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });
  } catch (firstErr) {
    if (!isRateLimitError(firstErr)) {
      throw firstErr;
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return await client.models.generateContent({
      model: FALLBACK_MODEL_NAME,
      contents,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });
  }
}

function mapGeminiError(error: unknown, context: string): { statusCode: number; detail: string } {
  const raw = error instanceof Error ? error.message : String(error || "");
  const upper = raw.toUpperCase();

  if (upper.includes("API_KEY_INVALID") || upper.includes("API KEY NOT VALID")) {
    return {
      statusCode: 400,
      detail: `${context}: 등록된 GEMINI_API_KEY가 유효하지 않습니다. Settings > Secrets 또는 Vercel Environment Variables에 Google AI Studio에서 발급받은 유효한 키(AQ.... 또는 AIza...)가 따옴표·공백 없이 정확히 입력되었는지 확인해 주세요.`,
    };
  }
  if (upper.includes("PERMISSION_DENIED")) {
    return {
      statusCode: 403,
      detail: `${context}: Gemini API 키 권한이 거부되었습니다(403). Settings > Secrets에서 API 키를 확인해 주세요.`,
    };
  }
  if (isRateLimitError(error)) {
    return {
      statusCode: 429,
      detail: `${context}: 무료 등급(Free Tier) API 키의 분당/일일 요청 한도 또는 실시간 웹 검색 한도를 초과했습니다(429). 약 1분 후 다시 시도하거나, Google AI Studio의 결제 설정에서 유료 등급(Pay-as-you-go)을 연결해 주세요.`,
    };
  }
  return { statusCode: 500, detail: `${context}: ${raw}` };
}

interface ExamProblem {
  category: string;
  title: string;
  question: string;
  formula_or_code: string;
  explanation: string;
}

interface ComhwalBriefing {
  date: string;
  round_title: string;
  trend_focus: string;
  excel_problem: ExamProblem;
  access_problem: ExamProblem;
  quick_tips: string[];
}

function getAllowedRecipient(): string {
  const configured = process.env.RECIPIENT_EMAIL?.trim() || "";
  if (configured && EMAIL_REGEX.test(configured)) {
    return configured;
  }
  return DEFAULT_DEMO_RECIPIENT;
}

function maskEmail(email: string): string {
  const clean = email.trim();
  if (!clean || clean.toLowerCase() === DEFAULT_DEMO_RECIPIENT) {
    return DEFAULT_DEMO_RECIPIENT;
  }
  const atIndex = clean.indexOf("@");
  if (atIndex === -1) return "***";
  const local = clean.slice(0, atIndex);
  const domain = clean.slice(atIndex + 1);
  const visible = local.length > 2 ? local.slice(0, 2) : local.slice(0, 1);
  return `${visible}***@${domain}`;
}

function getEmailProviderStatus(): { configured: boolean; provider: string } {
  const resendKey = process.env.RESEND_API_KEY?.trim() || "";
  const smtpUser = process.env.SMTP_USER?.trim() || "";
  const smtpPass = process.env.SMTP_APP_PASSWORD?.trim() || "";

  if (resendKey && resendKey !== "MY_RESEND_API_KEY") {
    return { configured: true, provider: "resend" };
  }
  if (smtpUser && smtpPass && smtpPass !== "MY_SMTP_APP_PASSWORD") {
    return { configured: true, provider: "smtp" };
  }
  return { configured: false, provider: "none" };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getKstDateInfo(): { dateStr: string; weekdayKo: string } {
  const now = new Date();
  const kstMs = now.getTime() + 9 * 60 * 60 * 1000;
  const kstDate = new Date(kstMs);
  const dateStr = kstDate.toISOString().slice(0, 10);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const weekdayKo = days[kstDate.getUTCDay()];
  return { dateStr, weekdayKo };
}

async function generateComhwalBriefing(focusTopic?: string): Promise<ComhwalBriefing> {
  if (!ai) {
    throw new Error(
      "GEMINI_API_KEY가 설정되지 않아 컴활 1급 실기 문제를 생성할 수 없습니다. Settings > Secrets 또는 환경변수에 GEMINI_API_KEY를 설정해 주세요."
    );
  }

  const { dateStr, weekdayKo } = getKstDateInfo();
  const topicHint =
    focusTopic && focusTopic.trim()
      ? `오늘의 집중 테마는 '${focusTopic.trim()}' 입니다.`
      : "최근 대한상공회의소 컴퓨터활용능력 1급 실기 상시시험 고빈도 출제 유형을 균형 있게 선정하세요.";

  const systemInstruction =
    "당신은 대한민국 대한상공회의소 '컴퓨터활용능력 1급 실기(상시시험)' 전문 강사입니다. " +
    "수험생이 매일 아침 이메일로 받아보고 바로 실전 감각을 익힐 수 있도록 정확하고 실무적인 한국어 시험 브리핑을 작성하세요. " +
    "1과목(엑셀: 배열수식, INDEX/MATCH, SUMPRODUCT, 사용자 정의 함수 VBA, 피벗테이블, ADO/UserForm 프로시저 등) 1문제와 " +
    "2과목(액세스: 실행 쿼리, 크로스탭/매개변수 쿼리, DLookup/DoCmd 이벤트 프로시저, 보고서 그룹화/요약 등) 1문제를 반드시 포함하세요. " +
    "수식/SQL/VBA 코드는 실제 시험에서 채점 기준에 맞게 정확히 작성하고, 감점 주의 포인트를 구체적으로 짚어주세요.";

  const prompt =
    `날짜: ${dateStr} (${weekdayKo}요일)\n` +
    `${topicHint}\n` +
    "오늘자 컴활 1급 실기 상시 시험 대비 데일리 문제 세트를 JSON 스키마에 맞춰 생성해 주세요.";

  const problemSchema = {
    type: Type.OBJECT,
    properties: {
      category: { type: Type.STRING },
      title: { type: Type.STRING },
      question: { type: Type.STRING },
      formula_or_code: { type: Type.STRING },
      explanation: { type: Type.STRING },
    },
    required: ["category", "title", "question", "formula_or_code", "explanation"],
  };

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          round_title: { type: Type.STRING },
          trend_focus: { type: Type.STRING },
          excel_problem: problemSchema,
          access_problem: problemSchema,
          quick_tips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          "date",
          "round_title",
          "trend_focus",
          "excel_problem",
          "access_problem",
          "quick_tips",
        ],
      },
    },
  });

  const rawText = (response.text ?? "").trim();
  if (!rawText) {
    throw new Error("Gemini API로부터 유효한 응답을 받지 못했습니다.");
  }

  const parsed = JSON.parse(rawText) as ComhwalBriefing;
  parsed.date = dateStr;
  return parsed;
}

function renderBriefingHtml(briefing: ComhwalBriefing): string {
  const tipsHtml = briefing.quick_tips
    .map((tip) => `<li style="margin-bottom:6px;color:#cbd5e1;">${escapeHtml(tip)}</li>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="ko">
<head><meta charset="UTF-8"><title>${escapeHtml(briefing.round_title)}</title></head>
<body style="margin:0;padding:24px;background-color:#020617;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:680px;margin:0 auto;background-color:#0f172a;border:1px solid #1e293b;border-radius:16px;padding:28px;">
    <p style="margin:0 0 8px 0;font-size:12px;color:#38bdf8;font-weight:700;letter-spacing:0.08em;">DAILY COMHWAL LV.1 PRACTICAL BRIEFING</p>
    <h1 style="margin:0 0 12px 0;font-size:22px;color:#ffffff;">${escapeHtml(briefing.round_title)}</h1>
    <p style="margin:0 0 20px 0;font-size:13px;color:#94a3b8;">발행일: ${escapeHtml(briefing.date)} (KST)</p>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:16px;margin-bottom:20px;">
      <p style="margin:0 0 6px 0;font-size:12px;color:#818cf8;font-weight:700;">최근 상시시험 핵심 트렌드</p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#e2e8f0;">${escapeHtml(briefing.trend_focus)}</p>
    </div>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:18px;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:12px;color:#34d399;font-weight:700;">1과목 · 스프레드시트 (Excel) | ${escapeHtml(briefing.excel_problem.category)}</p>
      <h2 style="margin:0 0 10px 0;font-size:16px;color:#ffffff;">${escapeHtml(briefing.excel_problem.title)}</h2>
      <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#cbd5e1;white-space:pre-line;">${escapeHtml(briefing.excel_problem.question)}</p>
      <pre style="margin:0 0 12px 0;padding:12px;background-color:#0f172a;border:1px solid #334155;border-radius:8px;color:#38bdf8;font-size:13px;overflow-x:auto;white-space:pre-wrap;">${escapeHtml(briefing.excel_problem.formula_or_code)}</pre>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;"><strong style="color:#f8fafc;">해설 & 감점 포인트:</strong> ${escapeHtml(briefing.excel_problem.explanation)}</p>
    </div>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:18px;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:12px;color:#c084fc;font-weight:700;">2과목 · 데이터베이스 (Access) | ${escapeHtml(briefing.access_problem.category)}</p>
      <h2 style="margin:0 0 10px 0;font-size:16px;color:#ffffff;">${escapeHtml(briefing.access_problem.title)}</h2>
      <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#cbd5e1;white-space:pre-line;">${escapeHtml(briefing.access_problem.question)}</p>
      <pre style="margin:0 0 12px 0;padding:12px;background-color:#0f172a;border:1px solid #334155;border-radius:8px;color:#c084fc;font-size:13px;overflow-x:auto;white-space:pre-wrap;">${escapeHtml(briefing.access_problem.formula_or_code)}</pre>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;"><strong style="color:#f8fafc;">해설 & 감점 포인트:</strong> ${escapeHtml(briefing.access_problem.explanation)}</p>
    </div>

    <div style="background-color:#020617;border:1px solid #1e293b;border-radius:12px;padding:16px;">
      <p style="margin:0 0 8px 0;font-size:12px;color:#fbbf24;font-weight:700;">시험장 직전 체크리스트</p>
      <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6;">${tipsHtml}</ul>
    </div>
  </div>
</body>
</html>`;
}

function renderBriefingText(briefing: ComhwalBriefing): string {
  const tipsText = briefing.quick_tips.map((tip) => `- ${tip}`).join("\n");
  return (
    `[${briefing.round_title}] (${briefing.date})\n\n` +
    `■ 최근 상시시험 핵심 트렌드\n${briefing.trend_focus}\n\n` +
    `■ 1과목 Excel (${briefing.excel_problem.category}): ${briefing.excel_problem.title}\n` +
    `${briefing.excel_problem.question}\n` +
    `[정답 수식/코드]\n${briefing.excel_problem.formula_or_code}\n` +
    `[해설] ${briefing.excel_problem.explanation}\n\n` +
    `■ 2과목 Access (${briefing.access_problem.category}): ${briefing.access_problem.title}\n` +
    `${briefing.access_problem.question}\n` +
    `[정답 SQL/코드]\n${briefing.access_problem.formula_or_code}\n` +
    `[해설] ${briefing.access_problem.explanation}\n\n` +
    `■ 체크리스트\n${tipsText}\n`
  );
}

async function sendEmailMessage(params: {
  subject: string;
  htmlBody: string;
  textBody: string;
  recipient?: string;
}): Promise<{ provider: string; recipient: string; message_id: string }> {
  const allowedRecipient = getAllowedRecipient();
  const target = (params.recipient || allowedRecipient).trim();

  if (!EMAIL_REGEX.test(target)) {
    const err = new Error("유효한 이메일 주소 형식이 아닙니다.") as Error & { statusCode?: number };
    err.statusCode = 400;
    throw err;
  }

  if (allowedRecipient.toLowerCase() === DEFAULT_DEMO_RECIPIENT) {
    const err = new Error(
      "현재 데모 수신자(demo@example.com) 상태입니다. 실제 발송을 위해 환경변수 RECIPIENT_EMAIL에 수신 이메일을 설정해 주세요."
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }

  if (target.toLowerCase() !== allowedRecipient.toLowerCase()) {
    const err = new Error(
      "보안 정책상 서버 환경변수에 등록된 수신자에게만 발송할 수 있습니다."
    ) as Error & { statusCode?: number };
    err.statusCode = 403;
    throw err;
  }

  const resendKey = process.env.RESEND_API_KEY?.trim() || "";
  if (resendKey && resendKey !== "MY_RESEND_API_KEY") {
    const fromAddr =
      process.env.RESEND_FROM_EMAIL?.trim() || "Aether Daily <onboarding@resend.dev>";
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [target],
        subject: params.subject,
        html: params.htmlBody,
        text: params.textBody,
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Resend API 오류 (${resp.status}): ${errText}`);
    }

    const data = (await resp.json()) as { id?: string };
    return {
      provider: "resend",
      recipient: maskEmail(target),
      message_id: data.id || "sent",
    };
  }

  const smtpUser = process.env.SMTP_USER?.trim() || "";
  const smtpPass = process.env.SMTP_APP_PASSWORD?.trim() || "";
  if (smtpUser && smtpPass && smtpPass !== "MY_SMTP_APP_PASSWORD") {
    const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const smtpPort = Number(process.env.SMTP_PORT || "465");

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const info = await transporter.sendMail({
      from: smtpUser,
      to: target,
      subject: params.subject,
      text: params.textBody,
      html: params.htmlBody,
    });

    return {
      provider: "smtp",
      recipient: maskEmail(target),
      message_id: info.messageId || "smtp-ok",
    };
  }

  const configErr = new Error(
    "이메일 발송 설정이 완료되지 않았습니다. 환경변수에 Gmail SMTP(SMTP_USER, SMTP_APP_PASSWORD) 또는 RESEND_API_KEY를 등록해 주세요."
  ) as Error & { statusCode?: number };
  configErr.statusCode = 503;
  throw configErr;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  const emailStatus = getEmailProviderStatus();
  res.json({
    status: "ok",
    backend: process.env.FASTAPI_URL ? "python-fastapi-proxy" : "node-preview-runtime",
    version: "2.0.0",
    routers: ["agent", "comhwal", "shopping"],
    fastapiEntrypoint: "api/index.py -> backend/main.py",
    geminiConfigured: Boolean(ai),
    emailConfigured: emailStatus.configured,
    emailProvider: emailStatus.provider,
    cronSecretConfigured: Boolean(process.env.CRON_SECRET?.trim()),
    recipientEmail: maskEmail(getAllowedRecipient()),
    scheduleKst: "매일 오전 08:00 (UTC 23:00)",
  });
});

// Agent presets & dynamic ReAct simulation (mirrors backend/routers/agent.py)
app.get("/api/agent/presets", (_req, res) => {
  res.json({ presets: [] });
});

app.post("/api/agent/simulate", async (req, res) => {
  const goal = typeof req.body?.goal === "string" ? req.body.goal.trim() : "";
  if (!goal) {
    return res.status(400).json({ detail: "목표(goal)를 입력해 주세요." });
  }

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `목표: ${goal}\n이 목표를 완수하는 6~8단계 ReAct 루프 단계(planning, thought, action, observation, reflection, done)를 JSON으로 생성하세요.`,
        config: {
          systemInstruction:
            "당신은 Python FastAPI 기반 자율형 AI 에이전트 'Aether'의 ReAct 오케스트레이션 플래너입니다. 한국어로 단계별 실행 계획을 작성하세요. duration은 600~1300 정수입니다.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phase: { type: Type.STRING },
                    message: { type: Type.STRING },
                    duration: { type: Type.INTEGER },
                    details: { type: Type.STRING },
                  },
                  required: ["id", "phase", "message", "duration"],
                },
              },
            },
            required: ["steps"],
          },
        },
      });
      const parsed = JSON.parse((response.text ?? "{}").trim()) as { steps?: unknown[] };
      if (Array.isArray(parsed.steps) && parsed.steps.length > 0) {
        return res.json({ source: "gemini-planner", goal, steps: parsed.steps });
      }
    } catch {
      // Fall through to deterministic steps
    }
  }

  return res.json({
    source: "deterministic-planner",
    goal,
    steps: [
      { id: "d-1", phase: "planning", message: `에이전트 코어 초기화: '${goal}' 목표 접수`, duration: 800, details: "하위 작업 분할 및 도구 할당" },
      { id: "d-2", phase: "thought", message: "필요한 컨텍스트 및 제약 조건 추론", duration: 900, details: `'${goal}' 달성 경로 탐색` },
      { id: "d-3", phase: "action", message: `도구 실행: search_context('${goal}')`, duration: 1000, details: "컨텍스트 검색기 호출" },
      { id: "d-4", phase: "observation", message: "연관 데이터 및 패턴 수집 완료", duration: 800, details: "구조화 응답 스키마 매핑" },
      { id: "d-5", phase: "reflection", message: "보안 및 출력 정합성 자가 검증 완료", duration: 900, details: "요구사항 100% 충족 확인" },
      { id: "d-6", phase: "done", message: "ReAct 오케스트레이션 완료", duration: 700, details: "최종 산출물 생성 완료" },
    ],
  });
});

// Comhwal Curriculum catalog (mirrors backend/routers/comhwal.py)
app.get("/api/comhwal/curriculum", (_req, res) => {
  res.json({
    examName: "컴퓨터활용능력 1급 실기 (대한상공회의소 상시시험)",
    passingCriteria: "1과목(스프레드시트) 70점 이상 AND 2과목(데이터베이스) 70점 이상 (각 100점 만점)",
    durationMinutes: 90,
    subjects: [
      {
        id: "excel",
        name: "1과목 · 스프레드시트 실무 (Excel)",
        timeMinutes: 45,
        sections: [
          { name: "기본작업", weight: 15, keywords: ["고급 필터", "조건부 서식", "외부 데이터"] },
          { name: "계산작업", weight: 30, keywords: ["배열수식", "INDEX/MATCH", "SUMPRODUCT", "사용자 정의 함수(VBA)"] },
          { name: "분석작업", weight: 20, keywords: ["피벗 테이블", "부분합", "데이터 표", "시나리오"] },
          { name: "기타작업", weight: 35, keywords: ["차트", "매크로", "ADO/UserForm 프로시저"] },
        ],
      },
      {
        id: "access",
        name: "2과목 · 데이터베이스 실무 (Access)",
        timeMinutes: 45,
        sections: [
          { name: "DB 구축", weight: 30, keywords: ["유효성 검사 규칙", "입력 마스크", "조회 속성", "참조 무결성"] },
          { name: "입력 및 수정", weight: 25, keywords: ["하위 폼", "DoCmd", "DLookup", "이벤트 프로시저"] },
          { name: "조회 및 출력", weight: 20, keywords: ["보고서 그룹화", "누적 합계", "요약 옵션"] },
          { name: "처리 기능", weight: 25, keywords: ["실행 쿼리(업데이트/삭제/추가)", "크로스탭", "매개변수 쿼리", "SQL"] },
        ],
      },
    ],
  });
});

// Grade user's Comhwal answer via Gemini
app.post("/api/comhwal/grade", async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      detail: "GEMINI_API_KEY가 설정되지 않아 AI 답안 채점을 수행할 수 없습니다.",
    });
  }

  const { subject, problem_title, problem_question, reference_answer, user_answer } = req.body || {};
  if (!user_answer || typeof user_answer !== "string") {
    return res.status(400).json({ detail: "수험생 답안을 입력해 주세요." });
  }

  try {
    const subjectLabel = subject === "access" ? "2과목 데이터베이스(Access)" : "1과목 스프레드시트(Excel)";
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents:
        `[과목] ${subjectLabel}\n[문제 제목] ${problem_title}\n[문제 지문]\n${problem_question}\n\n` +
        `[모범 답안]\n${reference_answer}\n\n[수험생 제출 답안]\n${user_answer}\n`,
      config: {
        systemInstruction:
          "당신은 대한상공회의소 컴퓨터활용능력 1급 실기 채점위원입니다. 수험생 답안을 모범 답안과 비교하여 0~100점 점수와 합격 여부(70점 이상), 감점 요인, 개선 답안을 JSON으로 반환하세요.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            is_pass: { type: Type.BOOLEAN },
            summary: { type: Type.STRING },
            deduction_points: { type: Type.ARRAY, items: { type: Type.STRING } },
            improved_answer: { type: Type.STRING },
          },
          required: ["score", "is_pass", "summary", "deduction_points", "improved_answer"],
        },
      },
    });
    const parsed = JSON.parse((response.text ?? "{}").trim());
    return res.json(parsed);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "채점 중 오류가 발생했습니다.";
    return res.status(500).json({ detail: msg });
  }
});

// API endpoint for Agent Chat
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body || {};

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message is required" });
  }

  const localSimulatedResponses: Record<string, string> = {
    hello:
      "안녕하세요! 저는 지능형 자율 작업 오케스트레이터 **Aether(에더)**입니다. 워크스페이스 내에서 작업을 계획하고, 도구를 실행하며, 자율적으로 문제를 해결할 수 있습니다. 무엇을 도와드릴까요?",
    agent:
      "AI 에이전트(Agent)는 단순한 챗봇과 다릅니다. 사용자의 지시를 받으면 목표를 스스로 분석하여 **계획(Planning)**을 수립하고, 필요한 **도구(Tools)**를 사용하며, 결과를 스스로 검증하여 피드백하는 **반성(Self-Reflection) 루프**를 자율적으로 수행합니다.",
    features:
      "저는 다음과 같은 핵심 역량을 가지고 있습니다:\n\n1. **ReAct 자율 루프**: 생각(Thought) - 행동(Action) - 관찰(Observation) 과정을 거쳐 복잡한 목표를 해결합니다.\n2. **도구 연동**: 웹 검색, 코드 실행, 파일 시스템 제어, API 호출을 직접 수행합니다.\n3. **장기 메모리**: 대화 맥락과 사용자 선호도를 기억하여 개인화된 어시스턴스를 제공합니다.",
    tech:
      "저는 백엔드에서 **Python FastAPI + Gemini 4 Hydrogen** 모델을 기반으로 오케스트레이션되고 있으며, TypeScript, React 19, Tailwind CSS v4 기술 스택으로 구성되어 있습니다.",
  };

  const cleanMessage = message.toLowerCase().trim();

  try {
    if (ai) {
      const systemInstruction =
        "You are Aether, a cutting-edge autonomous AI Agent designed for intelligent workspace orchestration. " +
        "You are professional, analytical, helpful, and speak in polite, elegant Korean (해요체/하십시오체). " +
        "Explain key AI Agent concepts when asked: Planning, Tool usage, ReAct loops, and Memory. " +
        "Always structure your answers beautifully using markdown (bullet points, bold text). Keep responses concise and highly actionable.";

      const formattedHistory = (Array.isArray(history) ? history : [])
        .slice(-6)
        .map((msg: { role?: string; content?: string }) => {
          return `${msg.role === "user" ? "User" : "Aether"}: ${msg.content || ""}`;
        })
        .join("\n");

      const prompt = `${formattedHistory}\nUser: ${message}\nAether:`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const responseText = response.text || "답변을 생성하지 못했습니다. 다시 시도해 주세요.";
      return res.json({ content: responseText, isMock: false });
    }

    let reply = "";
    if (cleanMessage.includes("안녕") || cleanMessage.includes("반갑") || cleanMessage.includes("hello")) {
      reply = localSimulatedResponses.hello;
    } else if (cleanMessage.includes("에이전트") || cleanMessage.includes("agent") || cleanMessage.includes("차이")) {
      reply = localSimulatedResponses.agent;
    } else if (cleanMessage.includes("기능") || cleanMessage.includes("역량") || cleanMessage.includes("할 수")) {
      reply = localSimulatedResponses.features;
    } else if (cleanMessage.includes("기술") || cleanMessage.includes("스택") || cleanMessage.includes("만들")) {
      reply = localSimulatedResponses.tech;
    } else {
      reply = `**[데모 모드 알림]** 현재 GEMINI_API_KEY가 비어 있어 오프라인 대화 모드로 작동 중입니다. 에이전트 아키텍처를 소개하는 화면들을 자유롭게 체험해 보세요!\n\n**입력하신 질문**: "${message}"\n\n*팁: "안녕", "에이전트", "기능", "기술 스택"을 질문해 보세요!*`;
    }

    await new Promise((resolve) => setTimeout(resolve, 600));
    return res.json({ content: reply, isMock: true });
  } catch (error: unknown) {
    console.error("Error calling Gemini API:", error);
    const details = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      error: "Gemini API 호출 중 오류가 발생했습니다.",
      details,
    });
  }
});

// Generate daily Comhwal Level 1 practical exam briefing
app.post("/api/comhwal/generate", async (req, res) => {
  try {
    const focusTopic =
      typeof req.body?.focus_topic === "string" ? req.body.focus_topic : undefined;
    const briefing = await generateComhwalBriefing(focusTopic);
    return res.json({
      briefing,
      recipientEmail: maskEmail(getAllowedRecipient()),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "문제 생성 중 오류가 발생했습니다.";
    const statusCode = msg.includes("GEMINI_API_KEY") ? 503 : 500;
    return res.status(statusCode).json({ detail: msg });
  }
});

// Send Comhwal Level 1 briefing email immediately
app.post("/api/comhwal/send", async (req, res) => {
  try {
    const body = req.body || {};
    const briefing: ComhwalBriefing =
      body.briefing && body.briefing.excel_problem && body.briefing.access_problem
        ? (body.briefing as ComhwalBriefing)
        : await generateComhwalBriefing(
            typeof body.focus_topic === "string" ? body.focus_topic : undefined
          );

    const subject = `[컴활 1급 실기 데일리] ${briefing.round_title}`;
    const result = await sendEmailMessage({
      subject,
      htmlBody: renderBriefingHtml(briefing),
      textBody: renderBriefingText(briefing),
      recipient: typeof body.recipient === "string" ? body.recipient : undefined,
    });

    return res.json({
      sent: true,
      subject,
      briefing,
      ...result,
    });
  } catch (error: unknown) {
    const err = error as Error & { statusCode?: number };
    const statusCode =
      err.statusCode || (err.message.includes("GEMINI_API_KEY") ? 503 : 500);
    return res.status(statusCode).json({ detail: err.message });
  }
});

// Daily Cron endpoint (mirrors Python FastAPI /api/cron/daily-comhwal)
app.get("/api/cron/daily-comhwal", async (req, res) => {
  const cronSecret = process.env.CRON_SECRET?.trim() || "";
  if (cronSecret) {
    const authHeader = req.headers.authorization || "";
    const expected = `Bearer ${cronSecret}`;
    const a = Buffer.from(authHeader);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ detail: "Unauthorized cron invocation" });
    }
  }

  try {
    const briefing = await generateComhwalBriefing();
    const subject = `[컴활 1급 실기 데일리] ${briefing.round_title}`;
    const result = await sendEmailMessage({
      subject,
      htmlBody: renderBriefingHtml(briefing),
      textBody: renderBriefingText(briefing),
    });
    return res.json({
      ok: true,
      date: briefing.date,
      subject,
      ...result,
    });
  } catch (error: unknown) {
    const err = error as Error & { statusCode?: number };
    const statusCode =
      err.statusCode || (err.message.includes("GEMINI_API_KEY") ? 503 : 500);
    return res.status(statusCode).json({ detail: err.message });
  }
});

function sanitizeExternalUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== "string") return "";
  const candidate = rawUrl.trim();
  if (!candidate) return "";
  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.host) {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  let text = rawText.trim();
  if (!text) return null;

  const fenceMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  if (fenceMatch && fenceMatch[1]) {
    text = fenceMatch[1].trim();
  } else if (!text.startsWith("{")) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) {
      text = text.slice(start, end + 1);
    }
  }

  try {
    const parsed = JSON.parse(text) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function normalizePriceKrw(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return Math.round(value);
  }
  if (typeof value === "string") {
    const digits = value.replace(/[^\d]/g, "");
    if (digits) {
      const n = Number(digits);
      return Number.isFinite(n) ? n : null;
    }
  }
  return null;
}

// Pickle-style AI shopping price comparison endpoint (mirrors backend/routers/shopping.py)
app.post("/api/shopping/compare", async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      detail:
        "GEMINI_API_KEY가 설정되지 않아 실시간 상품 가격 비교를 수행할 수 없습니다. Settings > Secrets 또는 환경변수에 GEMINI_API_KEY를 설정해 주세요.",
    });
  }

  const body = (req.body || {}) as {
    query?: unknown;
    budget_krw?: unknown;
    condition?: unknown;
    history?: unknown;
  };

  const query = typeof body.query === "string" ? body.query.trim() : "";
  if (!query || query.length > 500) {
    return res.status(400).json({ detail: "비교할 상품명이나 질문을 1~500자 이내로 입력해 주세요." });
  }

  const budgetKrw =
    typeof body.budget_krw === "number" && Number.isFinite(body.budget_krw) && body.budget_krw >= 0
      ? Math.round(body.budget_krw)
      : null;
  const condition =
    typeof body.condition === "string" ? body.condition.trim().slice(0, 120) : "";

  const historyList = Array.isArray(body.history)
    ? body.history
        .slice(-6)
        .filter(
          (item): item is { role: string; content: string } =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof (item as { role?: unknown }).role === "string" &&
            typeof (item as { content?: unknown }).content === "string"
        )
    : [];

  try {
    const systemInstruction =
      "당신은 한국 온라인 쇼핑 최저가·가성비 비교 전문 AI 쇼핑 어시스턴트 '피클(Pickle) 스타일 어드바이저'입니다. " +
      "반드시 Google Search 도구를 사용해 최신 실제 한국 쇼핑몰(쿠팡, 네이버쇼핑, 11번가, G마켓, 옥션, SSG, 브랜드 공식몰 등) 및 " +
      "글로벌 공식 판매처 가격과 혜택 정보를 검색한 뒤 객관적으로 비교해 주세요.\n\n" +
      "규칙:\n" +
      "1. 검색으로 확인되지 않은 가격이나 허위 URL을 절대 지어내지 마세요.\n" +
      "2. 출력은 반드시 아래 스키마의 순수 JSON 객체 하나만 반환하세요(마크다운 코드블록 없이 JSON 우선).\n" +
      "3. 후속 질문이 단순 설명 요청이라도 JSON 스키마의 summary에 친절한 한국어 답변을 넣고 offers는 관련 항목이 있을 때만 채우세요.\n" +
      "JSON 형식:\n" +
      "{\n" +
      '  "product_name": "비교 상품 대표명",\n' +
      '  "summary": "친절하고 핵심을 짚어주는 2~3문장 추천 요약 (존댓말)",\n' +
      '  "price_range": "예: 279,000원 ~ 329,000원",\n' +
      '  "best_pick": { "mall_name": "추천 쇼핑몰명", "reason": "최저가·무료배송·카드할인 등 핵심 이유" },\n' +
      '  "offers": [\n' +
      "    {\n" +
      '      "mall_name": "쇼핑몰명",\n' +
      '      "product_title": "정확한 상품명 및 용량/옵션",\n' +
      '      "price_krw": 279000,\n' +
      '      "price_text": "279,000원",\n' +
      '      "shipping_info": "로켓와우 무료배송 / 배송비 3,000원 등",\n' +
      '      "benefits": "카드할인, 포인트 적립 등 확인된 혜택",\n' +
      '      "note": "주의사항 또는 옵션 특징 한 줄",\n' +
      '      "is_best": true,\n' +
      '      "url": "검색으로 확인된 https:// 상품/검색 링크 (없으면 빈 문자열)"\n' +
      "    }\n" +
      "  ],\n" +
      '  "buying_tips": ["구매 전 체크 팁 1", "팁 2"]\n' +
      "}";

    const historyLines = historyList.map(
      (item) => `${item.role === "user" ? "사용자" : "어시스턴트"}: ${item.content.slice(0, 1500)}`
    );
    const constraints: string[] = [];
    if (budgetKrw !== null && budgetKrw > 0) {
      constraints.push(`희망 예산 상한: ${budgetKrw.toLocaleString("ko-KR")}원 이하`);
    }
    if (condition) {
      constraints.push(`우선 조건: ${condition}`);
    }

    const promptParts: string[] = [];
    if (historyLines.length > 0) {
      promptParts.push(`[이전 대화 맥락]\n${historyLines.join("\n")}`);
    }
    promptParts.push(`[현재 요청]\n${query}`);
    if (constraints.length > 0) {
      promptParts.push(`[사용자 필터 조건]\n${constraints.join(" / ")}`);
    }
    promptParts.push(
      "Google Search로 최신 가격·배송·혜택을 조회하고 최대 5개 판매처 비교 JSON을 생성하세요."
    );

    const response = await generateShoppingWithRetry(
      ai,
      promptParts.join("\n\n"),
      systemInstruction
    );

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      return res.status(502).json({
        detail: "Gemini 검색 응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.",
      });
    }

    const seenUrls = new Set<string>();
    const sources: Array<{ title: string; url: string }> = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (Array.isArray(chunks)) {
      for (const chunk of chunks) {
        const safeUrl = sanitizeExternalUrl(chunk?.web?.uri);
        if (!safeUrl || seenUrls.has(safeUrl)) continue;
        seenUrls.add(safeUrl);
        const title = (chunk?.web?.title || safeUrl).trim().slice(0, 120);
        sources.push({ title, url: safeUrl });
        if (sources.length >= 8) break;
      }
    }

    const parsed = extractJsonObject(rawText);
    if (!parsed) {
      return res.json({
        product_name: "",
        summary: rawText,
        price_range: "",
        best_pick: null,
        offers: [],
        buying_tips: [],
        sources,
      });
    }

    const rawOffers = Array.isArray(parsed.offers) ? parsed.offers : [];
    const offers = rawOffers
      .slice(0, 6)
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .map((item) => {
        const mallName = String(item.mall_name || "").trim();
        const productTitle = String(item.product_title || "").trim();
        const priceText = String(item.price_text || "").trim();
        const priceKrw = normalizePriceKrw(item.price_krw ?? priceText);
        return {
          mall_name: mallName,
          product_title: productTitle || mallName,
          price_krw: priceKrw,
          price_text: priceText || (priceKrw ? `${priceKrw.toLocaleString("ko-KR")}원` : "가격 확인 필요"),
          shipping_info: String(item.shipping_info || "배송 정보 확인").trim(),
          benefits: String(item.benefits || "").trim(),
          note: String(item.note || "").trim(),
          is_best: Boolean(item.is_best),
          url: sanitizeExternalUrl(item.url),
        };
      })
      .filter((o) => Boolean(o.mall_name) && Boolean(o.product_title || o.price_text));

    const rawBest =
      parsed.best_pick && typeof parsed.best_pick === "object"
        ? (parsed.best_pick as Record<string, unknown>)
        : null;
    const bestPick =
      rawBest && rawBest.mall_name
        ? {
            mall_name: String(rawBest.mall_name).trim(),
            reason: String(rawBest.reason || "").trim(),
          }
        : null;

    const buyingTips = Array.isArray(parsed.buying_tips)
      ? parsed.buying_tips
          .map((tip) => String(tip || "").trim())
          .filter(Boolean)
          .slice(0, 5)
      : [];

    return res.json({
      product_name: String(parsed.product_name || "").trim(),
      summary: String(parsed.summary || rawText).trim(),
      price_range: String(parsed.price_range || "").trim(),
      best_pick: bestPick,
      offers,
      buying_tips: buyingTips,
      sources,
    });
  } catch (error: unknown) {
    const mapped = mapGeminiError(error, "상품 가격 비교 중 오류가 발생했습니다");
    return res.status(mapped.statusCode).json({ detail: mapped.detail });
  }
});

// Configure Vite or Static Asset delivery
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static assets serving enabled for /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
