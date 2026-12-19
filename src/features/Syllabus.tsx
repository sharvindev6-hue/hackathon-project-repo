import { useMemo, useState } from "react";
import { useStudium } from "../store";
import {
  ONTARIO_GRADES, SUBJECTS, courseTitle, topicById, topicsForGrade,
} from "../data/curriculum";
import { profileGrade } from "../types";
import type { NavOpts, Topic, ViewName } from "../types";
import { IconArrow, IconCheck } from "../components/icons";

export function SyllabusView({ go }: { go: (v: ViewName, opts?: NavOpts) => void }) {
  const profile = useStudium((s) => s.profile);
  const masteredList = useStudium((s) => s.progress.topicsMastered);
  const [subjectId, setSubjectId] = useState<string>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  // Follow the profile grade (onboarding/Settings) until the student browses
  // elsewhere; a profile-grade change clears the browse override.
  // Render-phase adjust keyed by currentGrade (views stay mounted).
  const currentGrade = profileGrade(profile);
  const [gradeOverride, setGradeOverride] = useState<number | null>(null);
  const [prevCurrentGrade, setPrevCurrentGrade] = useState(currentGrade);
  if (currentGrade !== prevCurrentGrade) {
    setPrevCurrentGrade(currentGrade);
    setGradeOverride(null);
  }
  const grade = gradeOverride ?? currentGrade;

  const mastered = useMemo(() => new Set(masteredList), [masteredList]);
  const subjects = useMemo(() => {
    const ids = subjectId === "all" ? SUBJECTS.map((s) => s.id) : [subjectId];
    return ids
      .map((id) => {
        const subject = SUBJECTS.find((s) => s.id === id)!;
        const topics = topicsForGrade(grade, [id]);
        const units = new Map<string, Topic[]>();
        for (const t of topics) {
          const u = t.unit ?? "Core topics";
          const arr = units.get(u) ?? [];
          arr.push(t);
          units.set(u, arr);
        }
        return { subject, topics, units: [...units.entries()], done: topics.filter((t) => mastered.has(t.id)).length };
      })
      .filter((g) => g.topics.length > 0);
  }, [grade, subjectId, mastered]);

  const gradeTopics = useMemo(() => topicsForGrade(grade), [grade]);
  const gradeDone = gradeTopics.filter((t) => mastered.has(t.id)).length;
  const gradePct = gradeTopics.length ? Math.round((gradeDone / gradeTopics.length) * 100) : 0;

  return (
    <div>
      <p className="eyebrow">Ontario curriculum · Grades 7–12</p>
      <h1 className="h1" style={{ marginTop: 6 }}>The whole syllabus, mapped</h1>
      <p className="lead" style={{ marginTop: 8 }}>
        Every course, unit and topic in one place — with the expectations you should be able to show,
        what to learn before what, and one-tap jumping into the tutor, a quiz, or flashcards.
        Expectations are paraphrased from the Ontario curriculum for study use.
      </p>

      <section className="card" style={{ marginTop: 20 }} aria-label="Syllabus summary">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 10 }}>
          <h2 className="h2" style={{ fontSize: 19 }}>Grade {grade} coverage</h2>
          <span className="mono small">{gradeDone} of {gradeTopics.length} topics exam-ready · {gradePct}%</span>
        </div>
        <div className="progress-track" style={{ marginTop: 10, height: 8 }}>
          <div className="progress-fill" style={{ width: `${gradePct}%`, background: "var(--primary)" }} />
        </div>
        <p className="small" style={{ marginTop: 10 }}>
          A topic becomes exam-ready when you score 80% or better on its quiz (3+ answers). Expand any topic to see exactly what to learn.
        </p>
        <div style={{ marginTop: 12 }}>
          <button className="btn btn-secondary" onClick={() => go("planner")}>
            Turn Grade {grade} into a dated study plan <IconArrow />
          </button>
        </div>
      </section>

      <div className="field" style={{ marginTop: 20 }}>
        <label>Grade</label>
        <div className="chip-row" role="group" aria-label="Grade">
          {ONTARIO_GRADES.map((g) => (
            <button
              key={g}
              className={`chip ${grade === g ? "selected" : ""}`}
              aria-pressed={grade === g}
              onClick={() => { setGradeOverride(g); setExpanded(null); }}
            >
              Grade {g}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label>Subject</label>
        <div className="chip-row" role="group" aria-label="Subject">
          <button className={`chip ${subjectId === "all" ? "selected" : ""}`} aria-pressed={subjectId === "all"} onClick={() => setSubjectId("all")}>
            All subjects
          </button>
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              className={`chip ${subjectId === s.id ? "selected" : ""}`}
              aria-pressed={subjectId === s.id}
              onClick={() => setSubjectId(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {subjects.map(({ subject, topics, units, done }) => {
        const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
        return (
          <section key={subject.id} className="card" style={{ marginTop: 16 }} aria-label={courseTitle(grade, subject.id)}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
              <h2 className="h2" style={{ fontSize: 19 }}>
                <span className="kind-tag" style={{ background: subject.tint, color: "var(--ink)", marginRight: 8 }}>{subject.name}</span>
                {courseTitle(grade, subject.id)}
              </h2>
              <span className="mono small">{done}/{topics.length} mastered · {pct}%</span>
            </div>
            <div className="progress-track" style={{ marginTop: 8, height: 6 }}>
              <div className="progress-fill" style={{ width: `${pct}%`, background: subject.color }} />
            </div>

            {units.map(([unit, unitTopics]) => (
              <div key={unit} style={{ marginTop: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{unit}</h3>
                {unitTopics.map((t) => {
                  const isMastered = mastered.has(t.id);
                  const isOpen = expanded === t.id;
                  const prereqs = (t.prereq ?? []).map((id) => topicById(id)).filter((x) => x !== undefined);
                  return (
                    <div key={t.id} style={{ borderTop: "1px solid var(--rule)", padding: "10px 0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ flex: "1 1 240px", textAlign: "left", justifyContent: "flex-start" }}
                          aria-expanded={isOpen}
                          onClick={() => setExpanded(isOpen ? null : t.id)}
                        >
                          <span style={{ fontWeight: 600 }}>{t.title}</span>
                        </button>
                        <span className="kind-tag">{t.level}</span>
                        {isMastered && (
                          <span className="kind-tag" style={{ background: "var(--primary-tint, #DDEEE8)", color: "var(--primary)" }}>
                            <IconCheck /> Exam-ready
                          </span>
                        )}
                        <span className="small">{(t.outcomes ?? []).length} expectations</span>
                      </div>
                      {isOpen && (
                        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
                          <p style={{ fontSize: 15 }}>{t.definition}</p>
                          {(t.outcomes ?? []).length > 0 && (
                            <div>
                              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>By the end, you should be able to:</h4>
                              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 3 }}>
                                {t.outcomes!.map((o) => <li key={o} style={{ fontSize: 14.5 }}>{o}</li>)}
                              </ul>
                            </div>
                          )}
                          {t.steps.length > 0 && (
                            <div>
                              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>How to work through it</h4>
                              <ol style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 3 }}>
                                {t.steps.map((s) => <li key={s} style={{ fontSize: 14.5 }}>{s}</li>)}
                              </ol>
                            </div>
                          )}
                          {prereqs.length > 0 && (
                            <p className="small">
                              Learn first: {prereqs.map((p) => p.title).join(" · ")}
                            </p>
                          )}
                          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                            <button className="btn btn-sm" onClick={() => go("lesson", { topicId: t.id })}>Start lesson</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => go("tutor", { topicId: t.id })}>Ask tutor</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => go("quiz", { subjectId: t.subjectId, topicId: t.id })}>Practice quiz</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => go("flashcards")}>Review flashcards</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
