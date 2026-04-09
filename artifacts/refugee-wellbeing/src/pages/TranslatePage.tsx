import { useState } from "react";

const LANGS = [
  { code: "en", label: "English" },
  { code: "ar", label: "Arabic" },
  { code: "uk", label: "Ukrainian" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "es", label: "Spanish" },
  { code: "tr", label: "Turkish" },
  { code: "fa", label: "Persian/Dari" },
  { code: "ps", label: "Pashto" },
  { code: "so", label: "Somali" },
  { code: "am", label: "Amharic" },
];

async function translateText(text: string, src: string, tgt: string) {
  if (src === tgt) return text;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${src}|${tgt}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.responseData?.translatedText || text;
  } catch (e: unknown) {
    return `[Translation error: ${(e as Error).message}]`;
  }
}

function speak(text: string, lang: string) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    window.speechSynthesis.speak(u);
  } catch {}
}

export default function TranslatePage() {
  const [src, setSrc] = useState("ar");
  const [tgt, setTgt] = useState("en");
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [liveText, setLiveText] = useState("");
  const [liveResult, setLiveResult] = useState("");

  async function doTranslate() {
    if (!text.trim()) return;
    setLoading(true);
    const translated = await translateText(text, src, tgt);
    setResult(translated);
    setLoading(false);
  }

  async function doLive(val: string) {
    setLiveText(val);
    if (!val.trim()) { setLiveResult(""); return; }
    const translated = await translateText(val, src, tgt);
    setLiveResult(translated);
  }

  function swapLangs() {
    const tmp = src;
    setSrc(tgt);
    setTgt(tmp);
  }

  return (
    <div>
      <div className="panel-title">Translator</div>
      <div className="panel-sub">Communicate across language barriers</div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "1rem", color: "var(--text)" }}>
          Text Translation
        </div>

        <div className="lang-pair-row">
          <div className="rw-field" style={{ margin: 0 }}>
            <label className="rw-label">From</label>
            <select value={src} onChange={e => setSrc(e.target.value)} className="rw-select">
              {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
          <button className="swap-btn" onClick={swapLangs}>⇄</button>
          <div className="rw-field" style={{ margin: 0 }}>
            <label className="rw-label">To</label>
            <select value={tgt} onChange={e => setTgt(e.target.value)} className="rw-select">
              {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
        </div>

        <div className="rw-field">
          <label className="rw-label">Text to translate</label>
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="Enter text here…"
            className="rw-input" rows={4}
            style={{ resize: "vertical", border: "0.5px solid var(--border)", padding: "0.6rem", background: "var(--bg)", minHeight: "90px" }} />
        </div>

        <button className="btn-gold" onClick={doTranslate} disabled={loading || !text.trim()}>
          {loading ? "Translating…" : "Translate"}
        </button>

        {result && (
          <div className="translate-result-box">
            <div style={{ marginBottom: "0.5rem" }}>{result}</div>
            <button className="btn-ghost translate-listen-btn"
              style={{ fontSize: "0.72rem", padding: "0.35rem 0.9rem" }}
              onClick={() => speak(result, tgt)}>
              🔊 Listen
            </button>
          </div>
        )}
      </div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.3rem", color: "var(--text)" }}>
          Live Conversation
        </div>
        <div style={{ fontSize: "0.82rem", color: "var(--text2)", marginBottom: "1rem" }}>
          Real-time conversation helper — type and see translation instantly
        </div>
        <div className="rw-field">
          <textarea value={liveText} onChange={e => doLive(e.target.value)}
            placeholder="Start typing…"
            className="rw-input" rows={3}
            style={{ resize: "vertical", border: "0.5px solid var(--border)", padding: "0.6rem", background: "var(--bg)", minHeight: "80px" }} />
        </div>
        {liveResult && (
          <div className="translate-result-box">
            <div style={{ marginBottom: "0.5rem" }}>{liveResult}</div>
            <button className="btn-ghost" style={{ fontSize: "0.72rem", padding: "0.35rem 0.9rem" }}
              onClick={() => speak(liveResult, tgt)}>
              🔊 Listen
            </button>
          </div>
        )}
      </div>

      <div className="rw-card">
        <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem", marginBottom: "0.3rem", color: "var(--text)" }}>
          Common Phrases
        </div>
        <div style={{ fontSize: "0.82rem", color: "var(--text2)", marginBottom: "0.7rem" }}>
          Tap a phrase to translate it
        </div>
        <div className="phrases-grid">
          {[
            "I need medical help", "Where is the hospital?", "I don't understand",
            "Please speak slowly", "I need a translator", "I am looking for shelter",
            "Where can I register?", "I need food and water", "My family is safe",
            "I am looking for work",
          ].map((phrase, i) => (
            <button key={i} className="phrase-btn" onClick={async () => {
              const t = await translateText(phrase, "en", tgt);
              setResult(t);
              speak(t, tgt);
            }}>
              {phrase}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
