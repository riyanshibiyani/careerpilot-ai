import React, { useState, useRef, useEffect } from "react";
import { api } from "../api.js";

export default function CareerChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!input.trim() || sending) return;
    const text = input.trim();
    const historyForRequest = messages; // history before this new turn
    const nextMessages = [...messages, { role: "user", content: text }, { role: "assistant", content: "" }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    setError(null);

    try {
      await api.streamChat(text, historyForRequest, (_chunk, fullSoFar) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: fullSoFar };
          return updated;
        });
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="card">
      <div className="eyebrow">Tool</div>
      <h2 style={{ marginTop: 0 }}>AI Career Chat</h2>
      {error && <div className="error-banner">{error}</div>}
      <div className="chat-window">
        {messages.length === 0 && (
          <div className="empty-state">
            Ask anything — "What skills do I need for product management?"
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.content}
            {sending && i === messages.length - 1 && m.role === "assistant" && (
              <span className="stream-cursor">▍</span>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="chat-input-row">
        <textarea
          rows={2}
          placeholder="Type your question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button className="btn btn-primary" onClick={send} disabled={sending}>
          {sending ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}
