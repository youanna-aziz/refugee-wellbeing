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
    <div className="page">
      <div className="page-header">
        <h2>Mood Tracker</h2>
        <p className="page-sub">Track your daily wellbeing</p>
      </div>

      <div className="card">
        <h3>Log Today's Mood</h3>
        <div className="slider-group">
          <label>
            <span>Anxiety Level: <strong>{anxiety}/10</strong></span>
            <input type="range" min="0" max="10" value={anxiety}
              onChange={e => setAnxiety(parseInt(e.target.value))} className="slider" />
            <div className="slider-labels"><span>Calm</span><span>Very Anxious</span></div>
          </label>
        </div>
        <div className="slider-group">
          <label>
            <span>Sleep Quality: <strong>{sleep}/10</strong></span>
            <input type="range" min="0" max="10" value={sleep}
              onChange={e => setSleep(parseInt(e.target.value))} className="slider" />
            <div className="slider-labels"><span>Very Poor</span><span>Excellent</span></div>
          </label>
        </div>
        <div className="form-group" style={{ marginTop: "1rem" }}>
          <label>Notes (optional)</label>
          <textarea value={note} onChange={e => setNote(e.target.value)}
            placeholder="How are you feeling today?" className="form-input" rows={3} />
        </div>
        {msg && <div className="alert alert-ok">{msg}</div>}
        <div className="btn-row">
          <button className="btn btn-primary" onClick={logMood}>Log Mood</button>
          <button className="btn btn-outline" onClick={exportCSV}>Export CSV</button>
        </div>
      </div>

      <div className="card">
        <h3>Mood History (last 14 days)</h3>
        {chartData.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.15)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={d => d.slice(5)} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Anxiety" stroke="#F87171" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Sleep" stroke="#60A5FA" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">No mood data yet. Log your first entry above!</div>
        )}
      </div>

      {moods.length > 0 && (
        <div className="card">
          <h3>Recent Logs</h3>
          <div className="mood-log-list">
            {moods.slice(0, 10).map((m, i) => (
              <div key={i} className="mood-log-item">
                <div className="mood-log-date">{m.date}</div>
                <div className="mood-log-vals">
                  <span className="badge-red">Anx: {m.anxiety}/10</span>
                  <span className="badge-blue">Sleep: {m.sleep}/10</span>
                </div>
                {m.note && <div className="mood-log-note">{m.note}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
