/**
 * VectorArrow — a vector from the origin on −10..10 axes; drag its tip
 * (true 2-D, amber DraggablePoint) or use the Δx/Δy sliders and steppers
 * (VISUAL-MATH §1 vector-arrow, §§2/3/5 binding: teal arrow, amber only
 * on the handle, every number also present as readout text).
 *
 * The plot is square (equal x/y scale) so the drawn direction is the
 * true direction. Readouts give the components, the placement by signs
 * (exact words from geometry2-widgets.vectorLocation), the magnitude from
 * Pythagoras to 1dp (with an exact √n form when Δx² + Δy² is a
 * non-square integer, e.g. √13 ≈ 3.6 for (2, 3)), and the direction in
 * degrees anticlockwise from the positive x-axis, 0° to 360° — undefined
 * in words for the zero vector.
 *
 * Predict: doubling both components doubles the magnitude (true for any
 * non-zero initial vector; the initial tip is (3, 4)).
 * Check: magnitude of (3, 4) — numeric "5" with tolerance 0.01.
 */
import { useId, useState } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow, SvgAxes } from "./primitives";
import { clamp, fmtNum, pxToX, pxToY, xToPx, yToPx } from "../../lib/widgetkit";
import { vectorLocation, vectorDirection, vectorMagnitude } from "../../lib/geometry2-widgets";

export interface VectorArrowProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Analytics/context only; never branches curriculum logic. */
  topicId?: string;
}

const VIEW_W = 480;
const VIEW_H = 400;
const OFFSET_X = 60;
const OFFSET_Y = 20;
const PLOT_W = 360;
const PLOT_H = 360;
const MIN = -10;
const MAX = 10;
const STEP = 0.5;
const INITIAL_DX = 3;
const INITIAL_DY = 4;

const INK = "var(--ink, #1c2321)";
const INK_2 = "var(--ink-2, #5b6561)";
const TEAL = "var(--teal, #0e6b5e)";

const toSvgPoint = (x: number, y: number) => ({
  x: OFFSET_X + xToPx(x, MIN, MAX, PLOT_W),
  y: OFFSET_Y + yToPx(y, MIN, MAX, PLOT_H),
});

const fromSvgPoint = (svgX: number, svgY: number) => ({
  x: pxToX(svgX - OFFSET_X, MIN, MAX, PLOT_W),
  y: pxToY(svgY - OFFSET_Y, MIN, MAX, PLOT_H),
});

/** Display number: fmtNum with a true minus sign. */
function num(value: number): string {
  return fmtNum(value).replace("-", "−");
}

const PRESETS: { dx: number; dy: number; label: string }[] = [
  { dx: 2, dy: 3, label: "Vector (2, 3)" },
  { dx: -4, dy: 3, label: "Vector (−4, 3)" },
  { dx: 0, dy: 0, label: "Zero vector (0, 0)" },
];

