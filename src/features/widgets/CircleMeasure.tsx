/**
 * CircleMeasure — drag the centre, slide the radius, and watch
 * circumference, area and the constant ratio C/d = π (VISUAL-MATH §1
 * circle-measure extension, §2 semantics).
 *
 * Axes run −8..8. The centre is draggable inside −2..2 (0.5 steps, so a
 * radius-6 circle always stays on the axes); the radius slider runs
 * 1..6 in 0.5 steps and is the keyboard mirror for resizing.
 *
 * Predict: "If the radius doubles, area doubles or quadruples?"
 * Check: r = 3 area, numeric. Kit note: WidgetShell grades numeric
 * answers with an exact 1e-9 match and has no tolerance setting, so
 * the question pins the answer to 2 decimal places ("28.27") — flagged
 * for the CEO; a shell tolerance option would let students type 28.27,
 * 28.274… or 9π interchangeably.
 */
import { useState, type CSSProperties } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow, SvgAxes } from "./primitives";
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
import { circleCA } from "../../lib/geometry-widgets";

export interface CircleMeasureProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Pass-through context only (VISUAL-MATH §6); never branched on. */
  topicId?: string;
}

const VIEW_W = 460;
const VIEW_H = 440;
const OFFSET_X = 40;
const OFFSET_Y = 20;
const PLOT_W = 400;
const PLOT_H = 400;
const MIN = -8;
const MAX = 8;
const CENTRE_MIN = -2;
const CENTRE_MAX = 2;
const CENTRE_STEP = 0.5;
const RADIUS_MIN = 1;
const RADIUS_MAX = 6;
const RADIUS_STEP = 0.5;

const INITIAL_CENTRE: Point = { x: 0, y: 0 };
const INITIAL_RADIUS = 2;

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
const MUTED_STYLE: CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 12,
  fill: "var(--ink-2, #5B6561)",
};

function fmtCoord(value: number): string {
  return fmtNum(value).replace("-", "−");
}

/** "(x − h)² + (y − k)² = r²" with signs folded in, e.g. "(x − 1)² + (y + 0.5)² = 4". */
function equationText(centre: Point, r: number): string {
  const term = (variable: string, offset: number) => {
    if (offset === 0) return `${variable}²`;
    return offset > 0
      ? `(${variable} − ${fmtCoord(offset)})²`
      : `(${variable} + ${fmtCoord(Math.abs(offset))})²`;
  };
  return `${term("x", centre.x)} + ${term("y", centre.y)} = ${fmtCoord(r * r)}`;
}

