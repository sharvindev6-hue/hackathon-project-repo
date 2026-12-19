/**
 * PythagorasLab — a right triangle with squares built on all three
 * sides, labelled with their areas a², b², c² (VISUAL-MATH §1, §4).
 *
 * The right angle at O is locked (square marker); the leg endpoints
 * A (on the x-axis) and B (on the y-axis) drag along their axes and are
 * mirrored by the a/b sliders. The diagram rescales to fit the canvas
 * as the legs change (equal x/y scale, so squares stay square), which
 * keeps the tiling insight — a² + b² = c² — visible at every size.
 *
 * Predict: legs 6 and 8 — hypotenuse 14, 10 or 12? (initial a=6, b=8)
 * Check: fresh legs 9 and 12 → c (numeric shell answer "15"); students
 * can set the sliders to 9 and 12 beside the check, since the shell
 * keeps the canvas live in the check phase but grades only its own
 * numeric answer.
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow } from "./primitives";
import { clamp, fmtNum, snap, type Point } from "../../lib/widgetkit";
import { pythagorasC, squareOnSegment } from "../../lib/geometry-widgets";

export interface PythagorasLabProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Pass-through context only (VISUAL-MATH §6); never branched on. */
  topicId?: string;
}

const VIEW_W = 560;
const VIEW_H = 420;
const OFFSET_X = 20;
const OFFSET_Y = 20;
const PLOT_W = 520;
const PLOT_H = 380;
const LEG_MIN = 3;
const LEG_MAX = 12;
const STEP = 1;

const ORIGIN: Point = { x: 0, y: 0 };
const INITIAL_A = 6;
const INITIAL_B = 8;

const PRESETS: { label: string; a: number; b: number }[] = [
  { label: "3-4-5", a: 3, b: 4 },
  { label: "6-8-10", a: 6, b: 8 },
  { label: "5-12-13", a: 5, b: 12 },
];

const LABEL_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fontWeight: 700,
  fill: "var(--ink, #1C2321)",
};
const SQUARE_LABEL_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 13,
  fontWeight: 700,
  fill: "var(--ink, #1C2321)",
};

function centroid(points: readonly Point[]): Point {
  const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length };
}

const clampLeg = (v: number) => clamp(snap(v, STEP), LEG_MIN, LEG_MAX);

