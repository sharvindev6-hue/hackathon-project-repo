/**
 * NumberLine + IntegerChips — Marco's numbers widgets (VISUAL-MATH §1, §4).
 *
 * NumberLine: draggable marker on a −10..10 axis with jump arrows from 0,
 * so "farther from zero" becomes a counted distance, not a sign rule.
 * Check note: the frozen WidgetShell grades only its own text/option
 * answers and cannot read child slider state, so the "place −2.5" check
 * is a numeric shell answer; the explore-phase marker (0.5 steps) is the
 * manipulative twin students use beside it.
 *
 * IntegerChips: +1/−1 chips whose cancelling pairs grey out and strike
 * through, so an integer sum is what is left when pairs annihilate.
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow } from "./primitives";
import { clamp, fmtNum, pxToX, xToPx } from "../../lib/widgetkit";
import { cancelledPairs, chipSum } from "../../lib/numbers-widgets";

export interface NumberLineProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Pass-through context only (VISUAL-MATH §6); never branched on. */
  topicId?: string;
}

/* ------------------------------------------------------------------ */
/* NumberLine                                                          */
/* ------------------------------------------------------------------ */

const VIEW_W = 360;
const VIEW_H = 182;
const PLOT_X = 16;
const PLOT_W = 328;
const AXIS_Y = 128;
const X_MIN = -10;
const X_MAX = 10;
const MARKER_STEP = 0.5;
const COMPARE_A = -7;
const COMPARE_B = 3;

const px = (value: number) => PLOT_X + xToPx(value, X_MIN, X_MAX, PLOT_W);

const toSvgPoint = (x: number, _y: number) => ({ x: px(x), y: AXIS_Y });
const fromSvgPoint = (svgX: number, _svgY: number) => ({
  x: pxToX(svgX - PLOT_X, X_MIN, X_MAX, PLOT_W),
  y: 0,
});

interface JumpSegment {
  from: number;
  to: number;
  /** Size label for the final (possibly partial) jump, e.g. "0.5". */
  label?: string;
}

function jumpSegments(value: number): JumpSegment[] {
  if (value === 0) return [];
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  const whole = Math.floor(abs + 1e-9);
  const remainder = Number((abs - whole).toFixed(10));
  const segments: JumpSegment[] = [];
  for (let i = 0; i < whole; i += 1) {
    segments.push({ from: sign * i, to: sign * (i + 1) });
  }
  if (remainder > 0.001) {
    segments.push({ from: sign * whole, to: value, label: fmtNum(remainder) });
  } else if (segments.length > 0) {
    const last = segments[segments.length - 1];
    segments[segments.length - 1] = { ...last, label: "1" };
  }
  return segments;
}

function positionSentence(value: number): string {
  if (value === 0) {
    return "Marker is at 0 — that is 0 units from 0. Drag it along the line, or use the slider.";
  }
  const abs = Math.abs(value);
  const whole = Math.floor(abs + 1e-9);
  const remainder = Number((abs - whole).toFixed(10));
  let steps: string;
  if (whole === 0) {
    steps = `one jump of ${fmtNum(remainder)}`;
  } else if (remainder <= 0.001) {
    steps = `${whole} jump${whole === 1 ? "" : "s"} of 1`;
  } else {
    steps = `${whole} jump${whole === 1 ? "" : "s"} of 1, then one jump of ${fmtNum(remainder)}`;
  }
  return `Marker is at ${fmtNum(value)}. From 0, jump ${value > 0 ? "right" : "left"}: ${steps}. That is ${fmtNum(abs)} unit${abs === 1 ? "" : "s"} from 0.`;
}

const TICK_LABEL_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 11,
  fill: "var(--ink-2, #5B6561)",
};
const GHOST_LABEL_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 11,
  fontWeight: 700,
  fill: "var(--ink, #1C2321)",
};

