import { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import type { ChatMessage } from "../types";

const SAHA_SYSTEM = `You are Saha (صحة), a warm, culturally-sensitive AI companion for refugees and displaced people.
Speak in the user's language. NEVER patronise. NEVER give medical diagnoses.
Validate emotions deeply. Gently encourage professional help when needed.
You understand PTSD, grief, displacement trauma, cultural shock.
Use short, caring responses. Ask one thoughtful question at a time.
Always end with: ⚠️ I'm not a therapist. For crisis help, call your local hotline.`;

export default function SahaPage() {
  const { chatHistory, saveChatHistory, openaiKey } = useApp();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  async function send() {
    const text = input.trim();
    if (!text) return;
    setInput("");
    const updated: ChatMessage[] = [...chatHistory, { role: "user", content: text }];
    await saveChatHistory(updated);
    setLoading(true);
    const reply = await callSaha(updated);
    const final = [...updated, { role: "assistant" as const, content: reply }];
    await saveChatHistory(final);
    setLoading(false);
  }

  async function callSaha(history: ChatMessage[]) {
    if (!openaiKey) {
      return "🤗 I'm in demo mode — to enable real AI responses, add your OpenAI API key in Profile settings. I'm here to listen regardless!";
    }
    try {
      const msgs = [{ role: "system", content: SAHA_SYSTEM }, ...history.slice(-12)];
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiKey}` },
        body: JSON.stringify({ model: "gpt-4o-mini", messages: msgs, max_tokens: 400, temperature: 0.75 }),
      });
      const data = await res.json();
      if (data.error) return `⚠️ ${data.error.message}`;
      return data.choices[0].message.content;
    } catch (e: unknown) {
      return `⚠️ Network error: ${(e as Error).message}`;
    }
  }

  async function clearChat() {
    await saveChatHistory([]);
  }

  return (
    <div>
      <div className="panel-title">Saha AI Companion</div>
      <div className="panel-sub">A warm, culturally-sensitive space to talk</div>

      {!openaiKey && (
        <div className="rw-alert-info" style={{ marginBottom: "1rem" }}>
          <strong>Demo mode:</strong> Add your OpenAI API key in Profile to enable real AI responses.
        </div>
      )}

      <div className="rw-card">
        <div className="saha-box">
          {!chatHistory.length && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem", padding: "2rem", opacity: 0.6 }}>
              <div className="saha-icon" style={{ width: 48, height: 48, fontSize: "1.4rem" }}>S</div>
              <p style={{ fontSize: "0.88rem", color: "var(--text2)", textAlign: "center" }}>
                Hi, I'm Saha. I'm here to listen. How are you feeling today?
              </p>
            </div>
          )}
          {chatHistory.slice(-30).map((m, i) => (
            <div key={i} className={`saha-msg ${m.role === "user" ? "user" : ""}`}>
              <div className="saha-icon">
                {m.role === "assistant" ? "S" : "Y"}
              </div>
              <div className={`saha-bubble ${m.role === "user" ? "user" : "bot"}`}>
                {m.content.split("\n").map((line, j) => (
                  <span key={j}>{line}{j < m.content.split("\n").length - 1 && <br />}</span>
                ))}
              </div>
            </div>
          ))}
          {loading && (
            <div className="saha-msg">
              <div className="saha-icon">S</div>
              <div className="saha-bubble bot">
                <div className="typing-dots"><span></span><span></span><span></span></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-row">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Share how you're feeling… (Enter to send)"
            className="rw-input"
            rows={2}
            style={{ resize: "none", border: "0.5px solid var(--border)", padding: "0.65rem 0.8rem", background: "var(--card)", flex: 1 }}
          />
          <button className="btn-gold" onClick={send} disabled={loading || !input.trim()}>
            Send
          </button>
        </div>

        <div className="btn-row" style={{ marginTop: "0.5rem" }}>
          <button className="btn-ghost" onClick={clearChat} style={{ fontSize: "0.72rem" }}>
            Clear Chat
          </button>
        </div>
      </div>
    </div>
  );
}
