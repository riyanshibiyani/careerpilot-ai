import React from "react";
import { Link } from "react-router-dom";

const features = [
  { icon: "📄", title: "Resume Analyzer", desc: "Get an instant score, strengths, weaknesses, and concrete edits.", to: "/resume-analyzer" },
  { icon: "🎤", title: "AI Interview Coach", desc: "Practice real questions and get rated, actionable feedback.", to: "/interview-coach" },
  { icon: "🧭", title: "Career Roadmap", desc: "A milestone-by-milestone plan tailored to your goal and skills.", to: "/roadmap" },
  { icon: "💬", title: "AI Career Chat", desc: "Ask anything — skill gaps, resources, negotiation, next steps.", to: "/chat" },
];

export default function Landing() {
  return (
    <div>
      <section className="hero">
        <div className="eyebrow" style={{ justifyContent: "center", display: "flex" }}>
          AI-powered career guidance
        </div>
        <h1>Navigate your career with an AI co-pilot.</h1>
        <p className="sub">
          Analyze your resume, rehearse interviews, chart a roadmap to your next role, and
          get honest career advice — all in one place.
        </p>
        <div className="hero-actions">
          <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          <Link to="/chat" className="btn btn-ghost">Try the AI Chat</Link>
        </div>
      </section>

      <section className="grid grid-2" style={{ marginTop: 40 }}>
        {features.map((f) => (
          <Link key={f.to} to={f.to} className="card feature-card" style={{ color: "var(--text)" }}>
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p style={{ color: "var(--text-dim)", margin: 0 }}>{f.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