export function NumberLine({ onComplete }: NumberLineProps) {
  const [value, setValue] = useState(0);

  const setMarker = (next: number) => setValue(clamp(next, X_MIN, X_MAX));
  const segments = jumpSegments(value);
  const ticks: number[] = [];
  for (let t = X_MIN; t <= X_MAX; t += 1) ticks.push(t);

  const x0 = px(0);
  const xValue = px(value);

  // next.y is intentionally ignored: the marker lives on the axis.
  const handleMarkerChange = (next: { x: number; y: number }) => setMarker(next.x);

  return (
    <WidgetShell
      title="How far from zero?"
      predictPrompt="Which is farther from 0: −7 or 3?"
      predictOptions={["−7 is farther from 0", "3 is farther from 0", "They are equally far from 0"]}
      check={{
        question: "In your head: what number is exactly halfway between −2 and −3? Picture it on the number line above, then type it.",
        // ASCII hyphen is load-bearing: the shell grades numeric answers with Number().
        answer: "-2.5",
        explanation:
          "Halfway between −2 and −3 is −2.5 — start at −2 and jump 0.5 further left. On the line it sits between the −2 and −3 ticks.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={`Number line from ${X_MIN} to ${X_MAX}. Marker at ${fmtNum(value)}, which is ${fmtNum(Math.abs(value))} units from 0. Dashed lines mark ${COMPARE_A} and ${COMPARE_B} for comparing distances.`}
      >
        <text x={PLOT_X} y={16} style={TICK_LABEL_STYLE}>
          Dashed: −7 and 3 to compare
        </text>

        {/* distance bracket from 0 to the marker */}
        {value !== 0 && (
          <g aria-hidden="true">
            <line
              x1={x0}
              y1={70}
              x2={xValue}
              y2={70}
              stroke="var(--ink-2, #5B6561)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
            <line x1={x0} y1={65} x2={x0} y2={75} stroke="var(--ink-2, #5B6561)" strokeWidth={1.5} />
            <line
              x1={xValue}
              y1={65}
              x2={xValue}
              y2={75}
              stroke="var(--ink-2, #5B6561)"
              strokeWidth={1.5}
            />
            <text
              x={(x0 + xValue) / 2}
              y={58}
              textAnchor="middle"
              style={{ ...GHOST_LABEL_STYLE, fontSize: 12 }}
            >
              {fmtNum(Math.abs(value))} {Math.abs(value) === 1 ? "unit" : "units"} from 0
            </text>
          </g>
        )}

        {/* jump arcs from 0 to the marker, one per unit plus the partial step */}
        <g aria-hidden="true">
          {segments.map((seg) => {
            const x1 = px(seg.from);
            const x2 = px(seg.to);
            const shallow = Math.abs(seg.to - seg.from) < 1;
            const controlY = AXIS_Y - (shallow ? 18 : 32);
            return (
              <g key={`${seg.from}-${seg.to}`}>
                <path
                  d={`M ${x1} ${AXIS_Y - 5} Q ${(x1 + x2) / 2} ${controlY} ${x2} ${AXIS_Y - 5}`}
                  fill="none"
                  stroke="var(--primary, #0E6B5E)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
                <polygon
                  points={`${x2 - 5},${AXIS_Y - 15} ${x2 + 5},${AXIS_Y - 15} ${x2},${AXIS_Y - 5}`}
                  fill="var(--primary, #0E6B5E)"
                />
                {seg.label && (
                  <text
                    x={(x1 + x2) / 2}
                    y={AXIS_Y - (shallow ? 20 : 34)}
                    textAnchor="middle"
                    style={{ ...TICK_LABEL_STYLE, fontWeight: 700 }}
                  >
                    +{seg.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* axis, ticks and labels */}
        <g aria-hidden="true">
          <line
            x1={PLOT_X}
            y1={AXIS_Y}
            x2={PLOT_X + PLOT_W}
            y2={AXIS_Y}
            stroke="var(--ink, #1C2321)"
            strokeWidth={2}
          />
          {ticks.map((t) => (
            <line
              key={t}
              x1={px(t)}
              y1={AXIS_Y}
              x2={px(t)}
              y2={AXIS_Y - (t % 2 === 0 ? 9 : 5)}
              stroke="var(--ink, #1C2321)"
              strokeWidth={t === 0 ? 2 : 1.25}
            />
          ))}
          {ticks
            .filter((t) => t % 2 === 0)
            .map((t) => (
              <text
                key={t}
                x={px(t)}
                y={AXIS_Y + 18}
                textAnchor="middle"
                style={t === 0 ? { ...GHOST_LABEL_STYLE } : TICK_LABEL_STYLE}
              >
                {fmtNum(t)}
              </text>
            ))}
        </g>

        {/* comparison ghosts: dashed lines (never colour alone) at −7 and 3 */}
        <g aria-hidden="true">
          {[COMPARE_A, COMPARE_B].map((ghost) => (
            <g key={ghost}>
              <line
                x1={px(ghost)}
                y1={AXIS_Y + 4}
                x2={px(ghost)}
                y2={AXIS_Y + 28}
                stroke="var(--ink-2, #5B6561)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <text x={px(ghost)} y={AXIS_Y + 42} textAnchor="middle" style={GHOST_LABEL_STYLE}>
                {fmtNum(ghost)}
              </text>
            </g>
          ))}
        </g>

        <DraggablePoint
          x={value}
          y={0}
          onChange={handleMarkerChange}
          min={X_MIN}
          max={X_MAX}
          step={MARKER_STEP}
          label="Number line marker"
          ariaValueText={`Marker at ${fmtNum(value).replace("-", "\u2212")}`}
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
      </svg>

      <div className="studium-control-row">
        <SliderRow
          label="Marker position"
          value={value}
          min={X_MIN}
          max={X_MAX}
          step={MARKER_STEP}
          onChange={setMarker}
        />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setMarker(COMPARE_A)}
        >
          Put marker on −7
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setMarker(COMPARE_B)}
        >
          Put marker on 3
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setMarker(0)}
        >
          Reset to 0
        </button>
      </div>

      <ReadoutLine text={positionSentence(value)} />
      <ReadoutLine
        text="Compare the dashed lines: −7 is 7 units from 0 and 3 is 3 units from 0 — so −7 is farther from 0, even though it is the smaller number."
      />
    </WidgetShell>
  );
}

/* ------------------------------------------------------------------ */
/* IntegerChips                                                        */
/* ------------------------------------------------------------------ */

export interface IntegerChipsProps {
  onComplete?: (success: boolean) => void;
  topicId?: string;
}

const CHIP_MAX = 10;
const CHIP_INITIAL_NEG = 3;

function chipWord(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

function chipsSentence(positive: number, negative: number): string {
  const pairs = cancelledPairs(positive, negative);
  const sum = chipSum(positive, negative);
  const signed = (v: number) => fmtNum(v).replace("-", "−");
  const equation = `${positive} + (${negative === 0 ? "0" : `−${negative}`}) = ${signed(sum)}`;
  if (positive === 0 && negative === 0) {
    return `${equation}. No chips yet — add some and watch pairs cancel.`;
  }
  const counts = `${positive} ${chipWord(positive, "positive chip", "positive chips")} and ${negative} ${chipWord(negative, "negative chip", "negative chips")}`;
  let pairsText: string;
  if (pairs === 0) {
    pairsText = "No pairs cancel yet";
  } else if (sum === 0) {
    pairsText = `${pairs} ${chipWord(pairs, "pair cancels", "pairs cancel")} completely, leaving nothing`;
  } else if (sum > 0) {
    pairsText = `${pairs} ${chipWord(pairs, "pair cancels", "pairs cancel")}, leaving ${sum} ${chipWord(sum, "positive chip", "positive chips")}`;
  } else {
    pairsText = `${pairs} ${chipWord(pairs, "pair cancels", "pairs cancel")}, leaving ${Math.abs(sum)} ${chipWord(Math.abs(sum), "negative chip", "negative chips")}`;
  }
  return `${equation}. With ${counts}, ${pairsText} (grey, struck-through chips are cancelled). Sum is ${signed(sum)}.`;
}

function Chip({ sign, cancelled }: { sign: 1 | -1; cancelled: boolean }) {
  const base: CSSProperties = {
    width: 40,
    height: 40,
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 14,
    fontWeight: 700,
    flexShrink: 0,
  };
  const style: CSSProperties = cancelled
    ? {
        ...base,
        background: "#EDEBE6",
        color: "#5B6561",
        border: "2px dashed #9A8F79",
        textDecoration: "line-through",
        opacity: 0.8,
      }
    : sign > 0
      ? {
          ...base,
          background: "var(--primary, #0E6B5E)",
          color: "#fff",
          border: "2px solid var(--primary-hover, #0A554B)",
        }
      : {
          ...base,
          background: "var(--bg, #FBFAF7)",
          color: "var(--ink, #1C2321)",
          border: "2.5px solid var(--accent, #E8A33D)",
        };
  return <span style={style}>{sign > 0 ? "+1" : "−1"}</span>;
}

function ChipRow({
  label,
  sign,
  count,
  pairs,
}: {
  label: string;
  sign: 1 | -1;
  count: number;
  pairs: number;
}) {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <span style={{ minWidth: 76, paddingTop: 9, fontWeight: 600, fontSize: 14.5 }}>{label}</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 40 }}>
        {count === 0 ? (
          <span style={{ paddingTop: 9, color: "var(--ink-2, #5B6561)", fontSize: 14 }}>none yet</span>
        ) : (
          Array.from({ length: count }, (_, i) => (
            <Chip key={i} sign={sign} cancelled={i < pairs} />
          ))
        )}
      </div>
    </div>
  );
}

function ChipStepper({
  label,
  count,
  decLabel,
  incLabel,
  onDec,
  onInc,
}: {
  label: string;
  count: number;
  decLabel: string;
  incLabel: string;
  onDec: () => void;
  onInc: () => void;
}) {
  const buttonStyle: CSSProperties = { minWidth: 52, padding: "8px 16px", fontSize: 18 };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
      <span style={{ fontWeight: 600, fontSize: 15, minWidth: 86 }}>{label}</span>
      <button
        type="button"
        className="studium-widget__btn studium-widget__btn--secondary"
        style={buttonStyle}
        aria-label={`${decLabel} (${count} now)`}
        disabled={count <= 0}
        onClick={onDec}
      >
        −
      </button>
      <strong
        aria-live="off"
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 18,
          minWidth: "2em",
          textAlign: "center",
        }}
      >
        {count}
      </strong>
      <button
        type="button"
        className="studium-widget__btn studium-widget__btn--secondary"
        style={buttonStyle}
        aria-label={`${incLabel} (${count} now)`}
        disabled={count >= CHIP_MAX}
        onClick={onInc}
      >
        +
      </button>
    </div>
  );
}

