import { useState } from "react";
import { useApp } from "../context/AppContext";

function initials(name: string) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}

export default function ProfilePage() {
  const { profile, saveProfile, logout, openaiKey, setOpenaiKey, demoMode } = useApp();
  const [name, setName] = useState(profile.name || "");
  const [age, setAge] = useState(String(profile.age || 18));
  const [origin, setOrigin] = useState(profile.origin_country || "");
  const [target, setTarget] = useState(profile.target_country || "");
  const [city, setCity] = useState(profile.city || "");
  const [gender, setGender] = useState(profile.gender || "Other");
  const [picFile, setPicFile] = useState<File | undefined>();
  const [msg, setMsg] = useState("");
  const [apiKey, setApiKey] = useState(openaiKey);

  async function save() {
    await saveProfile({
      name, age: parseInt(age) || 18, origin_country: origin,
      target_country: target, city, gender,
    }, picFile);
    setOpenaiKey(apiKey);
    setMsg("Profile saved!");
    setTimeout(() => setMsg(""), 2500);
  }

  return (
    <div>
      <div className="panel-title">Profile</div>
      <div className="panel-sub">Manage your account and settings</div>

      <div className="rw-card">
        <div className="profile-av-wrap">
          <div className="profile-av">
            {profile.pic_url
              ? <img src={profile.pic_url} alt={profile.name} />
              : <span>{initials(profile.name || "?")}</span>}
          </div>
          <div>
            <div className="profile-name-big">{profile.name || "Friend"}</div>
            <div className="profile-sub-txt">
              {[profile.city, profile.target_country].filter(Boolean).join(" → ")}
            </div>
            {demoMode && <span className="badge badge-demo">Demo Mode</span>}
          </div>
        </div>

        <div className="form-row-2">
          <div className="rw-field">
            <label className="rw-label">Full Name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="rw-input" />
          </div>
          <div className="rw-field">
            <label className="rw-label">Age</label>
            <input type="number" value={age} onChange={e => setAge(e.target.value)} className="rw-input" />
          </div>
          <div className="rw-field">
            <label className="rw-label">Origin Country</label>
            <input value={origin} onChange={e => setOrigin(e.target.value)} className="rw-input" />
          </div>
          <div className="rw-field">
            <label className="rw-label">Target Country</label>
            <input value={target} onChange={e => setTarget(e.target.value)} className="rw-input" />
          </div>
          <div className="rw-field">
            <label className="rw-label">Current City</label>
            <input value={city} onChange={e => setCity(e.target.value)} className="rw-input" />
          </div>
          <div className="rw-field">
            <label className="rw-label">Gender</label>
            <select value={gender} onChange={e => setGender(e.target.value)} className="rw-select">
              <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
            </select>
          </div>
        </div>

        <div className="rw-field">
          <label className="rw-label">Profile Photo</label>
          <input type="file" accept="image/*"
            onChange={e => setPicFile(e.target.files?.[0])} className="rw-input" />
        </div>

        {msg && <div className="rw-alert-success">{msg}</div>}
        <button className="btn-gold" onClick={save}>Save Profile</button>
      </div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.3rem", color: "var(--text)" }}>
          AI Settings
        </div>
        <div style={{ fontSize: "0.82rem", color: "var(--text2)", marginBottom: "1rem" }}>
          Add your OpenAI API key to enable Saha AI and CBT Reframer
        </div>
        <div className="rw-field">
          <label className="rw-label">OpenAI API Key</label>
          <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)}
            placeholder="sk-…" className="rw-input" />
          <div style={{ fontSize: "0.72rem", color: "var(--text3)", marginTop: "0.4rem" }}>
            Your key is stored locally on your device only.
          </div>
        </div>
        <button className="btn-ghost" onClick={() => {
          setOpenaiKey(apiKey);
          setMsg("Settings saved!");
          setTimeout(() => setMsg(""), 1500);
        }}>
          Save Settings
        </button>
      </div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.8rem", color: "var(--text)" }}>
          Account
        </div>
        {demoMode && (
          <div style={{ fontSize: "0.82rem", color: "var(--text2)", marginBottom: "0.75rem" }}>
            You are in demo mode. Data is saved locally. Register for full features.
          </div>
        )}
        <button className="btn-danger" onClick={logout}>
          {demoMode ? "Exit Demo" : "Sign Out"}
        </button>
      </div>
    </div>
  );
}
