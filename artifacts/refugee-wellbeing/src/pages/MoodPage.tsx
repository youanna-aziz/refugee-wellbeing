import { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function MoodPage() {
  const { moods, addMood } = useApp();
  const [anxiety, setAnxiety] = useState(5);
  const [sleep, setSleep] = useState(5);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  async function logMood() {
    const today = new Date().toISOString().split("T")[0];
    await addMood({ date: today, anxiety, sleep, note, ts: new Date() });
    setNote("");
    setMsg("Mood logged for " + today);
    setTimeout(() => setMsg(""), 2500);
  }

  function exportCSV() {
    if (!moods.length) { alert("No mood data to export."); return; }
    const rows = ["date,anxiety,sleep,note", ...moods.map(m =>
      `${m.date},${m.anxiety || ""},${m.sleep || ""},"${(m.note || "").replace(/"/g, '""')}"`
    )];
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mood_logs.csv";
    a.click();
  }

  const chartData = useMemo(() => {
    return [...moods]
      .sort((a, b) => (a.date > b.date ? 1 : -1))
      .slice(-14)
      .map((m) => ({ date: m.date, Anxiety: m.anxiety || 5, Sleep: m.sleep || 5 }));
  }, [moods]);

  return (
    <div>
      <div className="panel-title">Mood Tracker</div>
      <div className="panel-sub">Track your daily wellbeing</div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "1rem", color: "var(--text)" }}>
          Log Today's Mood
        </div>

        <div className="slider-row">
          <label className="rw-label">Anxiety Level</label>
          <div className="range-row">
            <input type="range" min="0" max="10" value={anxiety}
              onChange={e => setAnxiety(parseInt(e.target.value))} />
            <div className="range-num">{anxiety}</div>
          </div>
          <div className="slider-label-row"><span>Calm</span><span>Very Anxious</span></div>
        </div>

        <div className="slider-row" style={{ marginTop: "0.8rem" }}>
          <label className="rw-label">Sleep Quality</label>
          <div className="range-row">
            <input type="range" min="0" max="10" value={sleep}
              onChange={e => setSleep(parseInt(e.target.value))} />
            <div className="range-num">{sleep}</div>
          </div>
          <div className="slider-label-row"><span>Very Poor</span><span>Excellent</span></div>
        </div>

        <div className="rw-field" style={{ marginTop: "1rem" }}>
          <label className="rw-label">Notes (optional)</label>
          <textarea value={note} onChange={e => setNote(e.target.value)}
            placeholder="How are you feeling today?"
            className="rw-input" rows={3}
            style={{ resize: "vertical", border: "0.5px solid var(--border)", padding: "0.6rem", background: "var(--bg)", minHeight: "80px" }} />
        </div>

        {msg && <div className="rw-alert-success">{msg}</div>}

        <div className="btn-row">
          <button className="btn-gold" onClick={logMood}>Log Mood</button>
          <button className="btn-ghost" onClick={exportCSV}>Export CSV</button>
        </div>
      </div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.8rem", color: "var(--text)" }}>
          Mood History (last 14 days)
        </div>
        {chartData.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(74,144,196,0.12)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text2)" }} tickFormatter={d => d.slice(5)} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: "var(--text2)" }} />
              <Tooltip contentStyle={{ background: "var(--surface)", border: "0.5px solid var(--border)", color: "var(--text)" }} />
              <Legend wrapperStyle={{ fontSize: "0.78rem" }} />
              <Line type="monotone" dataKey="Anxiety" stroke="#F87171" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Sleep" stroke="#4A90C4" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">No mood data yet. Log your first entry above!</div>
        )}
      </div>

      {moods.length > 0 && (
        <div className="rw-card">
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.8rem", color: "var(--text)" }}>
            Recent Logs
          </div>
          {moods.slice(0, 10).map((m, i) => (
            <div key={i} className="mood-log-entry">
              <div className="mood-log-date">{m.date}</div>
              <div className="mood-log-badges">
                <span className="mood-badge anx">Anx: {m.anxiety}/10</span>
                <span className="mood-badge slp">Sleep: {m.sleep}/10</span>
              </div>
              {m.note && <div className="mood-log-note">{m.note}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
