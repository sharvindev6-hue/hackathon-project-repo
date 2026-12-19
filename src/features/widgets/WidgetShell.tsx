/**
 * WidgetShell — the Predict → Explore → Check flow every Studium
 * interactive widget runs inside. Owns no store state: the three phases,
 * the student's prediction and the check answer are local useState, and
 * completion is reported once via onComplete(true).
 *
 * Prediction modes (pick one):
 * - predictOptions: multiple-choice buttons; clicking one commits the
 *   prediction and unlocks exploration.
 * - predictNumeric: a numeric input + "Make prediction" button.
 * - neither: a free-text input (fallback for verbal predictions).
 * If both predictOptions and predictNumeric are passed, options win.
 *
 * Check modes:
 * - check.options present: clicking an option grades it instantly.
 * - otherwise: a text/numeric input graded on submit; "7" and "7.0" both
 *   match, as do case-insensitive text answers.
 * Feedback + explanation appear after any attempt; retries stay enabled
 * until the first correct answer completes the widget.
 */
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import "./widgets.css";

export interface WidgetCheck {
  question: string;
  /** Multiple-choice options (includes the correct answer). Omit for numeric/text. */
  options?: string[];
  answer: string;
  explanation: string;
  /**
   * Optional numeric tolerance: a numeric answer is correct when
   * |given − answer| <= tolerance. When absent, grading is exact
   * (within 1e-9, so "7" and "7.0" still match) — exactly as before.
   * Text answers are unaffected either way.
   */
  tolerance?: number;
}

export interface WidgetShellProps {
  title: string;
  predictPrompt: string;
  predictOptions?: string[];
  predictNumeric?: boolean;
  check: WidgetCheck;
  /** Fired exactly once, with true, on the first correct check answer. */
  onComplete?: (success: boolean) => void;
  /** The canvas + controls. Rendered (inert) behind the overlay until a prediction is made. */
  children: ReactNode;
}

type Phase = "predict" | "explore" | "check";

function answersMatch(candidate: string, answer: string, tolerance?: number): boolean {
  const trimmed = candidate.trim();
  if (trimmed === "") return false;
  const candidateNum = Number(trimmed);
  const answerNum = Number(answer);
  if (Number.isFinite(candidateNum) && Number.isFinite(answerNum)) {
    if (tolerance !== undefined) {
      return Math.abs(candidateNum - answerNum) <= tolerance;
    }
    return Math.abs(candidateNum - answerNum) < 1e-9;
  }
  return trimmed.toLowerCase() === answer.trim().toLowerCase();
}

const PHASE_LABELS: { id: Phase; label: string }[] = [
  { id: "predict", label: "1 · Predict" },
  { id: "explore", label: "2 · Explore" },
  { id: "check", label: "3 · Check" },
];

