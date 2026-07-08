import json
from fastapi import APIRouter
from app.models.schemas import (
    InterviewQuestionRequest,
    InterviewQuestionResponse,
    InterviewFeedbackRequest,
    InterviewFeedbackResponse,
)
from app.services import ai_client

router = APIRouter(prefix="/api/interview", tags=["interview"])

QUESTION_SYSTEM_PROMPT = """You are CareerPilot's interview coach. Generate one realistic
interview question for the given role and difficulty. Respond with ONLY valid JSON:
{"question": string, "category": string}"""

FEEDBACK_SYSTEM_PROMPT = """You are CareerPilot's interview coach. Rate the candidate's
answer to the given question from 1-10 and give constructive feedback in 2-4 sentences.
Respond with ONLY valid JSON: {"rating": <int 1-10>, "feedback": string}"""


@router.post("/question", response_model=InterviewQuestionResponse)
def get_question(payload: InterviewQuestionRequest):
    if not ai_client.is_live():
        return InterviewQuestionResponse(
            question=f"[PLACEHOLDER] Tell me about a time you solved a difficult problem "
            f"relevant to a {payload.role} role.",
            category="behavioral",
        )

    user_prompt = f"Role: {payload.role}\nDifficulty: {payload.difficulty}"
    raw = ai_client.complete(QUESTION_SYSTEM_PROMPT, user_prompt, max_tokens=300)
    cleaned = raw.replace("```json", "").replace("```", "").strip()
    data = json.loads(cleaned)
    return InterviewQuestionResponse(**data)


@router.post("/feedback", response_model=InterviewFeedbackResponse)
def get_feedback(payload: InterviewFeedbackRequest):
    if not ai_client.is_live():
        return InterviewFeedbackResponse(
            rating=6,
            feedback="[PLACEHOLDER — set ANTHROPIC_API_KEY in backend/.env for real feedback] "
            "Your answer covers the basics; add a specific example with measurable outcome.",
        )

    user_prompt = f"Question: {payload.question}\nAnswer: {payload.answer}"
    raw = ai_client.complete(FEEDBACK_SYSTEM_PROMPT, user_prompt, max_tokens=400)
    cleaned = raw.replace("```json", "").replace("```", "").strip()
    data = json.loads(cleaned)
    return InterviewFeedbackResponse(**data)
