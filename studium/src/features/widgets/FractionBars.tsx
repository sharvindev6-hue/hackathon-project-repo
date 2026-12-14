/**
 * FractionBars — Marco's fraction widget (VISUAL-MATH §1, §4).
 *
 * Top bar is the fixed teal target (3/4, hatched so coverage never rides
 * on colour alone). The bottom bar is the student's: a denominator
 * slider (2..12 pieces) plus a numerator stepper, mirrored by dragging
 * directly on the bar. The aha is matching the target's edge with a
 * different denominator — e.g. 9/12 lands exactly where 3/4 ends.
 */
import { useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { WidgetShell } from "./WidgetShell";
import { ReadoutLine, SliderRow } from "./primitives";
import { clamp, fmtNum } from "../../lib/widgetkit";
import { fractionEquals, fractionValue, simplifyFraction } from "../../lib/numbers-widgets";

export interface FractionBarsProps {
  onComplete?: (success: boolean) => void;
  topicId?: string;
}

const VIEW_W = 360;
const VIEW_H = 172;
const BAR_X = 34;
const BAR_W = 292;
const TOP_Y = 30;
const BOTTOM_Y = 96;
const BAR_H = 34;
const TARGET_N = 3;
const TARGET_D = 4;
const INITIAL_DENOM = 8;
const INITIAL_NUMER = 5;

const TEAL = "var(--primary, #0E6B5E)";
const INK = "var(--ink, #1C2321)";
const INK_2 = "var(--ink-2, #5B6561)";
const PAPER = "var(--bg, #FBFAF7)";

const LABEL_STYLE: CSSProperties = {
  fontFamily: "'Instrument Sans', system-ui, sans-serif",
  fontSize: 12,
  fill: INK,
};
const MONO_LABEL: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fill: INK,
};

function readoutSentence(numerator: number, denominator: number): string {
  const targetText = `${TARGET_N}/${TARGET_D}`;
  const mineText = `${numerator}/${denominator}`;
  const mine = fractionValue(numerator, denominator);
  const target = fractionValue(TARGET_N, TARGET_D);
  if (fractionEquals(numerator, denominator, TARGET_N, TARGET_D)) {
    const [sn, sd] = simplifyFraction(numerator, denominator);
    const simple =
      sd !== denominator ? ` It simplifies to ${sn}/${sd}.` : "";
    const piecesNote =
      denominator === TARGET_D
        ? "Same pieces, same amount — you matched it piece for piece."
        : "Different pieces, same amount.";
    return `Equal! Your bar ${mineText} covers exactly the same length as the target ${targetText}.${simple} ${piecesNote}`;
  }
  const compare =
    mine < target
      ? "Yours is shorter."
      : "Yours is longer — it stretches past the target edge.";
  const pieceHint =
    denominator > TARGET_D
      ? `Pieces of ${denominator} (${mineText} = ${fmtNum(mine)}) are smaller than quarters, so you need more of them to reach the same edge.`
      : denominator < TARGET_D
        ? `Pieces of ${denominator} are bigger than quarters, so each one jumps further along.`
        : `Same piece size as the target — compare numerators directly: ${numerator} vs ${TARGET_N}.`;
  return `Target ${targetText} shaded (${fmtNum(target)} of the bar). Your bar: ${mineText} shaded (${fmtNum(mine)}). ${compare} ${pieceHint}`;
}

