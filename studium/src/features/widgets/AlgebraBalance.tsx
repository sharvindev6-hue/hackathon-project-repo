/**
 * AlgebraBalance — Lena's algebra-balance widget (VISUAL-MATH §1, §4).
 *
 * Target mode: the goal equation 3x + 4 = 19 is preset. Every x-box weighs
 * the same unknown x, so the goal's solution (x = 5, from solveLinear)
 * fixes what one x-box counts as on this scale. The student adjusts three
 * steppers — x-boxes on the left (1–5), unit weights on the left (0–10),
 * unit weights on the right (0–20) — and the beam tilts by the imbalance
 * (balanceTiltDegrees applied as an SVG transform attribute: instant
 * change, no inline transition, so reduced-motion users already get the
 * jump-cut the media query in widgets.css prescribes).
 *
 * Marco's integrator rules: the shell grades only its own answers, so
 * reaching "Balanced!" here is feedback only — the graded check is a
 * self-contained numeric solve (2x + 3 = 11) with a bare ASCII answer.
 */
import { useState, type ReactNode } from "react";
import { WidgetShell } from "./WidgetShell";
import { ReadoutLine } from "./primitives";
import { fmtNum } from "../../lib/widgetkit";
import { balanceState, balanceTiltDegrees, solveLinear } from "../../lib/functions-widgets";

export interface AlgebraBalanceProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Analytics/context only; never branches curriculum logic. */
  topicId?: string;
}

interface Counts {
  xCount: number;
  leftUnits: number;
  rightUnits: number;
}

const GOAL: Counts = { xCount: 3, leftUnits: 4, rightUnits: 19 };
const INITIAL: Counts = { xCount: 3, leftUnits: 2, rightUnits: 11 };
/** Weight of one x-box on this scale: the x that makes the goal equation balance. */
const GOAL_X = solveLinear(GOAL.xCount, GOAL.leftUnits, GOAL.rightUnits); // 5

const X_MIN = 1;
const X_MAX = 5;
const LEFT_UNITS_MAX = 10;
const RIGHT_UNITS_MAX = 20;

const VIEW_W = 360;
const VIEW_H = 320;
const CENTER_X = 180;
const PIVOT_Y = 64;
const BEAM_LEFT = 40;
const BEAM_RIGHT = 320;
const LEFT_PAN_CX = 88;
const RIGHT_PAN_CX = 272;
const PAN_TOP_Y = 238;
const PAN_HALF_W = 75;

const INK = "var(--ink, #1C2321)";
const INK_2 = "var(--ink-2, #5B6561)";
const TEAL = "var(--primary, #0E6B5E)";
const TEAL_DARK = "var(--primary-hover, #0A554B)";
const PAPER = "var(--bg, #FBFAF7)";
const TILE_FILL = "var(--surface-2, #F2EEE5)";

/** Display number: fmtNum with a true minus sign. */
function num(value: number): string {
  return fmtNum(value).replace("-", "−");
}

function formatLeft(c: Counts): string {
  const xTerm = c.xCount === 1 ? "x" : `${c.xCount}x`;
  return c.leftUnits === 0 ? xTerm : `${xTerm} + ${c.leftUnits}`;
}

function formatEquation(c: Counts): string {
  return `${formatLeft(c)} = ${c.rightUnits}`;
}

/** X-box tiles for a pan, stacked upward from the tray (3 per row, larger squares labelled “x”). */
function XBoxTiles({ cx, count, bottomY }: { cx: number; count: number; bottomY: number }) {
  const size = 28;
  const gap = 5;
  const perRow = 3;
  const tiles = [];
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const rowCount = Math.min(perRow, count - row * perRow);
    const rowWidth = rowCount * size + (rowCount - 1) * gap;
    const x = cx - rowWidth / 2 + col * (size + gap);
    const y = bottomY - (row + 1) * size - row * gap;
    tiles.push(
      <g key={i} aria-hidden="true">
        <rect x={x} y={y} width={size} height={size} rx={4} fill={PAPER} stroke={INK} strokeWidth={2} />
        <text
          x={x + size / 2}
          y={y + size / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 15, fontWeight: 700, fill: INK }}
        >
          x
        </text>
      </g>,
    );
  }
  return <>{tiles}</>;
}

/** Unit-weight tiles for a pan, stacked upward from `bottomY` (5 per row, small squares labelled “1”). */
function UnitTiles({ cx, count, bottomY }: { cx: number; count: number; bottomY: number }) {
  const size = 17;
  const gap = 4;
  const perRow = 5;
  const tiles = [];
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const rowCount = Math.min(perRow, count - row * perRow);
    const rowWidth = rowCount * size + (rowCount - 1) * gap;
    const x = cx - rowWidth / 2 + col * (size + gap);
    const y = bottomY - (row + 1) * size - row * gap;
    tiles.push(
      <g key={i} aria-hidden="true">
        <rect x={x} y={y} width={size} height={size} rx={3} fill={TILE_FILL} stroke={INK} strokeWidth={1.5} />
        <text
          x={x + size / 2}
          y={y + size / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, fontWeight: 700, fill: INK }}
        >
          1
        </text>
      </g>,
    );
  }
  return <>{tiles}</>;
}

