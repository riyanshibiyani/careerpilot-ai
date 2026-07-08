import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from app.core.config import get_settings
from app.routers import resume, interview, roadmap, chat

settings = get_settings()

app = FastAPI(title="CareerPilot AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router)
app.include_router(interview.router)
app.include_router(roadmap.router)
app.include_router(chat.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "ai_live": resume.ai_client.is_live()}


# ---------- Serve the built React frontend (produced by `npm run build`) ----------
FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"

if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        """Serve index.html for any non-API route so React Router can handle it."""
        index_file = FRONTEND_DIST / "index.html"
        return FileResponse(index_file)
