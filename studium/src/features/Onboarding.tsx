import { useMemo, useState, type ReactNode } from "react";
import { useStudium } from "../store";
import { ONTARIO_GRADES, SUBJECTS } from "../data/curriculum";
import {
  PROVINCES, STUDY_GOALS, courseShortLabel, coursesForGrade, describeCourse,
  focusedTopicsForProfile, provinceName,
} from "../lib/personalization";
import { addDays, formatDate, todayDateOnly } from "../lib/dates";
import { demoUser } from "../lib/auth";
import { GoogleSignIn } from "../components/GoogleSignIn";
import { levelForGrade, profileGrade, type HelpStyle, type Profile, type StudyGoal } from "../types";
import { IconArrow, IconCheck } from "../components/icons";

type StepId = "account" | "province" | "grade" | "subjects" | "courses" | "goal" | "routine" | "summary";

const HELP_STYLES: { id: HelpStyle; title: string; detail: string }[] = [
  { id: "hints", title: "Hints first", detail: "Your tutor nudges you towards the answer — you do the final step. Best for real understanding." },
  { id: "steps", title: "Step-by-step", detail: "Worked examples fade slowly: more guidance, smaller steps, check-ins along the way." },
  { id: "eli5", title: "Explain simply", detail: "Short sentences and everyday analogies, no unexplained jargon (ELI5 mode)." },
];

const CONFIDENCE: { value: 1 | 2 | 3; label: string }[] = [
  { value: 1, label: "Not yet" },
  { value: 2, label: "Getting there" },
  { value: 3, label: "Confident" },
];

function OptionCard({
  selected, onClick, title, detail, children,
}: {
  selected: boolean;
  onClick: () => void;
  title: ReactNode;
  detail?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`ob-option${selected ? " selected" : ""}`}
    >
      <span className="ob-option-title">
        {title}
        {selected && <IconCheck />}
      </span>
      {detail && <span className="ob-option-detail">{detail}</span>}
      {children}
    </button>
  );
}

/**
 * First-run (and "edit my setup") questionnaire: account → where → grade →
 * subjects → exact Canadian courses → goal/deadline/confidence → routine →
 * summary. The answers become the profile's focus, so e.g. a Grade 10 student
 * who picks only Mathematics + MPM2D gets a plan, cards and dashboard for
 * that course alone.
 */
