# CareerPilot AI

A full-stack AI career platform: resume analysis, interview coaching, roadmap
generation, and open-ended career chat — powered by the Claude API.

## Stack
- **Frontend:** React + Vite (dark blue theme, React Router)
- **Backend:** Python FastAPI
- **AI:** Anthropic Claude API (falls back to placeholder responses if no key is set,
  so the app runs out of the box)
- **Deployment:** single Docker image (FastAPI serves the built React app + the API),
  ready for AWS App Runner

## Pages
1. **Landing** (`/`) — marketing intro + feature links
2. **Dashboard** (`/dashboard`) — hub linking to every tool, shows backend/AI status
3. **Resume Analyzer** (`/resume-analyzer`) — score + strengths/weaknesses/suggestions
4. **AI Interview Coach** (`/interview-coach`) — generates a question, rates your answer
5. **Career Roadmap Generator** (`/roadmap`) — milestone-based plan toward a goal
6. **AI Career Chat** (`/chat`) — open-ended conversation with the AI mentor

## Project structure
```
careerpilot-ai/
├── Dockerfile              # multi-stage: builds frontend, serves via FastAPI
├── .dockerignore
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── main.py             # FastAPI entry point + static frontend serving
│       ├── core/config.py      # env-based settings
│       ├── services/ai_client.py  # Anthropic API wrapper (with mock fallback)
│       ├── models/schemas.py   # Pydantic request/response models
│       └── routers/
│           ├── resume.py
│           ├── interview.py
│           ├── roadmap.py
│           └── chat.py
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── api.js
        ├── index.css
        ├── components/{Navbar,Footer}.jsx
        └── pages/
            ├── Landing.jsx
            ├── Dashboard.jsx
            ├── ResumeAnalyzer.jsx
            ├── InterviewCoach.jsx
            ├── RoadmapGenerator.jsx
            └── CareerChat.jsx
```

## Local development

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # add your ANTHROPIC_API_KEY (optional — app works without it)
uvicorn app.main:app --reload --port 8080
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Vite runs on `http://localhost:5173` and proxies `/api/*` to `http://localhost:8080`.

## Running the whole thing as one container (like production)
```bash
docker build -t careerpilot-ai .
docker run -p 8080:8080 --env-file backend/.env careerpilot-ai
```
Open `http://localhost:8080` — FastAPI serves both the API and the built React app.

## Deploying to AWS App Runner

App Runner deploys from a **container image**, so the flow is: build → push to
Amazon ECR → create/update the App Runner service from that image.

1. **Create an ECR repository** (once):
   ```bash
   aws ecr create-repository --repository-name careerpilot-ai
   ```

2. **Authenticate Docker to ECR**:
   ```bash
   aws ecr get-login-password --region <your-region> | \
     docker login --username AWS --password-stdin <account-id>.dkr.ecr.<your-region>.amazonaws.com
   ```

3. **Build, tag, and push the image**:
   ```bash
   docker build -t careerpilot-ai .
   docker tag careerpilot-ai:latest <account-id>.dkr.ecr.<your-region>.amazonaws.com/careerpilot-ai:latest
   docker push <account-id>.dkr.ecr.<your-region>.amazonaws.com/careerpilot-ai:latest
   ```

4. **Create the App Runner service** (console or CLI), pointing at that image:
   - Source: **Container registry → Amazon ECR** → select the image/tag
   - Port: `8080`
   - Environment variables (set in the App Runner console, not committed to git):
     - `ANTHROPIC_API_KEY` — your Anthropic key (mark as a secret if using AWS Secrets Manager)
     - `APP_ENV=production`
     - `CORS_ORIGINS` — your App Runner service URL (e.g. `https://xxxx.awsapprunner.com`)
   - Health check path: `/api/health`

5. Every time you push a new image tag (or use `:latest` with auto-deploy enabled),
   App Runner redeploys automatically.

## Notes for a stronger submission
- **Placeholder → live AI:** every AI feature works immediately with mock data; add
  `ANTHROPIC_API_KEY` to `backend/.env` (or the App Runner environment) to switch to
  real Claude-generated responses with zero code changes.
- **Auth:** not included — add it if you need per-user history/persistence.
- **Database:** none yet; add one (e.g. SQLite/Postgres) if you want to persist chat
  history, saved roadmaps, or resume analyses across sessions.
