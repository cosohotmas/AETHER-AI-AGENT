export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isMock?: boolean;
}

export interface AgentStep {
  id: string;
  phase: "planning" | "thought" | "action" | "observation" | "reflection" | "done";
  message: string;
  duration: number; // Animation duration in ms
  details?: string;
}

export interface AgentTaskPreset {
  id: string;
  title: string;
  description: string;
  objective: string;
  steps: AgentStep[];
}

export interface ExamProblem {
  category: string;
  title: string;
  question: string;
  formula_or_code: string;
  explanation: string;
}

export interface ComhwalBriefing {
  date: string;
  round_title: string;
  trend_focus: string;
  excel_problem: ExamProblem;
  access_problem: ExamProblem;
  quick_tips: string[];
}

export interface BackendHealth {
  status: string;
  backend: string;
  geminiConfigured: boolean;
  emailConfigured: boolean;
  emailProvider: string;
  cronSecretConfigured: boolean;
  recipientEmail: string;
  scheduleKst: string;
}
