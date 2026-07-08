const BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function handle(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

function post(path, body) {
  return fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(handle);
}

export const api = {
  analyzeResume: (resume_text, target_role) => post("/resume/analyze", { resume_text, target_role }),
  getInterviewQuestion: (role, difficulty) => post("/interview/question", { role, difficulty }),
  getInterviewFeedback: (question, answer) => post("/interview/feedback", { question, answer }),
  generateRoadmap: (goal, current_skills, experience_years) =>
    post("/roadmap/generate", { goal, current_skills, experience_years }),
  /**
   * Streams the AI mentor's reply chunk by chunk.
   * onChunk(chunkText, fullTextSoFar) is called as each piece arrives.
   * Returns a promise that resolves with the full reply once streaming ends.
   */
  streamChat: async (message, history, onChunk) => {
    const res = await fetch(`${BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });
    if (!res.ok || !res.body) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || "Request failed");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let full = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunkText = decoder.decode(value, { stream: true });
      full += chunkText;
      onChunk(chunkText, full);
    }
    return full;
  },
  health: () => fetch(`${BASE}/health`).then(handle),
};
