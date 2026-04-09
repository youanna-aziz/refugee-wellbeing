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

  async function doLive() {
    if (!liveText.trim()) return;
    const translated = await translateText(liveText, src, tgt);
    setLiveResult(translated);
  }

  function swapLangs() {
    const tmp = src;
    setSrc(tgt);
    setTgt(tmp);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>Translator</h2>
        <p className="page-sub">Communicate across language barriers</p>
      </div>

      <div className="card">
        <h3>Text Translation</h3>
        <div className="lang-row">
          <select value={src} onChange={e => setSrc(e.target.value)} className="form-input">
            {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
          <button className="btn btn-outline" onClick={swapLangs}>⇄</button>
          <select value={tgt} onChange={e => setTgt(e.target.value)} className="form-input">
            {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ marginTop: "0.75rem" }}>
          <label>Text to translate</label>
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="Enter text here…" className="form-input" rows={4} />
        </div>
        <button className="btn btn-primary" onClick={doTranslate} disabled={loading || !text.trim()}>
          {loading ? "Translating…" : "Translate"}
        </button>
        {result && (
          <div className="translate-result">
            <div className="translate-text">{result}</div>
            <button className="btn btn-sm btn-outline" onClick={() => speak(result, tgt)}>🔊 Listen</button>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Live Conversation</h3>
        <p className="page-sub">Real-time conversation helper — type and see the translation instantly</p>
        <div className="form-group">
          <textarea value={liveText} onChange={e => { setLiveText(e.target.value); doLive(); }}
            placeholder="Start typing…" className="form-input" rows={3} />
        </div>
        {liveResult && (
          <div className="translate-result">
            <div className="translate-text">{liveResult}</div>
            <button className="btn btn-sm btn-outline" onClick={() => speak(liveResult, tgt)}>🔊 Listen</button>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Common Phrases</h3>
        <p className="page-sub">Tap a phrase to translate it to your selected target language</p>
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
