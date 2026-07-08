import React, { useState } from "react";
import { api } from "../api.js";

export default function RoadmapGenerator() {
  const [goal, setGoal] = useState("");
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState(0);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function generate(e) {
    e.preventDefault();
    if (!goal.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const skillsList = skills.split(",").map((s) => s.trim()).filter(Boolean);
      const data = await api.generateRoadmap(goal, skillsList, Number(experience) || 0);
      setRoadmap(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="eyebrow">Tool</div>
      <h2>Career Roadmap Generator</h2>
      <p style={{ color: "var(--text-dim)" }}>
        Describe your goal and current skills to get a milestone-by-milestone plan.
      </p>

      {error && <div className="error-banner">{error}</div>}

      <form className="card" onSubmit={generate} style={{ marginBottom: 24 }}>
        <div className="field">
          <label>Career goal</label>
          <input
            placeholder="e.g. Become a machine learning engineer"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            required
          />
        </div>
        <div className="grid grid-2">
          <div className="field">
            <label>Current skills (comma-separated)</label>
            <input
              placeholder="Python, SQL"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Years of experience</label>
            <input
              type="number"
              min="0"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
            />
          </div>
        </div>
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Plotting course..." : "Generate roadmap"}
        </button>
      </form>

      {roadmap && (
        <div className="card">
          <h3 className="display">{roadmap.goal}</h3>
          <p style={{ color: "var(--text-dim)" }}>{roadmap.summary}</p>
          <span className="badge">ETA: {roadmap.estimated_timeline}</span>

          <div className="flightpath" style={{ marginTop: 28 }}>
            {roadmap.milestones?.map((m, i) => (
              <div className="waypoint" data-index={i + 1} key={i}>
                <strong>{m.title}</strong>{" "}
                <span style={{ color: "var(--text-dim)", fontSize: "0.85rem" }}>· {m.duration}</span>
                <div style={{ margin: "6px 0" }}>
                  {m.skills_to_learn?.map((s, j) => (
                    <span className="tag" key={j}>{s}</span>
                  ))}
                </div>
                {m.resources?.length > 0 && (
                  <div style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>
                    Resources: {m.resources.join(", ")}
                  </div>
                )}
                <div style={{ fontSize: "0.85rem", marginTop: 4 }}>{m.outcome}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!roadmap && !loading && (
        <div className="empty-state">No roadmap yet — fill in the form above to generate one.</div>
      )}
    </div>
  );
}