function Pan({ cx, children }: { cx: number; children: ReactNode }) {
  return (
    <g>
      {/* Hangers from the beam attach point down to the tray ends and middle. */}
      <line x1={cx} y1={PIVOT_Y} x2={cx - PAN_HALF_W} y2={PAN_TOP_Y} stroke={INK} strokeWidth={1.5} />
      <line x1={cx} y1={PIVOT_Y} x2={cx + PAN_HALF_W} y2={PAN_TOP_Y} stroke={INK} strokeWidth={1.5} />
      <line x1={cx} y1={PIVOT_Y} x2={cx} y2={PAN_TOP_Y} stroke={INK} strokeWidth={1.5} />
      {children}
      {/* Tray: a shallow trapezoid the tiles sit in. */}
      <polygon
        points={`${cx - PAN_HALF_W},${PAN_TOP_Y} ${cx + PAN_HALF_W},${PAN_TOP_Y} ${cx + PAN_HALF_W - 20},${PAN_TOP_Y + 18} ${cx - PAN_HALF_W + 20},${PAN_TOP_Y + 18}`}
        fill={PAPER}
        stroke={INK}
        strokeWidth={2}
      />
    </g>
  );
}

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  decLabel: string;
  incLabel: string;
  onChange: (value: number) => void;
}

