import { useEffect, useRef, useState } from "react";
import "./study-tools.css";

type Phase = "idle" | "running" | "paused" | "done";

const PRESETS = [15, 25, 50];
const RING_SIZE = 280;
const RING_RADIUS = 120;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function FocusTimer(props: {
  onComplete: (minutes: number) => void;
  defaultTask?: string;
  sessionsToday?: number;
}) {
  const { onComplete } = props;
  const [phase, setPhase] = useState<Phase>("idle");
  const [plannedMinutes, setPlannedMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState("25");
  const [task, setTask] = useState(props.defaultTask ?? "");
  const [sessionsToday, setSessionsToday] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  // Timing bookkeeping lives in state (not refs) so elapsed time is derived
  // during render from committed values — no ref reads in render. The one
  // remaining ref (completedRef) is the exactly-once completion guard,
  // written only in handlers/effects.
  const [segmentStartMs, setSegmentStartMs] = useState<number | null>(null);
  const [accumulatedMs, setAccumulatedMs] = useState(0);
  const completedRef = useRef(false);

  const plannedMs = plannedMinutes * 60_000;
  const elapsedMs =
    phase === "running" && segmentStartMs !== null
      ? accumulatedMs + (nowMs - segmentStartMs)
      : accumulatedMs;
  const remainingMs = Math.max(0, plannedMs - elapsedMs);
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const progress =
    plannedMs === 0 ? 0 : Math.min(1, Math.max(0, elapsedMs / plannedMs));
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  // Drift-proof ticking + finish detection in one interval: all times are
  // derived from Date.now() differences against stored timestamps, and
  // completion (guarded so onComplete fires exactly once per session) is
  // handled inside the tick callback rather than a sync effect.
  useEffect(() => {
    if (phase !== "running" || segmentStartMs === null) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (accumulatedMs + (now - segmentStartMs) >= plannedMs) {
        window.clearInterval(id);
        setSegmentStartMs(null);
        setAccumulatedMs(plannedMs);
        setPhase("done");
        if (!completedRef.current) {
          completedRef.current = true;
          setSessionsToday((n) => n + 1);
          onComplete(plannedMinutes);
        }
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, segmentStartMs, accumulatedMs, plannedMs, plannedMinutes, onComplete]);

  const handleStart = () => {
    // eslint-disable-next-line react/purity -- event handler, not render
    const now = Date.now();
    setAccumulatedMs(0);
    setSegmentStartMs(now);
    completedRef.current = false;
    setNowMs(now);
    setPhase("running");
  };

  const handlePause = () => {
    // eslint-disable-next-line react/purity -- event handler, not render
    const now = Date.now();
    if (segmentStartMs !== null) {
      setAccumulatedMs((prev) => prev + (now - segmentStartMs));
      setSegmentStartMs(null);
    }
    setNowMs(now);
    setPhase("paused");
  };

  const handleResume = () => {
    // eslint-disable-next-line react/purity -- event handler, not render
    const now = Date.now();
    setSegmentStartMs(now);
    setNowMs(now);
    setPhase("running");
  };

  const handleReset = () => {
    setSegmentStartMs(null);
    setAccumulatedMs(0);
    completedRef.current = false;
    // eslint-disable-next-line react/purity -- event handler, not render
    setNowMs(Date.now());
    setPhase("idle");
  };

  const pickPreset = (minutes: number) => {
    if (phase !== "idle") return;
    setPlannedMinutes(minutes);
    setCustomMinutes(String(minutes));
    // eslint-disable-next-line react/purity -- event handler, not render
    setNowMs(Date.now());
  };

  const handleCustomChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 3);
    setCustomMinutes(digits);
    const parsed = parseInt(digits, 10);
    if (Number.isFinite(parsed)) {
      const clamped = Math.min(180, Math.max(1, parsed));
      setPlannedMinutes(clamped);
      if (clamped !== parsed) setCustomMinutes(String(clamped));
    }
  };

  const mainAction =
    phase === "running"
      ? { label: "Pause", glyph: "❚❚", handler: handlePause }
      : phase === "paused"
        ? { label: "Resume", glyph: "▶", handler: handleResume }
        : { label: "Start", glyph: "▶", handler: handleStart };

  const phaseLabel =
    phase === "running"
      ? "Focusing"
      : phase === "paused"
        ? "Paused"
        : phase === "done"
          ? "Done"
          : "Ready";

  const statusText =
    phase === "running"
      ? "Focusing — stay with it."
      : phase === "paused"
        ? "Paused — resume when you're ready."
        : phase === "done"
          ? "Session complete — well done. Take a breath."
          : "Ready when you are. Pick a length and press Start.";

  const presetsLocked = phase !== "idle";

  return (
    <section className="st-root st-focus" aria-label="Focus timer">
      <div className="st-focus-inner">
        <span className="st-focus-eyebrow">Focus timer</span>

        <label className="st-sr-only" htmlFor="st-focus-task">
          What are you focusing on?
        </label>
        <input
          id="st-focus-task"
          className="st-focus-task"
          type="text"
          value={task}
          disabled={phase !== "idle"}
          onChange={(e) => setTask(e.target.value)}
          placeholder="What are you focusing on?"
        />

        <div className="st-focus-ring-wrap">
          <svg
            className="st-focus-ring"
            width={RING_SIZE}
            height={RING_SIZE}
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            role="presentation"
            aria-hidden="true"
          >
            <circle
              className="st-focus-ring-track"
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              strokeWidth="10"
            />
            <circle
              className="st-focus-ring-progress"
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            />
          </svg>
          <div className="st-focus-time">
            <span
              className="st-focus-clock"
              role="timer"
              aria-label={`${formatClock(remainingSeconds)} remaining`}
            >
              {formatClock(remainingSeconds)}
            </span>
            <span className="st-focus-phase">{phaseLabel}</span>
          </div>
        </div>

        <div className="st-focus-presets" role="group" aria-label="Session length">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              className={
                plannedMinutes === p ? "st-pill st-pill-active" : "st-pill"
              }
              disabled={presetsLocked}
              aria-pressed={plannedMinutes === p}
              onClick={() => pickPreset(p)}
            >
              {p}m
            </button>
          ))}
          <span className="st-focus-custom">
            <label htmlFor="st-focus-custom">Custom (min)</label>
            <input
              id="st-focus-custom"
              className="st-focus-custom-input"
              type="number"
              inputMode="numeric"
              min={1}
              max={180}
              step={1}
              value={customMinutes}
              disabled={presetsLocked}
              onChange={(e) => handleCustomChange(e.target.value)}
              onBlur={() => setCustomMinutes(String(plannedMinutes))}
              aria-label="Custom session length in minutes, 1 to 180"
            />
          </span>
        </div>

        <div className="st-focus-controls">
          <div className="st-focus-control">
            <button
              type="button"
              className="st-focus-circle st-focus-circle-main"
              aria-label={mainAction.label}
              onClick={mainAction.handler}
            >
              <span aria-hidden="true">{mainAction.glyph}</span>
            </button>
            <span className="st-focus-control-label">{mainAction.label}</span>
          </div>
          <div className="st-focus-control">
            <button
              type="button"
              className="st-focus-circle"
              aria-label="Reset"
              onClick={handleReset}
            >
              <span aria-hidden="true">↺</span>
            </button>
            <span className="st-focus-control-label">Reset</span>
          </div>
        </div>

        <p className="st-focus-status" role="status">
          {statusText}
        </p>
        <p className="st-focus-count">Sessions today: {props.sessionsToday ?? sessionsToday}</p>
      </div>
    </section>
  );
}