export function FractionBars({ onComplete }: FractionBarsProps) {
  const [denominator, setDenominator] = useState(INITIAL_DENOM);
  const [numerator, setNumerator] = useState(INITIAL_NUMER);
  const dragRef = useRef<number | null>(null);

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const hatchId = `studium-fraction-hatch-${rawId}`;

  const equal = fractionEquals(numerator, denominator, TARGET_N, TARGET_D);
  const targetEdgeX = BAR_X + BAR_W * fractionValue(TARGET_N, TARGET_D);
  const myEdgeX = BAR_X + BAR_W * fractionValue(numerator, denominator);
  const segFont = denominator >= 10 ? 10 : 11;

  const setDenom = (next: number) => {
    const d = clamp(Math.round(next), 2, 12);
    setDenominator(d);
    setNumerator((n) => clamp(n, 0, d));
  };
  const setNumer = (next: number) =>
    setNumerator(clamp(Math.round(next), 0, denominator));

  const numerFromClientX = (rect: DOMRect, clientX: number) => {
    const frac = clamp((clientX - rect.left) / rect.width, 0, 1);
    return clamp(Math.round(frac * denominator), 0, denominator);
  };

  const handleBarDown = (e: ReactPointerEvent<SVGRectElement>) => {
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
    dragRef.current = e.pointerId;
    setNumer(numerFromClientX(el.getBoundingClientRect(), e.clientX));
  };
  const handleBarMove = (e: ReactPointerEvent<SVGRectElement>) => {
    if (dragRef.current !== e.pointerId) return;
    setNumer(numerFromClientX(e.currentTarget.getBoundingClientRect(), e.clientX));
  };
  const endDrag = (e: ReactPointerEvent<SVGRectElement>) => {
    if (dragRef.current === e.pointerId) dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };

  const stepperBtn: CSSProperties = { minWidth: 52, padding: "8px 16px", fontSize: 18 };

  return (
    <WidgetShell
      title="Fraction bars: same length, different pieces"
      predictPrompt="Is 3/4 bigger than 5/8?"
      predictOptions={["3/4 is bigger", "5/8 is bigger", "They are equal"]}
      check={{
        question:
          "Fresh bar: which fraction is equal to 2/3 when written with denominator 12?",
        options: ["8/12", "6/12", "9/12"],
        answer: "8/12",
        explanation:
          "Split each third into 4 twelfths: 2 × 4 = 8, so 2/3 = 8/12. Try it on your bar above.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`Target bar shaded ${TARGET_N}/${TARGET_D}. Your bar shaded ${numerator}/${denominator}. ${
          equal
            ? "The shaded lengths are equal."
            : fractionValue(numerator, denominator) < fractionValue(TARGET_N, TARGET_D)
              ? "Your shaded length is shorter than the target."
              : "Your shaded length is longer than the target."
        }`}
      >
        <defs>
          <pattern
            id={hatchId}
            width={7}
            height={7}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width={7} height={7} fill={TEAL} />
            <line x1={0} y1={0} x2={0} y2={7} stroke="#FFFFFF" strokeWidth={2} opacity={0.45} />
          </pattern>
        </defs>

        {/* target bar */}
        <text x={BAR_X} y={TOP_Y - 8} style={{ ...LABEL_STYLE, fontWeight: 700 }}>
          Target bar
        </text>
        <text x={BAR_X + BAR_W} y={TOP_Y - 8} textAnchor="end" style={MONO_LABEL}>
          3/4 shaded
        </text>
        {Array.from({ length: TARGET_D }, (_, i) => {
          const x = BAR_X + (BAR_W * i) / TARGET_D;
          const w = BAR_W / TARGET_D;
          const shaded = i < TARGET_N;
          return (
            <g key={i}>
              <rect
                x={x}
                y={TOP_Y}
                width={w}
                height={BAR_H}
                fill={shaded ? `url(#${hatchId})` : PAPER}
                stroke={INK}
                strokeWidth={1.5}
              />
              <text
                x={x + w / 2}
                y={TOP_Y + BAR_H / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                pointerEvents="none"
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 12,
                  fontWeight: shaded ? 700 : 400,
                  fill: shaded ? "#FFFFFF" : INK_2,
                }}
              >
                {i + 1}
              </text>
            </g>
          );
        })}

        {/* edge guide in the gap between bars */}
        <line
          x1={targetEdgeX}
          y1={TOP_Y + BAR_H + 3}
          x2={targetEdgeX}
          y2={BOTTOM_Y - 3}
          stroke={equal ? TEAL : INK_2}
          strokeWidth={equal ? 3 : 1.5}
          strokeDasharray={equal ? undefined : "4 3"}
          aria-hidden="true"
        />
        {equal && (
          <text
            x={VIEW_W / 2}
            y={80}
            textAnchor="middle"
            style={{
              fontFamily: "'Instrument Sans', system-ui, sans-serif",
              fontSize: 13,
              fontWeight: 700,
              fill: TEAL,
            }}
          >
            ✓ Same length: {numerator}/{denominator} = 3/4
          </text>
        )}

        {/* student bar */}
        <text x={BAR_X} y={BOTTOM_Y - 8} style={{ ...LABEL_STYLE, fontWeight: 700 }}>
          Your bar
        </text>
        <text x={BAR_X + BAR_W} y={BOTTOM_Y - 8} textAnchor="end" style={MONO_LABEL}>
          {numerator}/{denominator} shaded
        </text>
        {Array.from({ length: denominator }, (_, i) => {
          const x = BAR_X + (BAR_W * i) / denominator;
          const w = BAR_W / denominator;
          const shaded = i < numerator;
          return (
            <g key={i}>
              <rect
                x={x}
                y={BOTTOM_Y}
                width={w}
                height={BAR_H}
                fill={shaded ? TEAL : PAPER}
                stroke={INK}
                strokeWidth={1.5}
                pointerEvents="none"
              />
              <text
                x={x + w / 2}
                y={BOTTOM_Y + BAR_H / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                pointerEvents="none"
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: segFont,
                  fontWeight: shaded ? 700 : 400,
                  fill: shaded ? "#FFFFFF" : INK_2,
                }}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
        {/* Drag surface over the whole student bar (stepper + slider are
            the keyboard path). The piece rects above are pointer-events:
            none and this overlay is pointer-events: all, so a drag that
            starts on a shaded piece reaches the handlers exactly like one
            starting on the bare overlay (Victor defect #3) — fill-opacity
            0 alone did not guarantee that in every engine. */}
        <rect
          x={BAR_X}
          y={BOTTOM_Y}
          width={BAR_W}
          height={BAR_H}
          fill="#000000"
          fillOpacity={0}
          pointerEvents="all"
          style={{ cursor: "grab", touchAction: "none" }}
          onPointerDown={handleBarDown}
          onPointerMove={handleBarMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          aria-hidden="true"
        />
        {numerator > 0 && numerator < denominator && (
          <polygon
            points={`${myEdgeX - 6},${BOTTOM_Y - 10} ${myEdgeX + 6},${BOTTOM_Y - 10} ${myEdgeX},${BOTTOM_Y - 2}`}
            fill={INK}
            pointerEvents="none"
            aria-hidden="true"
          />
        )}
        <text x={BAR_X} y={BOTTOM_Y + BAR_H + 18} style={{ ...MONO_LABEL, fontSize: 11, fill: INK_2 }}>
          Each piece is 1/{denominator} of one whole bar.
        </text>
      </svg>

      <div className="studium-control-row">
        <SliderRow
          label="Pieces in your bar"
          value={denominator}
          min={2}
          max={12}
          step={1}
          unit="pieces"
          onChange={setDenom}
        />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
          marginTop: 10,
        }}
      >
        <span style={{ fontWeight: 600, fontSize: 15 }}>Shaded pieces</span>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          style={stepperBtn}
          aria-label={`Remove one shaded piece (now ${numerator}/${denominator})`}
          disabled={numerator <= 0}
          onClick={() => setNumer(numerator - 1)}
        >
          −
        </button>
        <strong
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 18,
            minWidth: "2.6em",
            textAlign: "center",
          }}
        >
          {numerator}/{denominator}
        </strong>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          style={stepperBtn}
          aria-label={`Add one shaded piece (now ${numerator}/${denominator})`}
          disabled={numerator >= denominator}
          onClick={() => setNumer(numerator + 1)}
        >
          +
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => {
            setDenominator(INITIAL_DENOM);
            setNumerator(INITIAL_NUMER);
          }}
        >
          Reset to 5/8
        </button>
      </div>

      <p style={{ margin: "10px 0 0", fontSize: 13.5, color: INK_2 }}>
        Drag along your bar to shade it. Goal: make your shaded edge land exactly on the target
        edge — then read both fractions.
      </p>

      <ReadoutLine text={readoutSentence(numerator, denominator)} />
    </WidgetShell>
  );
}