export function Onboarding({ onFinish }: { onFinish?: (takePlacement: boolean) => void }) {
  const profile = useStudium((s) => s.profile);
  const user = useStudium((s) => s.user);
  const signIn = useStudium((s) => s.signIn);
  const completeOnboarding = useStudium((s) => s.completeOnboarding);

  const [wasOnboarded] = useState(() => profile.onboarded);
  const steps: StepId[] = useMemo(
    () => (wasOnboarded ? ["province", "grade", "subjects", "courses", "goal", "routine", "summary"] : ["account", "province", "grade", "subjects", "courses", "goal", "routine", "summary"]),
    [wasOnboarded],
  );
  const [stepIdx, setStepIdx] = useState(0);
  const step = steps[stepIdx]!;

  const [name, setName] = useState(profile.name || user?.name || "");
  const [authError, setAuthError] = useState<string | null>(null);
  const [province, setProvince] = useState(profile.province ?? "ON");
  const [grade, setGrade] = useState(() => profileGrade(profile));
  const [subjects, setSubjects] = useState<string[]>(
    () => (profile.focusedSubjects?.length ? [...profile.focusedSubjects] : ["mathematics", "science"]),
  );
  const [courseBySubject, setCourseBySubject] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const c of profile.focusedCourses ?? []) {
      const subjectId = coursesForGrade(profileGrade(profile)).find((g) => g.course === c)?.subjectId;
      if (subjectId) init[subjectId] = c;
    }
    return init;
  });
  const [goal, setGoal] = useState<StudyGoal>(profile.goal ?? "exam-prep");
  const [hasDate, setHasDate] = useState(() => profile.targetDate !== null && profile.targetDate !== undefined);
  const [targetDate, setTargetDate] = useState(profile.targetDate ?? "");
  const [confidence, setConfidence] = useState<Record<string, 1 | 2 | 3>>(() => profile.confidence ?? {});
  const [weakTopics, setWeakTopics] = useState(profile.weakTopics ?? "");
  const [minutes, setMinutes] = useState(profile.dailyGoalMinutes || 20);
  const [daysPerWeek, setDaysPerWeek] = useState(profile.studyDaysPerWeek ?? 5);
  const [helpStyle, setHelpStyle] = useState<HelpStyle>(profile.helpStyle ?? (profile.eli5 ? "eli5" : "hints"));
  const [takePlacement, setTakePlacement] = useState(false);

  // Keep one chosen course per picked subject, defaulting sensibly.
  // Render-phase adjust keyed by grade+subjects (no effect fix-up).
  const courseSyncKey = `${grade}:${subjects.join("|")}`;
  const [prevCourseSyncKey, setPrevCourseSyncKey] = useState(courseSyncKey);
  if (courseSyncKey !== prevCourseSyncKey) {
    setPrevCourseSyncKey(courseSyncKey);
    setCourseBySubject((prev) => {
      const next: Record<string, string> = {};
      for (const sid of subjects) {
        const groups = coursesForGrade(grade, sid);
        if (!groups.length) continue;
        const kept = prev[sid];
        if (kept && groups.some((g) => g.course === kept)) {
          next[sid] = kept;
        } else if (sid === "mathematics") {
          next[sid] = (groups.find((g) => /Academic|University Preparation/.test(g.course)) ?? groups[0]!).course;
        } else {
          next[sid] = groups[0]!.course;
        }
      }
      return next;
    });
  }

  const toggleSubject = (id: string) =>
    setSubjects((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const draftProfile: Profile = useMemo(() => {
    const focusedCourses = subjects.map((s) => courseBySubject[s]).filter((c): c is string => Boolean(c));
    const conf: Record<string, 1 | 2 | 3> = {};
    for (const s of subjects) conf[s] = confidence[s] ?? 2;
    return {
      ...profile,
      name: name.trim(),
      grade,
      level: levelForGrade(grade),
      province,
      focusedSubjects: subjects,
      focusedCourses,
      mathCourse: subjects.includes("mathematics") ? courseBySubject["mathematics"] : undefined,
      goal,
      targetDate: hasDate && targetDate ? targetDate : null,
      dailyGoalMinutes: minutes,
      studyDaysPerWeek: daysPerWeek,
      confidence: conf,
      weakTopics: weakTopics.trim() || undefined,
      helpStyle,
      eli5: helpStyle === "eli5",
      onboarded: profile.onboarded,
    };
  }, [profile, name, grade, province, subjects, courseBySubject, goal, hasDate, targetDate, minutes, daysPerWeek, confidence, weakTopics, helpStyle]);

  const previewTopics = useMemo(() => focusedTopicsForProfile(draftProfile), [draftProfile]);
  const previewCards = previewTopics.length * 2;
  const mathGroups = useMemo(() => coursesForGrade(grade, "mathematics"), [grade]);

  const advance = () => setStepIdx((i) => Math.min(steps.length - 1, i + 1));
  const back = () => setStepIdx((i) => Math.max(0, i - 1));

  /** After sign-in: returning accounts that already finished setup skip the wizard entirely. */
  const afterSignIn = (displayName: string) => {
    const s = useStudium.getState();
    if (s.profile.onboarded && s.user) {
      onFinish?.(false);
      return;
    }
    if (displayName) setName((n) => n || displayName);
    setAuthError(null);
    advance();
  };

  const finish = () => {
    const topicIds = focusedTopicsForProfile(draftProfile).map((t) => t.id);
    completeOnboarding(
      {
        name: draftProfile.name,
        grade: draftProfile.grade,
        level: draftProfile.level,
        province: draftProfile.province,
        focusedSubjects: draftProfile.focusedSubjects,
        focusedCourses: draftProfile.focusedCourses,
        mathCourse: draftProfile.mathCourse,
        goal: draftProfile.goal,
        targetDate: draftProfile.targetDate,
        dailyGoalMinutes: draftProfile.dailyGoalMinutes,
        studyDaysPerWeek: draftProfile.studyDaysPerWeek,
        confidence: draftProfile.confidence,
        weakTopics: draftProfile.weakTopics,
        helpStyle: draftProfile.helpStyle,
        eli5: draftProfile.eli5,
      },
      topicIds,
    );
    onFinish?.(takePlacement);
  };

  const trapTab = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const els = e.currentTarget.querySelectorAll<HTMLElement>("button, input, select, [href], [tabindex]:not([tabindex='-1'])");
    if (!els.length) return;
    const first = els[0]!;
    const last = els[els.length - 1]!;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const canContinue =
    step !== "subjects" || subjects.length > 0;

  const titles: Record<StepId, string> = {
    account: "Start with your account",
    province: "Where are you studying?",
    grade: "What grade are you in?",
    subjects: "Which subjects are you taking?",
    courses: "Your exact courses",
    goal: "What are you aiming for?",
    routine: "Your study routine",
    summary: "Your setup is ready",
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="onboard-title">
      <div className="onboard-panel" onKeyDown={trapTab}>
        <p className="eyebrow">Welcome to Studium</p>
        <div className="ob-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(((stepIdx + 1) / steps.length) * 100)}%` }} />
        </div>
        <p className="small mono" style={{ marginBottom: 4 }}>
          Step {stepIdx + 1} of {steps.length}
        </p>
        <h1 id="onboard-title" className="display" style={{ fontSize: 26, marginTop: 2 }}>
          {titles[step]}
        </h1>

        <div style={{ marginTop: 16 }}>
          {step === "account" && (
            <>
              <p className="lead" style={{ fontSize: 15 }}>
                Sign in with Google so your courses, plan and progress follow <em>you</em> — every
                student gets their own workspace. Prefer not to? Guest and demo work too; you can
                sign in later in Settings.
              </p>
              <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                <GoogleSignIn
                  onUser={(u) => { signIn(u); afterSignIn(u.name); }}
                  onError={setAuthError}
                />
                {authError && <p className="small" role="alert">{authError}</p>}
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor="ob-name">Your name</label>
                  <input
                    id="ob-name" className="input" value={name} autoFocus
                    onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name"
                  />
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => { const u = demoUser(name || "Demo student"); signIn(u); afterSignIn(u.name); }}
                >
                  Try a demo account
                </button>
                <span className="hint">
                  Demo = a local-only account named above, clearly labelled — real Google sign-in
                  needs no password sharing and never happens here. Just looking?{" "}
                  <button type="button" className="ob-link" onClick={advance}>Continue as guest</button>
                </span>
              </div>
            </>
          )}

          {step === "province" && (
            <>
              <p className="lead" style={{ fontSize: 15 }}>
                Studium's built-in course codes are Ontario's (Canada). Pick where you study — if
                you're elsewhere in Canada we map you to the matching grade topics.
              </p>
              <div className="ob-options" role="group" aria-label="Province or region" style={{ marginTop: 14 }}>
                {PROVINCES.map((p) => (
                  <OptionCard key={p.code} selected={province === p.code} onClick={() => setProvince(p.code)} title={p.name} />
                ))}
              </div>
            </>
          )}

          {step === "grade" && (
            <>
              <p className="lead" style={{ fontSize: 15 }}>
                This picks your Canadian grade curriculum — and, for math, which course stream
                (academic vs applied) fits your timetable.
              </p>
              <div className="ob-options ob-options-3" role="group" aria-label="Grade" style={{ marginTop: 14 }}>
                {ONTARIO_GRADES.map((g) => (
                  <OptionCard
                    key={g} selected={grade === g} onClick={() => setGrade(g)}
                    title={`Grade ${g}`} detail={g <= 8 ? "Foundation" : g <= 10 ? "Core" : "Exam-ready"} 
                  />
                ))}
              </div>
            </>
          )}

          {step === "subjects" && (
            <>
              <p className="lead" style={{ fontSize: 15 }}>
                Pick only what you're actually taking. One subject is fine —{" "}
                <strong>Grade 10 Mathematics alone</strong> means your whole Studium experience is
                built around that one Canadian math course.
              </p>
              <div className="chip-row" style={{ marginTop: 14 }}>
                {SUBJECTS.map((s) => (
                  <button
                    key={s.id} className={`chip ${subjects.includes(s.id) ? "selected" : ""}`}
                    aria-pressed={subjects.includes(s.id)} onClick={() => toggleSubject(s.id)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              {subjects.length === 0 && <p className="small" role="alert" style={{ marginTop: 8 }}>Pick at least one subject to continue.</p>}
            </>
          )}

          {step === "courses" && (
            <>
              <p className="lead" style={{ fontSize: 15 }}>
                {province === "ON"
                  ? "One course per subject — this is exactly what your plan, cards and lessons will cover. Nothing extra."
                  : `${provinceName(province)} students: these are the closest Ontario (Canadian) course equivalents in Studium's library.`}
              </p>
              <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 18 }}>
                {subjects.map((sid) => {
                  const subject = SUBJECTS.find((s) => s.id === sid);
                  const groups = coursesForGrade(grade, sid);
                  return (
                    <fieldset key={sid} className="ob-fieldset">
                      <legend>{subject?.name ?? sid} — Grade {grade}</legend>
                      <div className="ob-options">
                        {groups.map((g) => (
                          <OptionCard
                            key={g.course}
                            selected={courseBySubject[sid] === g.course}
                            onClick={() => setCourseBySubject((prev) => ({ ...prev, [sid]: g.course }))}
                            title={g.course}
                            detail={`${describeCourse(g.course)} ${g.topics.length} topics.`}
                          />
                        ))}
                      </div>
                      {sid === "mathematics" && mathGroups.length > 1 && (
                        <span className="hint">
                          Not sure? Academic (MPM2D-style) keeps university doors open; Applied
                          (MFM2P-style) is the workplace/college route. You can switch in Settings.
                        </span>
                      )}
                    </fieldset>
                  );
                })}
              </div>
            </>
          )}

          {step === "goal" && (
            <>
              <div className="ob-options" role="group" aria-label="Study goal">
                {STUDY_GOALS.map((g) => (
                  <OptionCard
                    key={g.id} selected={goal === g.id} onClick={() => setGoal(g.id)}
                    title={g.title} detail={g.detail}
                  />
                ))}
              </div>
              <div className="field" style={{ marginTop: 18 }}>
                <label>Is there a date you're studying towards?</label>
                <div className="chip-row">
                  <button type="button" className={`chip ${hasDate && targetDate === addDays(todayDateOnly(), 14) ? "selected" : ""}`}
                    aria-pressed={hasDate && targetDate === addDays(todayDateOnly(), 14)}
                    onClick={() => { setHasDate(true); setTargetDate(addDays(todayDateOnly(), 14)); }}>
                    Exam in 2 weeks
                  </button>
                  <button type="button" className={`chip ${hasDate && targetDate === addDays(todayDateOnly(), 30) ? "selected" : ""}`}
                    aria-pressed={hasDate && targetDate === addDays(todayDateOnly(), 30)}
                    onClick={() => { setHasDate(true); setTargetDate(addDays(todayDateOnly(), 30)); }}>
                    In 30 days
                  </button>
                  <button type="button" className={`chip ${hasDate && targetDate === addDays(todayDateOnly(), 90) ? "selected" : ""}`}
                    aria-pressed={hasDate && targetDate === addDays(todayDateOnly(), 90)}
                    onClick={() => { setHasDate(true); setTargetDate(addDays(todayDateOnly(), 90)); }}>
                    End of term (~90 days)
                  </button>
                  <button type="button" className={`chip ${!hasDate ? "selected" : ""}`} aria-pressed={!hasDate}
                    onClick={() => { setHasDate(false); setTargetDate(""); }}>
                    No fixed date
                  </button>
                </div>
                {hasDate && (
                  <input
                    className="input" type="date" value={targetDate} min={todayDateOnly()}
                    onChange={(e) => setTargetDate(e.target.value)} aria-label="Target date" style={{ marginTop: 8, maxWidth: 220 }}
                  />
                )}
                <span className="hint">We count down to it and schedule a mock test the day before.</span>
              </div>
              <div className="field">
                <label>How confident do you feel right now?</label>
                {subjects.map((sid) => {
                  const subject = SUBJECTS.find((s) => s.id === sid);
                  const current = confidence[sid] ?? 2;
                  return (
                    <div key={sid} className="ob-confidence">
                      <span>{subject?.name ?? sid}</span>
                      <span className="chip-row" role="group" aria-label={`Confidence in ${subject?.name ?? sid}`}>
                        {CONFIDENCE.map((c) => (
                          <button
                            key={c.value} type="button"
                            className={`chip ${current === c.value ? "selected" : ""}`}
                            aria-pressed={current === c.value}
                            onClick={() => setConfidence((prev) => ({ ...prev, [sid]: c.value }))}
                          >
                            {c.label}
                          </button>
                        ))}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="field">
                <label htmlFor="ob-weak">Anything feel fuzzy already? <span className="hint">(optional)</span></label>
                <textarea
                  id="ob-weak" className="input" rows={2} value={weakTopics}
                  onChange={(e) => setWeakTopics(e.target.value)}
                  placeholder="e.g. factoring quadratics, essay introductions…"
                />
              </div>
            </>
          )}

          {step === "routine" && (
            <>
              <div className="ob-grid">
                <div className="field">
                  <label htmlFor="ob-goal-min">Daily goal</label>
                  <select id="ob-goal-min" className="input" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                    {[10, 15, 20, 30, 45].map((m) => <option key={m} value={m}>{m} min/day</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="ob-days">Days per week</label>
                  <select id="ob-days" className="input" value={daysPerWeek} onChange={(e) => setDaysPerWeek(Number(e.target.value))}>
                    {[2, 3, 4, 5, 6, 7].map((d) => <option key={d} value={d}>{d} day{d === 1 ? "" : "s"}/week</option>)}
                  </select>
                </div>
              </div>
              <span className="hint" style={{ display: "block", marginBottom: 12 }}>
                Ten focused minutes beats an hour of rereading. Shorter and steadier wins.
              </span>
              <div className="field">
                <label>How should your tutor help first?</label>
                <div className="ob-options">
                  {HELP_STYLES.map((h) => (
                    <OptionCard
                      key={h.id} selected={helpStyle === h.id} onClick={() => setHelpStyle(h.id)}
                      title={h.title} detail={h.detail}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {step === "summary" && (
            <>
              <p className="lead" style={{ fontSize: 15 }}>
                Here's the Studium we're building for you{name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}:
              </p>
              <ul className="ob-summary">
                <li><strong>Account:</strong> {user ? `${user.name} (${user.email}${user.provider === "demo" ? " · demo" : ""})` : "Guest on this device"}</li>
                <li><strong>Where/grade:</strong> {provinceName(province)} · Grade {grade}</li>
                <li>
                  <strong>Your course{subjects.length > 1 ? "s" : ""}:</strong>{" "}
                  {draftProfile.focusedCourses?.length
                    ? draftProfile.focusedCourses.map((c) => courseShortLabel(c)).join(", ")
                    : `${subjects.length} subject(s)`}
                  {` — ${previewTopics.length} topics, only these`}
                </li>
                <li><strong>Goal:</strong> {STUDY_GOALS.find((g) => g.id === goal)?.title}{draftProfile.targetDate ? ` by ${formatDate(draftProfile.targetDate)}` : ""}</li>
                <li><strong>Routine:</strong> {minutes} min/day · {daysPerWeek} days/week · {HELP_STYLES.find((h) => h.id === helpStyle)?.title}</li>
                {weakTopics.trim() && <li><strong>Feels fuzzy:</strong> {weakTopics.trim()}</li>}
              </ul>
              {previewTopics.length > 0 && (
                <p className="small" style={{ marginTop: 10 }}>
                  First up: {previewTopics.slice(0, 4).map((t) => t.title).join(" → ")}
                  {previewTopics.length > 4 ? " …" : ""} · {previewCards} starter flashcards.
                </p>
              )}
              <label className="ob-check">
                <input type="checkbox" checked={takePlacement} onChange={(e) => setTakePlacement(e.target.checked)} />
                <span>
                  <strong>Start with the Placement Check</strong> — a few quick questions on your
                  courses only, that find your real level and pick your first lesson. (Recommended)
                </span>
              </label>
            </>
          )}
        </div>

        <div className="ob-actions">
          {stepIdx > 0 && (
            <button type="button" className="btn btn-secondary" onClick={back}>Back</button>
          )}
          {step === "summary" ? (
            <button type="button" className="btn" onClick={finish} style={{ flex: "1 1 auto" }}>
              Build my plan & start <IconArrow />
            </button>
          ) : (
            <button
              type="button" className="btn" onClick={advance} disabled={!canContinue}
              style={{ flex: "1 1 auto" }}
            >
              {step === "account" ? "Continue" : "Continue"} <IconArrow />
            </button>
          )}
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          Every answer can be changed later in Settings — this just stops you wading through
          courses that aren't yours.
        </p>
        {step !== "summary" && (
          <p className="hint" style={{ marginTop: 6 }}>
            Just looking?{" "}
            <button type="button" className="ob-link" onClick={() => onFinish?.(false)}>
              Explore first — skip setup for now
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
