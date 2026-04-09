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
    <div className="page">
      <div className="page-header">
        <h2>Profile</h2>
        <p className="page-sub">Manage your account and settings</p>
      </div>

      <div className="card">
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.pic_url ? (
              <img src={profile.pic_url} alt={profile.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
            ) : (
              <span>{initials(profile.name || "?")}</span>
            )}
          </div>
          <div>
            <div className="profile-name">{profile.name || "Friend"}</div>
            <div className="profile-sub">{[profile.city, profile.target_country].filter(Boolean).join(" → ")}</div>
            {demoMode && <span className="badge demo-badge">Demo Mode</span>}
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="form-input" />
          </div>
          <div className="form-group">
            <label>Age</label>
            <input type="number" value={age} onChange={e => setAge(e.target.value)} className="form-input" />
          </div>
          <div className="form-group">
            <label>Origin Country</label>
            <input value={origin} onChange={e => setOrigin(e.target.value)} className="form-input" />
          </div>
          <div className="form-group">
            <label>Target Country</label>
            <input value={target} onChange={e => setTarget(e.target.value)} className="form-input" />
          </div>
          <div className="form-group">
            <label>Current City</label>
            <input value={city} onChange={e => setCity(e.target.value)} className="form-input" />
          </div>
          <div className="form-group">
            <label>Gender</label>
            <select value={gender} onChange={e => setGender(e.target.value)} className="form-input">
              <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Profile Photo</label>
          <input type="file" accept="image/*" onChange={e => setPicFile(e.target.files?.[0])} className="form-input" />
        </div>

        {msg && <div className="alert alert-ok">{msg}</div>}
        <button className="btn btn-primary" onClick={save}>Save Profile</button>
      </div>

      <div className="card">
        <h3>AI Settings</h3>
        <p className="page-sub">Add your OpenAI API key to enable Saha AI and CBT Reframer</p>
        <div className="form-group">
          <label>OpenAI API Key</label>
          <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)}
            placeholder="sk-..." className="form-input" />
          <p style={{ fontSize: "0.8rem", color: "var(--text2)", marginTop: "0.3rem" }}>
            Your key is stored locally on your device only.
          </p>
        </div>
        <button className="btn btn-outline" onClick={() => { setOpenaiKey(apiKey); setMsg("Settings saved!"); setTimeout(() => setMsg(""), 1500); }}>
          Save Settings
        </button>
      </div>

      <div className="card">
        <h3>Account</h3>
        {demoMode && (
          <p className="page-sub" style={{ marginBottom: "0.75rem" }}>
            You are in demo mode. Data is saved locally. Register for full features.
          </p>
        )}
        <button className="btn btn-outline btn-danger" onClick={logout}>
          {demoMode ? "Exit Demo" : "Sign Out"}
        </button>
      </div>
    </div>
  );
}