export function VectorArrow({ onComplete }: VectorArrowProps) {
  const [dx, setDx] = useState(INITIAL_DX);
  const [dy, setDy] = useState(INITIAL_DY);

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const titleId = `studium-vector-title-${rawId}`;
  const descId = `studium-vector-desc-${rawId}`;

  const setComponentX = (value: number) => setDx(clamp(value, MIN, MAX));
  const setComponentY = (value: number) => setDy(clamp(value, MIN, MAX));

  const isZero = dx === 0 && dy === 0;
  const magnitude = vectorMagnitude(dx, dy);
  const direction = vectorDirection(dx, dy);
  const placement = vectorLocation(dx, dy);
  const placementPhrase = isZero
    ? "at the origin — the zero vector"
    : placement.startsWith("Quadrant")
      ? `in ${placement}`
      : `on the ${placement}`;

  // Exact-root form for the magnitude readout: when Δx² + Δy² is a
  // non-square integer (e.g. (2, 3) → 13), show √13 ≈ 3.6, not just 3.6.
  const squared = dx * dx + dy * dy;
  const exactRoot =
    Number.isInteger(squared) && !Number.isInteger(Math.sqrt(squared)) ? `√${squared}` : null;

  const originSvg = toSvgPoint(0, 0);
  const tipSvg = toSvgPoint(dx, dy);

  // Arrowhead: a small teal triangle at the tip, aligned with the arrow.
  const svgLength = Math.hypot(tipSvg.x - originSvg.x, tipSvg.y - originSvg.y);
  const arrowHeadPoints = (() => {
    if (svgLength === 0) return null;
    const ux = (tipSvg.x - originSvg.x) / svgLength;
    const uy = (tipSvg.y - originSvg.y) / svgLength;
    const backX = tipSvg.x - ux * 18;
    const backY = tipSvg.y - uy * 18;
    const left = `${(backX - uy * 8).toFixed(2)},${(backY + ux * 8).toFixed(2)}`;
    const right = `${(backX + uy * 8).toFixed(2)},${(backY - ux * 8).toFixed(2)}`;
    return `${tipSvg.x.toFixed(2)},${tipSvg.y.toFixed(2)} ${left} ${right}`;
  })();

  const readoutComponents = `Vector v = (Δx, Δy) = (${num(dx)}, ${num(dy)}) — ${placementPhrase}.`;
  const readoutMagnitude = `Magnitude |v| = √(Δx² + Δy²) = ${exactRoot ? `${exactRoot} ≈ ` : ""}${magnitude.toFixed(1)}.`;
  const readoutDirection = isZero
    ? "Direction: undefined — the zero vector has no direction."
    : `Direction (anticlockwise from the positive x-axis, 0° to 360°) = ${fmtNum(direction, 1)}°.`;
  const hint = isZero
    ? "Move the tip off the origin to give the vector a direction to read."
    : "Try it: double both components — the magnitude doubles, but the direction stays the same.";

  const canvasSentence = isZero
    ? "Axes from −10 to 10, both ways. The vector is the zero vector at the origin."
    : `Axes from −10 to 10, both ways. Vector (${num(dx)}, ${num(dy)}), magnitude ${magnitude.toFixed(1)}, direction ${fmtNum(direction, 1)} degrees, ${placementPhrase}.`;

  return (
    <WidgetShell
      title="Vector arrow: components, magnitude, direction"
      predictPrompt="Doubling both components does what to the magnitude?"
      predictOptions={["It doubles", "It stays the same", "It halves"]}
      check={{
        question: "Check: Vector (3, 4): what is its magnitude? Type just the number.",
        answer: "5",
        tolerance: 0.01,
        explanation: "Magnitude = √((3)² + (4)²) = √25 = 5.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={canvasSentence}
      >
        <title id={titleId}>Arrow from the origin to a draggable tip on a number grid</title>
        <desc id={descId}>
          {isZero
            ? "The tip is at the origin, so this is the zero vector with no direction. Drag the amber tip, or use the sliders and steppers below."
            : `Vector with components Δx = ${num(dx)}, Δy = ${num(dy)}, magnitude ${magnitude.toFixed(1)}, direction ${fmtNum(direction, 1)} degrees. Drag the amber tip, or use the sliders and steppers below.`}
        </desc>

        {/* The diagram itself is an image; the draggable tip below is a
            sibling control, not image content. */}
        <g role="img" aria-labelledby={titleId}>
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

          {/* dashed component drops from the tip to each axis */}
          {dx !== 0 && (
            <line
              x1={tipSvg.x}
              y1={tipSvg.y}
              x2={tipSvg.x}
              y2={originSvg.y}
              stroke={INK_2}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              aria-hidden="true"
            />
          )}
          {dy !== 0 && (
            <line
              x1={tipSvg.x}
              y1={tipSvg.y}
              x2={originSvg.x}
              y2={tipSvg.y}
              stroke={INK_2}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              aria-hidden="true"
            />
          )}

          {/* component labels beside their drops */}
          {dx !== 0 && (
            <text
              className="studium-axis-label"
              x={(originSvg.x + tipSvg.x) / 2}
              y={originSvg.y - 8}
              textAnchor="middle"
              aria-hidden="true"
            >
              Δx
            </text>
          )}
          {dy !== 0 && (
            <text
              className="studium-axis-label"
              x={originSvg.x + 10}
              y={(originSvg.y + tipSvg.y) / 2}
              textAnchor="start"
              dominantBaseline="central"
              aria-hidden="true"
            >
              Δy
            </text>
          )}

          {/* the vector arrow itself (absent for the zero vector) */}
          {!isZero && (
            <>
              <line
                x1={originSvg.x}
                y1={originSvg.y}
                x2={tipSvg.x}
                y2={tipSvg.y}
                stroke={TEAL}
                strokeWidth={3}
                aria-hidden="true"
              />
              {arrowHeadPoints && (
                <polygon points={arrowHeadPoints} fill={TEAL} stroke={TEAL} strokeWidth={1} aria-hidden="true" />
              )}
            </>
          )}
          <circle cx={originSvg.x} cy={originSvg.y} r={4} fill={INK} aria-hidden="true" />
        </g>

        <DraggablePoint
          x={dx}
          y={dy}
          onChange={(next) => {
            setDx(next.x);
            setDy(next.y);
          }}
          min={MIN}
          max={MAX}
          step={STEP}
          label="Vector tip"
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />

        <text className="studium-axis-label" x={8} y={VIEW_H - 8} aria-hidden="true">
          ↔ drag the amber tip — arrow starts at the origin
        </text>
      </svg>

      <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
        <SliderRow
          label="Δx component"
          value={dx}
          min={MIN}
          max={MAX}
          step={STEP}
          onChange={setComponentX}
          format={(v) => num(v)}
        />
        <div className="studium-stepper" role="group" aria-label="Step Δx">
          <span className="studium-stepper__label">Δx:</span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label="Decrease Δx by 0.5"
            disabled={dx <= MIN}
            onClick={() => setComponentX(dx - STEP)}
          >
            −
          </button>
          <span className="studium-stepper__value" aria-live="off">
            {num(dx)}
          </span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label="Increase Δx by 0.5"
            disabled={dx >= MAX}
            onClick={() => setComponentX(dx + STEP)}
          >
            +
          </button>
        </div>

        <SliderRow
          label="Δy component"
          value={dy}
          min={MIN}
          max={MAX}
          step={STEP}
          onChange={setComponentY}
          format={(v) => num(v)}
        />
        <div className="studium-stepper" role="group" aria-label="Step Δy">
          <span className="studium-stepper__label">Δy:</span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label="Decrease Δy by 0.5"
            disabled={dy <= MIN}
            onClick={() => setComponentY(dy - STEP)}
          >
            −
          </button>
          <span className="studium-stepper__value" aria-live="off">
            {num(dy)}
          </span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label="Increase Δy by 0.5"
            disabled={dy >= MAX}
            onClick={() => setComponentY(dy + STEP)}
          >
            +
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Vector presets"
        style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="studium-widget__btn studium-widget__btn--secondary"
            aria-label={`Set vector to Δx ${num(preset.dx)}, Δy ${num(preset.dy)} (${preset.label})`}
            onClick={() => {
              setDx(preset.dx);
              setDy(preset.dy);
            }}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => {
            setDx(INITIAL_DX);
            setDy(INITIAL_DY);
          }}
        >
          Reset to (3, 4)
        </button>
      </div>

      <ReadoutLine text={readoutComponents} />
      <ReadoutLine text={readoutMagnitude} />
      <ReadoutLine text={readoutDirection} />
      <ReadoutLine text={hint} />
    </WidgetShell>
  );
}
