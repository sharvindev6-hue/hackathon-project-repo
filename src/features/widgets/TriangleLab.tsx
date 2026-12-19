/**
 * TriangleLab — draggable vertices A/B/C in a −6..6 box with live side
 * lengths, angles, a classification badge (acute/right/obtuse ×
 * scalene/isosceles/equilateral) and the fixed 180° angle-sum counter
 * (VISUAL-MATH §1, §4 triangle topics).
 *
 * Keyboard mirrors: every vertex is a focusable DraggablePoint
 * (←/→/↑/↓ move by 0.5, Shift+Arrow = fine step (step ÷10), aria-valuetext reads the
 * coordinates). Six extra sliders for three 2-D points would bury the
 * canvas, so the kit's arrow-key handle is the mirror here (§5 row 1).
 *
 * Predict: "Can a triangle have two obtuse angles?"
 * Check: angles 50° + 60° → third angle (numeric shell answer "70").
 * Note: an exact equilateral needs irrational height (3√3 over a
 * 6-unit base), unreachable on the 0.5 snap grid — the preset sets it
 * exactly; the first drag of a vertex re-snaps to the grid.
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SvgAxes } from "./primitives";
import {
  clamp,
  fmtNum,
  pxToX,
  pxToY,
  snap,
  xToPx,
  yToPx,
  type Point,
} from "../../lib/widgetkit";
import {
  classifyTriangle,
  sideLengths,
  triangleAngles,
  triangleArea,
} from "../../lib/geometry-widgets";

export interface TriangleLabProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Pass-through context only (VISUAL-MATH §6); never branched on. */
  topicId?: string;
}

const VIEW_W = 480;
const VIEW_H = 448;
const OFFSET_X = 40;
const OFFSET_Y = 24;
const PLOT_W = 400;
const PLOT_H = 400;
const MIN = -6;
const MAX = 6;
const STEP = 0.5;

const INITIAL: { A: Point; B: Point; C: Point } = {
  A: { x: -4, y: -3 },
  B: { x: 5, y: -3 },
  C: { x: -1, y: 2 },
};
const RIGHT_PRESET: { A: Point; B: Point; C: Point } = {
  A: { x: -4, y: -2 },
  B: { x: 4, y: -2 },
  C: { x: -4, y: 3 },
};
const ISOSCELES_PRESET: { A: Point; B: Point; C: Point } = {
  A: { x: -4, y: -2 },
  B: { x: 4, y: -2 },
  C: { x: 0, y: 3 },
};
const EQUILATERAL_PRESET: { A: Point; B: Point; C: Point } = {
  A: { x: -3, y: -2 },
  B: { x: 3, y: -2 },
  C: { x: 0, y: -2 + 3 * Math.sqrt(3) },
};

const toSvgPoint = (x: number, y: number): Point => ({
  x: OFFSET_X + xToPx(x, MIN, MAX, PLOT_W),
  y: OFFSET_Y + yToPx(y, MIN, MAX, PLOT_H),
});

const fromSvgPoint = (svgX: number, svgY: number): Point => ({
  x: pxToX(svgX - OFFSET_X, MIN, MAX, PLOT_W),
  y: pxToY(svgY - OFFSET_Y, MIN, MAX, PLOT_H),
});

const LABEL_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fontWeight: 700,
  fill: "var(--ink, #1C2321)",
};
const ANGLE_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fill: "var(--ink, #1C2321)",
};

function fmtDeg(value: number): string {
  return `${fmtNum(value, 1)}°`;
}

function capFirst(text: string): string {
  return text.length === 0 ? text : `${text[0].toUpperCase()}${text.slice(1)}`;
}

const BADGE_STYLE: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: 36,
  padding: "6px 14px",
  borderRadius: 999,
  border: "2px solid var(--primary, #0E6B5E)",
  background: "var(--primary-tint, #E3F0ED)",
  color: "var(--ink, #1C2321)",
  fontSize: 15,
  fontWeight: 700,
};

type VertexKey = "A" | "B" | "C";

