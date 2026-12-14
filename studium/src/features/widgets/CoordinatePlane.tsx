/**
 * CoordinatePlane — points, quadrants, reflections and (in two-point
 * mode) the line through them, on −10..10 axes (VISUAL-MATH §1, §4).
 *
 * Predict: "In which quadrant is (−3, 4)?" (initial Point A).
 * Explore: drag A (or B in two-point mode), use the x/y sliders, reflect
 * in either axis (dashed ghost shows the pre-reflection point) or reset.
 * Check: the frozen WidgetShell grades only its own option/numeric
 * answers and cannot read canvas point positions, so the check is the
 * shell-graded option twin of "move the point to (2, −5)" — students can
 * still move Point A to (2, −5) beside the options during the check
 * phase, because the shell keeps the canvas live there. (Same pattern
 * as Marco's NumberLine; flagged for the CEO in the Kenji report.)
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow, SvgAxes } from "./primitives";
import {
  clamp,
  dist,
  fmtNum,
  pxToX,
  pxToY,
  snap,
  xToPx,
  yToPx,
  type Point,
} from "../../lib/widgetkit";
import { quadrantOf, reflect, slopeBetween } from "../../lib/geometry-widgets";

export interface CoordinatePlaneProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Pass-through context only (VISUAL-MATH §6); never branched on. */
  topicId?: string;
}

const VIEW_W = 484;
const VIEW_H = 480;
const OFFSET_X = 44;
const OFFSET_Y = 28;
const PLOT_W = 424;
const PLOT_H = 424;
const MIN = -10;
const MAX = 10;
const STEP = 1;

const INITIAL_A: Point = { x: -3, y: 4 };
const INITIAL_B: Point = { x: 3, y: -1 };

const toSvgPoint = (x: number, y: number): Point => ({
  x: OFFSET_X + xToPx(x, MIN, MAX, PLOT_W),
  y: OFFSET_Y + yToPx(y, MIN, MAX, PLOT_H),
});

const fromSvgPoint = (svgX: number, svgY: number): Point => ({
  x: pxToX(svgX - OFFSET_X, MIN, MAX, PLOT_W),
  y: pxToY(svgY - OFFSET_Y, MIN, MAX, PLOT_H),
});

const svgX = (x: number) => toSvgPoint(x, 0).x;
const svgY = (y: number) => toSvgPoint(0, y).y;

const LABEL_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fontWeight: 700,
  fill: "var(--ink, #1C2321)",
};
const QUADRANT_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 16,
  fontWeight: 700,
  fill: "var(--ink-2, #5B6561)",
};
const MUTED_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fill: "var(--ink-2, #5B6561)",
};

/** fmtNum with a true minus sign for display sentences. */
function fmtCoord(value: number): string {
  return fmtNum(value).replace("-", "−");
}

function coordText(p: Point): string {
  return `(${fmtCoord(p.x)}, ${fmtCoord(p.y)})`;
}

