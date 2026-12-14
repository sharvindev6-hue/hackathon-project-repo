/**
 * RateSecant — Lena's rate-secant widget (VISUAL-MATH §1).
 *
 * Curve y = x². Point A is fixed at x = 1 to start (draggable along the
 * curve), point B is draggable along the curve too. The teal secant line
 * through A and B has slope Δy/Δx = the average rate of change of x²
 * between the two x-values. The dashed ink tangent at A is the limit the
 * secant slope approaches as B closes in (slope 2 at A, where x = 1).
 *
 * Marco's integrator rules: the shell grades only its own answers, so the
 * check is a self-contained numeric question with a bare ASCII answer and
 * "type just the number" in the prompt; the explore controls (B-closer
 * button, A/B sliders, draggable points) stay live beside the check.
 */
import { useId, useState } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow, SvgAxes } from "./primitives";
import { clamp, fmtNum, pxToX, pxToY, snap, xToPx, yToPx } from "../../lib/widgetkit";
import { evalQuadratic, slopeBetween } from "../../lib/functions-widgets";

export interface RateSecantProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Analytics/context only; never branches curriculum logic. */
  topicId?: string;
}

const VIEW_W = 480;
const VIEW_H = 400;
const OFFSET_X = 36;
const OFFSET_Y = 20;
const PLOT_W = 432;
const PLOT_H = 360;
const X_MIN = -3;
const X_MAX = 5;
const Y_MIN = -2;
const Y_MAX = 10;
const POINT_MIN = -2;
const POINT_MAX = 3;
const POINT_STEP = 0.25;
const INITIAL_A_X = 1;
const INITIAL_B_X = 3;

const INK = "var(--ink, #1C2321)";

const squareY = (x: number) => evalQuadratic(1, 0, 0, x);

const toSvgPoint = (x: number, y: number) => ({
  x: OFFSET_X + xToPx(x, X_MIN, X_MAX, PLOT_W),
  y: OFFSET_Y + yToPx(y, Y_MIN, Y_MAX, PLOT_H),
});

const fromSvgPoint = (svgX: number, svgY: number) => ({
  x: pxToX(svgX - OFFSET_X, X_MIN, X_MAX, PLOT_W),
  y: pxToY(svgY - OFFSET_Y, Y_MIN, Y_MAX, PLOT_H),
});

/** Display number: fmtNum with a true minus sign. */
function num(value: number): string {
  return fmtNum(value).replace("-", "−");
}

function pointText(x: number, y: number): string {
  return `(${num(x)}, ${num(y)})`;
}

/** Sampled polyline in SVG coords for y = x² over the full x domain. */
function curvePath(): string {
  const parts: string[] = [];
  for (let x = X_MIN; x <= X_MAX + 1e-9; x += 0.25) {
    const p = toSvgPoint(x, squareY(x));
    parts.push(`${parts.length === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`);
  }
  return parts.join(" ");
}

