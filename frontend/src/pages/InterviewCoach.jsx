import React, { useState } from "react";
import { api } from "../api.js";

export default function InterviewCoach() {
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loadingQ, setLoadingQ] = useState(false);
  const [loadingF, setLoadingF] = useState(false);
  const [error, setError] = useState(null);

  async function getQuestion(e) {
    e.preventDefault();
    if (!role.trim()) return;
    setLoadingQ(true);
    setError(null);
    setFeedback(null);
    setAnswer("");
    try {
      const q = await api.getInterviewQuestion(role, difficulty);
      setQuestion(q);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingQ(false);
    }
  }

  async function submitAnswer(e) {
    e.preventDefault();
    if (!answer.trim() || !question) return;
    setLoadingF(true);
    setError(null);
    try {
      const f = await api.getInterviewFeedback(question.question, answer);
      setFeedback(f);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingF(false);
    }
  }

  return (
    <div>
      <div className="eyebrow">Tool</div>
      <h2>AI Interview Coach</h2>
      <p style={{ color: "var(--text-dim)" }}>
        Get a role-specific question, answer it, and receive rated feedback.
      </p>

      {error && <div className="error-banner">{error}</div>}

      <form className="card" onSubmit={getQuestion} style={{ marginBottom: 24 }}>
        <div className="grid grid-2">
          <div className="field">
            <label>Role</label>
            <input
              placeholder="e.g. Backend Engineer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
        <button className="btn btn-primary" disabled={loadingQ}>
          {loadingQ ? "Generating..." : "Get a question"}
        </button>
      </form>

      {question && (
        <div className="card" style={{ marginBottom: 24 }}>
          <span className="badge">{question.category}</span>
          <h3>{question.question}</h3>

          <form onSubmit={submitAnswer}>
            <div className="field">
              <label>Your answer</label>
              <textarea
                rows={6}
                placeholder="Type your answer..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary" disabled={loadingF}>
              {loadingF ? "Scoring..." : "Get feedback"}
            </button>
          </form>
        </div>
      )}

      {feedback && (
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}>Feedback</h3>
            <div style={{ fontSize: "1.6rem", fontFamily: "Sora, sans-serif", color: "var(--cyan)" }}>
              {feedback.rating}/10
            </div>
          </div>
          <p>{feedback.feedback}</p>
        </div>
      )}
    </div>
  );
}
