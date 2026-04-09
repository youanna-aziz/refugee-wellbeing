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
    <div className="page saha-page">
      <div className="page-header">
        <h2>Saha AI Companion</h2>
        <p className="page-sub">A warm, culturally-sensitive space to talk</p>
        <button className="btn btn-sm btn-outline" onClick={clearChat} style={{ marginTop: "0.5rem" }}>Clear Chat</button>
      </div>

      <div className="saha-container card">
        <div className="saha-messages">
          {!chatHistory.length && (
            <div className="saha-welcome">
              <div className="saha-icon">🕊️</div>
              <p>Hi, I'm Saha. I'm here to listen. How are you feeling today?</p>
            </div>
          )}
          {chatHistory.slice(-30).map((m, i) => (
            <div key={i} className={`saha-msg ${m.role === "user" ? "user" : "bot"}`}>
              {m.role === "assistant" && <div className="saha-avatar">🕊️</div>}
              <div className={`saha-bubble ${m.role === "user" ? "user" : "bot"}`}>
                {m.content.split("\n").map((line, j) => (
                  <span key={j}>{line}{j < m.content.split("\n").length - 1 && <br />}</span>
                ))}
              </div>
              {m.role === "user" && <div className="saha-avatar user-av">👤</div>}
            </div>
          ))}
          {loading && (
            <div className="saha-msg bot">
              <div className="saha-avatar">🕊️</div>
              <div className="saha-bubble bot">
                <div className="typing-dots"><span></span><span></span><span></span></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="saha-input-row">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Share how you're feeling... (Enter to send)"
            className="saha-input"
            rows={2}
          />
          <button className="btn btn-primary" onClick={send} disabled={loading || !input.trim()}>Send</button>
        </div>
      </div>

      {!openaiKey && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <p style={{ fontSize: "0.88rem", color: "var(--text2)" }}>
            <strong>Note:</strong> To enable AI responses, add your OpenAI API key in the Profile tab under Settings.
            Saha will still listen and respond with a demo message without a key.
          </p>
        </div>
      )}
    </div>
  );
}