export function RateSecant({ onComplete }: RateSecantProps) {
  const [aX, setAX] = useState(INITIAL_A_X);
  const [bX, setBX] = useState(INITIAL_B_X);

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const clipId = `studium-secant-clip-${rawId}`;

  const aY = squareY(aX);
  const bY = squareY(bX);
  const secantSlope = slopeBetween({ x: aX, y: aY }, { x: bX, y: bY });
  const tangentSlope = 2 * aX; // derivative of x^2 at A: the limit B closes in on
  const distance = Math.abs(bX - aX);
  const isClose = distance <= 0.26;

  // Keep A and B from landing on the same point (slope would be undefined):
  // a coincident request steps one grid step away from the other point.
  const separated = (nextX: number, otherX: number, preferredDir: 1 | -1): number => {
    const snapped = clamp(snap(nextX, POINT_STEP), POINT_MIN, POINT_MAX);
    if (Math.abs(snapped - otherX) > 1e-9) return snapped;
    const stepped = snapped + preferredDir * POINT_STEP;
    return clamp(
      stepped >= POINT_MIN && stepped <= POINT_MAX ? stepped : snapped - preferredDir * POINT_STEP,
      POINT_MIN,
      POINT_MAX,
    );
  };

  const handleAChange = (next: { x: number; y: number }) => {
    // next.y ignored: A lives ON y = x^2, only its x is state.
    setAX(separated(next.x, bX, -1));
  };
  const handleBChange = (next: { x: number; y: number }) => {
    setBX(separated(next.x, aX, 1));
  };

  const moveBCloser = () => {
    // Halve the gap to A each press: 3 -> 2 -> 1.5 -> 1.25 … slope -> 2.
    const next = aX + (bX - aX) / 2;
    setBX(Number(clamp(snap(next, 0.05), POINT_MIN, POINT_MAX).toFixed(4)));
  };

  const reset = () => {
    setAX(INITIAL_A_X);
    setBX(INITIAL_B_X);
  };

  // Secant + tangent lines extended across the plot (clipped to it).
  const secantAt = (x: number) => aY + secantSlope * (x - aX);
  const tangentAt = (x: number) => aY + tangentSlope * (x - aX);
  const aSvg = toSvgPoint(aX, aY);
  const bSvg = toSvgPoint(bX, bY);
  const tangentLabelX = Math.min(aSvg.x + 12, OFFSET_X + PLOT_W - 150);
  const tangentLabelY = Math.max(aSvg.y - 14, OFFSET_Y + 14);

  const readout = `A is at ${pointText(aX, aY)} and B is at ${pointText(bX, bY)}. Average rate (secant slope) = Δy/Δx = (${num(bY)} − ${num(aY)})/(${num(bX)} − ${num(aX)}) = ${num(secantSlope)}.`;
  const hint = isClose
    ? `B is very close to A: the secant slope ${num(secantSlope)} is nearly the tangent slope ${num(tangentSlope)} at A (dashed line).`
    : `Drag B closer to A (or press “B closer”) — the secant slope heads toward the tangent slope ${num(tangentSlope)} at A, shown dashed.`;

  return (
    <WidgetShell
      title="Rate of change: secant slopes close in"
      predictPrompt="As B gets closer to A, the secant slope approaches 0, 1, or 2?"
      predictOptions={["0", "1", "2"]}
      check={{
        question:
          "Check: what is the average rate of change of y = x² from x = 1 to x = 3? (Type just the number.)",
        answer: "4",
        explanation: "Average rate = Δy/Δx = (9 − 1)/(3 − 1) = 8/2 = 4.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={`Curve y = x squared. Point A at ${pointText(aX, aY)}, point B at ${pointText(bX, bY)}. Secant slope is ${fmtNum(secantSlope)}.`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={OFFSET_X} y={OFFSET_Y} width={PLOT_W} height={PLOT_H} />
          </clipPath>
        </defs>
        <SvgAxes
          xMin={X_MIN}
          xMax={X_MAX}
          yMin={Y_MIN}
          yMax={Y_MAX}
          width={PLOT_W}
          height={PLOT_H}
          offsetX={OFFSET_X}
          offsetY={OFFSET_Y}
          tickStep={1}
        />

        {/* Rise/run guides between A and B (dashed, with Δ labels). */}
        {distance > 0.3 && (
          <g aria-hidden="true">
            <line
              x1={aSvg.x}
              y1={aSvg.y}
              x2={bSvg.x}
              y2={aSvg.y}
              stroke={INK}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              opacity={0.6}
            />
            <line
              x1={bSvg.x}
              y1={aSvg.y}
              x2={bSvg.x}
              y2={bSvg.y}
              stroke={INK}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              opacity={0.6}
            />
            <text
              x={(aSvg.x + bSvg.x) / 2}
              y={aSvg.y - 8}
              textAnchor="middle"
              style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
            >
              Δx
            </text>
            <text
              x={bSvg.x + 10}
              y={(aSvg.y + bSvg.y) / 2}
              dominantBaseline="middle"
              style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
            >
              Δy
            </text>
          </g>
        )}

        <g clipPath={`url(#${clipId})`}>
          <path className="studium-graph-line" d={curvePath()} />
          {/* Tangent at A: the limit, dashed ink with its own label. */}
          <line
            x1={OFFSET_X}
            y1={OFFSET_Y + yToPx(tangentAt(X_MIN), Y_MIN, Y_MAX, PLOT_H)}
            x2={OFFSET_X + PLOT_W}
            y2={OFFSET_Y + yToPx(tangentAt(X_MAX), Y_MIN, Y_MAX, PLOT_H)}
            stroke={INK}
            strokeWidth={2}
            strokeDasharray="7 6"
            fill="none"
          />
          {/* Secant through A and B: solid teal. */}
          <line
            className="studium-graph-line"
            x1={OFFSET_X}
            y1={OFFSET_Y + yToPx(secantAt(X_MIN), Y_MIN, Y_MAX, PLOT_H)}
            x2={OFFSET_X + PLOT_W}
            y2={OFFSET_Y + yToPx(secantAt(X_MAX), Y_MIN, Y_MAX, PLOT_H)}
          />
        </g>
        <text
          x={tangentLabelX}
          y={tangentLabelY}
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
          pointerEvents="none"
        >
          tangent at A (limit)
        </text>

        <DraggablePoint
          x={aX}
          y={aY}
          onChange={handleAChange}
          min={POINT_MIN}
          max={POINT_MAX}
          step={POINT_STEP}
          label="Point A on y = x squared — drag sideways"
          ariaValueText={`Point A on y = x\u00B2: x = ${fmtNum(aX)}, y = ${fmtNum(aY)}`}
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
        <DraggablePoint
          x={bX}
          y={bY}
          onChange={handleBChange}
          min={POINT_MIN}
          max={POINT_MAX}
          step={POINT_STEP}
          label="Point B on y = x squared — drag sideways"
          ariaValueText={`Point B on y = x\u00B2: x = ${fmtNum(bX)}, y = ${fmtNum(bY)}`}
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
        <text
          x={aSvg.x + 12}
          y={aSvg.y + 20}
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
          pointerEvents="none"
        >
          A {pointText(aX, aY)}
        </text>
        <text
          x={bSvg.x - 12}
          y={bSvg.y - 12}
          textAnchor="end"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
          pointerEvents="none"
        >
          B {pointText(bX, bY)}
        </text>
        <text
          x={OFFSET_X + PLOT_W}
          y={OFFSET_Y + 16}
          textAnchor="end"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, fill: INK }}
          pointerEvents="none"
        >
          y = x²
        </text>
      </svg>

      <div className="studium-control-row">
        <SliderRow
          label="Point A x"
          value={aX}
          min={POINT_MIN}
          max={POINT_MAX}
          step={POINT_STEP}
          onChange={(v) => setAX(separated(v, bX, -1))}
        />
        <SliderRow
          label="Point B x"
          value={bX}
          min={POINT_MIN}
          max={POINT_MAX}
          step={POINT_STEP}
          onChange={(v) => setBX(separated(v, aX, 1))}
        />
      </div>

      <div
        role="group"
        aria-label="Move point B"
        style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}
      >
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={moveBCloser}
          disabled={distance <= 0.06}
        >
          B closer to A →
        </button>
        <button type="button" className="studium-widget__btn studium-widget__btn--secondary" onClick={reset}>
          Reset A at x = 1, B at x = 3
        </button>
      </div>

      <ReadoutLine text={readout} />
      <ReadoutLine text={hint} />
    </WidgetShell>
  );
}
