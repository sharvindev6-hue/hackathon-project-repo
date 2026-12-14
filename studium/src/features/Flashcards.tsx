import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import "./study-tools.css";
import { SUBJECTS, TOPICS } from "../data/curriculum";
import type { Grade, StudyCard } from "../types";
import { previewLabel } from "../lib/sm2";

type GradeCounts = Record<Grade, number>;

const GRADE_OPTIONS: { grade: Grade; label: string }[] = [
  { grade: "again", label: "Again" },
  { grade: "hard", label: "Hard" },
  { grade: "good", label: "Good" },
  { grade: "easy", label: "Easy" },
];

const EMPTY_COUNTS: GradeCounts = { again: 0, hard: 0, good: 0, easy: 0 };

/** Visually-hidden inline styles for the screen-reader-only live region
 *  (no CSS file changes; mirrors the .st-sr-only pattern). */
const SR_ONLY_STYLE = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

function todayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  );
}

export function Flashcards(props: {
  cards: StudyCard[];
  onReview: (id: string, grade: Grade) => void;
  onDeleteCard?: (id: string) => void;
  onAddCard: (c: {
    front: string;
    back: string;
    subjectId: string;
    topicId: string;
    hint?: string;
  }) => void;
}) {
  const { cards, onReview, onAddCard, onDeleteCard } = props;

  const [sessionNonce, setSessionNonce] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [counts, setCounts] = useState<GradeCounts>({ ...EMPTY_COUNTS });
  const gradedForRef = useRef<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hasGradedRef = useRef(false);

  // Add-card form state.
  const [showAdd, setShowAdd] = useState(false);
  const [formSubjectId, setFormSubjectId] = useState<string>(
    () => SUBJECTS[0]?.id ?? "",
  );
  const [formTopicId, setFormTopicId] = useState<string>(() => {
    const firstSubjectId = SUBJECTS[0]?.id ?? "";
    return TOPICS.find((t) => t.subjectId === firstSubjectId)?.id ?? "";
  });
  const [formFront, setFormFront] = useState("");
  const [formBack, setFormBack] = useState("");
  const [formHint, setFormHint] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const today = todayLocalISO();
  const eligibleCount = cards.filter(
    (c) => c.dueDate === null || c.dueDate <= today,
  ).length;

  // Session queue: new cards first, then due cards, each group shuffled.
  // Keyed by the session nonce so the snapshot is stable while the parent
  // updates due dates as cards are graded; bump the nonce for a new session.
  const queue = useMemo<StudyCard[]>(() => {
    const eligible = cards.filter(
      (c) => c.dueDate === null || c.dueDate <= todayLocalISO(),
    );
    const fresh = eligible.filter((c) => c.dueDate === null);
    const due = eligible.filter((c) => c.dueDate !== null);
    return [...shuffle(fresh), ...shuffle(due)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionNonce]);

  const reviewedTotal =
    counts.again + counts.hard + counts.good + counts.easy;

  // If cards arrive after mount, start a session from them (only before any
  // card has been seen in this session, so mid-session resets can't happen).
  useEffect(() => {
    if (
      queue.length === 0 &&
      eligibleCount > 0 &&
      index === 0 &&
      reviewedTotal === 0
    ) {
      setSessionNonce((n) => n + 1);
    }
  }, [queue.length, eligibleCount, index, reviewedTotal]);

  const current: StudyCard | null = queue[index] ?? null;
  const done = queue.length > 0 && index >= queue.length;
  const progressPct =
    queue.length === 0
      ? 0
      : Math.round((Math.min(index, queue.length) / queue.length) * 100);

  const subject = current
    ? SUBJECTS.find((s) => s.id === current.subjectId)
    : undefined;
  const topic = current
    ? TOPICS.find((t) => t.id === current.topicId)
    : undefined;

  const toggleFlip = () => {
    setFlipped((f) => !f);
    setShowHint(false);
  };

  const grade = (g: Grade) => {
    if (!current || !flipped) return;
    const guardKey = `${sessionNonce}:${index}:${current.id}`;
    if (gradedForRef.current === guardKey) return;
    gradedForRef.current = guardKey;
    hasGradedRef.current = true;
    onReview(current.id, g);
    setCounts((prev) => ({ ...prev, [g]: prev[g] + 1 }));
    setIndex((i) => i + 1);
    setFlipped(false);
    setShowHint(false);
  };

  const startAgain = () => {
    setSessionNonce((n) => n + 1);
    setIndex(0);
    setCounts({ ...EMPTY_COUNTS });
    setFlipped(false);
    setShowHint(false);
  };

  // Keyboard: Space flips (unless typing or a button already owns Space),
  // 1-4 grade once flipped. Re-subscribed each render with full cleanup.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (e.key === " " || e.code === "Space") {
        const target = e.target as HTMLElement | null;
        if (target && target.tagName === "BUTTON") return;
        if (!current || done) return;
        e.preventDefault();
        toggleFlip();
        return;
      }
      if (!flipped || !current) return;
      const byKey: Record<string, Grade> = {
        "1": "again",
        "2": "hard",
        "3": "good",
        "4": "easy",
      };
      const g = byKey[e.key];
      if (g) {
        e.preventDefault();
        grade(g);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  // A11y focus management: grading resets `flipped`, unmounting the focused
  // grade button and dropping keyboard focus to <body>. Move focus to the
  // next card instead so keyboard/SR users land on the new front.
  useEffect(() => {
    if (hasGradedRef.current) cardRef.current?.focus();
  }, [index]);

  const handleCardKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === "BUTTON") return;
    if (e.key === "Enter") {
      e.preventDefault();
      toggleFlip();
    }
  };

  const formTopics = TOPICS.filter((t) => t.subjectId === formSubjectId);

  const handleSubjectChange = (subjectId: string) => {
    setFormSubjectId(subjectId);
    const first = TOPICS.find((t) => t.subjectId === subjectId);
    setFormTopicId(first?.id ?? "");
  };

  const handleAddSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const front = formFront.trim();
    const back = formBack.trim();
    if (!front || !back || !formSubjectId || !formTopicId) {
      setFormError("Please choose a subject and topic, and add a front and back.");
      setFormSuccess("");
      return;
    }
    onAddCard({
      front,
      back,
      subjectId: formSubjectId,
      topicId: formTopicId,
      hint: formHint.trim() || undefined,
    });
    setFormFront("");
    setFormBack("");
    setFormHint("");
    setFormError("");
    setFormSuccess("Card added — it will appear in a future review session.");
  };

  const addForm = (
    <form className="st-add-form" onSubmit={handleAddSubmit} noValidate>
      <div className="st-field">
        <label className="st-field-label" htmlFor="st-card-subject">
          Subject
        </label>
        <select
          id="st-card-subject"
          className="st-select"
          value={formSubjectId}
          onChange={(e) => handleSubjectChange(e.target.value)}
        >
          {SUBJECTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="st-field">
        <label className="st-field-label" htmlFor="st-card-topic">
          Topic
        </label>
        <select
          id="st-card-topic"
          className="st-select"
          value={formTopicId}
          onChange={(e) => setFormTopicId(e.target.value)}
          disabled={formTopics.length === 0}
        >
          {formTopics.length === 0 ? (
            <option value="">No topics for this subject</option>
          ) : (
            formTopics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))
          )}
        </select>
      </div>
      <div className="st-field st-field-wide">
        <label className="st-field-label" htmlFor="st-card-front">
          Front
        </label>
        <textarea
          id="st-card-front"
          className="st-textarea"
          value={formFront}
          onChange={(e) => setFormFront(e.target.value)}
          placeholder="Question or prompt…"
          rows={2}
        />
      </div>
      <div className="st-field st-field-wide">
        <label className="st-field-label" htmlFor="st-card-back">
          Back
        </label>
        <textarea
          id="st-card-back"
          className="st-textarea"
          value={formBack}
          onChange={(e) => setFormBack(e.target.value)}
          placeholder="Answer…"
          rows={2}
        />
      </div>
      <div className="st-field st-field-wide">
        <label className="st-field-label" htmlFor="st-card-hint">
          Hint (optional)
        </label>
        <input
          id="st-card-hint"
          className="st-input"
          type="text"
          value={formHint}
          onChange={(e) => setFormHint(e.target.value)}
          placeholder="A nudge for when you're stuck"
        />
      </div>
      {formError ? (
        <p className="st-form-error" role="alert">
          {formError}
        </p>
      ) : null}
      {formSuccess ? (
        <p className="st-form-success" role="status">
          {formSuccess}
        </p>
      ) : null}
      <button type="submit" className="st-btn st-btn-primary st-add-submit">
        Add card
      </button>
    </form>
  );

  return (
    <section className="st-root st-flash" aria-label="Flashcards">
      <div className="st-flash-head">
        <span className="st-flash-count">
          Card {queue.length === 0 ? 0 : done ? queue.length : index + 1} /{" "}
          {queue.length}
        </span>
        <div
          className="st-flash-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={queue.length}
          aria-valuenow={Math.min(index, queue.length)}
          aria-label="Session progress"
        >
          <div
            className="st-flash-progress-bar"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span aria-live="polite" aria-atomic="true" style={SR_ONLY_STYLE}>
          Card {queue.length === 0 ? 0 : done ? queue.length : index + 1} of{" "}
          {queue.length}
        </span>
      </div>

      {queue.length === 0 ? (
        <div className="st-panel">
          <h2 className="st-panel-title">Nothing due right now</h2>
          <p className="st-panel-text">
            No new or due cards in your queue. Add a card below, or come back
            when reviews are due.
          </p>
        </div>
      ) : done ? (
        <div className="st-panel">
          <h2 className="st-panel-title">Session complete</h2>
          <p className="st-panel-text">
            You reviewed {reviewedTotal}{" "}
            {reviewedTotal === 1 ? "card" : "cards"} this session.
          </p>
          <div className="st-summary-row">
            {GRADE_OPTIONS.map((o) => (
              <span key={o.grade} className="st-summary-chip">
                {o.label}: {counts[o.grade]}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="st-btn st-btn-primary"
            onClick={startAgain}
          >
            Study again
          </button>
        </div>
      ) : current ? (
        <>
          <div className="st-flash-stage">
            <div
              ref={cardRef}
              className={
                flipped ? "st-flash-card is-flipped" : "st-flash-card"
              }
              role="button"
              tabIndex={0}
              aria-pressed={flipped}
              aria-label={
                flipped
                  ? "Flashcard showing the back. Activate to flip back."
                  : "Flashcard showing the front. Activate to flip."
              }
              onClick={toggleFlip}
              onKeyDown={handleCardKeyDown}
            >
              <div className="st-flash-face st-flash-face-front" aria-hidden={flipped}>
                <div className="st-flash-face-top">
                  <span className="st-eyebrow">
                    {subject?.name ?? "Card"}
                  </span>
                  {topic ? (
                    <span className="st-flash-topic">{topic.title}</span>
                  ) : null}
                </div>
                <p className="st-flash-front-text">{current.front}</p>
                <div className="st-flash-face-bottom">
                  <span className="st-flash-flip-hint">
                    Tap or press Space to flip
                  </span>
                </div>
              </div>
              <div className="st-flash-face st-flash-face-back" aria-hidden={!flipped}>
                <div className="st-flash-face-top">
                  <span className="st-eyebrow">Answer</span>
                </div>
                <p className="st-flash-back-text">{current.back}</p>
                <div className="st-flash-face-bottom">
                  <span className="st-flash-flip-hint">Tap to flip back</span>
                </div>
              </div>
            </div>
          </div>

          {!flipped && current.hint ? (
            showHint ? (
              <div className="st-flash-hint-panel" style={{ marginTop: 12 }}>{current.hint}</div>
            ) : (
              <div style={{ marginTop: 12 }}>
                <button type="button" className="st-flash-hint-btn" aria-label="Show hint" onClick={() => setShowHint(true)}>
                  Show hint
                </button>
              </div>
            )
          ) : null}

          {flipped ? (
            <div className="st-grade-row" role="group" aria-label="Grade this card">
              {GRADE_OPTIONS.map((o, i) => (
                <button
                  key={o.grade}
                  type="button"
                  className={`st-grade-btn st-grade-${o.grade}`}
                  onClick={() => grade(o.grade)}
                  aria-label={`${o.label} — review again in ${previewLabel(current, o.grade)} (key ${i + 1})`}
                >
                  <span className="st-grade-label">{o.label}</span>
                  <span className="st-grade-interval">{previewLabel(current, o.grade)}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="st-flash-prompt">
              Flip the card, then grade yourself honestly.
            </p>
          )}
          <p className="st-kbd-hint">Space — flip · 1–4 — grade</p>
          {onDeleteCard && (
            <button
              type="button"
              className="st-btn st-btn-secondary"
              style={{ marginTop: 8 }}
              onClick={() => {
                if (!window.confirm("Delete this card for good?")) return;
                onDeleteCard(current.id);
                setIndex((i) => i + 1);
                setFlipped(false);
                setShowHint(false);
              }}
            >
              Delete this card
            </button>
          )}
        </>
      ) : null}

      <div className="st-add-wrap">
        {queue.length > 0 ? (
          <button
            type="button"
            className="st-btn st-btn-secondary"
            aria-expanded={showAdd}
            onClick={() => setShowAdd((v) => !v)}
          >
            {showAdd ? "Hide add-card form" : "Add a card"}
          </button>
        ) : null}
        {showAdd || queue.length === 0 ? addForm : null}
      </div>
    </section>
  );
}
