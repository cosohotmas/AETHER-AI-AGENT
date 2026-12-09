from typing import Literal
from pydantic import BaseModel, Field


class ChatHistoryItem(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    history: list[ChatHistoryItem] = Field(default_factory=list)


class AgentStepSchema(BaseModel):
    id: str
    phase: Literal["planning", "thought", "action", "observation", "reflection", "done"]
    message: str
    duration: int = Field(default=900, ge=200, le=5000)
    details: str | None = None


class AgentTaskPresetSchema(BaseModel):
    id: str
    title: str
    description: str
    objective: str
    steps: list[AgentStepSchema]


class SimulateAgentRequest(BaseModel):
    goal: str = Field(..., min_length=1, max_length=500)


class ExamProblem(BaseModel):
    category: str = Field(..., description="출제 영역 (예: 계산작업 - 배열수식)")
    title: str = Field(..., description="문제 제목")
    question: str = Field(..., description="실전형 문제 지문 및 조건")
    formula_or_code: str = Field(..., description="모범 수식, SQL 또는 VBA 코드")
    explanation: str = Field(..., description="핵심 풀이 및 자주 틀리는 감점 포인트")


class ComhwalBriefing(BaseModel):
    date: str
    round_title: str
    trend_focus: str
    excel_problem: ExamProblem
    access_problem: ExamProblem
    quick_tips: list[str]


class GenerateComhwalRequest(BaseModel):
    focus_topic: str | None = Field(default=None, max_length=200)


class SendComhwalRequest(BaseModel):
    recipient: str | None = None
    focus_topic: str | None = Field(default=None, max_length=200)
    briefing: ComhwalBriefing | None = None


class GradeAnswerRequest(BaseModel):
    subject: Literal["excel", "access"]
    problem_title: str = Field(..., min_length=1, max_length=200)
    problem_question: str = Field(..., min_length=1, max_length=3000)
    reference_answer: str = Field(..., min_length=1, max_length=3000)
    user_answer: str = Field(..., min_length=1, max_length=3000)


class GradeAnswerResponse(BaseModel):
    score: int = Field(..., ge=0, le=100)
    is_pass: bool
    summary: str
    deduction_points: list[str]
    improved_answer: str
