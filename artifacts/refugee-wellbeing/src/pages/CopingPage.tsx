import { useState, useRef } from "react";
import { useApp } from "../context/AppContext";

type Tool = "breathing" | "grounding" | "cbt";

const GROUNDING_STEPS = [
  { emoji: "👁️", n: 5, sense: "things you can SEE" },
  { emoji: "✋", n: 4, sense: "things you can TOUCH" },
  { emoji: "👂", n: 3, sense: "things you can HEAR" },
  { emoji: "👃", n: 2, sense: "things you can SMELL" },
  { emoji: "👅", n: 1, sense: "thing you can TASTE" },
];

export default function CopingPage() {
  const [tool, setTool] = useState<Tool>("breathing");
  const [breathPhase, setBreathPhase] = useState("Press Start to begin");
  const [breathProg, setBreathProg] = useState(0);
  const [breathActive, setBreathActive] = useState(false);
  const breathRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const groundingValues = useRef<string[][]>(GROUNDING_STEPS.map(s => Array(s.n).fill("")));

  const [cbtThought, setCbtThought] = useState("");
  const [cbtResult, setCbtResult] = useState("");
  const [cbtLoading, setCbtLoading] = useState(false);
  const { openaiKey } = useApp();

  function startBreathing() {
    if (breathRef.current) return;
    setBreathActive(true);
    const phases = [
      { name: "Inhale…", dur: 4 },
      { name: "Hold…", dur: 7 },
      { name: "Exhale…", dur: 8 },
    ];
    const total = 4 + 7 + 8;
    let pi = 0, elapsed = 0;
    breathRef.current = setInterval(() => {
      elapsed++;
      const p = phases[pi];
      const pElapsed = elapsed - phases.slice(0, pi).reduce((s, x) => s + x.dur, 0);
      setBreathProg((elapsed / total) * 100);
      setBreathPhase(`${p.name} ${p.dur - pElapsed + 1}s`);
      if (pElapsed >= p.dur) {
        pi = (pi + 1) % 3;
        if (pi === 0) elapsed = 0;
      }
    }, 1000);
  }

  function stopBreathing() {
    if (breathRef.current) { clearInterval(breathRef.current); breathRef.current = null; }
    setBreathActive(false);
    setBreathPhase("Press Start to begin");
    setBreathProg(0);
  }

  async function reframeCBT() {
    if (!cbtThought.trim()) return;
    setCbtLoading(true);
    setCbtResult("");
    if (!openaiKey) {
      setCbtResult("🔑 Please add your OpenAI API key in Profile settings to use the AI reframer.");
      setCbtLoading(false);
      return;
    }
    try {
      const prompt = `You are a compassionate CBT therapist. A refugee writes: "${cbtThought}".
Gently identify any cognitive distortions and offer a balanced, compassionate reframe.
Keep it short and warm. End with a grounding affirmation.`;
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiKey}` },
        body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "user", content: prompt }], max_tokens: 350 }),
      });
      const data = await res.json();
      setCbtResult(data.choices?.[0]?.message?.content || data.error?.message || "Error");
    } catch (e: unknown) {
      setCbtResult("⚠️ " + (e as Error).message);
    } finally {
      setCbtLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>Coping Tools</h2>
        <p className="page-sub">Techniques to help you feel grounded and calm</p>
      </div>

      <div className="coping-tabs">
        {(["breathing", "grounding", "cbt"] as Tool[]).map(t => (
          <button key={t} className={`coping-tab ${tool === t ? "active" : ""}`} onClick={() => setTool(t)}>
            {t === "breathing" ? "🫁 Breathing" : t === "grounding" ? "🌱 Grounding" : "🧠 CBT Reframe"}
          </button>
        ))}
      </div>

      {tool === "breathing" && (
        <div className="card">
          <h3>4-7-8 Breathing</h3>
          <p className="page-sub">Inhale for 4s, hold for 7s, exhale for 8s</p>
          <div className="breathing-circle" style={{ transform: breathActive ? "scale(1.2)" : "scale(1)" }}>
            {breathPhase}
          </div>
          <div className="breath-prog-bar">
            <div style={{ width: `${breathProg}%` }}></div>
          </div>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            {!breathActive
              ? <button className="btn btn-primary" onClick={startBreathing}>▶ Start</button>
              : <button className="btn btn-outline" onClick={stopBreathing}>⏹ Stop</button>}
          </div>
        </div>
      )}

      {tool === "grounding" && (
        <div>
          <div className="card" style={{ marginBottom: "0.5rem" }}>
            <h3>5-4-3-2-1 Grounding</h3>
            <p className="page-sub">Focus on your senses to return to the present moment</p>
          </div>
          {GROUNDING_STEPS.map((step, si) => (
            <div key={si} className="card" style={{ marginBottom: "0.75rem" }}>
              <div className="grounding-header">{step.emoji} {step.n} {step.sense}</div>
              <div className="grounding-grid">
                {Array.from({ length: step.n }, (_, j) => (
                  <input key={j} className="form-input" placeholder={`#${j + 1}`}
                    defaultValue={groundingValues.current[si][j]}
                    onChange={e => { groundingValues.current[si][j] = e.target.value; }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tool === "cbt" && (
        <div className="card">
          <h3>CBT Thought Reframer</h3>
          <p className="page-sub">Share a difficult thought and get a compassionate reframe</p>
          <div className="form-group">
            <label>What negative thought are you struggling with?</label>
            <textarea value={cbtThought} onChange={e => setCbtThought(e.target.value)}
              placeholder="e.g. I feel like I'll never belong anywhere..."
              className="form-input" rows={4} />
          </div>
          <button className="btn btn-primary" onClick={reframeCBT} disabled={cbtLoading || !cbtThought.trim()}>
            {cbtLoading ? "Thinking…" : "Reframe Thought"}
          </button>
          {cbtResult && (
            <div className="cbt-result">
              {cbtResult.split("\n").map((line, i) => (
                <span key={i}>{line}{i < cbtResult.split("\n").length - 1 && <br />}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
