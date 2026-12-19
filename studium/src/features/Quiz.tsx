import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import "./study-tools.css";
import { SUBJECTS, TOPICS } from "../data/curriculum";
import type { Question } from "../types";
import { useStudium } from "../store";
import {
  courseShortLabel, focusedTopicsForProfile, hasProfileFocus, questionPoolForProfile, testSubjectsForProfile,
} from "../lib/personalization";
import {
  DIFFICULTY_LABEL, cloneLearnerModel, recordOutcome, selectNextQuestion,
  topicMap, type LearnerModelState,
} from "../lib/learner-model";
import { QuestionVisual } from "./QuestionVisual";
import { QuestionFigure } from "./QuestionFigure";
import { figureForQuestion, hintsForTopic } from "../lib/practice";

type Phase = "setup" | "playing" | "results";

interface QuizResult {
  question: Question;
  correct: boolean;
  hintsUsed: number;
}

const SESSION_LENGTH = 8;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function formatTimer(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// (Question pools are scoped per student via questionPoolForProfile in
// lib/personalization — a Mathematics-only setup never draws history/science.)

export function Quiz(props: {
  onAttempt: (q: Question, correct: boolean, meta?: { latencyMs?: number; assisted?: boolean }) => void;
  initialSubjectId?: string;
  initialTopicId?: string;
}) {
  const { onAttempt } = props;
  const profile = useStudium((s) => s.profile);
  const learnerModel = useStudium((s) => s.learnerModel);
  const attempts = useStudium((s) => s.attempts);
  const hasFocus = hasProfileFocus(profile);
  const testSubjects = testSubjectsForProfile(profile);
  const [subjectId, setSubjectId] = useState(() => {
    const initial = props.initialSubjectId ?? "";
    // Honor a deliberate per-topic deep link; a subject-wide deep link outside
    // the student's own courses falls back to a mixed quiz of THEIR courses.
    if (props.initialTopicId || !initial || !hasFocus || testSubjects.includes(initial)) return initial;
    return "";
  });
  const [topicId, setTopicId] = useState(props.initialTopicId ?? "");
  const [phase, setPhase] = useState<Phase>("setup");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [numericInput, setNumericInput] = useState("");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showReplay, setShowReplay] = useState(false);
  const [reviewOpenId, setReviewOpenId] = useState<string | null>(null);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [sessionLength, setSessionLength] = useState(SESSION_LENGTH);
  // Adaptive session state: the pool and a working copy of the learner model
  // live in refs so the NEXT question is chosen from the student's updated
  // performance after every answer (not pre-shuffled at the start).
  const poolRef = useRef<Question[]>([]);
  const workingModelRef = useRef<LearnerModelState>(cloneLearnerModel(learnerModel));

  const answeredRef = useRef(false);
  const advancedForRef = useRef(-1);
  const questionStartRef = useRef(0);
  const promptRef = useRef<HTMLParagraphElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const current: Question | null = questions[index] ?? null;

  const setupPoolCount = questionPoolForProfile(profile, subjectId, topicId).length;
  const focusedTopicIds = useMemo(
    () => new Set(focusedTopicsForProfile(profile).map((t) => t.id)),
    [profile],
  );
  const topicsById = useMemo(() => topicMap(TOPICS), []);
  const seenQuestionIds = useMemo(() => {
    const m = new Map<string, number>();
    attempts.forEach((a, i) => m.set(a.questionId, i));
    return m;
  }, [attempts]);
  const subjectOptions = SUBJECTS.filter((s) => testSubjects.includes(s.id) || s.id === subjectId);
  const topicOptions = TOPICS.filter(
    (t) =>
      (subjectId === "" || t.subjectId === subjectId) &&
      (!hasFocus || focusedTopicIds.has(t.id) || t.id === topicId),
  );

  // MCQ options shuffled once per question.
  const options = useMemo<string[]>(() => {
    if (!current || current.type !== "mcq") return [];
    const base =
      current.options && current.options.length > 0
        ? [...current.options]
        : [current.answer];
    const withAnswer = base.includes(current.answer)
      ? base
      : [...base, current.answer];
    return shuffle(withAnswer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, index, questions]);

  // Per-question elapsed timer, timestamp-based. The zero reset is a
  // render-phase adjust keyed by phase+index; the effect only owns the
  // interval + start timestamp.
  const timerKey = `${phase}:${index}`;
  const [prevTimerKey, setPrevTimerKey] = useState(timerKey);
  if (timerKey !== prevTimerKey) {
    setPrevTimerKey(timerKey);
    setElapsedMs(0);
  }
  useEffect(() => {
    if (phase !== "playing") return;
    questionStartRef.current = Date.now();
    const id = window.setInterval(() => {
      if (answeredRef.current) return; // freeze the clock once answered
      setElapsedMs(Date.now() - questionStartRef.current);
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, index]);

  // A11y focus management: when a question appears, land keyboard/SR users
  // on its prompt; once answered, move focus to the feedback region (which
  // is aria-live="polite") so the verdict, explanation and Next control
  // are the next things encountered. The results screen takes focus too.
  useEffect(() => {
    if (phase === "playing" && !answered) promptRef.current?.focus();
  }, [phase, index, answered]);
  useEffect(() => {
    if (phase === "playing" && answered) feedbackRef.current?.focus();
  }, [phase, index, answered]);
  useEffect(() => {
    if (phase === "results") resultsRef.current?.focus();
  }, [phase]);

  const startQuiz = (forSubjectId: string, forTopicId: string) => {
    const pool = questionPoolForProfile(profile, forSubjectId, forTopicId);
    if (pool.length === 0) return;
    poolRef.current = pool;
    workingModelRef.current = cloneLearnerModel(learnerModel);
    setSessionLength(Math.min(SESSION_LENGTH, pool.length));
    const first = selectNextQuestion(pool, workingModelRef.current, {
      topicsById, seenQuestionIds,
    });
    setQuestions(first ? [first] : [...pool]);
    setResults([]);
    setIndex(0);
    setAnswered(false);
    setSelectedOption(null);
    setNumericInput("");
    setHintsUsed(0);
    setShowReplay(false);
    answeredRef.current = false;
    advancedForRef.current = -1;
    questionStartRef.current = Date.now();
    setElapsedMs(0);
    setPhase("playing");
  };

  const lockAnswer = (question: Question, correct: boolean, option: string | null) => {
    answeredRef.current = true;
    setAnswered(true);
    setSelectedOption(option);
    setResults((prev) => [...prev, { question, correct, hintsUsed }]);
    const latencyMs = questionStartRef.current ? Date.now() - questionStartRef.current : undefined;
    // Update the working model immediately so the next pick adapts this session.
    recordOutcome(workingModelRef.current, {
      topicId: question.topicId, subjectId: question.subjectId,
      difficulty: question.difficulty, correct, questionId: question.id, latencyMs,
    });
    onAttempt(question, correct, { latencyMs, assisted: hintsUsed > 0 });
  };

  const answerMcq = (option: string) => {
    if (answeredRef.current || !current) return;
    lockAnswer(current, option === current.answer, option);
  };

  const checkNumeric = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (answeredRef.current || !current) return;
    const trimmed = numericInput.trim();
    if (!trimmed) return; // an empty answer shouldn't burn the question
    const value = Number(trimmed);
    const expected = Number(current.answer);
    const tolerance = Math.max(0.01, Math.abs(expected) * 0.001);
    const correct =
      Number.isFinite(value) &&
      Number.isFinite(expected) &&
      Math.abs(value - expected) <= tolerance;
    lockAnswer(current, correct, null);
  };

  const handleNext = () => {
    if (!answeredRef.current || !current) return;
    if (advancedForRef.current === index) return;
    advancedForRef.current = index;
    if (index + 1 >= sessionLength) {
      setPhase("results");
      return;
    }
    // Adaptive next pick: from the working model updated with this session's
    // answers, excluding what was already served, spreading topics, and with
    // trailing streaks easing/stretching the difficulty.
    let streakRight = 0;
    for (let i = results.length - 1; i >= 0; i--) {
      if (results[i]!.correct) streakRight += 1; else break;
    }
    let streakWrong = 0;
    for (let i = results.length - 1; i >= 0; i--) {
      if (!results[i]!.correct) streakWrong += 1; else break;
    }
    const next = selectNextQuestion(poolRef.current, workingModelRef.current, {
      topicsById,
      seenQuestionIds,
      excludeQuestionIds: new Set(questions.map((q) => q.id)),
      lastTopicId: current.topicId,
      sessionStreakCorrect: streakRight,
      sessionStreakWrong: streakWrong,
    });
    if (next) setQuestions((prev) => [...prev, next]);
    setIndex((i) => i + 1);
    setAnswered(false);
    answeredRef.current = false;
    setSelectedOption(null);
    setNumericInput("");
    setHintsUsed(0);
    setShowReplay(false);
  };

  // Keyboard: Enter = next once answered, Enter = check on a numeric question.
  // Enter on a focused button is left to the button's native activation so
  // answers/next can never double-fire (refs above are a second guard).
  // Practice v2: A–D / 1–4 answer an MCQ from anywhere except form fields;
  // Arrow keys move focus between options (radiogroup pattern).
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (phase !== "playing" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const inField = !!target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (!answeredRef.current && current?.type === "mcq" && !inField) {
        const letterIdx = "abcd".indexOf(e.key.toLowerCase());
        const digitIdx = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
        const pick = letterIdx >= 0 ? letterIdx : digitIdx;
        if (pick >= 0 && options[pick] !== undefined) {
          e.preventDefault();
          answerMcq(options[pick]!);
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const btns = [...document.querySelectorAll<HTMLButtonElement>(".st-option")];
          if (btns.length) {
            e.preventDefault();
            const cur = btns.indexOf(document.activeElement as HTMLButtonElement);
            const nextIdx = e.key === "ArrowDown"
              ? (cur < 0 ? 0 : Math.min(btns.length - 1, cur + 1))
              : (cur < 0 ? btns.length - 1 : Math.max(0, cur - 1));
            btns[nextIdx]?.focus();
            return;
          }
        }
      }
      if (e.key !== "Enter") return;
      if (target && target.tagName === "BUTTON") return;
      if (answeredRef.current) {
        e.preventDefault();
        handleNext();
      } else if (current?.type === "numeric") {
        e.preventDefault();
        checkNumeric();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const lastResult = answered ? results[results.length - 1] : undefined;
  const lastCorrect = lastResult?.correct ?? false;

  const subjectName = (id: string) =>
    SUBJECTS.find((s) => s.id === id)?.name ?? id;
  const topicTitle = (id: string) =>
    TOPICS.find((t) => t.id === id)?.title ?? id;

  // Practice v2 derived: question-linked figure, hint ladder, live streak.
  const figure = current ? figureForQuestion(current) : null;
  const currentTopic = current ? TOPICS.find((t) => t.id === current.topicId) : undefined;
  const hints = hintsForTopic(currentTopic);
  let liveStreak = 0;
  for (let i = results.length - 1; i >= 0; i--) {
    if (results[i]!.correct) liveStreak += 1; else break;
  }
  const keypadPress = (key: string) => {
    if (answered) return;
    setNumericInput((prev) => {
      if (key === "⌫") return prev.slice(0, -1);
      if (key === "−") return prev.startsWith("-") ? prev.slice(1) : `-${prev}`;
      if (key === "." && prev.includes(".")) return prev;
      return prev + key;
    });
  };

  const score = results.filter((r) => r.correct).length;
  const total = results.length;
  const pct = total === 0 ? 0 : Math.round((score / total) * 100);

  const breakdown: { topicId: string; correct: number; total: number }[] = [];
  for (const r of results) {
    const existing = breakdown.find((b) => b.topicId === r.question.topicId);
    if (existing) {
      existing.total += 1;
      if (r.correct) existing.correct += 1;
    } else {
      breakdown.push({
        topicId: r.question.topicId,
        correct: r.correct ? 1 : 0,
        total: 1,
      });
    }
  }

  if (phase === "setup") {
    return (
      <section className="st-root st-quiz" aria-label="Quiz setup">
        <div className="st-quiz-setup">
          <h2 className="st-quiz-setup-title">Quick quiz</h2>
          <div className="st-setup-row">
            <div className="st-field">
              <label className="st-field-label" htmlFor="st-quiz-subject">
                Subject
              </label>
              <select
                id="st-quiz-subject"
                className="st-select"
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setTopicId("");
                }}
              >
                <option value="">{hasFocus ? "All my subjects" : "All subjects"}</option>
                {subjectOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="st-field">
              <label className="st-field-label" htmlFor="st-quiz-topic">
                Topic
              </label>
              <select
                id="st-quiz-topic"
                className="st-select"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
              >
                <option value="">All topics</option>
                {topicOptions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <span className="st-setup-length">
              {SESSION_LENGTH} questions
            </span>
            <button
              type="button"
              className="st-btn st-btn-primary"
              disabled={setupPoolCount === 0}
              onClick={() => startQuiz(subjectId, topicId)}
            >
              Start quiz
            </button>
          </div>
          <p className="st-quiz-note">
            Adaptive: each answer updates your learning profile, and the next question is picked for your level on that topic — easier to rebuild after errors, harder after a correct streak.
          </p>
          {hasFocus && (
            <p className="st-quiz-note">
              Quizzes only cover your setup courses
              {profile.focusedCourses?.length
                ? `: ${profile.focusedCourses.map(courseShortLabel).join(", ")}`
                : ` (${testSubjects.map((id) => SUBJECTS.find((s) => s.id === id)?.name ?? id).join(", ")})`}
              . Change them anytime in Settings → Edit my study setup.
            </p>
          )}
          {setupPoolCount === 0 ? (
            <p className="st-quiz-note">
              No questions match this selection yet — try another subject or
              topic.
            </p>
          ) : setupPoolCount < 3 ? (
            <p className="st-quiz-note">
              Only {setupPoolCount}{" "}
              {setupPoolCount === 1 ? "question is" : "questions are"}{" "}
              available for this selection — you&apos;ll get all of{" "}
              {setupPoolCount}.
            </p>
          ) : setupPoolCount < SESSION_LENGTH ? (
            <p className="st-quiz-note">
              {setupPoolCount} questions available — you&apos;ll get all{" "}
              {setupPoolCount}.
            </p>
          ) : (
            <p className="st-quiz-note">
              {setupPoolCount} questions available — you&apos;ll get{" "}
              {SESSION_LENGTH}.
            </p>
          )}
        </div>
      </section>
    );
  }

  if (phase === "results") {
    return (
      <section className="st-root st-quiz" aria-label="Quiz results">
        <div className="st-results" ref={resultsRef} tabIndex={-1}>
          <p className="st-results-score">
            {score}/{total}
          </p>
          <p className="st-results-pct">{pct}% correct</p>
          <p className="st-results-message">
            {pct >= 80
              ? "Exam-ready — excellent work. Keep this momentum going."
              : "Good effort — review those topics with the tutor, then have another go."}
          </p>
          <p className="st-quiz-note">
            Your answers updated your learning profile — the next quiz will start from what you just showed, at your current level per topic.
          </p>
          <div className="st-breakdown">
            {breakdown.map((b) => {
              const barPct =
                b.total === 0 ? 0 : Math.round((b.correct / b.total) * 100);
              return (
                <div key={b.topicId} className="st-breakdown-row">
                  <span className="st-breakdown-topic">
                    {topicTitle(b.topicId)}
                  </span>
                  <span className="st-breakdown-count">
                    {b.correct}/{b.total}
                  </span>
                  <div className="st-mini-bar" aria-hidden="true">
                    <div
                      className="st-mini-bar-fill"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="st-review">
            <h3 className="st-review-title">Review your answers</h3>
            {results.map((r, i) => {
              const open = reviewOpenId === r.question.id;
              return (
                <div key={`${r.question.id}-${i}`} className="st-review-row">
                  <button
                    type="button"
                    className="st-review-toggle"
                    aria-expanded={open}
                    aria-label={`${r.correct ? "Correct" : "Missed"} question ${i + 1}: ${r.question.prompt}`}
                    onClick={() => setReviewOpenId(open ? null : r.question.id)}
                  >
                    <span aria-hidden="true">{r.correct ? "✓" : "✕"}</span>{" "}
                    <span className="st-review-prompt">{r.question.prompt}</span>
                  </button>
                  {open && (
                    <div className="st-review-detail">
                      <p><strong>Answer:</strong> {r.question.answer}</p>
                      <p>{r.question.explanation}</p>
                      {r.hintsUsed > 0 && <p className="st-quiz-note">Hints used: {r.hintsUsed} — next time, try the first hint on your own first.</p>}
                      {figureForQuestion(r.question) && (
                        <QuestionFigure spec={figureForQuestion(r.question)!} revealed />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="st-results-actions">
            {(() => {
              const wrongByTopic = new Map<string, number>();
              for (const r of results) if (!r.correct) wrongByTopic.set(r.question.topicId, (wrongByTopic.get(r.question.topicId) ?? 0) + 1);
              let missedTopicId = "";
              let missedCount = 0;
              for (const [tid, n] of wrongByTopic) if (n > missedCount) { missedTopicId = tid; missedCount = n; }
              const missedTopic = missedTopicId ? TOPICS.find((t) => t.id === missedTopicId) : undefined;
              return missedTopic ? (
                <button
                  type="button"
                  className="st-btn st-btn-primary"
                  onClick={() => { setSubjectId(missedTopic.subjectId); setTopicId(missedTopic.id); startQuiz(missedTopic.subjectId, missedTopic.id); }}
                >
                  Practice {missedTopic.title} again
                </button>
              ) : null;
            })()}
            <button
              type="button"
              className="st-btn st-btn-primary"
              onClick={() => startQuiz(subjectId, topicId)}
            >
              Retry same topic
            </button>
            <button
              type="button"
              className="st-btn st-btn-secondary"
              onClick={() => {
                setPhase("setup");
                setIndex(0);
                setResults([]);
                setAnswered(false);
                answeredRef.current = false;
                setSelectedOption(null);
                setNumericInput("");
              }}
            >
              New quiz
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!current) {
    return (
      <section className="st-root st-quiz" aria-label="Quiz">
        <p className="st-quiz-note">No questions available.</p>
      </section>
    );
  }

  return (
    <section className="st-root st-quiz" aria-label="Quiz">
      <div
        className="st-segmented"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={sessionLength}
        aria-valuenow={index + 1}
        aria-label={`Question ${index + 1} of ${sessionLength}`}
      >
        {Array.from({ length: sessionLength }, (_, i) => i).map((i) => {
          const r = results[i];
          const cls = r
            ? r.correct
              ? "st-seg st-seg-correct"
              : "st-seg st-seg-wrong"
            : i === index
              ? "st-seg st-seg-current"
              : "st-seg";
          return <span key={i} className={cls} />;
        })}
      </div>

      <div className="st-quiz-head">
        <span className="st-eyebrow">
          {subjectName(current.subjectId)} · {topicTitle(current.topicId)} · {DIFFICULTY_LABEL[current.difficulty]}
        </span>
        <span className="st-quiz-timer" role="timer" aria-label="Time on this question">
          {formatTimer(elapsedMs)}
        </span>
        {liveStreak >= 2 && (
          <span className="st-streak" role="status">🔥 {liveStreak} in a row</span>
        )}
      </div>

      <p className="st-quiz-prompt" ref={promptRef} tabIndex={-1}>
        {current.prompt}
      </p>

      {/* Practice v2 grid: question-linked figure + hints (left) beside
          the answer controls (right); visual panel below. On narrow
          screens the columns stack: prompt, figure, then answers. */}
      <div className="st-practice-grid">
        {(figure || (!answered && hints.length > 0)) && (
          <div className="st-practice-left">
            {figure && <QuestionFigure spec={figure} revealed={answered} />}
            {!answered && hints.length > 0 && (
              <div className="st-hints">
                <button
                  type="button"
                  className="st-btn st-btn-secondary"
                  disabled={hintsUsed >= hints.length}
                  aria-expanded={hintsUsed > 0}
                  onClick={() => setHintsUsed((h) => Math.min(hints.length, h + 1))}
                >
                  {hintsUsed === 0 ? "Show a hint" : hintsUsed >= hints.length ? `Hints shown (${hintsUsed} of ${hints.length})` : "Show another hint"}
                </button>
                {hintsUsed > 0 && (
                  <ol className="st-hints-list" aria-live="polite">
                    {hints.slice(0, hintsUsed).map((hint) => <li key={hint}>{hint}</li>)}
                  </ol>
                )}
                <p className="st-hints-note">Hints guide your thinking — they are recorded: a hinted correct answer does not count toward Exam-ready.</p>
              </div>
            )}
          </div>
        )}
        <div className="st-practice-right">
      {current.type === "mcq" ? (
        <div className="st-options" role="radiogroup" aria-label="Answer options">
          {options.map((option, i) => {
            const isCorrectOption = answered && option === current.answer;
            const isWrongPick =
              answered && !lastCorrect && option === selectedOption;
            const cls = isCorrectOption
              ? "st-option st-option-correct"
              : isWrongPick
                ? "st-option st-option-wrong"
                : "st-option";
            return (
              <button
                key={`${option}-${i}`}
                type="button"
                role="radio"
                aria-checked={selectedOption === option}
                className={cls}
                disabled={answered}
                onClick={() => answerMcq(option)}
                aria-label={`Option ${String.fromCharCode(65 + i)}: ${option}`}
              >
                <span className="st-option-letter" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{option}</span>
                {isCorrectOption ? (
                  <span className="st-option-mark" aria-hidden="true">
                    ✓
                  </span>
                ) : null}
                {isWrongPick ? (
                  <span className="st-option-mark" aria-hidden="true">
                    ✕
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : (
        <form
          className="st-numeric-row"
          onSubmit={(e) => checkNumeric(e)}
          noValidate
        >
          <label className="st-sr-only" htmlFor="st-quiz-numeric">
            Your answer
          </label>
          <input
            id="st-quiz-numeric"
            className="st-input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={numericInput}
            disabled={answered}
            onChange={(e) => setNumericInput(e.target.value)}
            placeholder="Type your answer"
            aria-label="Your answer"
          />
          <button
            type="submit"
            className="st-btn st-btn-primary"
            disabled={answered || !numericInput.trim()}
          >
            Check
          </button>
        </form>
      )}
        </div>
      </div>

      {/* Numeric keypad lives under the answer row (rendered only for
          numeric questions, below the grid on wide screens). */}
      {current.type === "numeric" && !answered && (
        <div className="st-keypad" role="group" aria-label="Number keypad">
          {["7", "8", "9", "4", "5", "6", "1", "2", "3", ".", "0", "−", "⌫"].map((k) => (
            <button
              key={k}
              type="button"
              className="st-keypad-key"
              aria-label={k === "⌫" ? "Backspace" : k === "−" ? "Minus" : `Keypad ${k}`}
              onClick={() => keypadPress(k)}
            >
              {k}
            </button>
          ))}
        </div>
      )}

      {/* Topic visual panel, keyed by question so its panel/badge/widget
          state resets per question. Renders null for non-mathematics.
          Completion here never answers/scores. Hidden once answered;
          missed questions get a replay toggle inside the feedback. */}
      {!answered && <QuestionVisual key={current.id} question={current} />}

      {answered ? (
        <div className="st-feedback" ref={feedbackRef} tabIndex={-1} aria-live="polite">
          <p
            className={
              lastCorrect
                ? "st-feedback-verdict st-feedback-verdict-correct"
                : "st-feedback-verdict st-feedback-verdict-wrong"
            }
          >
            {lastCorrect
              ? "Correct — nice work."
              : current.type === "numeric"
                ? `Not quite — the correct answer is ${current.answer}.`
                : "Not quite. The correct answer is highlighted above."}
          </p>
          <p className="st-why">
            <strong>Why:</strong> {current.explanation}
          </p>
          {hintsUsed > 0 && (
            <p className="st-quiz-note">Hints used: {hintsUsed}. Next one, try the first hint on your own first.</p>
          )}
          {!lastCorrect && (
            <>
              <button
                type="button"
                className="st-btn st-btn-secondary"
                aria-expanded={showReplay}
                onClick={() => setShowReplay((v) => !v)}
              >
                {showReplay ? "Hide the visual" : "Revisit the big visual — see why"}
              </button>
              {showReplay && <QuestionVisual key={`${current.id}-replay`} question={current} />}
            </>
          )}
          <button
            type="button"
            className="st-btn st-btn-primary"
            onClick={handleNext}
          >
            Next
          </button>
        </div>
      ) : null}
    </section>
  );
}
