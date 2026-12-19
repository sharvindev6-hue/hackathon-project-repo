import { useMemo } from "react";
import { useStudium } from "../store";
import { ONTARIO_GRADES, SUBJECTS, TOPICS, topicById, topicsForGrade } from "../data/curriculum";
import { addDays, todayDateOnly } from "../lib/dates";
import { deriveStreak, heatmapDays, subjectStats } from "../lib/stats";
import { isDueCard } from "../lib/sm2";
import { awardsFor, troubleSpots } from "../lib/insights";
import { MASTERY_LABEL, summarizeLearner, topicMap } from "../lib/learner-model";
import type { NavOpts, ViewName } from "../types";

export function ProgressView({ go }: { go?: (v: ViewName, opts?: NavOpts) => void }) {
  const progress = useStudium((s) => s.progress);
  const cards = useStudium((s) => s.cards);
  const attempts = useStudium((s) => s.attempts);
  const learnerModel = useStudium((s) => s.learnerModel);

  const today = todayDateOnly();
  const streak = useMemo(() => deriveStreak(progress.studyDates, today), [progress.studyDates, today]);
  const stats = useMemo(() => subjectStats(cards, attempts, today), [cards, attempts, today]);
  const heat = useMemo(() => heatmapDays(progress.studyDates, 12, today), [progress.studyDates, today]);

  const dueTotal = cards.filter((c) => isDueCard(c, today)).length;
  const accuracy = progress.quizAnswered ? Math.round((progress.quizCorrect / progress.quizAnswered) * 100) : null;

  const last7 = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, -(6 - i));
      const dayAttempts = attempts.filter((a) => a.answeredAt.slice(0, 10) === date);
      return { date, n: dayAttempts.length, correct: dayAttempts.filter((a) => a.correct).length };
    });
  }, [attempts, today]);
  const max7 = Math.max(1, ...last7.map((d) => d.n));
  const spots = useMemo(() => troubleSpots(attempts, 5), [attempts]);
  const background = useMemo(
    () => summarizeLearner(learnerModel, { topicsById: topicMap(TOPICS) }),
    [learnerModel],
  );
  const awards = useMemo(
    () => awardsFor({ xp: progress.xp, masteredCount: progress.topicsMastered.length, longestStreak: streak.longest }),
    [progress.xp, progress.topicsMastered.length, streak.longest],
  );

  return (
    <div>
      <p className="eyebrow">Your progress</p>
      <h1 className="h1" style={{ marginTop: 6 }}>Proof it's working</h1>
      <p className="lead" style={{ marginTop: 8 }}>
        XP and leagues exist below — but mastery here is recomputed from your recent answers (at least 80% on 4+ questions across at least 2 different questions), so it can be lost by weak later practice, never bought.
      </p>
      <div style={{ marginTop: 12 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => go?.("placement")}>Retake placement test →</button>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <p className="small" style={{ fontWeight: 600 }}>Day streak</p>
          <p className="kpi-value" style={{ color: "var(--accent-ink)" }}>{streak.current}</p>
          <p className="small">best {streak.longest} day{streak.longest === 1 ? "" : "s"}</p>
        </div>
        <div className="card">
          <p className="small" style={{ fontWeight: 600 }}>Experience</p>
          <p className="kpi-value">{progress.xp}</p>
          <p className="small">XP from reviews, quizzes & focus</p>
        </div>
        <div className="card">
          <p className="small" style={{ fontWeight: 600 }}>Quiz accuracy</p>
          <p className="kpi-value">{accuracy === null ? "—" : `${accuracy}%`}</p>
          <p className="small">{progress.quizCorrect} / {progress.quizAnswered} correct</p>
        </div>
        <div className="card">
          <p className="small" style={{ fontWeight: 600 }}>Focus time</p>
          <p className="kpi-value">{progress.focusMinutes}<span style={{ fontSize: 18 }}> min</span></p>
          <p className="small">{dueTotal} flashcard{dueTotal === 1 ? "" : "s"} due now</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, alignItems: "start" }}>
        <section className="card" aria-label="Subject mastery">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Mastery by subject</h2>
          {SUBJECTS.map((s) => {
            const st = stats.get(s.id);
            const pct = st?.accuracy !== null && st?.accuracy !== undefined
              ? Math.round(st.accuracy * 100)
              : st && st.totalCards ? Math.round((st.masteredCards / st.totalCards) * 100) : 0;
            const label = st?.accuracy !== null && st?.accuracy !== undefined
              ? `${st.quizCorrect}/${st.quizAnswered} quiz`
              : `${st?.masteredCards ?? 0}/${st?.totalCards ?? 0} cards`;
            return (
              <div key={s.id} className="mastery-row">
                <span style={{ fontWeight: 600 }}>{s.name}</span>
                <span className="progress-track" style={{ height: 8 }}>
                  <span className="progress-fill" style={{ width: `${pct}%`, background: s.color, display: "block" }} />
                </span>
                <span className="mono small" style={{ textAlign: "right" }}>{pct}% · {label}</span>
              </div>
            );
          })}
          <p className="small" style={{ marginTop: 10 }}>
            Topics become <strong>Exam-ready</strong> after 4+ recent quiz attempts at 80 percent or better across at least 2 different questions. Recent weak practice removes it — it is a current-evidence badge, not a trophy.
          </p>
          {progress.topicsMastered.length > 0 ? (
            <div className="chip-row" style={{ marginTop: 12 }}>
              {progress.topicsMastered.map((t) => (
                <span key={t} className="chip selected" style={{ cursor: "default" }}>
                  {TOPICS.find((x) => x.id === t)?.title ?? t}
                </span>
              ))}
            </div>
          ) : (
            <p className="small" style={{ marginTop: 12 }}>No topics exam-ready yet — finish a quiz topic at 80%+ to earn your first.</p>
          )}
        </section>

        <section className="card" aria-label="Topics to revisit">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Topics to revisit</h2>
          <p className="small" style={{ marginBottom: 10 }}>Your trouble spots — attempted topics under 50% mastery. A short lesson fixes most of them.</p>
          {spots.length === 0 ? (
            <p className="small">No trouble spots yet. Answer some practice questions and anything shaky will show up here.</p>
          ) : (
            spots.map((m) => {
              const t = topicById(m.topicId);
              if (!t) return null;
              return (
                <div key={m.topicId} className="mastery-row">
                  <span style={{ fontWeight: 600 }}>{t.title}</span>
                  <span className="progress-track" style={{ height: 8 }}>
                    <span className="progress-fill" style={{ width: `${m.score}%`, display: "block", background: "var(--error)" }} />
                  </span>
                  <span className="mono small">{m.score}%</span>
                  {go && (
                    <button className="btn btn-secondary btn-sm" onClick={() => go("lesson", { topicId: t.id })}>
                      Lesson
                    </button>
                  )}
                </div>
              );
            })
          )}
        </section>

        <section className="card" aria-label="Your learning profile">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Your learning profile</h2>
          <p className="small" style={{ marginBottom: 10 }}>
            Built from your answers: every question updates what Studium believes about each topic —
            harder questions count more, and knowledge fades without review. Quizzes now pick your next question from this profile.
          </p>
          {background.topicsSeen === 0 ? (
            <p className="small">Answer a few practice questions and your profile will appear here — topic by topic, at your level.</p>
          ) : (
            <>
              <div className="mastery-row">
                <span style={{ fontWeight: 600 }}>Overall readiness</span>
                <span className="mono small" style={{ textAlign: "right" }}>
                  {background.overallProbability === null ? "—" : `${Math.round(background.overallProbability * 100)}%`}
                </span>
              </div>
              <p className="small" style={{ marginTop: 6 }}>
                {background.topicsMastered} mastered · {background.topicsSecure} secure · {background.topicsSeen} topics seen
                {background.dueForReview.length > 0 ? ` · ${background.dueForReview.length} due for review` : ""}
              </p>
              {background.weakestTopics.slice(0, 3).map((w) => {
                const t = topicById(w.topicId);
                if (!t) return null;
                return (
                  <div key={w.topicId} className="mastery-row">
                    <span style={{ fontWeight: 600 }}>{t.title}</span>
                    <span className="progress-track" style={{ height: 8 }}>
                      <span className="progress-fill" style={{ width: `${Math.round(w.probability * 100)}%`, display: "block", background: "var(--error)" }} />
                    </span>
                    <span className="mono small" style={{ textAlign: "right" }}>
                      {Math.round(w.probability * 100)}% · {MASTERY_LABEL[w.level]}
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </section>

        <section className="card" aria-label="Awards">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 10 }}>Awards</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
            {awards.map((a) => (
              <div
                key={a.id}
                style={{
                  border: "1px solid var(--rule)", borderRadius: 14, padding: "12px 14px",
                  opacity: a.earned ? 1 : 0.45,
                  background: a.earned ? "var(--primary-tint, #DDEEE8)" : "transparent",
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 15 }}>{a.earned ? "★ " : ""}{a.label}</div>
                <div className="small" style={{ marginTop: 3 }}>{a.detail}</div>
                <div className="small" style={{ marginTop: 6, fontWeight: 700, color: a.earned ? "var(--primary)" : undefined }}>
                  {a.earned ? "Earned" : "Locked"}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card" aria-label="Ontario syllabus coverage">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Ontario syllabus coverage</h2>
          <p className="small" style={{ marginBottom: 10 }}>Exam-ready topics per grade (80 percent or better on 4+ recent questions), across all six subjects.</p>
          {progress.placement && (
            <div style={{ marginBottom: 12 }}>
              <p className="small" style={{ fontWeight: 700, marginBottom: 6 }}>
                Latest placement — Grade {progress.placement.grade} · {progress.placement.date} · {progress.placement.correct}/{progress.placement.answered} correct
              </p>
              <div className="chip-row">
                {SUBJECTS.filter((s) => progress.placement!.accuracyBySubject[s.id] !== undefined).map((s) => (
                  <span key={s.id} className="chip" style={{ cursor: "default" }}>
                    {s.name} {Math.round(progress.placement!.accuracyBySubject[s.id]! * 100)}%
                  </span>
                ))}
              </div>
            </div>
          )}
          {ONTARIO_GRADES.map((g) => {
            const all = topicsForGrade(g);
            const done = all.filter((t) => progress.topicsMastered.includes(t.id)).length;
            const pct = all.length ? Math.round((done / all.length) * 100) : 0;
            return (
              <div key={g} className="mastery-row">
                <span style={{ fontWeight: 600 }}>Grade {g}</span>
                <span className="progress-track" style={{ height: 8 }}>
                  <span className="progress-fill" style={{ width: `${pct}%`, display: "block" }} />
                </span>
                <span className="mono small" style={{ textAlign: "right" }}>{done}/{all.length} · {pct}%</span>
              </div>
            );
          })}
        </section>

        <section className="card" aria-label="Activity">
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Last 7 days — quiz answers</h2>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 120, paddingTop: 8 }} role="img" aria-label="Quiz answers per day for the last 7 days">
            {last7.map((d) => (
              <div key={d.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <span className="mono small">{d.n || ""}</span>
                <div style={{ width: "100%", height: 76, display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${(d.n / max7) * 100}%`, minHeight: d.n ? 4 : 0, background: "var(--primary)", borderRadius: "6px 6px 0 0", opacity: d.date === today ? 1 : 0.65 }} />
                </div>
                <span className="mono" style={{ fontSize: 11, color: "var(--ink-2)" }}>{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
          <p className="small">{last7.reduce((a, d) => a + d.n, 0)} questions answered this week · {last7.reduce((a, d) => a + d.correct, 0)} correct</p>

          <hr className="rule" />
          <h2 className="h2" style={{ fontSize: 19, marginBottom: 4 }}>Last 12 weeks</h2>
          <p className="small" style={{ marginBottom: 10 }}>Each square is a day you studied. Small squares, real habit.</p>
          <div className="heatmap" role="img" aria-label={`Studied on ${heat.filter((h) => h.studied).length} of the last ${heat.length} days`}>
            {heat.map((h) => (
              <span key={h.date} className={`heat-cell ${h.studied ? "on" : ""}`} title={h.date} />
            ))}
          </div>
          <p className="small" style={{ marginTop: 8 }}>{progress.studyDates.length} study day{progress.studyDates.length === 1 ? "" : "s"} all time · {progress.totalReviews} flashcard reviews</p>
        </section>
      </div>
    </div>
  );
}
