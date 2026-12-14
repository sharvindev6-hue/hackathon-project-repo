import { BELIEFS } from "../data/beliefs";
import { useFalsify } from "../store";
import { latestBeliefRecords, statusFor, confidentlyWrong } from "../lib/calibrate";
import type { BeliefStatus } from "../types";
import { IconFlask, IconTarget, IconArrow, IconListen } from "../components/icons";
import { ListenButton } from "../components/shared";

export function statusLabel(s: BeliefStatus): string {
  switch (s) {
    case "untested": return "Untested";
    case "false": return "Falsified";
    case "shaky": return "Shaky";
    case "sound": return "Sound";
    case "repaired": return "Repaired";
  }
}

export default function Home() {
  const name = useFalsify((s) => s.name);
  const records = useFalsify((s) => s.records);
  const labProgress = useFalsify((s) => s.labProgress);
  const openLab = useFalsify((s) => s.openLab);
  const restartDiagnose = useFalsify((s) => s.restartDiagnose);
  const setView = useFalsify((s) => s.setView);

  const latest = latestBeliefRecords(records);
  const tested = BELIEFS.filter((b) => latest.has(b.id)).length;
  const wrong = confidentlyWrong(BELIEFS, records);
  const firstName = name.trim().split(" ")[0];

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow"><IconFlask width={15} height={15} /> The misconception lab</p>
        <h1 className="hero-title">
          Your brain is <span className="hl-coral">confidently wrong</span> about school.
        </h1>
        <p className="hero-sub">
          {firstName ? `${firstName}, you` : "You"} don't only have gaps in knowledge — you carry ideas that feel
          like facts and aren't. Falsify finds those exact wrong beliefs, breaks them with live experiments
          you predicted yourself, and rebuilds the correct model. That's the moment learning actually sticks.
        </p>
        <div className="hero-ctas">
          <button type="button" className="btn btn-primary btn-lg" onClick={restartDiagnose}>
            <IconTarget width={19} height={19} />
            {tested === 0 ? "Run the 3-minute diagnostic" : "Re-run the diagnostic"}
          </button>
          <a className="btn btn-ghost btn-lg" href="#exp-index">Browse the experiments</a>
        </div>
        <div className="hero-stats" aria-label="At a glance">
          <span><strong>6</strong> live experiments</span>
          <span><strong>3 min</strong> to find your false beliefs</span>
          <span><strong>0</strong> accounts, ads or tracking</span>
          <span><strong>100%</strong> offline-capable</span>
        </div>
        {wrong.length > 0 && (
          <p className="hero-alert" role="status">
            Heads up: you were <strong>{wrong[0].record.confidence}% sure</strong> about “{wrong[0].belief.title}” — and wrong.
            That lab is below, ready when you are.
          </p>
        )}
      </section>

      <section className="poe" aria-label="How Falsify works">
        <h2 className="section-label">Predict · Observe · Explain</h2>
        <div className="poe-grid">
          <article className="card poe-card">
            <span className="poe-no">01</span>
            <h3>Predict</h3>
            <p>Commit to an answer <em>and</em> how sure you are. No hedging — your confidence gets measured too.</p>
          </article>
          <article className="card poe-card">
            <span className="poe-no">02</span>
            <h3>Observe</h3>
            <p>Run the experiment. Watch reality ignore your expectation, in public, with timers and counters.</p>
          </article>
          <article className="card poe-card">
            <span className="poe-no">03</span>
            <h3>Explain + rebuild</h3>
            <p>See exactly why your brain said it, what the correct model is, then prove the repair on fresh questions.</p>
          </article>
        </div>
      </section>

      <section id="exp-index" className="exp-index" aria-label="Experiment index">
        <div className="index-head">
          <h2 className="section-label">Experiment index</h2>
          <span className="mono-muted">{tested}/{BELIEFS.length} beliefs tested</span>
        </div>
        <div className="exp-grid">
          {BELIEFS.map((b) => {
            const status = statusFor(b, records, labProgress[b.id]?.repaired ?? false);
            const rec = latest.get(b.id);
            return (
              <button key={b.id} type="button" className="card exp-card" onClick={() => openLab(b.id)}>
                <span className="exp-top">
                  <span className="exp-no">{b.expNo}</span>
                  <span className="exp-subject">{b.subject}</span>
                </span>
                <span className="exp-title">{b.title}</span>
                <span className="exp-brain">“{b.brainSays}”</span>
                <span className="exp-foot">
                  <span className={`stamp stamp-${status}`}>{statusLabel(status)}</span>
                  {rec && (
                    <span className="exp-rec">
                      {rec.confidence}% sure · {rec.correct ? "right" : "wrong"}
                    </span>
                  )}
                  <IconArrow width={17} height={17} className="exp-arrow" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card access-strip" aria-label="Accessibility features">
        <div className="access-copy">
          <h2 className="section-label">Built for every brain</h2>
          <p>
            Every explanation can be <strong>read aloud</strong> in your browser (no downloads). Switch between
            standard, plain-language and explain-it-like-I'm-five versions of every model, and turn on a
            dyslexia-friendly layout — Atkinson Hyperlegible type, wider spacing, calmer lines.
          </p>
          <div className="access-actions">
            <ListenButton
              label="Hear how it sounds"
              text="Welcome to Falsify. School teaches you facts. Falsify tests the ideas you think are facts — then breaks the wrong ones, beautifully."
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView("settings")}>
              <IconListen width={16} height={16} /> Open accessibility settings
            </button>
          </div>
        </div>
        <div className="access-modes" aria-hidden="true">
          <span className="mode-chip">Standard</span>
          <span className="mode-chip">Plain language</span>
          <span className="mode-chip">ELI5</span>
          <span className="mode-chip">Read-aloud</span>
          <span className="mode-chip">Dyslexia-friendly</span>
        </div>
      </section>
    </div>
  );
}
