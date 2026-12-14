import { useEffect, useRef, useState } from "react";
import type { BeliefLab, ReadingMode } from "../types";
import { BELIEFS } from "../data/beliefs";
import { useFalsify } from "../store";
import Sim from "../components/Sim";
import { ConfidenceSlider, OptionRows, ListenButton, confidenceWord } from "../components/shared";
import { IconFlask, IconPlay, IconArrow, IconReplay, IconCheck } from "../components/icons";

type Step = "predict" | "observe" | "explain" | "rebuild" | "verdict";

const MODES: { id: ReadingMode; label: string }[] = [
  { id: "standard", label: "Standard" },
  { id: "plain", label: "Plain language" },
  { id: "eli5", label: "ELI5" },
];

export default function LabRunner({ belief }: { belief: BeliefLab }) {
  const record = useFalsify((s) => s.record);
  const setLabProgress = useFalsify((s) => s.setLabProgress);
  const openLab = useFalsify((s) => s.openLab);
  const setView = useFalsify((s) => s.setView);
  const initialMode = useFalsify((s) => s.settings.readingMode);

  const [step, setStep] = useState<Step>("predict");
  const [chosen, setChosen] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(50); // neutral start, no "sure" anchor
  const [predictCorrect, setPredictCorrect] = useState<boolean | null>(null);
  const [running, setRunning] = useState(false);
  const [simDone, setSimDone] = useState(false);
  const [runNonce, setRunNonce] = useState(0);
  const [mode, setMode] = useState<ReadingMode>(initialMode);

  const [rbIdx, setRbIdx] = useState(0);
  const [rbChosen, setRbChosen] = useState<string | null>(null);
  const [rbWrongFirst, setRbWrongFirst] = useState(false);
  const [rbCheckedWrong, setRbCheckedWrong] = useState(false);
  const [rbLocked, setRbLocked] = useState(false);
  const [rbFirstTry, setRbFirstTry] = useState(0);

  const chosenLabel = belief.probe.options.find((o) => o.id === chosen)?.label;
  const correctLabel = belief.probe.options.find((o) => o.id === belief.probe.correctId)?.label;
  const idxInList = BELIEFS.findIndex((b) => b.id === belief.id);
  const nextBelief = BELIEFS[(idxInList + 1) % BELIEFS.length];

  const commitPredict = () => {
    if (!chosen) return;
    const correct = chosen === belief.probe.correctId;
    setPredictCorrect(correct);
    record({ beliefId: belief.id, context: "predict", correct, confidence });
    setLabProgress(belief.id, { predictCorrect: correct, predictConfidence: confidence });
    setStep("observe");
  };

  const runSim = () => {
    setSimDone(false);
    setRunning(false);
    setRunNonce((n) => n + 1);
    // let the reset land, then start
    requestAnimationFrame(() => setRunning(true));
  };

  const onSimDone = () => {
    setRunning(false);
    setSimDone(true);
    setLabProgress(belief.id, { simRun: true });
  };

  const checkRebuild = () => {
    if (!rbChosen || rbLocked) return;
    const q = belief.rebuild[rbIdx];
    const correct = rbChosen === q.correctId;
    record({ beliefId: belief.id, context: "rebuild", correct, confidence });
    if (correct) {
      if (!rbWrongFirst) {
        const c = rbFirstTry + 1;
        setRbFirstTry(c);
        setLabProgress(belief.id, { rebuildFirstTry: c });
      }
      setRbLocked(true);
      setRbCheckedWrong(false);
    } else {
      setRbWrongFirst(true);
      setRbCheckedWrong(true);
    }
  };

  const nextRebuild = () => {
    if (rbIdx + 1 < belief.rebuild.length) {
      setRbIdx(rbIdx + 1);
      setRbChosen(null);
      setRbWrongFirst(false);
      setRbCheckedWrong(false);
      setRbLocked(false);
    } else {
      setLabProgress(belief.id, { repaired: true });
      setStep("verdict");
    }
  };

  const fbRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (rbLocked) fbRef.current?.focus();
  }, [rbLocked, rbIdx]);

  const replay = () => {
    setStep("predict");
    setChosen(null);
    setConfidence(50);
    setPredictCorrect(null);
    setRunning(false);
    setSimDone(false);
    setRunNonce((n) => n + 1);
    setRbIdx(0);
    setRbChosen(null);
    setRbWrongFirst(false);
    setRbCheckedWrong(false);
    setRbLocked(false);
    setRbFirstTry(0);
  };

  const modelText = mode === "standard" ? belief.explain.model : belief.explain[mode];
  const rbQuestion = belief.rebuild[rbIdx];

  return (
    <div className="lab-runner">
      <div className="lab-head">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView("home")}>
          ← Experiment index
        </button>
        <span className="mono-muted">{belief.expNo} · {belief.subject}</span>
      </div>

      <h1 className="display-title">{belief.title}</h1>
      <p className="brain-quote">“{belief.brainSays}”</p>

      <ol className="stepper" aria-label="Experiment steps">
        {([
          ["predict", "1 · Predict"],
          ["observe", "2 · Observe"],
          ["explain", "3 · Explain"],
          ["rebuild", "4 · Rebuild"],
          ["verdict", "5 · Verdict"],
        ] as [Step, string][]).map(([id, lbl]) => (
          <li key={id} className={`step-pill${step === id ? " active" : ""}${isPast(step, id) ? " done" : ""}`}
            aria-current={step === id ? "step" : undefined}>{lbl}</li>
        ))}
      </ol>

      {step === "predict" && (
        <section className="card lab-panel" aria-label="Predict">
          <h2 className="panel-title">Commit to a prediction</h2>
          <p className="panel-q">{belief.probe.question}</p>
          <OptionRows probe={belief.probe} selected={chosen} onSelect={setChosen} />
          <ConfidenceSlider value={confidence} onChange={setConfidence} />
          <button type="button" className="btn btn-primary btn-lg" disabled={!chosen} onClick={commitPredict}>
            Lock it in — now run the experiment
          </button>
        </section>
      )}

      {step === "observe" && (
        <section className="card lab-panel" aria-label="Observe the experiment">
          <div className="observe-head">
            <h2 className="panel-title">Observe</h2>
            <p className="small">You predicted: <strong>{chosenLabel}</strong> ({confidence}% sure)</p>
          </div>
          <p className="observe-caption">{belief.observeCaption}</p>
          <Sim kind={belief.sim} running={running} resetKey={`${belief.id}-${runNonce}`} onDone={onSimDone} />
          {!simDone ? (
            <button type="button" className="btn btn-primary btn-lg run-btn" disabled={running} onClick={runSim}>
              <IconPlay width={18} height={18} /> {running ? "Experiment running…" : "Run experiment"}
            </button>
          ) : (
            <div className="observe-result" role="status">
              <p className="result-line">{belief.resultLine}</p>
              <p className="result-stat">{belief.stat}</p>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => setStep("explain")}>
                Explain what just happened <IconArrow width={17} height={17} />
              </button>
            </div>
          )}
        </section>
      )}

      {step === "explain" && (
        <section className="card lab-panel" aria-label="Explain">
          <h2 className="panel-title">Explain</h2>
          <div className="explain-grid">
            <article className="explain-card brain-card">
              <p className="explain-tag">Your brain said</p>
              <p className="explain-main">“{chosenLabel}”</p>
              <p className="explain-sub">
                {predictCorrect
                  ? `Correct — at ${confidence}% confidence (${confidenceWord(confidence)}).`
                  : `Wrong — at ${confidence}% confidence (${confidenceWord(confidence)}). Notice the confidence. That's the trap this lab exists to disarm.`}
              </p>
            </article>
            <article className="explain-card reality-card">
              <p className="explain-tag">Reality</p>
              <p className="explain-main">{belief.resultLine}</p>
              <p className="explain-sub">{belief.stat}</p>
            </article>
          </div>
          <div className="model-box">
            <div className="model-head">
              <p className="explain-tag">The correct model</p>
              <div className="mode-chips" role="group" aria-label="Reading level">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`chip${mode === m.id ? " selected" : ""}`}
                    aria-pressed={mode === m.id}
                    onClick={() => setMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="model-text">{modelText}</p>
            <ListenButton text={`${belief.resultLine} ${modelText}`} label="Listen to the model" />
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setStep("rebuild")}>
            Rebuild it — two fresh tests <IconArrow width={17} height={17} />
          </button>
        </section>
      )}

      {step === "rebuild" && (
        <section className="card lab-panel" aria-label="Rebuild">
          <h2 className="panel-title">Rebuild — test {rbIdx + 1} of {belief.rebuild.length}</h2>
          <p className="panel-q">{rbQuestion.question}</p>
          <OptionRows
            probe={rbQuestion}
            selected={rbChosen}
            onSelect={(id) => { if (!rbLocked) { setRbChosen(id); setRbCheckedWrong(false); } }}
            disabled={rbLocked}
            revealCorrectId={rbLocked ? rbQuestion.correctId : rbCheckedWrong ? "__none__" : null}
          />
          {rbCheckedWrong && !rbLocked && (
            <div className="feedback-card fb-bad" role="status">
              <p className="fb-title">Not yet — your old belief just spoke again. Listen:</p>
              <p>{rbQuestion.why}</p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setRbChosen(null); setRbCheckedWrong(false); }}>
                Try again
              </button>
            </div>
          )}
          {rbLocked && (
            <div ref={fbRef} tabIndex={-1} className="feedback-card fb-ok" role="status">
              <p className="fb-title"><IconCheck width={16} height={16} /> {rbWrongFirst ? "Correct — repaired, with a stumble on the way." : "Correct, first try. The new model is holding."}</p>
              <p>{rbQuestion.why}</p>
            </div>
          )}
          {!rbLocked && (
            <button type="button" className="btn btn-primary btn-lg" disabled={!rbChosen} onClick={checkRebuild}>
              Check my answer
            </button>
          )}
          {rbLocked && (
            <button type="button" className="btn btn-primary btn-lg" onClick={nextRebuild}>
              {rbIdx + 1 < belief.rebuild.length ? "Next test" : "See the verdict"} <IconArrow width={17} height={17} />
            </button>
          )}
        </section>
      )}

      {step === "verdict" && (
        <section className="card lab-panel verdict-panel" aria-label="Verdict">
          <div className="verdict-stamp" role="status">
            <IconFlask width={26} height={26} />
            <span>Belief repaired</span>
          </div>
          <h2 className="panel-title">
            “{belief.title}” — {rbFirstTry === 2 ? "falsified cleanly" : "falsified, with help"}
          </h2>
          <p className="verdict-recap">
            {predictCorrect === false
              ? <>You walked in <strong>{confidence}% sure</strong> of “{chosenLabel}”. You now know: <strong>{correctLabel}</strong> — and you proved it twice on questions you'd never seen.</>
              : predictCorrect
                ? <>You were right ({confidence}% sure), but now the <em>why</em> is yours too — not just the answer. That's what makes it exam-proof.</>
                : <>Run it again anytime — repetition is how repairs become permanent.</>}
          </p>
          <p className="result-stat">{belief.stat}</p>
          <div className="verdict-actions">
            <button type="button" className="btn btn-ghost" onClick={replay}>
              <IconReplay width={16} height={16} /> Run it again
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setView("calibration")}>See calibration</button>
            <button type="button" className="btn btn-primary" onClick={() => (idxInList + 1 < BELIEFS.length ? openLab(nextBelief.id) : setView("home"))}>
              {idxInList + 1 < BELIEFS.length ? `Next: ${nextBelief.expNo}` : "Back to index"} <IconArrow width={16} height={16} />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

const STEP_ORDER: Step[] = ["predict", "observe", "explain", "rebuild", "verdict"];
function isPast(current: Step, id: Step): boolean {
  return STEP_ORDER.indexOf(current) > STEP_ORDER.indexOf(id);
}
