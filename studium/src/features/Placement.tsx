import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useStudium } from "../store";
import { ONTARIO_GRADES, SUBJECTS, questionsForTopic, topicsForGrade } from "../data/curriculum";
import { todayDateOnly } from "../lib/dates";
import {
  buildPlacementPlan, orderedPlacementSlots, readinessBand, resolveFirstItem, resolveSecondItem,
  weakestSubject, weightedAccuracy,
  type PlacementItem, type PlacementSubjectPlan,
} from "../lib/placement";
import { profileGrade } from "../types";
import { focusedTopicsForProfile, hasProfileFocus, testSubjectsForProfile } from "../lib/personalization";
import { orderPathTopics, topicUnlocked } from "../lib/path";
import type { NavOpts, Topic, ViewName } from "../types";
import { IconArrow, IconCheck, IconTarget } from "../components/icons";

/**
 * Placement Check — an IXL-style adaptive diagnostic in Studium's brand.
 * 2 questions per tested subject (each on a DIFFERENT sampled topic — see
 * lib/placement): item A is difficulty 2, item B adapts +1/-1 from item A's
 * result. No explanations or solutions are revealed mid-test, so item A
 * cannot teach item B's topic. Scoring is difficulty-weighted, results
 * estimate readiness per subject and pick a sensible first lesson — answers
 * here never touch quiz mastery.
 */

/** Visually-hidden inline styles for screen-reader-only announcements
 *  (Placement does not import study-tools.css, so no shared sr-only class). */
const SR_ONLY: CSSProperties = {
  position: "absolute", width: 1, height: 1, padding: 0, margin: -1,
  overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0,
};

/** Spoken equivalent of the numeric difficulty band (no visible label exists). */
const DIFFICULTY_WORDS: Record<number, string> = {
  1: "Easier question",
  2: "Standard question",
  3: "Harder question",
};

interface AnsweredItem {
  difficulty: number;
  correct: boolean;
}

