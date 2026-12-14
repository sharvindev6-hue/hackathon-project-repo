import { useMemo, useState } from "react";
import { useFalsify } from "./store";
import { BELIEFS, beliefById } from "./data/beliefs";
import { latestBeliefRecords } from "./lib/calibrate";
import Home from "./features/Home";
import Diagnose from "./features/Diagnose";
import LabRunner from "./features/LabRunner";
import Calibration from "./features/Calibration";
import SettingsView from "./features/SettingsView";
import { IconFlask, IconTarget, IconGrid, IconGauge, IconGear } from "./components/icons";
import type { ViewName } from "./types";

export default function App() {
  const onboarded = useFalsify((s) => s.onboarded);
  const recovered = useFalsify((s) => s.recovered);
  const dismissRecovery = useFalsify((s) => s.dismissRecovery);
  const dyslexia = useFalsify((s) => s.settings.dyslexia);
  const view = useFalsify((s) => s.view);
  const setView = useFalsify((s) => s.setView);
  const restartDiagnose = useFalsify((s) => s.restartDiagnose);
  const currentLabId = useFalsify((s) => s.currentLabId);
  const diagnoseRun = useFalsify((s) => s.diagnoseRun);
  const records = useFalsify((s) => s.records);
  const completeOnboarding = useFalsify((s) => s.completeOnboarding);

  const [nameInput, setNameInput] = useState("");
  const testedCount = useMemo(() => latestBeliefRecords(records).size, [records]);
  const lab = currentLabId ? beliefById(currentLabId) : undefined;

  const navItems: { id: ViewName; label: string; icon: React.ReactNode; action: () => void }[] = [
    { id: "home", label: "Lab index", icon: <IconGrid width={18} height={18} />, action: () => setView("home") },
    { id: "diagnose", label: "Diagnostic", icon: <IconTarget width={18} height={18} />, action: restartDiagnose },
    { id: "calibration", label: "Calibration", icon: <IconGauge width={18} height={18} />, action: () => setView("calibration") },
    { id: "settings", label: "Settings", icon: <IconGear width={18} height={18} />, action: () => setView("settings") },
  ];

  return (
    <div className={dyslexia ? "app dyslexia-mode" : "app"}>
      <header className="topbar">
        <button type="button" className="brand" onClick={() => setView("home")} aria-label="Falsify home">
          <span className="brand-mark"><IconFlask width={22} height={22} /></span>
          <span>
            <span className="brand-name">FALSIFY</span>
            <span className="brand-tag">Break your wrong ideas</span>
          </span>
        </button>
        <nav className="topnav" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`topnav-btn${view === item.id || (item.id === "home" && view === "lab") ? " active" : ""}`}
              aria-current={view === item.id ? "page" : undefined}
              onClick={item.action}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        <span className="tested-chip" aria-label={`${testedCount} of ${BELIEFS.length} beliefs tested`}>
          <strong>{testedCount}/{BELIEFS.length}</strong> tested
        </span>
      </header>

      {recovered && (
        <div className="recovery-banner" role="status">
          <span>
            We found damaged saved data, kept a backup copy, and started you fresh in the lab — nothing is broken,
            and none of your settings leaked anywhere.
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={dismissRecovery}>Got it</button>
        </div>
      )}

      <main className="main-inner">
        <section hidden={view !== "home"} className={view === "home" ? "view-enter" : undefined} aria-label="Lab index">
          <Home />
        </section>
        <section hidden={view !== "diagnose"} className={view === "diagnose" ? "view-enter" : undefined} aria-label="Diagnostic">
          <Diagnose key={diagnoseRun} />
        </section>
        <section hidden={view !== "lab"} className={view === "lab" ? "view-enter" : undefined} aria-label="Experiment">
          {lab ? (
            <LabRunner key={lab.id} belief={lab} />
          ) : (
            <div className="card empty-cal">
              <h2>No experiment selected</h2>
              <p>Pick a belief from the lab index to falsify it.</p>
              <button type="button" className="btn btn-primary" onClick={() => setView("home")}>Open the lab index</button>
            </div>
          )}
        </section>
        <section hidden={view !== "calibration"} className={view === "calibration" ? "view-enter" : undefined} aria-label="Calibration">
          <Calibration />
        </section>
        <section hidden={view !== "settings"} className={view === "settings" ? "view-enter" : undefined} aria-label="Settings">
          <SettingsView />
        </section>
      </main>

      <footer className="footer-line">FALSIFY · PREDICT — OBSERVE — EXPLAIN · RUNS ENTIRELY IN YOUR BROWSER</footer>

      <nav className="bottom-nav" aria-label="Primary mobile">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`bottom-item${view === item.id || (item.id === "home" && view === "lab") ? " active" : ""}`}
            aria-current={view === item.id ? "page" : undefined}
            onClick={item.action}
          >
            {item.icon}
            {item.label.split(" ")[0]}
          </button>
        ))}
      </nav>

      {!onboarded && (
        <div className="onboard-overlay" role="dialog" aria-modal="true" aria-labelledby="onboard-title">
          <div className="onboard-panel">
            <p className="eyebrow"><IconFlask width={15} height={15} /> Welcome to the lab</p>
            <h1 id="onboard-title">
              School taught you facts. <span className="hl-coral">Some are wrong</span> — and the wrong ones feel the most certain.
            </h1>
            <p className="lead">
              Falsify is a misconception lab: it finds the ideas in your head that feel like facts but aren't,
              breaks each one with an experiment you predicted yourself, and rebuilds the correct model.
              No accounts. No ads. Everything runs on this device.
            </p>
            <div className="onboard-steps" aria-hidden="true">
              <div><strong>STEP 1</strong><span>Predict — and say how sure you are.</span></div>
              <div><strong>STEP 2</strong><span>Observe reality disagreeing with you.</span></div>
              <div><strong>STEP 3</strong><span>Rebuild the correct model. Prove it.</span></div>
            </div>
            <label className="field-label" htmlFor="onboard-name">Your name (optional)</label>
            <input
              id="onboard-name"
              className="text-input"
              type="text"
              value={nameInput}
              placeholder="e.g. Alex"
              autoComplete="off"
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") completeOnboarding(nameInput); }}
            />
            <button type="button" className="btn btn-primary btn-lg" style={{ width: "100%" }} onClick={() => completeOnboarding(nameInput)}>
              Start falsifying
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
