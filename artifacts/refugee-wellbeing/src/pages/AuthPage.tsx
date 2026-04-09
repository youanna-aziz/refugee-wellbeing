import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function AuthPage() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPwd, setLoginPwd] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [regName, setRegName] = useState("");
  const [regAge, setRegAge] = useState("18");
  const [regOrigin, setRegOrigin] = useState("");
  const [regTarget, setRegTarget] = useState("");
  const [regCity, setRegCity] = useState("");
  const [regGender, setRegGender] = useState("Other");
  const [regEmail, setRegEmail] = useState("");
  const [regPwd, setRegPwd] = useState("");
  const [regPic, setRegPic] = useState<File | undefined>();
  const [regErr, setRegErr] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const { login, register, enterDemo } = useApp();

  async function doLogin() {
    setLoginErr("");
    if (!loginEmail || !loginPwd) { setLoginErr("Email and password required."); return; }
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPwd);
    } catch (e: unknown) {
      setLoginErr((e as Error).message || "Login failed.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function doRegister() {
    setRegErr("");
    const age = parseInt(regAge);
    if (age < 13) { setRegErr("You must be at least 13 years old."); return; }
    if (!regEmail || !regPwd) { setRegErr("Email and password required."); return; }
    if (regPwd.length < 6) { setRegErr("Password must be at least 6 characters."); return; }
    setRegLoading(true);
    try {
      await register({
        name: regName, age, origin_country: regOrigin, target_country: regTarget,
        city: regCity, gender: regGender, email: regEmail, pwd: regPwd, picFile: regPic,
      });
    } catch (e: unknown) {
      setRegErr((e as Error).message || "Registration failed.");
    } finally {
      setRegLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">🕊️</div>
          <h1>Refugee Wellbeing Hub</h1>
          <p>A safe space for your mental health journey</p>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${tab === "login" ? "active" : ""}`} onClick={() => setTab("login")}>Sign In</button>
          <button className={`auth-tab ${tab === "register" ? "active" : ""}`} onClick={() => setTab("register")}>Register</button>
        </div>

        {tab === "login" && (
          <div className="auth-form">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)}
                placeholder="your@email.com" className="form-input" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={loginPwd} onChange={e => setLoginPwd(e.target.value)}
                placeholder="••••••••" className="form-input"
                onKeyDown={e => e.key === "Enter" && doLogin()} />
            </div>
            {loginErr && <div className="alert alert-err">{loginErr}</div>}
            <button className="btn btn-primary w-full" onClick={doLogin} disabled={loginLoading}>
              {loginLoading ? <span className="spinner"></span> : "Sign In"}
            </button>
            <button className="btn btn-outline w-full" onClick={() => enterDemo()}>
              Continue as Demo
            </button>
          </div>
        )}

        {tab === "register" && (
          <div className="auth-form">
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <input value={regName} onChange={e => setRegName(e.target.value)} placeholder="Your name" className="form-input" />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input type="number" min="13" max="100" value={regAge} onChange={e => setRegAge(e.target.value)} className="form-input" />
              </div>
              <div className="form-group">
                <label>Origin Country</label>
                <input value={regOrigin} onChange={e => setRegOrigin(e.target.value)} placeholder="e.g. Syria" className="form-input" />
              </div>
              <div className="form-group">
                <label>Target Country</label>
                <input value={regTarget} onChange={e => setRegTarget(e.target.value)} placeholder="e.g. Germany" className="form-input" />
              </div>
              <div className="form-group">
                <label>City (current)</label>
                <input value={regCity} onChange={e => setRegCity(e.target.value)} placeholder="e.g. Cairo" className="form-input" />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select value={regGender} onChange={e => setRegGender(e.target.value)} className="form-input">
                  <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="your@email.com" className="form-input" />
            </div>
            <div className="form-group">
              <label>Password (min 6 chars)</label>
              <input type="password" value={regPwd} onChange={e => setRegPwd(e.target.value)} placeholder="••••••••" className="form-input" />
            </div>
            <div className="form-group">
              <label>Profile Photo (optional)</label>
              <input type="file" accept="image/*" onChange={e => setRegPic(e.target.files?.[0])} className="form-input" />
            </div>
            {regErr && <div className="alert alert-err">{regErr}</div>}
            <button className="btn btn-primary w-full" onClick={doRegister} disabled={regLoading}>
              {regLoading ? <span className="spinner"></span> : "Create Account"}
            </button>
            <button className="btn btn-outline w-full" onClick={() => enterDemo()}>
              Continue as Demo
            </button>
          </div>
        )}

        <div className="auth-disclaimer">
          Your data is stored securely. This app provides peer support — not clinical care.
        </div>
      </div>
    </div>
  );
}
