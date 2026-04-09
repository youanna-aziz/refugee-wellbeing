import { useState } from "react";

const PCL5 = [
  "Repeated, disturbing memories or thoughts about a stressful experience?",
  "Feeling very upset when reminded of a stressful experience?",
  "Avoiding thoughts or feelings related to a stressful experience?",
  "Feeling emotionally numb or unable to feel positive emotions?",
  "Trouble sleeping or feeling jumpy / easily startled?",
];

const LABELS = ["Not at all", "A little", "Moderately", "Quite a bit", "Extremely"];

export default function PTSDPage() {
  const [answers, setAnswers] = useState<(number | null)[]>(Array(5).fill(null));
  const [result, setResult] = useState<{ total: number; level: string; advice: string } | null>(null);

  function score() {
    if (answers.some(a => a === null)) { alert("Please answer all 5 questions."); return; }
    const total = answers.reduce((s, v) => s! + v!, 0) as number;
    let level: string, advice: string;
    if (total <= 5) {
      level = "Minimal";
      advice = "Keep practising self-care. You're doing well.";
    } else if (total <= 10) {
      level = "Mild";
      advice = "Consider talking to a counsellor or trusted person.";
    } else if (total <= 15) {
      level = "Moderate";
      advice = "We encourage you to reach out to a professional support service.";
    } else {
      level = "Significant";
      advice = "Please contact a mental health professional or hotline now. Call 08008880700";
    }
    setResult({ total, level, advice });
  }

  function reset() {
    setAnswers(Array(5).fill(null));
    setResult(null);
  }

  return (
    <div>
      <div className="panel-title">PTSD Self-Check</div>
      <div className="panel-sub">PCL-5 Screening Questionnaire — for awareness only, not diagnosis</div>

      <div className="rw-disclaimer">
        ⚠️ This is a brief screening tool, not a clinical diagnosis. If you are in crisis, please contact a mental health professional immediately.
      </div>

      {!result ? (
        <>
          {PCL5.map((q, i) => (
            <div key={i} className="rw-card">
              <div className="quiz-q">
                <div className="quiz-q-label">{i + 1}. {q}</div>
                <div className="quiz-scale">
                  {LABELS.map((l, v) => (
                    <label key={v}>
                      <input type="radio" name={`pcl${i}`} value={v}
                        checked={answers[i] === v}
                        onChange={() => {
                          const next = [...answers];
                          next[i] = v;
                          setAnswers(next);
                        }} />
                      <span>{v} — {l}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ))}
          <div className="btn-row">
            <button className="btn-gold" onClick={score}>Get My Score</button>
          </div>
        </>
      ) : (
        <div className="rw-card">
          <div className="ptsd-result-box">
            <div className="ptsd-score-big">{result.total}/20</div>
            <div className="ptsd-level-txt">{result.level} Symptoms</div>
            <p className="ptsd-advice-txt">{result.advice}</p>
          </div>
          <div className="rw-disclaimer" style={{ marginTop: "1rem" }}>
            ⚠️ This is not a clinical diagnosis. Please seek professional support if needed.
          </div>
          <div className="btn-row">
            <button className="btn-ghost" onClick={reset}>Retake Assessment</button>
          </div>
        </div>
      )}
    </div>
  );
}
