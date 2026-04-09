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
    <div className="page">
      <div className="page-header">
        <h2>Welcome back, {profile.name || "Friend"} 🕊️</h2>
        <p className="page-sub">{profile.city && profile.target_country ? `${profile.city} → ${profile.target_country}` : "Your wellbeing dashboard"}</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-val">{stats?.count ?? 0}</div>
          <div className="stat-label">Mood Logs</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats?.avgAnx ?? "—"}</div>
          <div className="stat-label">Avg Anxiety</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats?.avgSlp ?? "—"}</div>
          <div className="stat-label">Avg Sleep Quality</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats?.streak ?? 0}</div>
          <div className="stat-label">Day Streak</div>
        </div>
      </div>

      <div className="card">
        <h3>Recent Mood (last 14 days)</h3>
        {chartData.length ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.15)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={d => d.slice(5)} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Anxiety" stroke="#F87171" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Sleep" stroke="#60A5FA" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">No mood data yet. Log your first mood in the Mood Tracker tab.</div>
        )}
      </div>

      <div className="card">
        <h3>Quick Access</h3>
        <div className="quick-grid">
          <div className="quick-item green">
            <div className="quick-icon">😌</div>
            <div>Mood Tracker</div>
          </div>
          <div className="quick-item blue">
            <div className="quick-icon">🤖</div>
            <div>Saha AI Chat</div>
          </div>
          <div className="quick-item purple">
            <div className="quick-icon">🫁</div>
            <div>Coping Tools</div>
          </div>
          <div className="quick-item orange">
            <div className="quick-icon">👥</div>
            <div>Peer Support</div>
          </div>
        </div>
      </div>
    </div>
  );
}
