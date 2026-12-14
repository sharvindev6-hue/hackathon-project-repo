import { useEffect, useRef, useState } from "react";
import { useStudium } from "../store";
import { levelForGrade, profileGrade } from "../types";
import { ONTARIO_GRADES, SUBJECTS } from "../data/curriculum";
import { courseShortLabel, daysToTarget, focusedTopicsForProfile, goalLabel, provinceName } from "../lib/personalization";
import { formatDate } from "../lib/dates";
import { demoUser } from "../lib/auth";
import { apiBaseUrlError, isSafeApiBaseUrl } from "../lib/urlSecurity";
import { GoogleSignIn } from "../components/GoogleSignIn";

export function SettingsView() {
  const profile = useStudium((s) => s.profile);
  const updateProfile = useStudium((s) => s.updateProfile);
  const ensureCardsForTopics = useStudium((s) => s.ensureCardsForTopics);
  const ai = useStudium((s) => s.ai);
  const setAi = useStudium((s) => s.setAi);
  const exportData = useStudium((s) => s.exportData);
  const importData = useStudium((s) => s.importData);
  const resetAll = useStudium((s) => s.resetAll);
  const user = useStudium((s) => s.user);
  const signIn = useStudium((s) => s.signIn);
  const signOut = useStudium((s) => s.signOut);
  const reopenOnboarding = useStudium((s) => s.reopenOnboarding);

  const [name, setName] = useState(profile.name);
  const [grade, setGrade] = useState(() => profileGrade(profile));
  const [goal, setGoal] = useState(profile.dailyGoalMinutes);
  const [saved, setSaved] = useState(false);

  const [mode, setMode] = useState(ai.mode);
  const [baseUrl, setBaseUrl] = useState(ai.baseUrl);
  const [model, setModel] = useState(ai.model);
  const [apiKey, setApiKey] = useState(ai.apiKey);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Re-seed the form copies whenever the store profile/ai object changes
  // (save, import, reset) so stale values — including a deleted API key —
  // can never be written back.
  useEffect(() => {
    setName(profile.name);
    setGrade(profileGrade(profile));
    setGoal(profile.dailyGoalMinutes);
  }, [profile]);
  useEffect(() => {
    setMode(ai.mode);
    setBaseUrl(ai.baseUrl);
    setModel(ai.model);
    setApiKey(ai.apiKey);
  }, [ai]);

  const saveProfile = () => {
    updateProfile({ name: name.trim(), grade, level: levelForGrade(grade), dailyGoalMinutes: goal });
    // Keep cards scoped to the student's focused courses when they have them.
    ensureCardsForTopics(focusedTopicsForProfile({ ...profile, grade }).map((t) => t.id));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const saveAi = (): boolean => {
    if (mode === "byok" && !isSafeApiBaseUrl(baseUrl)) {
      setTestResult(apiBaseUrlError);
      return false;
    }
    setAi({ mode, baseUrl, model, apiKey });
    return true;
  };

  const testConnection = async () => {
    if (!saveAi()) return;
    // Defense in depth: re-check at the fetch site itself (saveAi only
    // validates in BYOK mode) so the Bearer key can never be sent to a
    // plaintext/credentialed URL from this code path.
    if (!isSafeApiBaseUrl(baseUrl)) {
      setTestResult(apiBaseUrlError);
      return;
    }
    setTesting(true);
    setTestResult(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages: [{ role: "user", content: "Reply with: ok" }], max_tokens: 5 }),
      });
      setTestResult(res.ok ? `Connected — ${model} replied successfully.` : `Provider returned HTTP ${res.status}. Check the URL, model, and key. The offline tutor still works.`);
    } catch (e) {
      setTestResult(`Couldn't reach the provider (${e instanceof Error ? e.message : "network error"}). The offline tutor will answer instead — nothing is lost.`);
    } finally {
      clearTimeout(timer);
      setTesting(false);
    }
  };

  const doExport = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `studium-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const doImport = async (file: File) => {
    const text = await file.text();
    setImportMsg(importData(text) ? "Backup imported — your progress, cards, and plan are restored." : "That file isn't a valid Studium backup (the app may have been updated since it was made).");
  };

  return (
    <div>
      <p className="eyebrow">Settings</p>
      <h1 className="h1" style={{ marginTop: 6 }}>Make Studium yours</h1>

      <section className="card" style={{ marginTop: 22 }} aria-label="Account and study setup">
        <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Account & your courses</h2>
        {user ? (
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
            {user.avatarUrl ? (
              <img className="avatar" src={user.avatarUrl} alt="" referrerPolicy="no-referrer" style={{ width: 44, height: 44 }} />
            ) : (
              <span className="avatar" style={{ width: 44, height: 44, fontSize: 18 }} aria-hidden="true">{user.name.trim()[0]?.toUpperCase() ?? "S"}</span>
            )}
            <div style={{ flex: "1 1 220px" }}>
              <div style={{ fontWeight: 700 }}>{user.name}</div>
              <div className="small">{user.email} · {user.provider === "demo" ? "Demo account (this device only)" : "Signed in with Google"}</div>
            </div>
            <button className="btn btn-secondary" onClick={() => signOut()}>Sign out</button>
          </div>
        ) : (
          <div style={{ marginBottom: 14 }}>
            <p className="small" style={{ marginBottom: 10 }}>
              You're in the <strong>guest workspace</strong> on this device. Sign in with Google to
              get your own workspace — your guest progress carries over on first sign-in, and
              signing out returns here. Each account's cards, plan and XP stay separate.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
              <GoogleSignIn onUser={(u) => signIn(u)} />
              <button
                className="btn btn-secondary"
                onClick={() => signIn(demoUser(profile.name || "Demo student"))}
              >
                Try a demo account
              </button>
            </div>
          </div>
        )}
        <div className="small" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span><strong>Where/grade:</strong> {provinceName(profile.province)} · Grade {profileGrade(profile)}</span>
          {profile.focusedCourses?.length ? (
            <span><strong>Your courses:</strong> {profile.focusedCourses.join(" · ")}</span>
          ) : profile.focusedSubjects?.length ? (
            <span><strong>Your subjects:</strong> {profile.focusedSubjects.map((id) => SUBJECTS.find((s) => s.id === id)?.name ?? id).join(", ")}</span>
          ) : (
            <span><strong>Your courses:</strong> not set yet — run the setup questionnaire.</span>
          )}
          <span>
            <strong>Goal:</strong> {goalLabel(profile.goal)}
            {profile.targetDate ? ` · by ${formatDate(profile.targetDate)}${daysToTarget(profile) !== null ? ` (${daysToTarget(profile)} days to go)` : ""}` : ""}
            {profile.studyDaysPerWeek ? ` · ${profile.studyDaysPerWeek} days/week` : ""}
          </span>
          {profile.focusedCourses?.length && (
            <span><strong>Focused topics:</strong> {focusedTopicsForProfile(profile).length} ({profile.focusedCourses.map(courseShortLabel).join(", ")})</span>
          )}
          {profile.weakTopics && <span><strong>Feels fuzzy:</strong> {profile.weakTopics}</span>}
        </div>
        <button className="btn" style={{ marginTop: 14 }} onClick={() => reopenOnboarding()}>Edit my study setup</button>
        <span className="hint" style={{ marginLeft: 10 }}>Re-answer the questionnaire — courses, goal, dates and routine.</span>
      </section>

      <div className="settings-grid" style={{ marginTop: 20 }}>
        <section className="card" aria-label="Profile">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 14 }}>Profile & goals</h2>
          <div className="field">
            <label htmlFor="set-name">Your name</label>
            <input id="set-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex" autoComplete="off" />
          </div>
          <div className="field">
            <label htmlFor="set-grade">Ontario grade</label>
            <select id="set-grade" className="input" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>
              {ONTARIO_GRADES.map((g) => <option key={g} value={g}>Grade {g} — Ontario curriculum</option>)}
            </select>
            <span className="hint">Changing grade adds that grade's flashcards and re-aims your syllabus. Your plan stays — regenerate it in the Planner.</span>
          </div>
          <div className="field">
            <label htmlFor="set-goal">Daily goal</label>
            <select id="set-goal" className="input" value={goal} onChange={(e) => setGoal(Number(e.target.value))}>
              {[10, 15, 20, 30, 45].map((m) => <option key={m} value={m}>{m} minutes a day</option>)}
            </select>
            <span className="hint">Ten focused minutes counts. The goal never punishes a missed day.</span>
          </div>
          <div className="toggle-row">
            <button
              className="toggle" role="switch" aria-checked={profile.eli5} aria-label="Explain simply mode"
              onClick={() => updateProfile({ eli5: !profile.eli5 })}
            />
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>Explain simply (ELI5)</div>
              <div className="small">Short sentences, everyday analogies, no unexplained jargon.</div>
            </div>
          </div>
          <button className="btn" style={{ marginTop: 14 }} onClick={saveProfile}>Save profile</button>
          {saved && <span className="small" role="status" style={{ marginLeft: 12, color: "var(--success)", fontWeight: 600 }}>Saved</span>}
        </section>

        <section className="card" aria-label="AI provider">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>AI tutor engine</h2>
          <p className="small" style={{ marginBottom: 14 }}>
            Studium ships with a built-in offline tutor — no key, no internet, no made-up facts.
            Add your own OpenAI-compatible key to swap in a frontier model. Your key stays in this
            browser only: it's never sent anywhere except the provider you choose, and it's excluded from backups.
          </p>
          <div className="field">
            <label htmlFor="ai-mode">Tutor engine</label>
            <select id="ai-mode" className="input" value={mode} onChange={(e) => setMode(e.target.value as "offline" | "byok")}>
              <option value="offline">Offline tutor (built-in, works now)</option>
              <option value="byok">Bring your own key (OpenAI-compatible)</option>
            </select>
          </div>
          {mode === "byok" && (
            <>
              <div className="field">
                <label htmlFor="ai-url">Base URL</label>
                <input id="ai-url" className="input mono" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1" autoComplete="off" spellCheck={false} />
              </div>
              <div className="field">
                <label htmlFor="ai-model">Model</label>
                <input id="ai-model" className="input mono" value={model} onChange={(e) => setModel(e.target.value)} placeholder="gpt-4o-mini" autoComplete="off" spellCheck={false} />
              </div>
              <div className="field">
                <label htmlFor="ai-key">API key</label>
                <input id="ai-key" type="password" className="input mono" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-…" autoComplete="off" spellCheck={false} />
                <span className="hint">Stored only in this browser (local storage). Never put a shared/team key here on a public machine.</span>
              </div>
            </>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-secondary" onClick={saveAi}>Save AI settings</button>
            {mode === "byok" && (
              <button className="btn btn-secondary" disabled={testing || !apiKey} onClick={() => void testConnection()}>
                {testing ? "Testing…" : "Test connection"}
              </button>
            )}
          </div>
          {testResult && <p className="small" role="status" style={{ marginTop: 12 }}>{testResult}</p>}
        </section>
      </div>

      <section className="card" style={{ marginTop: 20 }} aria-label="Your data">
        <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Your data</h2>
        <p className="small" style={{ marginBottom: 14 }}>
          Everything lives on this device. Export a backup (your API key is never included), import it on
          another browser, or reset to a fresh start.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn btn-secondary" onClick={doExport}>Export backup</button>
          <button className="btn btn-secondary" onClick={() => fileRef.current?.click()}>Import backup</button>
          <input
            ref={fileRef} type="file" accept="application/json,.json" hidden
            aria-label="Import backup file"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ""; }}
          />
          {!confirmReset ? (
            <button className="btn btn-ghost" style={{ color: "var(--error)" }} onClick={() => setConfirmReset(true)}>Reset everything…</button>
          ) : (
            <>
              <span className="small" style={{ color: "var(--error)", fontWeight: 600 }}>Delete all progress, cards, and plans?</span>
              <button className="btn btn-sm" style={{ background: "var(--error)" }} onClick={() => { resetAll(); setConfirmReset(false); setImportMsg("Reset done — fresh start."); }}>Yes, reset</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(false)}>Keep my data</button>
            </>
          )}
        </div>
        {importMsg && <p className="small" role="status" style={{ marginTop: 12 }}>{importMsg}</p>}
      </section>
    </div>
  );
}
