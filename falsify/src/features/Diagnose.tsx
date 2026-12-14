import { useEffect, useRef, useState } from "react";
import { BELIEFS } from "../data/beliefs";
import { useFalsify } from "../store";
import { ConfidenceSlider, OptionRows, ListenButton } from "../components/shared";
import { IconTarget, IconFlask, IconArrow, IconCheck, IconX } from "../components/icons";

interface Answer {
  beliefId: string;
  chosenId: string;
  correct: boolean;
  confidence: number;
}

export default function Diagnose() {
  const record = useFalsify((s) => s.record);
  const openLab = useFalsify((s) => s.openLab);
  const setView = useFalsify((s) => s.setView);
  const restartDiagnose = useFalsify((s) => s.restartDiagnose);

  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(50); // neutral start: no anchoring on "sure"
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [done, setDone] = useState(false);

  const belief = BELIEFS[idx]!;
  // Diagnostic uses its own question variant so the lab's prediction
  // step stays a genuinely unseen test of the same misconception.
  const probe = belief.diagnose ?? belief.probe;
  const fbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (locked) fbRef.current?.focus();
  }, [locked, idx]);

  const lockIn = () => {
    if (!chosen || locked) return;
    const correct = chosen === probe.correctId;
    record({ beliefId: belief.id, context: "diagnose", correct, confidence });
    setAnswers((a) => [...a, { beliefId: belief.id, chosenId: chosen, correct, confidence }]);
    setLocked(true);
  };

  const next = () => {
    if (idx + 1 >= BELIEFS.length) {
      setDone(true);
      return;
    }
    setIdx(idx + 1);
    setChosen(null);
    setConfidence(50);
    setLocked(false);
  };

  if (done) {
    const rightCount = answers.filter((a) => a.correct).length;
    const wrongSure = answers
      .filter((a) => !a.correct)
      .sort((a, b) => b.confidence - a.confidence);
    const worst = wrongSure[0];
    const worstBelief = worst ? BELIEFS.find((b) => b.id === worst.beliefId) : undefined;
    return (
      <div className="diagnose-report">
        <p className="eyebrow"><IconTarget width={15} height={15} /> Diagnostic report</p>
        <h1 className="display-title">
          You were right on <span className="hl-mint">{rightCount} of {BELIEFS.length}</span> — and certainty had almost nothing to do with it.
        </h1>
        <p className="lead">
          These beliefs feel obvious to almost everyone. The ones you missed weren't knowledge gaps —
          they were wrong ideas running confidently. Each one has a lab below that breaks it properly.
        </p>
        {worstBelief && worst && (
          <article className="card report-hero">
            <p className="report-hero-label">Most confidently wrong</p>
            <h2>{worstBelief.title}</h2>
            <p className="report-hero-line">
              You said <strong>{worst.confidence}% sure</strong> — “{(worstBelief.diagnose ?? worstBelief.probe).options.find((o) => o.id === worst.chosenId)?.label}”.
              Reality disagrees. <span className="text-mint">Correct: {(worstBelief.diagnose ?? worstBelief.probe).options.find((o) => o.id === (worstBelief.diagnose ?? worstBelief.probe).correctId)?.label}.</span>
            </p>
            <button type="button" className="btn btn-primary" onClick={() => openLab(worstBelief.id)}>
              <IconFlask width={18} height={18} /> Falsify this belief now
            </button>
          </article>
        )}
        <div className="report-list">
          {answers.map((a) => {
            const b = BELIEFS.find((x) => x.id === a.beliefId)!;
            return (
              <div key={a.beliefId} className="card report-row">
                <span className={`report-icon ${a.correct ? "ok" : "bad"}`} aria-hidden="true">
                  {a.correct ? <IconCheck width={17} height={17} /> : <IconX width={17} height={17} />}
                </span>
                <div className="report-row-main">
                  <strong>{b.title}</strong>
                  <span className="small">{b.expNo} · you were {a.confidence}% sure · {a.correct ? "sound" : "falsified"}</span>
                </div>
                {!a.correct && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openLab(b.id)}>
                    Open lab <IconArrow width={15} height={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="report-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setView("calibration")}>See my calibration</button>
          <button type="button" className="btn btn-ghost" onClick={restartDiagnose}>Retake diagnostic</button>
          <button type="button" className="btn btn-primary" onClick={() => setView("home")}>Back to the lab index</button>
        </div>
      </div>
    );
  }

  const lastAnswer = locked ? answers[answers.length - 1] : undefined;

  return (
    <div className="diagnose">
      <div className="diag-head">
        <p className="eyebrow"><IconTarget width={15} height={15} /> The diagnostic · belief {idx + 1} of {BELIEFS.length}</p>
        <div className="diag-progress" role="progressbar" aria-valuenow={idx + (locked ? 1 : 0)} aria-valuemin={0} aria-valuemax={BELIEFS.length} aria-label="Diagnostic progress">
          {BELIEFS.map((b, i) => (
            <span key={b.id} className={`diag-seg${i < idx || (i === idx && locked) ? " filled" : ""}${i === idx ? " current" : ""}`} />
          ))}
        </div>
      </div>

      <h1 className="diag-q">{probe.question}</h1>
      <p className="diag-hint">
        {belief.expNo} — pick what your brain genuinely predicts, then tell us how sure you are. Wrong answers are the useful ones.
      </p>

      <OptionRows
        probe={probe}
        selected={chosen}
        onSelect={(id) => !locked && setChosen(id)}
        disabled={locked}
        revealCorrectId={locked ? probe.correctId : null}
      />

      <ConfidenceSlider value={confidence} onChange={setConfidence} disabled={locked} />

      {!locked ? (
        <div className="diag-actions">
          <button type="button" className="btn btn-primary btn-lg" disabled={!chosen} onClick={lockIn}>
            Lock in my prediction
          </button>
          {!chosen && <span className="small">Choose an answer and set your confidence first.</span>}
        </div>
      ) : (
        <div ref={fbRef} tabIndex={-1} className={`feedback-card ${lastAnswer?.correct ? "fb-ok" : "fb-bad"}`} role="status">
          <p className="fb-title">
            {lastAnswer?.correct
              ? confidence >= 85
                ? `Right — and you knew it (${confidence}%). Sound belief.`
                : `Right (${confidence}% sure). Solid — but notice how unsure you felt.`
              : `Wrong — at ${confidence}% confidence. That's the expensive kind of wrong.`}
          </p>
          <p>{probe.why}</p>
          <div className="fb-actions">
            <ListenButton text={`${belief.title}. ${probe.why}`} />
            <button type="button" className="btn btn-primary" onClick={next}>
              {idx + 1 >= BELIEFS.length ? "See my report" : "Next belief"} <IconArrow width={16} height={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
