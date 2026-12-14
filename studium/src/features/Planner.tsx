import { useMemo, useState } from "react";
import { useStudium } from "../store";
import { ONTARIO_GRADES, SUBJECTS, syllabusTopicsForGrade } from "../data/curriculum";
import { addDays, diffDays, formatDate, todayDateOnly } from "../lib/dates";
import type { NavOpts, Profile, StudyGoal, ViewName } from "../types";
import { profileGrade } from "../types";
import { STUDY_GOALS, courseShortLabel, coursesForGrade, focusedTopicsForProfile } from "../lib/personalization";
import { masteryMapForTopics } from "../lib/learner-model";
import { buildPersonalPlan, type PersonalPlan } from "../lib/personal-plan";
import { IconCheck } from "../components/icons";
import "./planner-personal.css";

/** Matches Onboarding's confidence wording exactly. */
const CONFIDENCE_OPTIONS: { value: 1 | 2 | 3; label: string }[] = [
  { value: 1, label: "Not yet" },
  { value: 2, label: "Getting there" },
  { value: 3, label: "Confident" },
];

const MINUTES_OPTIONS = [10, 15, 20, 30, 45, 60, 90];

export function Planner({ go }: { go: (v: ViewName, opts?: NavOpts) => void }) {
  const plan = useStudium((s) => s.plan);
  const setPlanBlocks = useStudium((s) => s.setPlanBlocks);
  const togglePlanBlock = useStudium((s) => s.togglePlanBlock);
  const profile = useStudium((s) => s.profile);
  const learnerModel = useStudium((s) => s.learnerModel);

  // Default to the student's own setup (their subjects/courses), not everything.
  const [subjects, setSubjects] = useState<string[]>(
    () => (profile.focusedSubjects?.length ? [...profile.focusedSubjects] : SUBJECTS.map((s) => s.id)),
  );
  const [grade, setGrade] = useState(() => profileGrade(profile));
  const [selectedCourses, setSelectedCourses] = useState<string[]>(
    () => (profile.focusedCourses ?? []).filter(Boolean),
  );
  const [goal, setGoal] = useState<StudyGoal>(profile.goal ?? "keep-up");
  const [daysPerWeek, setDaysPerWeek] = useState(profile.studyDaysPerWeek ?? 5);
  const [minutes, setMinutes] = useState(profile.dailyGoalMinutes);
  const [examDate, setExamDate] = useState(profile.targetDate ?? "");
  const [confidence, setConfidence] = useState<Record<string, 1 | 2 | 3>>(
    () => ({ ...(profile.confidence ?? {}) }),
  );
  const [weakTopics, setWeakTopics] = useState(profile.weakTopics ?? "");
  const [notice, setNotice] = useState<string | null>(null);
  const [noticeKind, setNoticeKind] = useState<"success" | "error">("success");
  const showError = (msg: string) => { setNoticeKind("error"); setNotice(msg); };
  const [showAllDays, setShowAllDays] = useState(false);

  const today = todayDateOnly();

  // Exact courses offered for the chosen grade + subjects (already in
  // syllabus order within each course, subjects in SUBJECTS order).
  const availableCourseGroups = useMemo(
    () =>
      subjects.length
        ? coursesForGrade(grade).filter((g) => subjects.includes(g.subjectId))
        : [],
    [grade, subjects],
  );
  // Selected courses that still belong to the current grade+subjects scope.
  const effectiveCourses = useMemo(() => {
    const allowed = new Set(availableCourseGroups.map((g) => g.course));
    return selectedCourses.filter((c) => allowed.has(c));
  }, [availableCourseGroups, selectedCourses]);

  // Fallback semantics: exact courses win; with none selected, the subjects
  // chips drive the queue (focusedTopicsForProfile semantics).
  const queuedTopics = useMemo(() => {
    if (effectiveCourses.length) {
      return focusedTopicsForProfile({
        ...profile,
        grade,
        focusedSubjects: subjects.length ? subjects : undefined,
        focusedCourses: effectiveCourses,
      });
    }
    if (subjects.length) return syllabusTopicsForGrade(grade, subjects);
    return [];
  }, [profile, grade, subjects, effectiveCourses]);

  // A past/invalid target date blocks Generate (legacy guard); the preview
  // then falls back to the engine's rolling 28-day horizon and says so.
  const targetProblem = useMemo(() => {
    if (!examDate) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(examDate)) return true;
    try {
      return diffDays(examDate, today) < 0;
    } catch {
      return true;
    }
  }, [examDate, today]);

  // Draft profile assembled from the controls above — this is what the
  // personal-plan engine reads (goal, days/week, minutes, confidence, ...).
  const draftProfile = useMemo((): Profile => {
    const conf: Record<string, 1 | 2 | 3> = { ...(profile.confidence ?? {}) };
    for (const sid of subjects) conf[sid] = confidence[sid] ?? profile.confidence?.[sid] ?? 2;
    for (const t of queuedTopics) {
      if (conf[t.subjectId] === undefined) conf[t.subjectId] = confidence[t.subjectId] ?? 2;
    }
    return {
      ...profile,
      grade,
      focusedSubjects: subjects.length ? subjects : undefined,
      focusedCourses: effectiveCourses.length ? effectiveCourses : undefined,
      goal,
      targetDate: examDate && !targetProblem ? examDate : null,
      studyDaysPerWeek: daysPerWeek,
      dailyGoalMinutes: minutes,
      confidence: Object.keys(conf).length ? conf : undefined,
      weakTopics: weakTopics.trim() || undefined,
    };
  }, [
    profile, grade, subjects, effectiveCourses, goal, examDate, targetProblem,
    daysPerWeek, minutes, confidence, weakTopics, queuedTopics,
  ]);

  // Live preview: rebuilt from the current inputs on every change, before
  // Generate is pressed. The engine never throws on an empty topic list;
  // the catch is belt-and-braces so a preview can never blank the page.
  const previewMastery = useMemo(
    () => masteryMapForTopics(learnerModel, queuedTopics.map((t) => t.id)),
    [learnerModel, queuedTopics],
  );
  const preview = useMemo(
    (): PersonalPlan => {
      try {
        return buildPersonalPlan({
          topics: queuedTopics,
          profile: draftProfile,
          mastery: previewMastery,
          startDate: today,
        });
      } catch {
        return {
          blocks: [],
          notes: ["Preview could not be built for these choices — try different subjects or courses."],
        };
      }
    },
    [queuedTopics, draftProfile, previewMastery, today],
  );

  const previewGrouped = useMemo(() => {
    const map = new Map<string, PersonalPlan["blocks"]>();
    for (const b of preview.blocks) {
      const arr = map.get(b.date) ?? [];
      arr.push(b);
      map.set(b.date, arr);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [preview]);
  const firstSevenPreviewDays = previewGrouped.slice(0, 7);

  const pruneCoursesTo = (allowed: string[]) => {
    const allowedSet = new Set(allowed);
    setSelectedCourses((prev) => prev.filter((c) => allowedSet.has(c)));
  };

  const onGradeChange = (g: number) => {
    setGrade(g);
    pruneCoursesTo(
      coursesForGrade(g).filter((gr) => subjects.includes(gr.subjectId)).map((gr) => gr.course),
    );
  };

  const toggleSubject = (id: string) => {
    const next = subjects.includes(id) ? subjects.filter((x) => x !== id) : [...subjects, id];
    setSubjects(next);
    pruneCoursesTo(
      coursesForGrade(grade).filter((gr) => next.includes(gr.subjectId)).map((gr) => gr.course),
    );
  };

  const toggleCourse = (course: string) =>
    setSelectedCourses((prev) =>
      prev.includes(course) ? prev.filter((c) => c !== course) : [...prev, course],
    );

  const minutesOptions = MINUTES_OPTIONS.includes(minutes)
    ? MINUTES_OPTIONS
    : [...MINUTES_OPTIONS, minutes].sort((a, b) => a - b);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof plan>();
    for (const b of plan) {
      const arr = map.get(b.date) ?? [];
      arr.push(b);
      map.set(b.date, arr);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [plan]);

  const onGenerate = () => {
    if (!subjects.length) { showError("Pick at least one subject."); return; }
    if (!queuedTopics.length) { showError("No topics for that grade and subject mix — pick a subject or exact course above."); return; }
    if (targetProblem) { showError("That target date isn't in the future — pick a future date or clear it."); return; }
    const topicIds = queuedTopics.map((t) => t.id);
    const mastery = masteryMapForTopics(learnerModel, topicIds);
    const { blocks, notes } = buildPersonalPlan({
      topics: queuedTopics,
      profile: draftProfile,
      mastery,
      startDate: today,
    });
    if (!blocks.length) { showError(notes[0] ?? "No topics to plan."); return; }
    setPlanBlocks(blocks);
    const studyDays = new Set(blocks.map((b) => b.date)).size;
    setShowAllDays(false);
    setNoticeKind("success");
    setNotice(
      `Personal plan built: ${queuedTopics.length} topics · ${studyDays} study days · ${minutes} min/day · ${daysPerWeek} day${daysPerWeek === 1 ? "" : "s"}/week${examDate ? ` · to ${formatDate(examDate)}` : ""}${notes.length ? ` — ${notes.join(" ")}` : ""}`,
    );
  };

  const cycle = (id: string, status: string) =>
    togglePlanBlock(id, status === "done" ? "todo" : status === "skipped" ? "todo" : "done");

  return (
    <div>
      <p className="eyebrow">Study planner</p>
      <h1 className="h1" style={{ marginTop: 6 }}>A plan you can actually finish</h1>
      <p className="lead" style={{ marginTop: 8 }}>
        Pick your Ontario grade, subjects and exact courses, then tell Studium your goal,
        routine and confidence. The preview shapes a personal plan around those choices —
        study days each week, topics in prerequisite order, mock test the day before a
        target date — before you generate it.
      </p>

      <section className="card" style={{ marginTop: 20 }} aria-label="Build a plan">
        <h2 className="h2" style={{ fontSize: 19, marginBottom: 12 }}>Build your next plan</h2>
        <div className="field">
          <label htmlFor="plan-grade">Ontario grade</label>
          <select id="plan-grade" className="input" value={grade} onChange={(e) => onGradeChange(Number(e.target.value))} style={{ maxWidth: 280 }}>
            {ONTARIO_GRADES.map((g) => <option key={g} value={g}>Grade {g}</option>)}
          </select>
          <span className="hint">
            {queuedTopics.length} Grade {grade} topics queued
            {effectiveCourses.length
              ? " from your selected courses"
              : " in syllabus order (prerequisites first, subjects interleaved)"}.
          </span>
        </div>
        <div className="field">
          <label id="plan-subjects-label">Subjects to cover</label>
          <div className="chip-row" role="group" aria-labelledby="plan-subjects-label">
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip ${subjects.includes(s.id) ? "selected" : ""}`}
                aria-pressed={subjects.includes(s.id)}
                onClick={() => toggleSubject(s.id)}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label id="plan-courses-label">Exact courses</label>
          <div className="chip-row" role="group" aria-labelledby="plan-courses-label">
            {availableCourseGroups.map((g) => {
              const selected = selectedCourses.includes(g.course);
              const subj = SUBJECTS.find((s) => s.id === g.subjectId);
              return (
                <button
                  key={g.course}
                  type="button"
                  className={`chip pp-course-chip ${selected ? "selected" : ""}`}
                  aria-pressed={selected}
                  aria-label={`${subj?.name ?? g.subjectId} ${g.course}, ${g.topics.length} topics`}
                  onClick={() => toggleCourse(g.course)}
                >
                  <span className="pp-course-code">{courseShortLabel(g.course)}</span>
                  <span className="pp-course-meta">
                    {subj?.name} · {g.topics.length} topic{g.topics.length === 1 ? "" : "s"}
                  </span>
                </button>
              );
            })}
            {subjects.length === 0 && (
              <span className="hint">Pick a subject above to see its exact courses.</span>
            )}
          </div>
          <span className="hint">
            {effectiveCourses.length
              ? `${effectiveCourses.length} exact course${effectiveCourses.length === 1 ? "" : "s"} selected — only their topics are queued.`
              : "No exact course selected — every topic for the subjects above is queued."}
          </span>
        </div>
        <div className="pp-two-col">
          <div className="field">
            <label htmlFor="plan-goal">Study goal</label>
            <select id="plan-goal" className="input" value={goal} onChange={(e) => setGoal(e.target.value as StudyGoal)}>
              {STUDY_GOALS.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
            <span className="hint">{STUDY_GOALS.find((g) => g.id === goal)?.detail}</span>
          </div>
          <div className="field">
            <label htmlFor="plan-days-per-week">Study days per week</label>
            <select id="plan-days-per-week" className="input" value={daysPerWeek} onChange={(e) => setDaysPerWeek(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>{d} day{d === 1 ? "" : "s"}/week</option>
              ))}
            </select>
          </div>
        </div>
        <div className="pp-two-col">
          <div className="field">
            <label htmlFor="plan-minutes">Minutes per day</label>
            <select id="plan-minutes" className="input" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {minutesOptions.map((m) => <option key={m} value={m}>{m} minutes</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="plan-exam">Target date — exam or goal <span className="hint">(optional)</span></label>
            <input id="plan-exam" type="date" className="input" value={examDate} min={today} onChange={(e) => setExamDate(e.target.value)} />
            <span className="hint">Leave empty for a rolling 28-day syllabus walk. With a date, the plan stretches to fit it (up to 180 days).</span>
          </div>
        </div>
        <div className="field">
          <label id="plan-confidence-label">Confidence by subject</label>
          {subjects.length ? subjects.map((sid) => {
            const subject = SUBJECTS.find((s) => s.id === sid);
            const current = confidence[sid] ?? 2;
            return (
              <div key={sid} className="pp-confidence-row">
                <span id={`plan-confidence-${sid}`}>{subject?.name ?? sid}</span>
                <span className="chip-row" role="group" aria-label={`Confidence for ${subject?.name ?? sid}`} aria-labelledby={`plan-confidence-${sid}`}> 
                  {CONFIDENCE_OPTIONS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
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
          }) : (
            <span className="hint">Pick a subject above to set confidence.</span>
          )}
        </div>
        <div className="field">
          <label htmlFor="plan-weak">What feels hard? <span className="hint">(optional)</span></label>
          <input
            id="plan-weak"
            type="text"
            className="input"
            value={weakTopics}
            onChange={(e) => setWeakTopics(e.target.value)}
            placeholder="e.g. factoring quadratics, fractions…"
          />
          <span className="hint">Studium pulls matching topics earlier in your plan and notes them in the preview.</span>
        </div>

        <section className="pp-preview" aria-label="Plan preview">
          <h3 className="h2 pp-preview-title">Preview your personal plan</h3>
          {targetProblem && (
            <p className="small" role="alert" style={{ color: "var(--error)", fontWeight: 600 }}>
              That target date isn&rsquo;t in the future — pick a future date or clear it.
              The preview below uses a rolling 28-day plan.
            </p>
          )}
          <p className="pp-preview-counts" role="status" aria-live="polite">
            <strong>{queuedTopics.length}</strong> topic{queuedTopics.length === 1 ? "" : "s"} ·{" "}
            <strong>{previewGrouped.length}</strong> study day{previewGrouped.length === 1 ? "" : "s"} ·{" "}
            <strong>{preview.blocks.length}</strong> block{preview.blocks.length === 1 ? "" : "s"}
          </p>
          {firstSevenPreviewDays.length ? (
            <>
              <p className="pp-preview-sub">
                Your first {firstSevenPreviewDays.length} study day{firstSevenPreviewDays.length === 1 ? "" : "s"}
              </p>
              <ol className="pp-preview-days">
                {firstSevenPreviewDays.map(([date, blocks]) => {
                  const dayMinutes = blocks.reduce((a, b) => a + b.minutes, 0);
                  const label = date === today ? "Today" : formatDate(date);
                  return (
                    <li key={date}>
                      <span className="pp-preview-date">{label}</span> — {blocks.length} block
                      {blocks.length === 1 ? "" : "s"} · {dayMinutes} min:{" "}
                      {blocks.map((b) => b.title).join("; ")}
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <p className="small">
              {queuedTopics.length
                ? "No study days in this preview yet."
                : "Pick at least one subject (or an exact course) above to preview topics and study days."}
            </p>
          )}
          {preview.notes.length > 0 && (
            <>
              <p className="pp-preview-sub">How this plan is shaped</p>
              <ul className="pp-preview-notes">
                {preview.notes.map((note, i) => <li key={i}>{note}</li>)}
              </ul>
            </>
          )}
        </section>

        <button className="btn" onClick={onGenerate}>Generate plan</button>
        {notice && <p className="small" role={noticeKind === "error" ? "alert" : "status"} style={{ marginTop: 10, color: noticeKind === "error" ? "var(--error)" : "var(--success)", fontWeight: 600 }}>{notice}</p>}
        <p className="small" style={{ marginTop: 8 }}>Generating replaces your current plan. Finished blocks in your history stay in your progress.</p>
      </section>

      <h2 className="h2" style={{ marginTop: 28, marginBottom: 4 }}>Your days</h2>
      {grouped.length === 0 ? (
        <p className="small">No plan yet — generate one above and it will appear here.</p>
      ) : (
        (showAllDays ? grouped : grouped.slice(0, 42)).map(([date, blocks]) => {
          const dayMinutes = blocks.reduce((a, b) => a + b.minutes, 0);
          const done = blocks.filter((b) => b.status === "done").length;
          const label = date === today ? "Today" : date === addDays(today, 1) ? "Tomorrow" : formatDate(date);
          return (
            <section key={date} className="plan-day" aria-label={label}>
              <div className="plan-day-head">
                <h3 style={{ fontFamily: "Fraunces, serif", fontSize: 18, fontWeight: 600 }}>{label}</h3>
                <span className="mono small">{date}</span>
                <span className="small">{dayMinutes} min · {done}/{blocks.length} done</span>
                {date === today && <span className="kind-tag" style={{ background: "var(--accent-tint)", color: "var(--accent-ink)" }}>today</span>}
              </div>
              {blocks.map((b) => {
                const subj = SUBJECTS.find((s) => s.id === b.subjectId);
                return (
                  <div key={b.id} className="plan-block" style={{ ["--sc" as string]: subj?.color ?? "var(--primary)", opacity: b.status === "skipped" ? 0.55 : 1 }}>
                    <button
                      className={`task-check ${b.status === "done" ? "done" : ""}`}
                      aria-label={b.status === "done" ? `Mark "${b.title}" not done` : `Mark "${b.title}" done`}
                      onClick={() => cycle(b.id, b.status)}
                    >
                      {b.status === "done" && <IconCheck />}
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="task-title" style={{ textDecoration: b.status === "done" ? "line-through" : "none" }}>{b.title}</div>
                      <div className="small">{subj?.name} · {b.minutes} min{b.status === "skipped" ? " · skipped" : ""}</div>
                    </div>
                    <span className="kind-tag">{b.kind}</span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() =>
                        b.kind === "review" ? go("flashcards")
                        : b.kind === "learn" ? go("lesson", { topicId: b.topicId })
                        : go("quiz", { subjectId: b.subjectId, topicId: b.topicId })
                      }
                    >
                      Start
                    </button>
                    {b.status !== "skipped" && (
                      <button className="btn btn-ghost btn-sm" aria-label={`Skip ${b.title}`} onClick={() => togglePlanBlock(b.id, "skipped")}>
                        Skip
                      </button>
                    )}
                  </div>
                );
              })}
            </section>
          );
        })
      )}
      {!showAllDays && grouped.length > 42 && (
        <button className="btn btn-secondary" style={{ marginTop: 14 }} onClick={() => setShowAllDays(true)}>
          Show all {grouped.length} days
        </button>
      )}
    </div>
  );
}