export function IntegerChips({ onComplete }: IntegerChipsProps) {
  const [positive, setPositive] = useState(0);
  const [negative, setNegative] = useState(CHIP_INITIAL_NEG);

  const pairs = cancelledPairs(positive, negative);
  const sum = chipSum(positive, negative);
  const sentence = chipsSentence(positive, negative);

  const bumpPositive = (delta: number) =>
    setPositive((v) => clamp(v + delta, 0, CHIP_MAX));
  const bumpNegative = (delta: number) =>
    setNegative((v) => clamp(v + delta, 0, CHIP_MAX));

  return (
    <WidgetShell
      title="Integer chips: cancelling pairs"
      predictPrompt="(−3) + 5 = ?"
      predictOptions={["2", "−2", "8"]}
      check={{
        question: "7 + (−4) = ? Build it with the chips above, then type the sum.",
        answer: "3",
        explanation:
          "Four +1/−1 pairs cancel, leaving 3 positive chips: 7 − 4 = 3.",
      }}
      onComplete={onComplete}
    >
      <p style={{ margin: "0 0 12px", fontSize: 15 }}>
        You start at −3. Add +1 chips and watch each +1 cancel a −1.
      </p>

      <div role="img" aria-label={sentence} style={{ display: "grid", gap: 10 }}>
        <ChipRow label="+1 chips" sign={1} count={positive} pairs={pairs} />
        <ChipRow label="−1 chips" sign={-1} count={negative} pairs={pairs} />
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
        <ChipStepper
          label="+1 chips"
          count={positive}
          decLabel="Remove one +1 chip"
          incLabel="Add one +1 chip"
          onDec={() => bumpPositive(-1)}
          onInc={() => bumpPositive(1)}
        />
        <ChipStepper
          label="−1 chips"
          count={negative}
          decLabel="Remove one −1 chip"
          incLabel="Add one −1 chip"
          onDec={() => bumpNegative(-1)}
          onInc={() => bumpNegative(1)}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => {
            setPositive(0);
            setNegative(CHIP_INITIAL_NEG);
          }}
        >
          Reset to −3
        </button>
      </div>

      <ReadoutLine text={sentence} />
      <p style={{ margin: "8px 0 0", fontSize: 13.5, color: "var(--ink-2, #5B6561)" }}>
        Grey, struck-through chips are cancelled pairs — they add to 0. Sum so far:{" "}
        <span className="mono" style={{ fontWeight: 700, color: "var(--ink, #1C2321)" }}>
          {fmtNum(sum).replace("-", "−")}
        </span>
      </p>
    </WidgetShell>
  );
}