export function CircleMeasure({ onComplete }: CircleMeasureProps) {
  const [centre, setCentre] = useState<Point>(INITIAL_CENTRE);
  const [radius, setRadius] = useState(INITIAL_RADIUS);

  const { C, A, ratio } = circleCA(radius);
  const diameter = 2 * radius;

  const setRadiusClamped = (v: number) =>
    setRadius(clamp(snap(v, RADIUS_STEP), RADIUS_MIN, RADIUS_MAX));

  const handleCentreChange = (next: Point) =>
    setCentre({
      x: clamp(snap(next.x, CENTRE_STEP), CENTRE_MIN, CENTRE_MAX),
      y: clamp(snap(next.y, CENTRE_STEP), CENTRE_MIN, CENTRE_MAX),
    });

  const centreSvg = toSvgPoint(centre.x, centre.y);
  const rightSvg = toSvgPoint(centre.x + radius, centre.y);
  const leftSvg = toSvgPoint(centre.x - radius, centre.y);
  const rPx = radius * (PLOT_W / (MAX - MIN));

  const readoutCircumference = `Radius r = ${fmtNum(radius)}, diameter d = ${fmtNum(diameter)}. Circumference C = 2πr ≈ ${fmtNum(C)}, so C ÷ d ≈ ${fmtNum(ratio, 4)} — that is π (≈ 3.1416), and it stays π whatever radius you drag to.`;
  const readoutArea = `Area A = πr² ≈ ${fmtNum(A)}. Circle equation: ${equationText(centre, radius)} — centre (${fmtCoord(centre.x)}, ${fmtCoord(centre.y)}), radius ${fmtNum(radius)}.`;

  const svgLabel = `Circle on axes from -8 to 8. Centre (${fmtCoord(centre.x)}, ${fmtCoord(centre.y)}), radius ${fmtNum(radius)}, diameter ${fmtNum(diameter)}. Circumference ≈ ${fmtNum(C)}, area ≈ ${fmtNum(A)}, circumference divided by diameter ≈ ${fmtNum(ratio, 4)}.`;

  return (
    <WidgetShell
      title="Circles: does C/d ever move? (It does not)"
      predictPrompt="If the radius doubles, what happens to the area? Commit before you drag."
      predictOptions={["Area quadruples (×4)", "Area doubles (×2)", "Area stays the same"]}
      check={{
        question:
          "r = 3: what is the area? Give your answer to 2 decimal places. (Set the radius slider to 3 to test it — but type the number, units².)",
        answer: "28.27",
        explanation:
          "A = πr² = π × 3² = 9π ≈ 28.27 (to 2 decimal places). Doubling r to 6 would give 36π ≈ 113.10 — four times the area, not twice.",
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

        <circle
          cx={centreSvg.x}
          cy={centreSvg.y}
          r={rPx}
          fill="var(--primary-tint, #E3F0ED)"
          fillOpacity={0.6}
          stroke="var(--primary, #0E6B5E)"
          strokeWidth={3}
          aria-hidden="true"
        />

        {/* diameter (dashed, ink-2) under the solid radius segment */}
        <g aria-hidden="true">
          <line
            x1={leftSvg.x}
            y1={centreSvg.y}
            x2={rightSvg.x}
            y2={centreSvg.y}
            stroke="var(--ink-2, #5B6561)"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          <line
            x1={centreSvg.x}
            y1={centreSvg.y}
            x2={rightSvg.x}
            y2={centreSvg.y}
            stroke="var(--ink, #1C2321)"
            strokeWidth={2}
          />
          <circle cx={rightSvg.x} cy={rightSvg.y} r={3.5} fill="var(--ink, #1C2321)" />
          <text
            x={(centreSvg.x + rightSvg.x) / 2}
            y={centreSvg.y - 10}
            textAnchor="middle"
            style={LABEL_STYLE}
          >
            r = {fmtNum(radius)}
          </text>
          <text
            x={centreSvg.x}
            y={centreSvg.y + 28}
            textAnchor="middle"
            style={MUTED_STYLE}
          >
            d = {fmtNum(diameter)}
          </text>
          <text
            x={centreSvg.x - 14}
            y={centreSvg.y - 14}
            textAnchor="end"
            style={LABEL_STYLE}
          >
            centre ({fmtCoord(centre.x)}, {fmtCoord(centre.y)})
          </text>
        </g>

        <DraggablePoint
          x={centre.x}
          y={centre.y}
          onChange={handleCentreChange}
          min={CENTRE_MIN}
          max={CENTRE_MAX}
          step={CENTRE_STEP}
          label="Circle centre"
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
      </svg>

      <div className="studium-control-row">
        <SliderRow
          label="Radius r"
          value={radius}
          min={RADIUS_MIN}
          max={RADIUS_MAX}
          step={RADIUS_STEP}
          onChange={setRadiusClamped}
          unit="units"
        />
        <SliderRow
          label="Centre x"
          value={centre.x}
          min={CENTRE_MIN}
          max={CENTRE_MAX}
          step={CENTRE_STEP}
          onChange={(v) => handleCentreChange({ x: v, y: centre.y })}
          format={(v) => fmtCoord(v)}
        />
        <SliderRow
          label="Centre y"
          value={centre.y}
          min={CENTRE_MIN}
          max={CENTRE_MAX}
          step={CENTRE_STEP}
          onChange={(v) => handleCentreChange({ x: centre.x, y: v })}
          format={(v) => fmtCoord(v)}
        />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => {
            setCentre(INITIAL_CENTRE);
            setRadius(INITIAL_RADIUS);
          }}
        >
          Reset centre and radius
        </button>
      </div>

      <ReadoutLine text={readoutCircumference} />
      <ReadoutLine text={readoutArea} />
    </WidgetShell>
  );
}
