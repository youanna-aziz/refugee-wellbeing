import { useMemo } from "react";
import { useApp } from "../context/AppContext";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function HomePage() {
  const { profile, moods } = useApp();

  const stats = useMemo(() => {
    if (!moods.length) return null;
    const avgAnx = (moods.reduce((s, x) => s + (x.anxiety || 5), 0) / moods.length).toFixed(1);
    const avgSlp = (moods.reduce((s, x) => s + (x.sleep || 5), 0) / moods.length).toFixed(1);
    const dates = [...new Set(moods.map((x) => x.date))].sort().reverse();
    let streak = 0;
    let cur = new Date(); cur.setHours(0, 0, 0, 0);
    for (const d of dates) {
      const md = new Date(d);
      const diff = Math.round((cur.getTime() - md.getTime()) / (1000 * 60 * 60 * 24));
      if (diff <= 1) { streak++; cur = md; } else break;
    }
    return { avgAnx, avgSlp, streak, count: moods.length };
  }, [moods]);

  const chartData = useMemo(() => {
    return [...moods]
      .sort((a, b) => (a.date > b.date ? 1 : -1))
      .slice(-14)
      .map((m) => ({ date: m.date, Anxiety: m.anxiety || 5, Sleep: m.sleep || 5 }));
  }, [moods]);

  return (
    <div>
      <div className="panel-title">Welcome back, {profile.name || "Friend"}</div>
      <div className="panel-sub">
        {profile.city && profile.target_country
          ? `${profile.city} → ${profile.target_country}`
          : "Your wellbeing dashboard"}
      </div>

      <div className="metrics-grid">
        <div className="metric-cell">
          <div className="metric-val">{stats?.count ?? 0}</div>
          <div className="metric-lbl">Mood Logs</div>
        </div>
        <div className="metric-cell">
          <div className="metric-val">{stats?.avgAnx ?? "—"}</div>
          <div className="metric-lbl">Avg Anxiety</div>
        </div>
        <div className="metric-cell">
          <div className="metric-val">{stats?.avgSlp ?? "—"}</div>
          <div className="metric-lbl">Avg Sleep</div>
        </div>
        <div className="metric-cell">
          <div className="metric-val">{stats?.streak ?? 0}</div>
          <div className="metric-lbl">Day Streak</div>
        </div>
      </div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.8rem", color: "var(--text)" }}>
          Recent Mood (last 14 days)
        </div>
        {chartData.length ? (
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(74,144,196,0.12)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text2)" }} tickFormatter={d => d.slice(5)} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: "var(--text2)" }} />
                <Tooltip
                  contentStyle={{ background: "var(--surface)", border: "0.5px solid var(--border)", color: "var(--text)" }}
                />
                <Legend wrapperStyle={{ fontSize: "0.78rem" }} />
                <Line type="monotone" dataKey="Anxiety" stroke="#F87171" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Sleep" stroke="#4A90C4" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-state">No mood data yet. Log your first mood in Mood Tracker.</div>
        )}
      </div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.8rem", color: "var(--text)" }}>
          Quick Access
        </div>
        <div className="quick-grid">
          {[
            { label: "Mood Tracker", icon: "😌" },
            { label: "Saha AI", icon: "🕊️" },
            { label: "Coping Tools", icon: "🫁" },
            { label: "Peer Support", icon: "👥" },
          ].map(item => (
            <div key={item.label} className="quick-cell">
              <div className="quick-icon">{item.icon}</div>
              <div>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rw-alert-info">
        <strong>Crisis support available 24/7:</strong> IRC rescue.org · UNHCR unhcr.org · Hotline 08008880700
      </div>
    </div>
  );
}