export function PythagorasLab({ onComplete }: PythagorasLabProps) {
  const [a, setA] = useState(INITIAL_A);
  const [b, setB] = useState(INITIAL_B);

  const pointA: Point = { x: a, y: 0 };
  const pointB: Point = { x: 0, y: b };
  const c = pythagorasC(a, b);

  // Squares: a² below the x-axis, b² left of the y-axis, c² outward on
  // the hypotenuse (away from the right-angle corner).
  const squareA = squareOnSegment(ORIGIN, pointA, -1);
  const squareB = squareOnSegment(ORIGIN, pointB, 1);
  const squareC = squareOnSegment(pointB, pointA, 1);

  // Fit every square corner into the plot at one shared (equal) scale.
  const allCorners = [...squareA, ...squareB, ...squareC];
  const minX = Math.min(...allCorners.map((p) => p.x)) - 1;
  const maxX = Math.max(...allCorners.map((p) => p.x)) + 1;
  const minY = Math.min(...allCorners.map((p) => p.y)) - 1;
  const maxY = Math.max(...allCorners.map((p) => p.y)) + 1;
  const widthU = maxX - minX;
  const heightU = maxY - minY;
  const unit = Math.min(PLOT_W / widthU, PLOT_H / heightU);
  const spareX = (PLOT_W - widthU * unit) / 2;
  const spareY = (PLOT_H - heightU * unit) / 2;

  const toSvg = (x: number, y: number): Point => ({
    x: OFFSET_X + spareX + (x - minX) * unit,
    y: OFFSET_Y + spareY + (maxY - y) * unit,
  });
  const fromSvg = (svgX: number, svgY: number): Point => ({
    x: minX + (svgX - OFFSET_X - spareX) / unit,
    y: maxY - (svgY - OFFSET_Y - spareY) / unit,
  });

  const polyPoints = (points: readonly Point[]) =>
    points.map((p) => {
      const s = toSvg(p.x, p.y);
      return `${s.x},${s.y}`;
    }).join(" ");

  const svgOf = (p: Point): Point => toSvg(p.x, p.y);
  const centreA = svgOf(centroid(squareA));
  const centreB = svgOf(centroid(squareB));
  const centreC = svgOf(centroid(squareC));
  const originSvg = toSvg(0, 0);
  const aSvg = toSvg(a, 0);
  const bSvg = toSvg(0, b);
  const rightAngle = polyPoints([
    { x: 0.9, y: 0 },
    { x: 0.9, y: 0.9 },
    { x: 0, y: 0.9 },
  ]);

  const exactC = Number.isInteger(c);
  const readoutSides = `Legs a = ${fmtNum(a)} and b = ${fmtNum(b)}. Hypotenuse c = √(a² + b²) = √(${fmtNum(a * a)} + ${fmtNum(b * b)}) ${exactC ? "=" : "≈"} ${fmtNum(c)}.`;
  const readoutAreas = `Square areas: a² = ${fmtNum(a * a)}, b² = ${fmtNum(b * b)}, c² = ${fmtNum(c * c)}. Notice ${fmtNum(a * a)} + ${fmtNum(b * b)} = ${fmtNum(c * c)} — the two small squares exactly tile the big one, so c is never just a + b.`;

  return (
    <WidgetShell
      title="Pythagoras: the squares tile exactly"
      predictPrompt="Legs of 6 and 8: is the hypotenuse 14, 10, or 12? Commit before you drag."
      predictOptions={["14", "10", "12"]}
      check={{
        question:
          "Fresh numbers: legs a = 9 and b = 12. What is c, the hypotenuse? (Set the sliders to 9 and 12 to test it, then type c.)",
        answer: "15",
        explanation:
          "c = √(9² + 12²) = √(81 + 144) = √225 = 15. The areas add: 81 + 144 = 225 = 15².",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={`Right triangle with legs a = ${fmtNum(a)} and b = ${fmtNum(b)}, hypotenuse c = ${fmtNum(c)}. Squares on the sides have areas a squared = ${fmtNum(a * a)}, b squared = ${fmtNum(b * b)}, c squared = ${fmtNum(c * c)}. Drag endpoints A and B along the axes, or use the leg sliders.`}
      >
        {/* squares first, so the triangle sits cleanly on top */}
        <g aria-hidden="true">
          <polygon
            points={polyPoints(squareA)}
            fill="var(--primary-tint, #E3F0ED)"
            stroke="var(--ink, #1C2321)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <polygon
            points={polyPoints(squareB)}
            fill="var(--primary-tint, #E3F0ED)"
            stroke="var(--ink, #1C2321)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <polygon
            points={polyPoints(squareC)}
            fill="var(--primary-tint, #E3F0ED)"
            stroke="var(--ink, #1C2321)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <polygon
            points={polyPoints([ORIGIN, pointA, pointB])}
            fill="var(--surface, #FFFFFF)"
            stroke="var(--ink, #1C2321)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <polyline
            points={rightAngle}
            fill="none"
            stroke="var(--ink, #1C2321)"
            strokeWidth={1.5}
          />
          <text x={centreA.x} y={centreA.y} textAnchor="middle" dominantBaseline="central" style={SQUARE_LABEL_STYLE}>
            a² = {fmtNum(a * a)}
          </text>
          <text x={centreB.x} y={centreB.y} textAnchor="middle" dominantBaseline="central" style={SQUARE_LABEL_STYLE}>
            b² = {fmtNum(b * b)}
          </text>
          <text x={centreC.x} y={centreC.y} textAnchor="middle" dominantBaseline="central" style={SQUARE_LABEL_STYLE}>
            c² = {fmtNum(c * c)}
          </text>
          <text x={originSvg.x - 10} y={originSvg.y + 18} textAnchor="end" style={LABEL_STYLE}>
            O
          </text>
          <text x={bSvg.x - 12} y={bSvg.y - 10} textAnchor="middle" style={LABEL_STYLE}>
            B
          </text>
          <text x={aSvg.x + 4} y={aSvg.y + 22} textAnchor="middle" style={LABEL_STYLE}>
            A
          </text>
        </g>

        <DraggablePoint
          x={a}
          y={0}
          onChange={(next) => setA(clampLeg(next.x))}
          min={LEG_MIN}
          max={LEG_MAX}
          step={STEP}
          label="Leg a endpoint A (moves along the x-axis)"
          ariaValueText={`Leg a endpoint A: x = ${fmtNum(a)}`}
          toSvgPoint={toSvg}
          fromSvgPoint={fromSvg}
        />
        <DraggablePoint
          x={0}
          y={b}
          onChange={(next) => setB(clampLeg(next.y))}
          min={LEG_MIN}
          max={LEG_MAX}
          step={STEP}
          label="Leg b endpoint B (moves along the y-axis)"
          ariaValueText={`Leg b endpoint B: y = ${fmtNum(b)}`}
          ariaValueNow={b}
          toSvgPoint={toSvg}
          fromSvgPoint={fromSvg}
        />
      </svg>

      <div className="studium-control-row">
        <SliderRow label="Leg a" value={a} min={LEG_MIN} max={LEG_MAX} step={STEP} onChange={(v) => setA(clampLeg(v))} />
        <SliderRow label="Leg b" value={b} min={LEG_MIN} max={LEG_MAX} step={STEP} onChange={(v) => setB(clampLeg(v))} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="studium-widget__btn studium-widget__btn--secondary"
            aria-label={`Set legs a = ${preset.a}, b = ${preset.b} (${preset.label} triangle)`}
            onClick={() => {
              setA(preset.a);
              setB(preset.b);
            }}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => {
            setA(INITIAL_A);
            setB(INITIAL_B);
          }}
        >
          Reset to 6 and 8
        </button>
      </div>

      <ReadoutLine text={readoutSides} />
      <ReadoutLine text={readoutAreas} />
    </WidgetShell>
  );
}