const shuffle = (arr: string[]): string[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

export function PlacementView({ go }: { go: (v: ViewName, opts?: NavOpts) => void }) {
  const profile = useStudium((s) => s.profile);
  const masteredList = useStudium((s) => s.progress.topicsMastered);
  const setPlacement = useStudium((s) => s.setPlacement);

  const [phase, setPhase] = useState<"intro" | "quiz" | "result">("intro");
  const [grade, setGrade] = useState(() => profileGrade(profile));
  const [plans, setPlans] = useState<PlacementSubjectPlan[]>([]);
  const [answeredItems, setAnsweredItems] = useState<Record<string, AnsweredItem[]>>({});
  const [current, setCurrent] = useState<PlacementItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [numeric, setNumeric] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean } | null>(null);

  const promptRef = useRef<HTMLHeadingElement>(null);

  // Round-robin presentation slots (all item As, then all item Bs) and the
  // plans keyed by subject for resolving the next item.
  const slots = useMemo(() => orderedPlacementSlots(plans), [plans]);
  const planBySubject = useMemo(
    () => new Map(plans.map((p) => [p.subjectId, p])),
    [plans],
  );
  const answeredTotal = Object.values(answeredItems).reduce((n, items) => n + items.length, 0);
  const totalItems = slots.length;

  // A11y focus management: land keyboard/SR users on the new question prompt
  // whenever the question changes (the Next button unmounts with feedback).
  useEffect(() => {
    if (phase === "quiz") promptRef.current?.focus();
  }, [phase, current?.question.id]);

  const options = useMemo(
    () => (current?.question.type === "mcq" && current.question.options ? shuffle(current.question.options) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current?.question.id],
  );

  const testSubjects = testSubjectsForProfile(profile);
  const focused = hasProfileFocus(profile);

  const begin = () => {
    // SUBJECTS order in, SUBJECTS order out: the sampler preserves
    // first-appearance subject order, so plans (and the round-robin slots
    // derived from them) follow presentation order. Sampling uses
    // Math.random, so retakes draw fresh topics/questions.
    // Scoped to the student's own setup: a Mathematics-only student is tested
    // on their exact course (e.g. MPM2D), never history/science/other streams.
    const topics = focused && grade === profileGrade(profile)
      ? focusedTopicsForProfile(profile)
      : testSubjects.flatMap((id) => topicsForGrade(grade, [id]));
    const newPlans = buildPlacementPlan(topics, questionsForTopic);
    setPlans(newPlans);
    setAnsweredItems({});
    setCurrentIndex(0);
    setPicked(null); setNumeric(""); setFeedback(null);
    const firstPlan = newPlans[0];
    setCurrent(firstPlan ? resolveFirstItem(firstPlan) : null);
    setPhase("quiz");
  };

  const isCorrect = (): boolean => {
    if (!current) return false;
    const ans = current.question.answer.trim();
    if (current.question.type === "numeric") {
      const a = Number(ans.replace(/,/g, ""));
      const b = Number(picked?.replace(/,/g, "") ?? numeric.replace(/,/g, ""));
      if (Number.isFinite(a) && Number.isFinite(b)) return Math.abs(a - b) < 0.01;
    }
    return (picked ?? numeric).trim().toLowerCase() === ans.toLowerCase();
  };

  const check = () => {
    if (!current || feedback) return;
    const correct = isCorrect();
    // Record the ACTUAL question difficulty for weighted scoring. Only the
    // neutral verdict is shown — no answer, explanation or solution — so
    // this item cannot teach a later item's topic.
    setAnsweredItems((prev) => ({
      ...prev,
      [current.subjectId]: [
        ...(prev[current.subjectId] ?? []),
        { difficulty: current.question.difficulty, correct },
      ],
    }));
    setFeedback({ correct });
  };

  const finish = () => {
    const accuracyBySubject: Record<string, number> = {};
    let correctTotal = 0;
    let total = 0;
    for (const [sid, items] of Object.entries(answeredItems)) {
      if (!items.length) continue;
      // Stored accuracy is the difficulty-weighted accuracy (same
      // PlacementResult shape as before — consumers read 0..1 per subject).
      accuracyBySubject[sid] = weightedAccuracy(items);
      total += items.length;
      correctTotal += items.filter((i) => i.correct).length;
    }
    setPlacement({
      date: todayDateOnly(), grade, accuracyBySubject,
      answered: total, correct: correctTotal,
    });
    setPhase("result");
  };

  const next = () => {
    let idx = currentIndex + 1;
    while (idx < slots.length) {
      const slot = slots[idx]!;
      const plan = planBySubject.get(slot.subjectId);
      if (plan) {
        // Item B resolves only now — item A for this subject was answered in
        // the first round-robin pass, so its correctness drives the
        // adaptive difficulty of the OTHER sampled topic.
        const item = slot.slot === "A"
          ? resolveFirstItem(plan)
          : resolveSecondItem(plan, answeredItems[slot.subjectId]?.[0]?.correct ?? false);
        if (item) {
          setCurrent(item);
          setCurrentIndex(idx);
          setPicked(null); setNumeric(""); setFeedback(null);
          return;
        }
      }
      idx += 1;
    }
    finish();
  };

  const restart = () => { setPhase("intro"); setCurrent(null); setFeedback(null); };

  const resultStats = useMemo(() => {
    if (phase !== "result") return null;
    const mastered = new Set(masteredList);
    const accuracies: Record<string, number> = {};
    for (const [sid, items] of Object.entries(answeredItems)) {
      if (items.length) accuracies[sid] = weightedAccuracy(items);
    }
    // Weakest subject (lowest weighted accuracy; SUBJECTS order breaks ties)
    // drives the recommended first lesson.
    const weakest = weakestSubject(accuracies);
    const weakestAcc = weakest ? accuracies[weakest]! : Infinity;
    const weakestPlan = weakest ? plans.find((p) => p.subjectId === weakest) : undefined;
    // First sampled topic of the weakest subject, skipping mastered ones
    // (the original recommendation rule, sourced from the sampled plan).
    const sampled: Topic[] = weakestPlan
      ? [weakestPlan.topicA, ...(weakestPlan.topicB ? [weakestPlan.topicB] : [])]
      : [];
    // Prerequisite-safe first lesson: first UNLOCKED topic (prereqs mastered
    // or no prereqs in this course set) in the weakest subject's path order.
    // (The old rule sent zero-scorers straight to a sampled maths topic whose
    // prerequisites they had not met, 83-100% of the time.)
    const weakestTopics = weakest
      ? (focused ? focusedTopicsForProfile(profile) : topicsForGrade(grade, [weakest])).filter((t) => t.subjectId === weakest)
      : [];
    const weakestIds = new Set(weakestTopics.map((t) => t.id));
    const firstLesson =
      orderPathTopics(weakestTopics).find((t) => !mastered.has(t.id) && topicUnlocked(t, weakestIds, mastered)) ??
      sampled.find((t) => !mastered.has(t.id)) ??
      sampled[0];
    const totalAnswered = Object.values(answeredItems).reduce((n, items) => n + items.length, 0);
    const totalCorrect = Object.values(answeredItems)
      .reduce((n, items) => n + items.filter((i) => i.correct).length, 0);
    return { weakest, weakestAcc, firstLesson, totalAnswered, totalCorrect };
  }, [phase, answeredItems, plans, masteredList, focused, profile, grade]);

  if (phase === "intro") {
    return (
      <div style={{ maxWidth: 680 }}>
        <p className="eyebrow">Placement Check</p>
        <h1 className="h1" style={{ marginTop: 6 }}>Find your starting point</h1>
        <p className="lead" style={{ marginTop: 8 }}>
          {focused ? (
            <>
              A quick adaptive check on your own courses —{" "}
              <strong>
                {profile.focusedCourses?.length
                  ? profile.focusedCourses.join(", ")
                  : testSubjects.map((id) => SUBJECTS.find((s) => s.id === id)?.name ?? id).join(", ")}
              </strong>
              {" "}— and nothing else. Get one right and the next gets harder; miss one and it eases
              off. We'll estimate how ready you are and point your path at the right first lesson.
              Nothing here counts toward mastery.
            </>
          ) : (
            <>
              Twelve quick questions across your six subjects. Get one right and the next gets harder;
              miss one and it eases off — just like a real placement. We'll estimate how ready you are
              in each subject and point your path at the right first lesson. Nothing here counts toward
              mastery.
            </>
          )}
        </p>
        <div className="field" style={{ marginTop: 20 }}>
          <label htmlFor="placement-grade">Grade to check</label>
          <select id="placement-grade" className="input" value={grade} onChange={(e) => setGrade(Number(e.target.value))} style={{ maxWidth: 260 }}>
            {ONTARIO_GRADES.map((g) => <option key={g} value={g}>Grade {g} — Ontario</option>)}
          </select>
        </div>
        <button className="btn" onClick={begin} style={{ marginTop: 6 }}>
          <IconTarget /> Begin placement
        </button>
      </div>
    );
  }

  if (phase === "result" && resultStats) {
    return (
      <div style={{ maxWidth: 680 }}>
        <p className="eyebrow">Placement results</p>
        <h1 className="h1" style={{ marginTop: 6 }}>Your starting map is ready</h1>
        <p className="lead" style={{ marginTop: 8 }}>
          Placement questions adapt, so an early miss is normal — it just steers the next
          question. These percentages are starting estimates, not a grade, and nothing here
          counts toward mastery.
        </p>
        <section className="card" style={{ marginTop: 18 }} aria-label="Readiness by subject">
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {SUBJECTS.filter((s) => answeredItems[s.id]?.length).map((s) => {
              const acc = weightedAccuracy(answeredItems[s.id]!);
              const pct = Math.round(acc * 100);
              const label = readinessBand(acc);
              return (
                <li key={s.id} className="mastery-row">
                  <span style={{ fontWeight: 600 }}>{s.name}</span>
                  <span className="progress-track" style={{ height: 8 }} aria-hidden="true">
                    <span className="progress-fill" style={{ width: `${pct}%`, display: "block", background: s.color }} />
                  </span>
                  <span className="mono small" style={{ textAlign: "right" }}>{pct}% · {label}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
          {resultStats.firstLesson && (
            <button className="btn" onClick={() => go("lesson", { topicId: resultStats.firstLesson!.id })}>
              Start first lesson: {resultStats.firstLesson.title} <IconArrow />
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => go("planner")}>Build my study plan</button>
          <button className="btn btn-ghost btn-sm" onClick={restart}>Retake</button>
        </div>
      </div>
    );
  }

  // Quiz phase
  if (!current) {
    return (
      <div>
        <p className="lead">Wrapping up…</p>
        <button className="btn" style={{ marginTop: 12 }} onClick={() => finish()}>See results</button>
      </div>
    );
  }
  const subject = SUBJECTS.find((s) => s.id === current.subjectId);
  return (
    <div style={{ maxWidth: 680 }}>
      <p className="eyebrow" aria-live="polite">Placement · Question {Math.min(answeredTotal + 1, totalItems)} of {totalItems}</p>
      <span aria-live="polite" aria-atomic="true" style={SR_ONLY}>
        {current.topic.title}, {DIFFICULTY_WORDS[current.question.difficulty] ?? "Question"}
      </span>
      <div className="progress-track" style={{ marginTop: 8, height: 8 }}>
        <div className="progress-fill" style={{ width: `${Math.min(100, (answeredTotal / Math.max(1, totalItems)) * 100)}%`, background: "var(--primary)" }} />
      </div>
      <section className="card" style={{ marginTop: 16 }} aria-label="Placement question">
        <span className="kind-tag" style={{ background: subject?.tint, color: "var(--ink)" }}>{subject?.name}</span>
        <span className="kind-tag" style={{ marginLeft: 8 }}>{current.topic.title}</span>
        <h2 ref={promptRef} tabIndex={-1} style={{ fontSize: 20, lineHeight: 1.4, marginTop: 12 }}>{current.question.prompt}</h2>

        {current.question.type === "mcq" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }} role="radiogroup" aria-label="Answers">
            {options.map((opt) => (
              <button
                key={opt}
                role="radio"
                aria-checked={picked === opt}
                disabled={feedback !== null}
                className={`btn btn-secondary ${picked === opt ? "" : ""}`}
                style={{ justifyContent: "flex-start", textAlign: "left", ...(picked === opt ? { borderColor: "var(--primary)", color: "var(--primary)", fontWeight: 700 } : {}) }}
                onClick={() => setPicked(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <div className="field" style={{ marginTop: 16 }}>
            <label htmlFor="placement-numeric">Your answer</label>
            <input
              id="placement-numeric" className="input" inputMode="decimal"
              value={numeric} disabled={feedback !== null}
              onChange={(e) => setNumeric(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !feedback) check(); }}
              placeholder="Type a number"
            />
          </div>
        )}

        {!feedback && (
          <button className="btn" style={{ marginTop: 18 }} onClick={check} disabled={current.question.type === "mcq" ? !picked : numeric.trim() === ""}>
            Check answer
          </button>
        )}

        {feedback && (
          <div style={{ marginTop: 18 }} aria-live="polite">
            <p style={{ fontWeight: 800, fontSize: 17, color: feedback.correct ? "var(--primary)" : "var(--error)" }}>
              {feedback.correct ? "Correct — nice." : "Not quite."}
            </p>
            <div style={{ marginTop: 18 }}>
              <button className="btn" onClick={next}>
                {currentIndex >= slots.length - 1 ? "See my results" : "Next question"} <IconArrow />
              </button>
            </div>
          </div>
        )}
      </section>
      <p className="small" style={{ marginTop: 10, display: "flex", gap: 6, alignItems: "center" }}>
        <IconCheck /> Difficulty adapts after every answer. This check never changes your mastery.
      </p>
    </div>
  );
}
