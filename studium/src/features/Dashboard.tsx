import { useEffect, useMemo, useState } from "react";
import { useStudium } from "../store";
import { SUBJECTS, TOPICS, orderSyllabusTopics, topicById } from "../data/curriculum";
import { formatDate, todayDateOnly } from "../lib/dates";
import { deriveStreak, subjectStats } from "../lib/stats";
import { isDueCard } from "../lib/sm2";
import { recommendations } from "../lib/insights";
import type { NavOpts, ViewName } from "../types";
import { profileGrade } from "../types";
import { courseShortLabel, daysToTarget, focusedTopicsForProfile, goalLabel, provinceName } from "../lib/personalization";
import { IconArrow, IconCheck } from "../components/icons";
import { QuestCard } from "./Path";

const topicTitle = (id: string) => TOPICS.find((t) => t.id === id)?.title ?? id;

export function Dashboard({ go }: { go: (v: ViewName, opts?: NavOpts) => void }) {
  const profile = useStudium((s) => s.profile);
  const progress = useStudium((s) => s.progress);
  const cards = useStudium((s) => s.cards);
  const plan = useStudium((s) => s.plan);
  const attempts = useStudium((s) => s.attempts);
  const learnerModel = useStudium((s) => s.learnerModel);
  const togglePlanBlock = useStudium((s) => s.togglePlanBlock);

  const today = todayDateOnly();
  const todayBlocks = useMemo(() => plan.filter((b) => b.date === today), [plan, today]);
  const doneToday = todayBlocks.filter((b) => b.status === "done").length;
  const ringPct = todayBlocks.length ? Math.round((doneToday / todayBlocks.length) * 100) : 0;
  const minutesDone = todayBlocks.filter((b) => b.status === "done").reduce((a, b) => a + b.minutes, 0);

  const stats = useMemo(() => subjectStats(cards, attempts, today), [cards, attempts, today]);
  const streak = useMemo(() => deriveStreak(progress.studyDates, today), [progress.studyDates, today]);
  const grade = profileGrade(profile);
  // The student's own setup: only their selected Canadian courses (falls back to grade).
  const gradeTopics = useMemo(() => focusedTopicsForProfile(profile), [profile]);
  const targetDays = daysToTarget(profile, today);
  const gradeMastered = useMemo(
    () => gradeTopics.filter((t) => progress.topicsMastered.includes(t.id)).length,
    [gradeTopics, progress.topicsMastered],
  );
  const gradePct = gradeTopics.length ? Math.round((gradeMastered / gradeTopics.length) * 100) : 0;
  const recs = useMemo(() => recommendations({
    gradeTopicsOrdered: gradeTopics,
    attempts,
    mastered: new Set(progress.topicsMastered),
    dueReviewTopicIds: [...new Set(cards.filter((c) => isDueCard(c, today)).map((c) => c.topicId))],
    byId: topicById,
    learnerModel,
  }), [gradeTopics, attempts, progress.topicsMastered, cards, today, learnerModel]);

  const dueTotal = useMemo(
    () => cards.filter((c) => isDueCard(c, today)).length,
    [cards, today],
  );

  const weakest = useMemo(() => {
    let bestId: string | null = null;
    let bestAcc = Infinity;
    for (const s of stats.values()) {
      if (s.accuracy !== null && s.quizAnswered >= 3 && s.accuracy < bestAcc) {
        bestAcc = s.accuracy;
        bestId = s.subjectId;
      }
    }
    return bestId ? SUBJECTS.find((s) => s.id === bestId) : undefined;
  }, [stats]);

  // Greeting hour refreshes every minute (Dashboard stays mounted all
  // session, so a mount-only snapshot would go stale across noon/midnight).
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const id = window.setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = profile.name.trim().split(/\s+/)[0] || "there";

  const R = 34;
  const C = 2 * Math.PI * R;

  return (
    <div>
      <p className="eyebrow">{formatDate(today)} · {provinceName(profile.province)} Grade {grade}{profile.focusedCourses?.length ? ` · ${profile.focusedCourses.map(courseShortLabel).join(" · ")}` : ""}</p>
      <h1 className="display" style={{ marginTop: 8 }}>
        {greeting}, <em style={{ fontStyle: "italic" }}>{firstName}</em>.
      </h1>
      <p className="lead" style={{ marginTop: 8 }}>
        Ten focused minutes beats an hour of rereading. Here is your next step — nothing else to decide.
      </p>

      <section className="next-step" aria-label="Recommended next step">
        <div style={{ flex: "1 1 280px" }}>
          <p className="eyebrow" style={{ color: "var(--accent)" }}>Next best step</p>
          <h2 className="h2" style={{ marginTop: 6 }}>
            {dueTotal > 0
              ? `${dueTotal} flashcard${dueTotal === 1 ? "" : "s"} due — ${Math.min(dueTotal, 5)} minutes to lock them in`
              : weakest
                ? `Strengthen ${weakest.name} — your lowest quiz score`
                : "Start with a quick topic quiz"}
          </h2>
          <p style={{ color: "var(--dark-ink-2)", marginTop: 4, fontSize: 15 }}>
            {dueTotal > 0
              ? "Spaced repetition surfaces each card right before you'd forget it."
              : "A short check shows exactly what stuck — and what to revisit with your tutor."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {dueTotal > 0 && (
            <button className="btn" style={{ background: "var(--accent)", color: "#3D2800" }} onClick={() => go("flashcards")}>
              Review cards <IconArrow />
            </button>
          )}
          <button
            className="btn btn-secondary"
            onClick={() => go("quiz", weakest ? { subjectId: weakest.id } : undefined)}
          >
            {weakest ? `Quiz ${weakest.name}` : "Take a quiz"}
          </button>
          <button className="btn btn-ghost" style={{ color: "#fff" }} onClick={() => go("tutor")}>
            Ask the tutor
          </button>
        </div>
      </section>

      {(profile.focusedCourses?.length || profile.focusedSubjects?.length) ? (
        <section className="card" aria-label="Your study focus" style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <h2 className="h2">Your focus</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => go("settings")}>Edit setup</button>
          </div>
          <div className="chip-row" style={{ margin: "8px 0" }}>
            {(profile.focusedCourses?.length ? profile.focusedCourses : []).map((c) => (
              <span key={c} className="chip selected" title={c}>{courseShortLabel(c)}</span>
            ))}
            {!profile.focusedCourses?.length && (profile.focusedSubjects ?? []).map((sid) => (
              <span key={sid} className="chip selected">{SUBJECTS.find((s) => s.id === sid)?.name ?? sid}</span>
            ))}
          </div>
          <p className="small">
            {goalLabel(profile.goal)}
            {profile.targetDate ? ` · target ${formatDate(profile.targetDate)}${targetDays !== null ? ` (${targetDays} day${targetDays === 1 ? "" : "s"} to go)` : ""}` : ""}
            {profile.studyDaysPerWeek ? ` · ${profile.studyDaysPerWeek} days/week` : ""}
            {` · ${gradeMastered} of ${gradeTopics.length} focused topics exam-ready`}
          </p>
          {profile.weakTopics && <p className="small">Working on: <em>{profile.weakTopics}</em></p>}
          <p className="hint">Your plan, cards and next steps cover only these courses — the full library stays in Syllabus if you fancy exploring.</p>
        </section>
      ) : null}

      <div className="dash-grid">
        <section className="card" aria-label="Today's plan">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
            <h2 className="h2">Today's plan</h2>
            <span className="mono small">{minutesDone} / {profile.dailyGoalMinutes} min goal</span>
          </div>
          <p className="small" style={{ marginBottom: 8 }}>
            {todayBlocks.length ? "Tick blocks off as you finish — consistency counts, not perfection." : "No blocks scheduled for today yet."}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => go("focus")}>Focus timer →</button>
            <button className="btn btn-ghost btn-sm" onClick={() => go("planner")}>Week plan →</button>
          </div>
          {todayBlocks.length === 0 ? (
            <div style={{ padding: "14px 0 6px" }}>
              <button className="btn btn-secondary" onClick={() => go("planner")}>Build my study plan</button>
            </div>
          ) : (
            todayBlocks.map((b) => {
              const subj = SUBJECTS.find((s) => s.id === b.subjectId);
              return (
                <div key={b.id} className={`task-row ${b.status === "done" ? "done" : ""}`}>
                  <button
                    className={`task-check ${b.status === "done" ? "done" : ""}`}
                    aria-label={b.status === "done" ? `Mark ${b.title} not done` : `Mark ${b.title} done`}
                    onClick={() => togglePlanBlock(b.id, b.status === "done" ? "todo" : "done")}
                  >
                    {b.status === "done" && <IconCheck />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="task-title">{b.title}</span>
                    <div className="small">{subj?.name} · {topicTitle(b.topicId)}</div>
                  </div>
                  <span className="kind-tag">{b.kind}</span>
                  <span className="mono small">{b.minutes}m</span>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      b.kind === "review" ? go("flashcards")
                      : b.kind === "learn" ? go("tutor", { topicId: b.topicId })
                      : go("quiz", { subjectId: b.subjectId, topicId: b.topicId })
                    }
                  >
                    Start
                  </button>
                </div>
              );
            })
          )}
          <hr className="rule" />
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Recommended for you</h3>
          <p className="small" style={{ marginBottom: 10 }}>Your next best skills — lessons first, then practice.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
            {recs.map((r, i) => (
              <div key={r.topic.id} className={`w2-rec-card ${i === 0 ? "w2-rec-card--primary" : "w2-rec-card--secondary"}`}>
                <span style={{ flex: "1 1 220px" }}>
                  <span className="w2-rec-dot" aria-hidden="true" style={{ background: SUBJECTS.find((s) => s.id === r.topic.subjectId)?.color ?? "var(--primary)" }} />
                  <span style={{ fontWeight: i === 0 ? 700 : 600, fontSize: i === 0 ? 16 : 15 }}>{r.topic.title}</span>{" "}
                  <span className="small">· {r.reason}{r.score > 0 ? ` · mastery ${r.score}%` : ""}</span>
                </span>
                <button className={i === 0 ? "btn btn-sm" : "btn btn-secondary btn-sm"} onClick={() => go("lesson", { topicId: r.topic.id })}>Start lesson</button>
              </div>
            ))}
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Continue learning</h3>
          <div className="subject-grid">
            {SUBJECTS.filter((s) => gradeTopics.some((t) => t.subjectId === s.id)).map((s) => {
              const st = stats.get(s.id);
              const mastery = st && st.totalCards ? Math.round((st.masteredCards / st.totalCards) * 100) : 0;
              const subjTopics = gradeTopics.filter((t) => t.subjectId === s.id);
              const nextTopic = orderSyllabusTopics(subjTopics).find((t) => !progress.topicsMastered.includes(t.id));
              return (
                <button
                  key={s.id}
                  className="card subject-card"
                  style={{ ["--sc" as string]: s.color }}
                  onClick={() => (nextTopic ? go("lesson", { topicId: nextTopic.id }) : go("quiz", { subjectId: s.id }))}
                >
                  <span className="kind-tag" style={{ background: s.tint, color: "var(--ink)" }}>{s.name}</span>
                  <div style={{ marginTop: 10, fontWeight: 600, fontSize: 15 }}>
                    {st?.dueCards ? `${st.dueCards} cards due` : "All caught up"}
                  </div>
                  <div className="small">
                    {st?.accuracy !== null && st?.accuracy !== undefined
                      ? `Quiz accuracy ${Math.round(st.accuracy * 100)}%`
                      : `${gradeTopics.filter((t) => t.subjectId === s.id).length} of your topics in Grade ${grade}`}
                  </div>
                  <div className="progress-track" style={{ marginTop: 10, height: 6 }}>
                    <div className="progress-fill" style={{ width: `${mastery}%`, background: s.color }} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="card" aria-label="Today progress">
            <div className="ring-wrap">
              <svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`${ringPct}% of today's plan done`}>
                <circle cx="44" cy="44" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="9" />
                <circle
                  cx="44" cy="44" r={R} fill="none" stroke="var(--primary)" strokeWidth="9" strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={C * (1 - ringPct / 100)}
                  transform="rotate(-90 44 44)"
                  style={{ transition: "stroke-dashoffset 600ms cubic-bezier(.22,1,.36,1)" }}
                />
                <text x="44" y="50" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="17" fontWeight="600" fill="var(--ink)">
                  {ringPct}%
                </text>
              </svg>
              <div>
                <h2 className="h2" style={{ fontSize: 19 }}>Today's plan</h2>
                <p className="small">{doneToday} of {todayBlocks.length} blocks done{minutesDone ? ` · ${minutesDone} min` : ""}</p>
              </div>
            </div>
          </section>

          <section className="card" aria-label="Streak">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h2 className="h2" style={{ fontSize: 19 }}>Your streak</h2>
              <span className="mono small">best {streak.longest}d</span>
            </div>
            <p style={{ marginTop: 4 }}>
              <span className="mono" style={{ fontSize: 26, fontWeight: 600, color: "var(--accent-ink)" }}>{streak.current}</span>{" "}
              <span className="small">day{streak.current === 1 ? "" : "s"} of showing up</span>
            </p>
            <div className="week-dots" aria-hidden="true">
              {streak.last7.map((d) => (
                <span key={d.date} className={`week-dot ${d.studied ? "studied" : ""} ${d.isToday ? "today" : ""}`}>
                  {d.date.slice(8)}
                </span>
              ))}
            </div>
            <p className="small" style={{ marginTop: 10 }}>One rest day mid-streak is forgiven here. Just don't take two in a row.</p>
          </section>

          <section className="card" aria-label="Ontario syllabus progress">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h2 className="h2" style={{ fontSize: 19 }}>Grade {grade} syllabus</h2>
              <span className="mono small">{gradeMastered}/{gradeTopics.length}</span>
            </div>
            <p className="small" style={{ marginTop: 6 }}>
              {gradePct}% of your Ontario Grade {grade} topics are exam-ready.
            </p>
            <div
              className="progress-track w2-syllabus-bar"
              role="progressbar"
              aria-label={`Grade ${grade} syllabus progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={gradePct}
              style={{ marginTop: 8 }}
            >
              <div className="progress-fill w2-syllabus-fill" style={{ width: `${gradePct}%` }} />
            </div>
            {progress.placement && (
              <p className="small" style={{ marginTop: 6 }}>
                Placement check (Grade {progress.placement.grade}, {progress.placement.date}): {progress.placement.correct}/{progress.placement.answered} correct ·{" "}
                <button className="btn btn-ghost btn-sm" style={{ padding: 0 }} onClick={() => go("placement")}>Retake</button>
              </p>
            )}
            <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => go("syllabus")}>
              Open the full syllabus <IconArrow />
            </button>
          </section>

          <QuestCard />

          {progress.topicsMastered.length > 0 && (
            <section className="card" aria-label="Mastered topics">
              <h2 className="h2" style={{ fontSize: 19, marginBottom: 6 }}>Exam-ready topics</h2>
              <div className="chip-row">
                {progress.topicsMastered.slice(0, 8).map((t) => (
                  <span key={t} className="chip selected" style={{ cursor: "default" }}>{topicTitle(t)}</span>
                ))}
                {progress.topicsMastered.length > 8 && <span className="small">+{progress.topicsMastered.length - 8} more</span>}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