/** "(x, y), quadrant II"-style announcement sentence for one point. */
function pointSentence(name: string, p: Point): string {
  const where = quadrantOf(p);
  const head = `Point ${name} is at ${coordText(p)} — x = ${fmtCoord(p.x)}, y = ${fmtCoord(p.y)}.`;
  if (where === "origin") return `${head} That is the origin, where the axes cross — in no quadrant.`;
  if (where === "x-axis") return `${head} That is on the x-axis — in no quadrant.`;
  if (where === "y-axis") return `${head} That is on the y-axis — in no quadrant.`;
  return `${head} That is in quadrant ${where}.`;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

/** Reduced Δy/Δx fraction for integer-slope display, e.g. "−5/6", "2", "0". */
function slopeFraction(dx: number, dy: number): string {
  if (dy === 0) return "0";
  const g = gcd(dx, dy);
  const num = dy / g;
  const den = dx / g;
  const signedNum = den < 0 ? -num : num;
  const signedDen = Math.abs(den);
  if (signedDen === 1) return fmtCoord(signedNum);
  return `${fmtCoord(signedNum)}/${fmtCoord(signedDen)}`;
}

function lineSentence(a: Point, b: Point): string {
  const length = dist(a, b);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const slope = slopeBetween(a, b);
  const head = `Line through A ${coordText(a)} and B ${coordText(b)}: length ≈ ${fmtNum(length)} units, Δx = ${fmtCoord(dx)}, Δy = ${fmtCoord(dy)}.`;
  if (slope === null) return `${head} Δx = 0, so the line is vertical and its slope is undefined.`;
  return `${head} Slope = Δy/Δx = ${slopeFraction(dx, dy)} ≈ ${fmtNum(slope)}.`;
}

type Mode = "one" | "two";

export function CoordinatePlane({ onComplete }: CoordinatePlaneProps) {
  const [mode, setMode] = useState<Mode>("one");
  const [pointA, setPointA] = useState<Point>(INITIAL_A);
  const [pointB, setPointB] = useState<Point>(INITIAL_B);
  const [ghostA, setGhostA] = useState<Point | null>(null);
  const [ghostB, setGhostB] = useState<Point | null>(null);

  const twoPoints = mode === "two";

  const settlePoint = (next: Point): Point => ({
    x: clamp(snap(next.x, STEP), MIN, MAX),
    y: clamp(snap(next.y, STEP), MIN, MAX),
  });

  const switchMode = (next: Mode) => {
    setMode(next);
    // A ghost is "where this mode's point(s) stood before reflecting";
    // it would be ambiguous after a mode change, so it clears.
    setGhostA(null);
    setGhostB(null);
  };

  const doReflect = (axis: "x" | "y") => {
    setGhostA(pointA);
    setPointA(reflect(pointA, axis));
    if (twoPoints) {
      setGhostB(pointB);
      setPointB(reflect(pointB, axis));
    }
  };

  const reset = () => {
    setPointA(INITIAL_A);
    setPointB(INITIAL_B);
    setGhostA(null);
    setGhostB(null);
  };

  const aSvg = toSvgPoint(pointA.x, pointA.y);
  const bSvg = toSvgPoint(pointB.x, pointB.y);

  const ghostSentence = (() => {
    if (!ghostA && !ghostB) return null;
    const parts: string[] = [];
    if (ghostA) parts.push(`A was at ${coordText(ghostA)}`);
    if (twoPoints && ghostB) parts.push(`B was at ${coordText(ghostB)}`);
    return `Dashed ghost: ${parts.join("; ")} before the reflection. The solid point${twoPoints ? "s are" : " is"} the mirror image across the axis.`;
  })();

  const svgLabel = twoPoints
    ? `Coordinate plane from -10 to 10 on both axes. ${pointSentence("A", pointA)} ${pointSentence("B", pointB)} ${lineSentence(pointA, pointB)}`
    : `Coordinate plane from -10 to 10 on both axes. ${pointSentence("A", pointA)} Drag Point A, or use the x and y sliders.`;

  // Point labels sit clear of the canvas edges: flip the anchor near ±10.
  const labelA = (
    <text
      x={aSvg.x + (pointA.x >= 7 ? -12 : 12)}
      y={aSvg.y + (pointA.y >= 9 ? 20 : -14)}
      textAnchor={pointA.x >= 7 ? "end" : "start"}
      style={LABEL_STYLE}
    >
      A {coordText(pointA)}
    </text>
  );
  const labelB = twoPoints ? (
    <text
      x={bSvg.x + (pointB.x >= 7 ? -12 : 12)}
      y={bSvg.y + (pointB.y >= 9 ? 20 : -14)}
      textAnchor={pointB.x >= 7 ? "end" : "start"}
      style={LABEL_STYLE}
    >
      B {coordText(pointB)}
    </text>
  ) : null;

  const renderGhost = (ghost: Point | null, name: string) => {
    if (!ghost) return null;
    const g = toSvgPoint(ghost.x, ghost.y);
    return (
      <g aria-hidden="true">
        <circle
          cx={g.x}
          cy={g.y}
          r={10}
          fill="none"
          stroke="var(--ink-2, #5B6561)"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <text
          x={g.x}
          y={Math.max(14, g.y - 16)}
          textAnchor="middle"
          style={MUTED_STYLE}
        >
          original {name} {coordText(ghost)}
        </text>
      </g>
    );
  };

  return (
    <WidgetShell
      title="Coordinates: quadrants, points and reflections"
      predictPrompt="In which quadrant is (−3, 4)? Commit before you drag."
      predictOptions={["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"]}
      check={{
        question:
          "Move-the-point check: a point sits 2 units right of the y-axis and 5 units below the x-axis. Which point is it? (Drag Point A around above to test coordinates.)",
        options: ["(2, −5)", "(−2, 5)", "(5, −2)", "(−2, −5)"],
        answer: "(2, −5)",
        explanation:
          "x = 2 is right of the y-axis and y = −5 is below the x-axis, so (2, −5) sits in quadrant IV. (−2, 5) is its mirror in origin-through reflection; (5, −2) swaps the coordinates.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={svgLabel}
      >
        {/* Neutral tint on quadrants II and IV only; the printed Roman
            labels (not the tint) carry the quadrant meaning. */}
        <g aria-hidden="true">
          <rect
            x={svgX(MIN)}
            y={svgY(MAX)}
            width={svgX(0) - svgX(MIN)}
            height={svgY(0) - svgY(MAX)}
            fill="var(--surface-2, #F2EEE5)"
            opacity={0.55}
          />
          <rect
            x={svgX(0)}
            y={svgY(0)}
            width={svgX(MAX) - svgX(0)}
            height={svgY(MIN) - svgY(0)}
            fill="var(--surface-2, #F2EEE5)"
            opacity={0.55}
          />
        </g>

        {/* Odd-integer minor grid; SvgAxes draws the even grid, axes and labels. */}
        <g aria-hidden="true">
          {[-9, -7, -5, -3, -1, 1, 3, 5, 7, 9].map((t) => (
            <line
              key={`minor-v-${t}`}
              className="studium-axis-grid"
              x1={svgX(t)}
              y1={OFFSET_Y}
              x2={svgX(t)}
              y2={OFFSET_Y + PLOT_H}
            />
          ))}
          {[-9, -7, -5, -3, -1, 1, 3, 5, 7, 9].map((t) => (
            <line
              key={`minor-h-${t}`}
              className="studium-axis-grid"
              x1={OFFSET_X}
              y1={svgY(t)}
              x2={OFFSET_X + PLOT_W}
              y2={svgY(t)}
            />
          ))}
        </g>

        <SvgAxes
          xMin={MIN}
          xMax={MAX}
          yMin={MIN}
          yMax={MAX}
          width={PLOT_W}
          height={PLOT_H}
          offsetX={OFFSET_X}
          offsetY={OFFSET_Y}
          tickStep={2}
        />

        <g aria-hidden="true">
          <text x={svgX(9)} y={svgY(9)} textAnchor="middle" dominantBaseline="central" style={QUADRANT_STYLE}>
            I
          </text>
          <text x={svgX(-9)} y={svgY(9)} textAnchor="middle" dominantBaseline="central" style={QUADRANT_STYLE}>
            II
          </text>
          <text x={svgX(-9)} y={svgY(-9)} textAnchor="middle" dominantBaseline="central" style={QUADRANT_STYLE}>
            III
          </text>
          <text x={svgX(9)} y={svgY(-9)} textAnchor="middle" dominantBaseline="central" style={QUADRANT_STYLE}>
            IV
          </text>
        </g>

        {renderGhost(ghostA, "A")}
        {twoPoints && renderGhost(ghostB, "B")}

        {twoPoints && (
          <g aria-hidden="true">
            <line
              className="studium-graph-line"
              x1={aSvg.x}
              y1={aSvg.y}
              x2={bSvg.x}
              y2={bSvg.y}
            />
            <text
              x={(aSvg.x + bSvg.x) / 2}
              y={(aSvg.y + bSvg.y) / 2 - 10}
              textAnchor="middle"
              style={MUTED_STYLE}
            >
              line AB
            </text>
          </g>
        )}

        {labelA}
        {labelB}

        <DraggablePoint
          x={pointA.x}
          y={pointA.y}
          onChange={(next) => setPointA(settlePoint(next))}
          min={MIN}
          max={MAX}
          step={STEP}
          label="Point A"
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
        {twoPoints && (
          <DraggablePoint
            x={pointB.x}
            y={pointB.y}
            onChange={(next) => setPointB(settlePoint(next))}
            min={MIN}
            max={MAX}
            step={STEP}
            label="Point B"
            toSvgPoint={toSvgPoint}
            fromSvgPoint={fromSvgPoint}
          />
        )}
      </svg>

      <div className="studium-control-row">
        <SliderRow
          label="Point A x"
          value={pointA.x}
          min={MIN}
          max={MAX}
          step={STEP}
          onChange={(v) => setPointA((prev) => ({ x: v, y: prev.y }))}
          format={(v) => fmtCoord(v)}
        />
        <SliderRow
          label="Point A y"
          value={pointA.y}
          min={MIN}
          max={MAX}
          step={STEP}
          onChange={(v) => setPointA((prev) => ({ x: prev.x, y: v }))}
          format={(v) => fmtCoord(v)}
        />
        {twoPoints && (
          <>
            <SliderRow
              label="Point B x"
              value={pointB.x}
              min={MIN}
              max={MAX}
              step={STEP}
              onChange={(v) => setPointB((prev) => ({ x: v, y: prev.y }))}
              format={(v) => fmtCoord(v)}
            />
            <SliderRow
              label="Point B y"
              value={pointB.y}
              min={MIN}
              max={MAX}
              step={STEP}
              onChange={(v) => setPointB((prev) => ({ x: prev.x, y: v }))}
              format={(v) => fmtCoord(v)}
            />
          </>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
        <button
          type="button"
          className={`studium-widget__btn${twoPoints ? " studium-widget__btn--secondary" : ""}`}
          aria-pressed={!twoPoints}
          onClick={() => switchMode("one")}
        >
          One point
        </button>
        <button
          type="button"
          className={`studium-widget__btn${twoPoints ? "" : " studium-widget__btn--secondary"}`}
          aria-pressed={twoPoints}
          onClick={() => switchMode("two")}
        >
          Two points (line)
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => doReflect("x")}
        >
          Reflect in x-axis
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => doReflect("y")}
        >
          Reflect in y-axis
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={reset}
        >
          Reset point{twoPoints ? "s" : ""} to (−3, 4){twoPoints ? " and (3, −1)" : ""}
        </button>
      </div>

      <ReadoutLine text={pointSentence("A", pointA)} />
      {twoPoints && <ReadoutLine text={pointSentence("B", pointB)} />}
      {twoPoints && <ReadoutLine text={lineSentence(pointA, pointB)} />}
      {ghostSentence && <ReadoutLine text={ghostSentence} />}
    </WidgetShell>
  );
}
