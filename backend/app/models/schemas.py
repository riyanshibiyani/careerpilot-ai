from pydantic import BaseModel
from typing import Optional


# ---------- Resume Analyzer ----------
class ResumeAnalyzeRequest(BaseModel):
    resume_text: str
    target_role: Optional[str] = None


class ResumeAnalyzeResponse(BaseModel):
    score: int
    strengths: list[str]
    weaknesses: list[str]
    suggestions: list[str]
    raw_notes: str


# ---------- Interview Coach ----------
class InterviewQuestionRequest(BaseModel):
    role: str
    difficulty: Optional[str] = "medium"


class InterviewQuestionResponse(BaseModel):
    question: str
    category: str


class InterviewFeedbackRequest(BaseModel):
    question: str
    answer: str


class InterviewFeedbackResponse(BaseModel):
    rating: int
    feedback: str


# ---------- Roadmap Generator ----------
class RoadmapRequest(BaseModel):
    goal: str
    current_skills: Optional[list[str]] = []
    experience_years: Optional[int] = 0


class Milestone(BaseModel):
    title: str
    duration: str
    skills_to_learn: list[str]
    resources: list[str]
    outcome: str


class RoadmapResponse(BaseModel):
    goal: str
    summary: str
    estimated_timeline: str
    milestones: list[Milestone]


# ---------- Career Chat ----------
class ChatMessage(BaseModel):
    role: str  # 'user' | 'assistant'
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[list[ChatMessage]] = []


class ChatResponse(BaseModel):
    reply: str
