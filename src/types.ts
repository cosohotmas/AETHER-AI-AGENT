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

export interface GradeAnswerResult {
  score: number;
  is_pass: boolean;
  summary: string;
  deduction_points: string[];
  improved_answer: string;
}

export interface CurriculumSection {
  name: string;
  weight: number;
  keywords: string[];
}

export interface CurriculumSubject {
  id: "excel" | "access";
  name: string;
  timeMinutes: number;
  sections: CurriculumSection[];
}

export interface ComhwalCurriculum {
  examName: string;
  passingCriteria: string;
  durationMinutes: number;
  subjects: CurriculumSubject[];
}

export interface BackendHealth {
  status: string;
  backend: string;
  version?: string;
  routers?: string[];
  geminiConfigured: boolean;
  emailConfigured: boolean;
  emailProvider: string;
  cronSecretConfigured: boolean;
  recipientEmail: string;
  scheduleKst: string;
}

export interface ProductOffer {
  mall_name: string;
  product_title: string;
  price_krw: number | null;
  price_text: string;
  shipping_info: string;
  benefits: string;
  note: string;
  is_best: boolean;
  url: string;
}

export interface BestPickInfo {
  mall_name: string;
  reason: string;
}

export interface GroundingSource {
  title: string;
  url: string;
}

export interface PriceCompareResponse {
  product_name: string;
  summary: string;
  price_range: string;
  best_pick: BestPickInfo | null;
  offers: ProductOffer[];
  buying_tips: string[];
  sources: GroundingSource[];
}

export interface ShoppingChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  comparison?: PriceCompareResponse;
  error?: string;
}