export function TriangleLab({ onComplete }: TriangleLabProps) {
  const [vertices, setVertices] = useState(INITIAL);

  const { A, B, C } = vertices;
  const sides = sideLengths(A, B, C);
  const angles = triangleAngles(A, B, C);
  const area = triangleArea(A, B, C);
  const degenerate = area <= 1e-9 || Math.min(sides.a, sides.b, sides.c) <= 1e-9;
  const classification = classifyTriangle(angles, sides);
  const angleSum = angles.A + angles.B + angles.C;

  const setVertex = (key: VertexKey) => (next: Point) => {
    setVertices((prev) => ({
      ...prev,
      [key]: {
        x: clamp(snap(next.x, STEP), MIN, MAX),
        y: clamp(snap(next.y, STEP), MIN, MAX),
      },
    }));
  };

  const applyPreset = (preset: { A: Point; B: Point; C: Point }) => setVertices(preset);

  const centroidData: Point = {
    x: (A.x + B.x + C.x) / 3,
    y: (A.y + B.y + C.y) / 3,
  };
  const centroidSvg = toSvgPoint(centroidData.x, centroidData.y);

  /** SVG point offset from `p`'s rendering: outward = away from the centroid. */
  const offsetSvg = (p: Point, distPx: number, outward: boolean): Point => {
    const s = toSvgPoint(p.x, p.y);
    const dx = s.x - centroidSvg.x;
    const dy = s.y - centroidSvg.y;
    const len = Math.hypot(dx, dy);
    const ux = len === 0 ? 0 : dx / len;
    const uy = len === 0 ? -1 : dy / len;
    const dir = outward ? 1 : -1;
    return { x: s.x + dir * distPx * ux, y: s.y + dir * distPx * uy };
  };

  const midpoint = (p: Point, q: Point): Point => ({
    x: (p.x + q.x) / 2,
    y: (p.y + q.y) / 2,
  });

  const aSvg = toSvgPoint(A.x, A.y);
  const bSvg = toSvgPoint(B.x, B.y);
  const cSvg = toSvgPoint(C.x, C.y);

  const sideLabel = (mid: Point, text: string) => {
    const pos = offsetSvg(mid, 16, true);
    return (
      <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="central" style={LABEL_STYLE}>
        {text}
      </text>
    );
  };

  const vertexLabel = (key: VertexKey, p: Point, angle: number) => {
    const outside = offsetSvg(p, 26, true);
    const inside = offsetSvg(p, 24, false);
    return (
      <g key={key} aria-hidden="true">
        <text x={outside.x} y={outside.y} textAnchor="middle" dominantBaseline="central" style={LABEL_STYLE}>
          {key}
        </text>
        {!degenerate && (
          <text x={inside.x} y={inside.y} textAnchor="middle" dominantBaseline="central" style={ANGLE_STYLE}>
            {fmtDeg(angle)}
          </text>
        )}
      </g>
    );
  };

  const readoutSides = degenerate
    ? "Vertices A, B and C are squashed onto one line (area 0) — that is not a triangle yet. Drag a vertex away from the line."
    : `Sides: a (B–C) = ${fmtNum(sides.a)}, b (C–A) = ${fmtNum(sides.b)}, c (A–B) = ${fmtNum(sides.c)}. Angles: A = ${fmtDeg(angles.A)}, B = ${fmtDeg(angles.B)}, C = ${fmtDeg(angles.C)}.`;

  const readoutClass = degenerate
    ? "Angle sum is not meaningful until there is a triangle: drag a vertex off the line, then the three angles will always add to 180°."
    : `This is a ${classification.label} triangle. Angles add up: ${fmtDeg(angles.A)} + ${fmtDeg(angles.B)} + ${fmtDeg(angles.C)} = ${fmtNum(angleSum)}° — always 180°, whatever shape you drag.`;

  const badgeText = degenerate
    ? "Degenerate — not a triangle yet"
    : `${capFirst(classification.label)} triangle`;

  const svgLabel = degenerate
    ? `Triangle lab, vertices in a box from -6 to 6. ${readoutSides}`
    : `Triangle lab, vertices in a box from -6 to 6. ${capFirst(classification.label)} triangle. Sides a = ${fmtNum(sides.a)}, b = ${fmtNum(sides.b)}, c = ${fmtNum(sides.c)}. Angles A = ${fmtDeg(angles.A)}, B = ${fmtDeg(angles.B)}, C = ${fmtDeg(angles.C)}, summing to 180 degrees.`;

  return (
    <WidgetShell
      title="Sides and angles: classify the triangle"
      predictPrompt="Can a triangle have two obtuse angles? Commit before you drag."
      predictOptions={["Yes — two obtuse angles fit", "No — the angles must add to 180°"]}
      check={{
        question: "Two angles of a triangle are 50° and 60°. What is the third angle, in degrees?",
        answer: "70",
        explanation:
          "180° − 50° − 60° = 70°. All three angles are under 90°, so this triangle is acute — and with only 180° to spend, a second obtuse angle (> 90°) could never fit.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={svgLabel}
      >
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
        <polygon
          points={`${aSvg.x},${aSvg.y} ${bSvg.x},${bSvg.y} ${cSvg.x},${cSvg.y}`}
          fill="var(--primary-tint, #E3F0ED)"
          fillOpacity={0.65}
          stroke="var(--ink, #1C2321)"
          strokeWidth={2}
          strokeLinejoin="round"
          aria-hidden="true"
        />
        <g aria-hidden="true">
          {sideLabel(midpoint(B, C), `a = ${fmtNum(sides.a)}`)}
          {sideLabel(midpoint(C, A), `b = ${fmtNum(sides.b)}`)}
          {sideLabel(midpoint(A, B), `c = ${fmtNum(sides.c)}`)}
        </g>
        {vertexLabel("A", A, angles.A)}
        {vertexLabel("B", B, angles.B)}
        {vertexLabel("C", C, angles.C)}

        <DraggablePoint
          x={A.x}
          y={A.y}
          onChange={setVertex("A")}
          min={MIN}
          max={MAX}
          step={STEP}
          label="Vertex A"
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
        <DraggablePoint
          x={B.x}
          y={B.y}
          onChange={setVertex("B")}
          min={MIN}
          max={MAX}
          step={STEP}
          label="Vertex B"
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
        <DraggablePoint
          x={C.x}
          y={C.y}
          onChange={setVertex("C")}
          min={MIN}
          max={MAX}
          step={STEP}
          label="Vertex C"
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
      </svg>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
        <span style={BADGE_STYLE} aria-hidden="true">
          {badgeText}
        </span>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => applyPreset(RIGHT_PRESET)}
        >
          Right-angled preset
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => applyPreset(ISOSCELES_PRESET)}
        >
          Isosceles preset
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => applyPreset(EQUILATERAL_PRESET)}
        >
          Equilateral preset
        </button>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => applyPreset(INITIAL)}
        >
          Reset
        </button>
      </div>

      <ReadoutLine text={readoutSides} />
      <ReadoutLine text={readoutClass} />
    </WidgetShell>
  );
}
