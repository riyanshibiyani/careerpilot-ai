import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

const tools = [
  { icon: "📄", title: "Resume Analyzer", desc: "Score your resume and get suggestions.", to: "/resume-analyzer" },
  { icon: "🎤", title: "Interview Coach", desc: "Practice a question and get feedback.", to: "/interview-coach" },
  { icon: "🧭", title: "Roadmap Generator", desc: "Build a plan toward your next goal.", to: "/roadmap" },
  { icon: "💬", title: "Career Chat", desc: "Ask your AI mentor anything.", to: "/chat" },
];

export default function Dashboard() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    api.health().then(setStatus).catch(() => setStatus({ status: "unreachable" }));
  }, []);

  return (
    <div>
      <div className="eyebrow">Overview</div>
      <h2>Dashboard</h2>
      <p style={{ color: "var(--text-dim)" }}>Jump into any tool below.</p>

      <div style={{ marginBottom: 24 }}>
        <span className="badge">
          Backend: {status ? status.status : "checking..."}
          {status && ` · AI: ${status.ai_live ? "live" : "placeholder mode"}`}
        </span>
      </div>

      <div className="grid grid-2">
        {tools.map((t) => (
          <Link key={t.to} to={t.to} className="card feature-card" style={{ color: "var(--text)" }}>
            <div className="feature-icon">{t.icon}</div>
            <h3>{t.title}</h3>
            <p style={{ color: "var(--text-dim)", margin: 0 }}>{t.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
