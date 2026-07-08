import json
from fastapi import APIRouter
from app.models.schemas import RoadmapRequest, RoadmapResponse
from app.services import ai_client

router = APIRouter(prefix="/api/roadmap", tags=["roadmap"])

SYSTEM_PROMPT = """You are CareerPilot's roadmap generator. Given a career goal, current
skills, and years of experience, produce a personalized learning roadmap. Respond with
ONLY valid JSON matching exactly:
{
  "goal": string,
  "summary": string,
  "estimated_timeline": string,
  "milestones": [
    {
      "title": string,
      "duration": string,
      "skills_to_learn": [string, ...],
      "resources": [string, ...],
      "outcome": string
    }
  ]
}
Include 4 to 6 milestones, ordered chronologically."""

PLACEHOLDER = {
    "goal": "placeholder",
    "summary": "[PLACEHOLDER — set ANTHROPIC_API_KEY in backend/.env for a real roadmap]",
    "estimated_timeline": "6-9 months",
    "milestones": [
        {
            "title": "Foundations",
            "duration": "4 weeks",
            "skills_to_learn": ["Core fundamentals"],
            "resources": ["Official docs", "Intro course"],
            "outcome": "Comfortable with the basics",
        },
        {
            "title": "Hands-on projects",
            "duration": "6 weeks",
            "skills_to_learn": ["Applied practice"],
            "resources": ["Guided project", "Community forum"],
            "outcome": "A portfolio-ready project",
        },
    ],
}


@router.post("/generate", response_model=RoadmapResponse)
def generate_roadmap(payload: RoadmapRequest):
    if not ai_client.is_live():
        data = {**PLACEHOLDER, "goal": payload.goal}
        return RoadmapResponse(**data)

    user_prompt = (
        f"Goal: {payload.goal}\n"
        f"Current skills: {', '.join(payload.current_skills) or 'none listed'}\n"
        f"Experience: {payload.experience_years} years"
    )
    raw = ai_client.complete(SYSTEM_PROMPT, user_prompt, max_tokens=2000)
    cleaned = raw.replace("```json", "").replace("```", "").strip()
    data = json.loads(cleaned)
    return RoadmapResponse(**data)
