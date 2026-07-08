import React, { useState } from "react";
import { api } from "../api.js";

export default function ResumeAnalyzer() {
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function analyze(e) {
    e.preventDefault();
    if (!resumeText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.analyzeResume(resumeText, targetRole || undefined);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="eyebrow">Tool</div>
      <h2>Resume Analyzer</h2>
      <p style={{ color: "var(--text-dim)" }}>
        Paste your resume text below for an instant score and improvement suggestions.
      </p>

      {error && <div className="error-banner">{error}</div>}

      <form className="card" onSubmit={analyze} style={{ marginBottom: 24 }}>
        <div className="field">
          <label>Target role (optional)</label>
          <input
            placeholder="e.g. Frontend Engineer"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Resume text</label>
          <textarea
            rows={10}
            placeholder="Paste your resume content here..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            required
          />
        </div>
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Analyzing..." : "Analyze resume"}
        </button>
      </form>

      {result && (
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}>Score</h3>
            <div style={{ fontSize: "1.8rem", fontFamily: "Sora, sans-serif", color: "var(--cyan)" }}>
              {result.score}/100
            </div>
          </div>

          <div className="grid grid-2" style={{ marginTop: 16 }}>
            <div>
              <h4>Strengths</h4>
              <ul>{result.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div>
              <h4>Weaknesses</h4>
              <ul>{result.weaknesses.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>

          <h4>Suggestions</h4>
          <ul>{result.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>

          {result.raw_notes && (
            <p style={{ color: "var(--text-dim)", fontSize: "0.85rem" }}>{result.raw_notes}</p>
          )}
        </div>
      )}
    </div>
  );
}