export function WidgetShell({
  title,
  predictPrompt,
  predictOptions,
  predictNumeric = false,
  check,
  onComplete,
  children,
}: WidgetShellProps) {
  const [phase, setPhase] = useState<Phase>("predict");
  const [prediction, setPrediction] = useState<string | null>(null);
  const [predictionDraft, setPredictionDraft] = useState("");
  const [checkDraft, setCheckDraft] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const completedRef = useRef(false);
  const exploreRef = useRef<HTMLDivElement>(null);
  const checkRef = useRef<HTMLDivElement>(null);
  // Phase changes unmount the focused predict/check control; move focus
  // deliberately instead of dropping it to <body> (Hana a11y report).
  useEffect(() => {
    if (phase === "explore") exploreRef.current?.focus();
    if (phase === "check") checkRef.current?.focus();
  }, [phase]);

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const titleId = `studium-widget-title-${rawId}`;
  const predictPromptId = `studium-widget-predict-${rawId}`;
  const predictInputId = `studium-widget-predict-input-${rawId}`;
  const checkQuestionId = `studium-widget-check-${rawId}`;
  const checkInputId = `studium-widget-check-input-${rawId}`;

  const locked = phase === "predict";
  const completed = feedback === "correct";
  const hasPredictOptions = (predictOptions?.length ?? 0) > 0;
  const predictionIsNumeric = !hasPredictOptions && predictNumeric;
  const predictionDraftValid =
    predictionDraft.trim() !== "" &&
    (!predictionIsNumeric || Number.isFinite(Number(predictionDraft.trim())));

  const commitPrediction = (value: string) => {
    const trimmed = value.trim();
    if (trimmed === "") return;
    setPrediction(trimmed);
    setPhase("explore");
  };

  const submitPrediction = (e: FormEvent) => {
    e.preventDefault();
    if (predictionDraftValid) commitPrediction(predictionDraft);
  };

  const grade = (candidate: string) => {
    if (completed) return;
    const correct = answersMatch(candidate, check.answer, check.tolerance);
    setFeedback(correct ? "correct" : "incorrect");
    if (correct && !completedRef.current) {
      completedRef.current = true;
      onComplete?.(true);
    }
  };

  const submitCheck = (e: FormEvent) => {
    e.preventDefault();
    if (checkDraft.trim() !== "") grade(checkDraft);
  };

  const chooseCheckOption = (option: string) => {
    if (completed) return;
    setSelectedOption(option);
    grade(option);
  };

  return (
    <section className="studium-widget" aria-labelledby={titleId}>
      <div className="studium-widget__header">
        <h3 className="studium-widget__title" id={titleId}>
          {title}
        </h3>
        <ol className="studium-widget__steps" aria-label="Widget steps">
          {PHASE_LABELS.map((step) => (
            <li
              key={step.id}
              className="studium-widget__step"
              aria-current={phase === step.id ? "step" : undefined}
            >
              {step.label}
            </li>
          ))}
        </ol>
      </div>

      {phase === "predict" && (
        <div className="studium-widget__phase">
          <p className="studium-widget__prompt" id={predictPromptId}>
            {predictPrompt}
          </p>
          {hasPredictOptions ? (
            <div className="studium-widget__options" role="group" aria-labelledby={predictPromptId}>
              {predictOptions!.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="studium-widget__option"
                  onClick={() => commitPrediction(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <form className="studium-widget__entry-row" onSubmit={submitPrediction}>
              <label className="studium-visually-hidden" htmlFor={predictInputId}>
                Your prediction
              </label>
              <input
                id={predictInputId}
                className="studium-widget__input"
                type="text"
                inputMode={predictionIsNumeric ? "decimal" : undefined}
                autoComplete="off"
                placeholder={predictionIsNumeric ? "Type a number" : "Type your prediction"}
                value={predictionDraft}
                onChange={(e) => setPredictionDraft(e.target.value)}
              />
              <button type="submit" className="studium-widget__btn" disabled={!predictionDraftValid}>
                Make prediction
              </button>
            </form>
          )}
          <p className="studium-widget__hint">Make a prediction first — then you can explore.</p>
        </div>
      )}

      <div
        ref={exploreRef}
        tabIndex={-1}
        className={`studium-widget__explore${locked ? " studium-widget__explore--locked" : ""}`}
      >
        {/* inert removes the locked canvas/controls from tab order, pointer
            events and the accessibility tree until a prediction is made. */}
        <div
          className="studium-widget__explore-inner"
          inert={locked || undefined}
          aria-hidden={locked || undefined}
        >
          {/* fieldset[disabled] natively disables form controls (sliders)
              before prediction; inert covers SVG points / tab order. */}
          <fieldset className="studium-widget__explore-fieldset" disabled={locked}>
            <legend className="studium-visually-hidden">Exploration</legend>
            {children}
          </fieldset>
        </div>
        {locked && (
          <p className="studium-widget__overlay-note">
            <span>Make a prediction first</span>
          </p>
        )}
      </div>

      {!locked && prediction !== null && (
        <p className="studium-widget__prediction">
          Your prediction: <strong>{prediction}</strong>
        </p>
      )}

      {phase === "explore" && (
        <div className="studium-widget__actions">
          <button type="button" className="studium-widget__btn" onClick={() => setPhase("check")}>
            Check understanding
          </button>
        </div>
      )}

      {phase === "check" && (
        <div ref={checkRef} tabIndex={-1} className="studium-widget__phase">
          <p className="studium-widget__prompt" id={checkQuestionId}>
            {check.question}
          </p>
          {(check.options?.length ?? 0) > 0 ? (
            <div className="studium-widget__options" role="group" aria-labelledby={checkQuestionId}>
              {check.options!.map((option) => {
                const isSelected = selectedOption === option;
                const classes = [
                  "studium-widget__option",
                  isSelected ? "is-selected" : "",
                  isSelected && feedback === "correct" ? "is-correct" : "",
                  isSelected && feedback === "incorrect" ? "is-incorrect" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={option}
                    type="button"
                    className={classes}
                    aria-pressed={isSelected}
                    disabled={completed}
                    onClick={() => chooseCheckOption(option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          ) : (
            <form className="studium-widget__entry-row" onSubmit={submitCheck}>
              <label className="studium-visually-hidden" htmlFor={checkInputId}>
                Your answer
              </label>
              <input
                id={checkInputId}
                className="studium-widget__input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Type your answer"
                value={checkDraft}
                onChange={(e) => setCheckDraft(e.target.value)}
                disabled={completed}
              />
              <button type="submit" className="studium-widget__btn" disabled={completed || checkDraft.trim() === ""}>
                Check answer
              </button>
            </form>
          )}

          {feedback !== null && (
            <div
              className={`studium-widget__feedback studium-widget__feedback--${feedback}`}
              role="status"
            >
              <p>
                <strong>{feedback === "correct" ? "Correct — well done." : "Not quite — try again."}</strong>
              </p>
              <p>{check.explanation}</p>
              {feedback === "correct" && <p>Widget complete — nice exploring.</p>}
            </div>
          )}
          {feedback === "incorrect" && (
            <p className="studium-widget__hint">
              Keep exploring above if it helps, then try the check again.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
