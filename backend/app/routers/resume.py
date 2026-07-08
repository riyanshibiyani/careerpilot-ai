import json
from fastapi import APIRouter
from app.models.schemas import ResumeAnalyzeRequest, ResumeAnalyzeResponse
from app.services import ai_client

router = APIRouter(prefix="/api/resume", tags=["resume"])

SYSTEM_PROMPT = """You are CareerPilot's resume analysis engine. Given resume text
(and optionally a target role), evaluate it and respond with ONLY valid JSON
(no markdown fences, no preamble) matching exactly:
{
  "score": <int 0-100>,
  "strengths": [string, ...],
  "weaknesses": [string, ...],
  "suggestions": [string, ...],
  "raw_notes": string
}"""


@router.post("/analyze", response_model=ResumeAnalyzeResponse)
def analyze_resume(payload: ResumeAnalyzeRequest):
    if not ai_client.is_live():
        return ResumeAnalyzeResponse(
            score=72,
            strengths=["Clear work history", "Quantified achievements in most roles"],
            weaknesses=["Missing a skills summary", "No mention of target role keywords"],
            suggestions=[
                "Add a concise skills section near the top",
                "Tailor bullet points to the target role's keywords",
                "Quantify results with numbers where possible",
            ],
            raw_notes="[PLACEHOLDER — set ANTHROPIC_API_KEY in backend/.env for real analysis]",
        )

    user_prompt = f"Target role: {payload.target_role or 'not specified'}\n\nResume:\n{payload.resume_text}"
    raw = ai_client.complete(SYSTEM_PROMPT, user_prompt, max_tokens=1200)
    cleaned = raw.replace("```json", "").replace("```", "").strip()
    data = json.loads(cleaned)
    return ResumeAnalyzeResponse(**data)
