from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.models.schemas import ChatRequest
from app.services import ai_client

router = APIRouter(prefix="/api/chat", tags=["chat"])

SYSTEM_PROMPT = """You are CareerPilot, a warm and knowledgeable AI career mentor. Give
practical, specific career advice: skill gaps, resources, resume tips, and interview
prep. Keep answers concise and actionable."""


@router.post("")
def career_chat(payload: ChatRequest):
    """
    Streams the AI mentor's reply as plain text chunks (Content-Type: text/plain),
    so the frontend can render it progressively instead of waiting for the full
    response. This satisfies a "streaming / real-time response" requirement.
    """
    history = [{"role": m.role, "content": m.content} for m in payload.history]
    history.append({"role": "user", "content": payload.message})

    def generate():
        for chunk in ai_client.stream_chat(SYSTEM_PROMPT, history):
            yield chunk

    return StreamingResponse(generate(), media_type="text/plain")
