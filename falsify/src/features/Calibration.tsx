import { BELIEFS } from "../data/beliefs";
import { useFalsify } from "../store";
import { gapVerdict, latestBeliefRecords, statusFor, summarise } from "../lib/calibrate";
import { statusLabel } from "./Home";
import { ListenButton } from "../components/shared";
import { IconGauge } from "../components/icons";

export default function Calibration() {
  const records = useFalsify((s) => s.records);
  const labProgress = useFalsify((s) => s.labProgress);
  const openLab = useFalsify((s) => s.openLab);
  const restartDiagnose = useFalsify((s) => s.restartDiagnose);

  // Calibration is measured on genuine predictions (diagnostic + lab commits), not rebuilds.
  const calRecords = records.filter((r) => r.context !== "rebuild");
  const summary = summarise(calRecords);
  const latest = latestBeliefRecords(records);
  const tested = BELIEFS.filter((b) => latest.has(b.id)).length;
  const repairedCount = BELIEFS.filter((b) => labProgress[b.id]?.repaired).length;

  return (
    <div className="calibration">
      <p className="eyebrow"><IconGauge width={15} height={15} /> Calibration</p>
      <h1 className="display-title">How well does your certainty match reality?</h1>
      <p className="lead">
        Every prediction you lock in records two numbers: whether you were right, and how sure you said you were.
        The gap between them is your calibration — the skill that separates students who <em>feel</em> ready from students who <em>are</em> ready.
      </p>

      {summary.answered === 0 ? (
        <section className="card empty-cal">
          <h2>No predictions yet</h2>
          <p>The diagnostic takes about three minutes and gives you a personal calibration baseline.</p>
          <button type="button" className="btn btn-primary btn-lg" onClick={restartDiagnose}>
            Run the diagnostic
          </button>
        </section>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="card kpi-card">
              <span className="kpi-label">Beliefs tested</span>
              <span className="kpi-value">{tested}<span className="kpi-sub"> / {BELIEFS.length}</span></span>
              <span className="kpi-note">{repairedCount} repaired</span>
            </div>
            <div className="card kpi-card">
              <span className="kpi-label">Accuracy</span>
              <span className="kpi-value">{Math.round(summary.accuracy * 100)}%</span>
              <span className="kpi-note">{summary.correct} of {summary.answered} predictions right</span>
            </div>
            <div className="card kpi-card">
              <span className="kpi-label">Avg. confidence</span>
              <span className="kpi-value">{Math.round(summary.avgConfidence)}%</span>
              <span className="kpi-note">what you claimed to feel</span>
            </div>
            <div className="card kpi-card">
              <span className="kpi-label">Calibration gap</span>
              <span className="kpi-value">{summary.gap > 0 ? "+" : ""}{Math.round(summary.gap)}<span className="kpi-sub"> pts</span></span>
              <span className="kpi-note">{summary.gap > 15 ? "overconfident" : summary.gap < -15 ? "underconfident" : "well calibrated"}</span>
            </div>
          </div>

          <section className="card gap-card">
            <div>
              <h2>The verdict</h2>
              <p>{gapVerdict(summary.gap, summary.answered)}</p>
              <ListenButton text={gapVerdict(summary.gap, summary.answered)} />
            </div>
            <div className="gap-visual" aria-hidden="true">
              <div className="gap-row">
                <span>Confidence</span>
                <div className="gap-track"><div className="gap-fill conf" style={{ width: `${summary.avgConfidence}%` }} /></div>
                <span>{Math.round(summary.avgConfidence)}%</span>
              </div>
              <div className="gap-row">
                <span>Accuracy</span>
                <div className="gap-track"><div className="gap-fill acc" style={{ width: `${summary.accuracy * 100}%` }} /></div>
                <span>{Math.round(summary.accuracy * 100)}%</span>
              </div>
            </div>
          </section>

          <section aria-label="Belief ledger">
            <h2 className="section-label">Belief ledger</h2>
            <div className="ledger">
              {BELIEFS.map((b) => {
                const status = statusFor(b, records, labProgress[b.id]?.repaired ?? false);
                const rec = latest.get(b.id);
                return (
                  <button key={b.id} type="button" className="card ledger-row" onClick={() => openLab(b.id)}>
                    <span className="ledger-main">
                      <strong>{b.title}</strong>
                      <span className="small">{b.expNo} · {b.subject}</span>
                    </span>
                    <span className="ledger-conf" aria-hidden="true">
                      {rec ? (
                        <>
                          <span className="conf-bar-track">
                            <span className={`conf-bar-fill${rec.correct ? " ok" : " bad"}`} style={{ width: `${rec.confidence}%` }} />
                          </span>
                          <span className="small">{rec.confidence}% sure · {rec.correct ? "right" : "wrong"}</span>
                        </>
                      ) : (
                        <span className="small">not tested yet</span>
                      )}
                    </span>
                    <span className={`stamp stamp-${status}`}>{statusLabel(status)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