function Stepper({ label, value, min, max, decLabel, incLabel, onChange }: StepperProps) {
  const btnStyle = { flex: "1 1 0", minHeight: 44, padding: "8px 8px", fontSize: 20 } as const;
  const bump = (delta: number) => onChange(Math.min(max, Math.max(min, value + delta)));
  return (
    <div
      style={{
        border: "1px solid var(--border, #E4DED2)",
        borderRadius: 12,
        background: PAPER,
        padding: 10,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <span style={{ textAlign: "center", fontWeight: 700, fontSize: 14.5, lineHeight: 1.3 }}>{label}</span>
      <span
        aria-live="off"
        style={{
          textAlign: "center",
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 30,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        {value}
      </span>
      <span style={{ textAlign: "center", fontSize: 12, color: INK_2 }}>
        {min} to {max}
      </span>
      {/* Stacked full-width steppers: each keeps a >=44px touch target inside the narrow column. */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: "auto" }}>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          style={btnStyle}
          aria-label={incLabel}
          disabled={value >= max}
          onClick={() => bump(1)}
        >
          +
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          style={btnStyle}
          aria-label={decLabel}
          disabled={value <= min}
          onClick={() => bump(-1)}
        >
          −
        </button>
      </div>
    </div>
  );
}

export function AlgebraBalance({ onComplete }: AlgebraBalanceProps) {
  const [counts, setCounts] = useState<Counts>(INITIAL);

  const leftValue = counts.xCount * GOAL_X + counts.leftUnits;
  const rightValue = counts.rightUnits;
  const state = balanceState(leftValue, rightValue);
  const tilt = balanceTiltDegrees(leftValue, rightValue);
  const difference = Math.abs(leftValue - rightValue);
  const equation = formatEquation(counts);
  const isGoalMatch =
    counts.xCount === GOAL.xCount &&
    counts.leftUnits === GOAL.leftUnits &&
    counts.rightUnits === GOAL.rightUnits;

  const set = (patch: Partial<Counts>) => setCounts((c) => ({ ...c, ...patch }));

  // Height the left x-boxes occupy, so its unit weights stack above them.
  const xBoxRows = Math.ceil(counts.xCount / 3);
  const xStackHeight = xBoxRows * 28 + Math.max(0, xBoxRows - 1) * 5;

  const statusText =
    state === "balanced"
      ? "✓ Balanced!"
      : state === "left-heavy"
        ? "Left pan heavier"
        : "Right pan heavier";

  const readout =
    state === "balanced"
      ? isGoalMatch
        ? `Balanced! You built the goal equation ${equation} — both pans weigh ${num(rightValue)}, so x = ${num(GOAL_X)} makes it level.`
        : `Balanced! The scale equation is ${equation} — both pans weigh ${num(rightValue)} when x = ${num(GOAL_X)}.`
      : state === "left-heavy"
        ? `Scale equation: ${equation}. The left pan is heavier by ${num(difference)} — take weight off the left or add unit weights to the right.`
        : `Scale equation: ${equation}. The right pan is heavier by ${num(difference)} — add weight to the left or take unit weights off the right.`;

  return (
    <WidgetShell
      title="Algebra balance: keep both sides equal"
      predictPrompt="3x + 4 = 19: is x bigger than 5, smaller than 5, or exactly 5?"
      predictOptions={["Bigger than 5", "Smaller than 5", "Exactly 5"]}
      check={{
        question: "Check: solve 2x + 3 = 11 for x. (Type just the number.)",
        answer: "4",
        explanation: "Undo in reverse: 2x = 11 − 3 = 8, then x = 8 ÷ 2 = 4.",
      }}
      onComplete={onComplete}
    >
      <p
        style={{
          margin: "0 0 4px",
          textAlign: "center",
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 20,
          fontWeight: 700,
          color: INK,
        }}
      >
        {equation}
      </p>
      <p style={{ margin: "0 0 12px", textAlign: "center", fontSize: 14, color: INK_2 }}>
        Goal equation: 3x + 4 = 19 — each x-box weighs the same unknown amount. Adjust the steppers
        until the pans level.
      </p>

      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`Balance scale. Equation on the scale: ${equation}. ${statusText}.`}
      >
        <text
          x={CENTER_X}
          y={24}
          textAnchor="middle"
          style={{
            fontFamily: "'Instrument Sans', system-ui, sans-serif",
            fontSize: 16,
            fontWeight: 700,
            fill: state === "balanced" ? TEAL_DARK : INK,
          }}
        >
          {statusText}
        </text>
        {state === "balanced" && (
          <rect
            x={CENTER_X - 78}
            y={8}
            width={156}
            height={26}
            rx={13}
            fill="none"
            stroke={TEAL}
            strokeWidth={2}
            aria-hidden="true"
          />
        )}

        {/* Static stand: post + base (does not tilt). */}
        <g aria-hidden="true">
          <rect x={CENTER_X - 6} y={PIVOT_Y} width={12} height={206} fill={INK} />
          <rect x={CENTER_X - 48} y={PIVOT_Y + 206} width={96} height={12} rx={4} fill={INK} />
        </g>

        {/* Tilting assembly: beam + both pans rotate about the pivot. */}
        <g transform={`rotate(${tilt} ${CENTER_X} ${PIVOT_Y})`}>
          <line
            x1={BEAM_LEFT}
            y1={PIVOT_Y}
            x2={BEAM_RIGHT}
            y2={PIVOT_Y}
            stroke={INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Pan cx={LEFT_PAN_CX}>
            <XBoxTiles cx={LEFT_PAN_CX} count={counts.xCount} bottomY={PAN_TOP_Y} />
            <UnitTiles cx={LEFT_PAN_CX} count={counts.leftUnits} bottomY={PAN_TOP_Y - xStackHeight} />
          </Pan>
          <Pan cx={RIGHT_PAN_CX}>
            <UnitTiles cx={RIGHT_PAN_CX} count={counts.rightUnits} bottomY={PAN_TOP_Y} />
          </Pan>
          {/* Pan totals ride with the pans so they never detach at full tilt. */}
          <text
            x={LEFT_PAN_CX}
            y={PAN_TOP_Y + 40}
            textAnchor="middle"
            style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 14, fontWeight: 700, fill: INK }}
          >
            {formatLeft(counts)}
          </text>
          <text
            x={RIGHT_PAN_CX}
            y={PAN_TOP_Y + 40}
            textAnchor="middle"
            style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 14, fontWeight: 700, fill: INK }}
          >
            {counts.rightUnits}
          </text>
        </g>

        {/* Pivot cap, drawn over the beam joint. */}
        <circle cx={CENTER_X} cy={PIVOT_Y} r={8} fill={PAPER} stroke={INK} strokeWidth={2.5} aria-hidden="true" />
      </svg>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 10,
          marginTop: 14,
          alignItems: "stretch",
        }}
      >
        <Stepper
          label="x-boxes on the left"
          value={counts.xCount}
          min={X_MIN}
          max={X_MAX}
          decLabel={`Remove one x-box from the left pan (${counts.xCount} now)`}
          incLabel={`Add one x-box to the left pan (${counts.xCount} now)`}
          onChange={(v) => set({ xCount: v })}
        />
        <Stepper
          label="Unit weights on the left"
          value={counts.leftUnits}
          min={0}
          max={LEFT_UNITS_MAX}
          decLabel={`Remove one unit weight from the left pan (${counts.leftUnits} now)`}
          incLabel={`Add one unit weight to the left pan (${counts.leftUnits} now)`}
          onChange={(v) => set({ leftUnits: v })}
        />
        <Stepper
          label="Unit weights on the right"
          value={counts.rightUnits}
          min={0}
          max={RIGHT_UNITS_MAX}
          decLabel={`Remove one unit weight from the right pan (${counts.rightUnits} now)`}
          incLabel={`Add one unit weight to the right pan (${counts.rightUnits} now)`}
          onChange={(v) => set({ rightUnits: v })}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setCounts({ ...INITIAL })}
        >
          Reset scale to 3x + 2 = 11
        </button>
      </div>

      <ReadoutLine text={readout} />
    </WidgetShell>
  );
}
