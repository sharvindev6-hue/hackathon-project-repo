import { useState } from "react";
import { useFalsify } from "../store";
import type { ReadingMode } from "../types";
import { ListenButton } from "../components/shared";

const MODES: { id: ReadingMode; title: string; desc: string }[] = [
  { id: "standard", title: "Standard", desc: "The full scientific explanation, as written." },
  { id: "plain", title: "Plain language", desc: "Shorter sentences, everyday words, same truth." },
  { id: "eli5", title: "Explain it like I'm five", desc: "An analogy first, the idea second. Great for first encounters." },
];

export default function SettingsView() {
  const name = useFalsify((s) => s.name);
  const setName = useFalsify((s) => s.setName);
  const settings = useFalsify((s) => s.settings);
  const setSettings = useFalsify((s) => s.setSettings);
  const exportData = useFalsify((s) => s.exportData);
  const resetAll = useFalsify((s) => s.resetAll);
  const listBackups = useFalsify((s) => s.listBackups);
  const restoreBackup = useFalsify((s) => s.restoreBackup);
  const [backups, setBackups] = useState(() => listBackups());
  const [restoreKey, setRestoreKey] = useState<string | null>(null);

  const [confirmingReset, setConfirmingReset] = useState(false);
  const [savedNote, setSavedNote] = useState("");

  const doExport = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "falsify-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    setSavedNote("Backup downloaded — it contains your predictions, calibration and settings. Nothing else leaves this browser, ever.");
  };

  return (
    <div className="settings">
      <p className="eyebrow">Settings</p>
      <h1 className="display-title">Make it yours</h1>

      <div className="settings-grid">
        <section className="card settings-card">
          <h2>Profile</h2>
          <label className="field-label" htmlFor="name-input">Your name (optional)</label>
          <input
            id="name-input"
            className="text-input"
            type="text"
            value={name}
            placeholder="e.g. Alex"
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
          />
          <p className="small">Used only to greet you. It never leaves this device.</p>

          <h2 className="settings-sub">Reading level for explanations</h2>
          <div className="mode-list" role="radiogroup" aria-label="Reading level">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={settings.readingMode === m.id}
                className={`mode-option${settings.readingMode === m.id ? " selected" : ""}`}
                onClick={() => setSettings({ readingMode: m.id })}
              >
                <span className="mode-option-title">{m.title}</span>
                <span className="small">{m.desc}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card settings-card">
          <h2>Accessibility</h2>

          <label className="toggle-row" htmlFor="dyslexia-toggle">
            <span>
              <strong>Dyslexia-friendly layout</strong>
              <span className="small">Atkinson Hyperlegible type, wider letter and line spacing.</span>
            </span>
            <input
              id="dyslexia-toggle"
              type="checkbox"
              className="toggle"
              checked={settings.dyslexia}
              onChange={(e) => setSettings({ dyslexia: e.target.checked })}
            />
          </label>

          <label className="toggle-row" htmlFor="tts-toggle">
            <span>
              <strong>Read-aloud buttons</strong>
              <span className="small">Uses your browser's built-in voice. Works offline with system voices.</span>
            </span>
            <input
              id="tts-toggle"
              type="checkbox"
              className="toggle"
              checked={settings.tts}
              onChange={(e) => setSettings({ tts: e.target.checked })}
            />
          </label>

          <label className="field-label" htmlFor="tts-rate">Voice speed: {settings.ttsRate.toFixed(1)}×</label>
          <input
            id="tts-rate"
            type="range"
            min={0.7}
            max={1.3}
            step={0.1}
            value={settings.ttsRate}
            className="conf-slider"
            onChange={(e) => setSettings({ ttsRate: Number(e.target.value) })}
            disabled={!settings.tts}
          />
          <div className="tts-test">
            <ListenButton
              label="Test the voice"
              text="This is how Falsify reads explanations aloud. Clear, calm, and entirely on your device."
            />
          </div>

          <h2 className="settings-sub">Your data</h2>
          <p className="small">Everything — predictions, calibration, settings — lives in this browser's local storage.</p>
          {backups.length > 0 && (
            <div className="backup-list">
              <p className="small">Automatic recovery backups (kept when saved data was damaged). Restoring replaces your current data with that snapshot:</p>
              {backups.map((b) => (
                <div key={b.key} className="backup-row">
                  <span className="small mono-muted">{b.at ? new Date(b.at).toLocaleString() : b.key}</span>
                  {restoreKey === b.key ? (
                    <span className="reset-confirm">
                      <button
                        type="button" className="btn btn-primary btn-sm"
                        onClick={() => {
                          const ok = restoreBackup(b.key);
                          setRestoreKey(null);
                          setBackups(listBackups());
                          setSavedNote(ok ? "Backup restored — your lab data is back." : "That backup could not be read; nothing was changed.");
                        }}
                      >
                        Yes, restore
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRestoreKey(null)}>Cancel</button>
                    </span>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRestoreKey(b.key)}>Restore</button>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="data-actions">
            <button type="button" className="btn btn-ghost" onClick={doExport}>Export backup (JSON)</button>
            {!confirmingReset ? (
              <button type="button" className="btn btn-danger-ghost" onClick={() => setConfirmingReset(true)}>
                Reset everything…
              </button>
            ) : (
              <span className="reset-confirm">
                <span className="small">Delete all predictions and start over?</span>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    resetAll();
                    setConfirmingReset(false);
                    setSavedNote("Reset complete. Fresh lab, fresh beliefs.");
                  }}
                >
                  Yes, reset
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmingReset(false)}>Keep my data</button>
              </span>
            )}
          </div>
          {savedNote && <p className="small saved-note" role="status">{savedNote}</p>}
        </section>
      </div>
    </div>
  );
}
