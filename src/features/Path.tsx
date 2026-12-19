import { useMemo, useState } from "react";
import { useStudium } from "../store";
import {
  ONTARIO_GRADES, SUBJECTS, courseTitle, topicById, topicsForGrade,
} from "../data/curriculum";
import { todayDateOnly } from "../lib/dates";
import { deriveStreak } from "../lib/stats";
import {
  QUEST_BONUS_XP, allQuestsDone, blockingPrereqs, dailyQuests, leagueForXp, orderPathTopics, topicUnlocked,
} from "../lib/path";
import { profileGrade } from "../types";
import type { NavOpts, Topic, ViewName } from "../types";
import { IconCheck, IconFlame, IconLock, IconPlay, IconTrophy } from "../components/icons";

const OFFSETS = [0, 42, 62, 42, 0, -42, -62, -42];
const CLAIM_KEY = "studium.quests.claimed";

export function QuestCard() {
  const attempts = useStudium((s) => s.attempts);
  const awardBonusXp = useStudium((s) => s.awardBonusXp);
  const today = todayDateOnly();
  const quests = useMemo(() => dailyQuests(attempts, today), [attempts, today]);
  const done = allQuestsDone(quests);
  const [claimed, setClaimed] = useState(() => {
    try { return localStorage.getItem(CLAIM_KEY) === today; } catch { return false; }
  });
  const claim = () => {
    if (!done || claimed) return;
    try { localStorage.setItem(CLAIM_KEY, today); } catch { /* private mode: still award once this visit */ }
    setClaimed(true);
    awardBonusXp(QUEST_BONUS_XP);
  };
  return (
    <section className="card w2-quest-card" aria-label="Daily quests">
      <h2 className="h2" style={{ fontSize: 19, marginBottom: 8 }}>Today's quests</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {quests.map((q) => (
          <div key={q.id} className="w2-quest-row">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 14.5, fontWeight: 600 }}>{q.label}</span>
              <span className="mono small" style={{ color: q.done ? "var(--accent-ink)" : undefined }}>
                {Math.min(q.current, q.goal)}/{q.goal}{q.done ? " ✓" : ""}
              </span>
            </div>
            <div
              className="progress-track w2-quest-bar"
              role="progressbar"
              aria-label={q.label}
              aria-valuemin={0}
              aria-valuemax={q.goal}
              aria-valuenow={Math.min(q.current, q.goal)}
              style={{ marginTop: 5 }}
            >
              <div className={`progress-fill ${q.done ? "w2-quest-fill--done" : "w2-quest-fill--active"}`} style={{ width: `${Math.min(100, (q.current / q.goal) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
      {done && !claimed && (
        <button className="btn" style={{ marginTop: 14, width: "100%", justifyContent: "center" }} onClick={claim}>
          Claim +{QUEST_BONUS_XP} XP bonus
        </button>
      )}
      {claimed && <p className="small" style={{ marginTop: 12, color: "var(--primary)", fontWeight: 600 }}>Bonus claimed — nice work today.</p>}
    </section>
  );
}

function LeagueCard() {
  const progress = useStudium((s) => s.progress);
  const league = leagueForXp(progress.xp);
  return (
    <section className="card" aria-label="XP league">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 className="h2" style={{ fontSize: 19 }}>XP league</h2>
        <span className="mono small">{progress.xp} XP</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
        <span style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 52, height: 52, borderRadius: "50%", background: league.tier.color, color: "#fff",
          borderBottom: "5px solid rgba(0,0,0,.25)",
        }}>
          <span style={{ transform: "scale(1.35)", display: "inline-flex" }}><IconTrophy /></span>
        </span>
        <div>
          <div style={{ fontWeight: 800, fontSize: 17, color: league.tier.color }}>{league.tier.name} League</div>
          <div className="small">
            {league.next ? `${league.xpToNext} XP to ${league.next.name}` : "Top league — you're holding Diamond."}
          </div>
        </div>
      </div>
      {league.next && (
        <div className="progress-track" style={{ marginTop: 12, height: 10 }}>
          <div className="progress-fill" style={{ width: `${Math.round(league.progress * 100)}%`, background: league.tier.color }} />
        </div>
      )}
    </section>
  );
}

export function PathView({ go }: { go: (v: ViewName, opts?: NavOpts) => void }) {
  const profile = useStudium((s) => s.profile);
  const progress = useStudium((s) => s.progress);
  const [lockedHint, setLockedHint] = useState<string | null>(null);
  // Follow the profile grade until the student browses another grade here;
  // a profile-grade change (Settings/onboarding) clears the browse override.
  // Render-phase adjust keyed by currentGrade (views stay mounted).
  const currentGrade = profileGrade(profile);
  const [gradeOverride, setGradeOverride] = useState<number | null>(null);
  const [prevCurrentGrade, setPrevCurrentGrade] = useState(currentGrade);
  if (currentGrade !== prevCurrentGrade) {
    setPrevCurrentGrade(currentGrade);
    setGradeOverride(null);
  }
  const grade = gradeOverride ?? currentGrade;

  const today = todayDateOnly();
  const streak = useMemo(() => deriveStreak(progress.studyDates, today), [progress.studyDates, today]);
  const mastered = useMemo(() => new Set(progress.topicsMastered), [progress.topicsMastered]);
  const gradeTopics = useMemo(() => topicsForGrade(grade), [grade]);
  const gradeIds = useMemo(() => new Set(gradeTopics.map((t) => t.id)), [gradeTopics]);

  const sections = useMemo(() => SUBJECTS.map((subject) => {
    const topics = orderPathTopics(topicsForGrade(grade, [subject.id]));
    return { subject, topics, done: topics.filter((t) => mastered.has(t.id)).length };
  }).filter((s) => s.topics.length > 0), [grade, mastered]);

  const currentTopicId = useMemo(() => {
    for (const section of sections) {
      for (const t of section.topics) {
        if (!mastered.has(t.id) && topicUnlocked(t, gradeIds, mastered)) return t.id;
      }
    }
    return null;
  }, [sections, mastered, gradeIds]);

  const play = (t: Topic) => go("lesson", { topicId: t.id }); // lesson first, questions after

  const renderNode = (t: Topic, index: number, color: string) => {
    const isMastered = mastered.has(t.id);
    const unlocked = topicUnlocked(t, gradeIds, mastered);
    const isCurrent = t.id === currentTopicId;
    const offset = OFFSETS[index % OFFSETS.length]!;
    const blocking = blockingPrereqs(t, gradeIds, mastered)
      .map((id) => topicById(id)?.title)
      .filter((x): x is string => Boolean(x));
    return (
      <div key={t.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 14 }}>
        {isCurrent && (
          <div style={{
            background: "var(--surface)", color: "var(--primary)", border: "2px solid var(--primary)",
            borderRadius: 12, padding: "3px 12px", fontWeight: 800, fontSize: 13, letterSpacing: 1,
            marginBottom: -4, zIndex: 2,
          }}>
            START
          </div>
        )}
        <button
          className={`path-node ${isCurrent ? "path-node-current" : ""} ${unlocked || isMastered ? "w2-path-ring" : ""}`}
          aria-label={isMastered ? `${t.title} — mastered, practice again` : unlocked ? `Start ${t.title}` : `${t.title} — locked`}
          style={{
            ["--w2-sc" as string]: color,
            width: 76, height: 76, borderRadius: "50%", border: 0, cursor: "pointer",
            background: !unlocked && !isMastered ? "#D9DED6" : color,
            color: !unlocked && !isMastered ? "#8A948A" : "#fff",
            borderBottom: "7px solid rgba(0,0,0,.28)",
            transform: `translateX(${offset}px)`,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}
          onClick={() => {
            if (!isMastered && !unlocked) { setLockedHint(t.id); return; }
            setLockedHint(null);
            play(t);
          }}
        >
          <span style={{ transform: "scale(1.6)", display: "inline-flex" }}>
            {isMastered ? <IconCheck /> : !unlocked ? <IconLock /> : isCurrent ? <IconPlay /> : <IconCheck />}
          </span>
        </button>
        <span
          className={`w2-path-label${isCurrent ? " w2-path-label--current" : ""}${isMastered ? " w2-path-label--done" : ""}`}
          style={{
            marginTop: 7, fontSize: 13.5, fontWeight: isCurrent || isMastered ? 700 : 600, textAlign: "left", maxWidth: 210,
            color: isCurrent ? "var(--primary)" : !unlocked && !isMastered ? "var(--ink-2)" : "var(--ink)",
            transform: `translateX(${offset}px)`, lineHeight: 1.25,
          }}
        >
          <span className="w2-path-dot" aria-hidden="true" style={{ background: !unlocked && !isMastered ? "var(--border-strong)" : color }} />
          <span className="w2-path-label-text">{t.title}</span>
        </span>
        {lockedHint === t.id && !isMastered && !unlocked && (
          <span className="small" style={{ marginTop: 4, transform: `translateX(${offset}px)`, textAlign: "center", maxWidth: 240 }}>
            Finish first: {blocking.join(" · ")}
          </span>
        )}
      </div>
    );
  };

  return (
    <div>
      <p className="eyebrow">Learning path · Ontario Grades 7–12</p>
      <h1 className="h1" style={{ marginTop: 6 }}>Your Grade {grade} path</h1>
      <p className="lead" style={{ marginTop: 8 }}>
        One winding trail through your whole grade. Finish a topic's quiz at 80%+ to stamp it,
        unlock the next ones, and clear today's quests for bonus XP.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => go("mathpath")}>Math course routes →</button>
        <button className="btn btn-secondary btn-sm" onClick={() => go("syllabus")}>Full syllabus guidebook →</button>
      </div>

      <div className="field" style={{ marginTop: 18 }}>
        <label>Grade</label>
        <div className="chip-row" role="group" aria-label="Grade">
          {ONTARIO_GRADES.map((g) => (
            <button
              key={g}
              className={`chip ${grade === g ? "selected" : ""}`}
              aria-pressed={grade === g}
              onClick={() => { setGradeOverride(g); setLockedHint(null); }}
            >
              Grade {g}
            </button>
          ))}
        </div>
      </div>

      <div className="path-layout" style={{ marginTop: 22 }}>
        <div>
          {sections.map(({ subject, topics, done }) => (
            <section key={subject.id} aria-label={courseTitle(grade, subject.id)} style={{ marginBottom: 34 }}>
              <div style={{
                background: subject.tint, borderRadius: 16, padding: "14px 18px",
                display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap",
              }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 17 }}>{courseTitle(grade, subject.id)}</div>
                  <div className="small">{done} of {topics.length} topics stamped</div>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => go("syllabus")}>Guidebook</button>
              </div>

              <div style={{ marginTop: 22, display: "flex", flexDirection: "column", alignItems: "center" }}>
                {topics.map((t, i) => renderNode(t, i, subject.color))}
                {/* Unit trophy: mixed quiz for the whole subject */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 6 }}>
                  <button
                    className={`path-node${done === topics.length ? " w2-path-ring" : ""}`}
                    aria-label={`${subject.name} mixed quiz`}
                    style={{
                      ["--w2-sc" as string]: subject.color,
                      width: 76, height: 76, borderRadius: "50%", border: 0, cursor: "pointer",
                      background: done === topics.length ? "#E8A33D" : "#D9DED6",
                      color: done === topics.length ? "#fff" : "#8A948A",
                      borderBottom: "7px solid rgba(0,0,0,.28)",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                    }}
                    onClick={() => go("quiz", { subjectId: subject.id })}
                  >
                    <span style={{ transform: "scale(1.6)", display: "inline-flex" }}><IconTrophy /></span>
                  </button>
                  <span
                    className={`w2-path-label${done === topics.length ? " w2-path-label--done" : ""}`}
                    style={{ marginTop: 7, fontSize: 13.5, fontWeight: done === topics.length ? 700 : 600, maxWidth: 210 }}
                  >
                    <span className="w2-path-dot" aria-hidden="true" style={{ background: done === topics.length ? subject.color : "var(--border-strong)" }} />
                    <span className="w2-path-label-text">{done === topics.length ? "Unit cleared — mixed quiz" : "Mixed quiz"}</span>
                  </span>
                </div>
              </div>
            </section>
          ))}
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="card" aria-label="Streak">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ color: "#E8A33D", transform: "scale(1.7)", display: "inline-flex" }}><IconFlame /></span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 22 }}>{streak.current} day{streak.current === 1 ? "" : "s"} streak</div>
                <div className="small">Show up daily — one rest day is forgiven.</div>
              </div>
            </div>
          </section>
          <QuestCard />
          <LeagueCard />
        </aside>
      </div>
    </div>
  );
}
