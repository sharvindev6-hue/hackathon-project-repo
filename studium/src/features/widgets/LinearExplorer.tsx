/**
 * LinearExplorer — the exemplar widget proving the kit end-to-end.
 *
 * Built ONLY from the shared kit (WidgetShell, SliderRow, DraggablePoint,
 * SvgAxes, ReadoutLine, widgetkit helpers) so the four widget engineers
 * building next can copy this file's wiring:
 *
 * - Sliders set slope m (-3..3, step 0.5) and intercept b (-5..5, step 1).
 * - The line y = mx + b is drawn from those values on -6..6 axes.
 * - A draggable point is constrained ON the line: only its x is state,
 *   y is always derived with linearY(m, b, x), so dragging (or arrow keys)
 *   slides it along the line and the readout stays truthful.
 * - Predict (multiple choice) gates exploration; the check is numeric.
 */
import { useId, useState } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow, SvgAxes } from "./primitives";
import {
  clamp,
  fmtNum,
  linearY,
  pxToX,
  pxToY,
  snap,
  xToPx,
  yToPx,
} from "../../lib/widgetkit";

export interface LinearExplorerProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
}

// SVG canvas: 640x480 viewBox with a plot inset so axis labels never clip.
const VIEW_W = 640;
const VIEW_H = 480;
const OFFSET_X = 48;
const OFFSET_Y = 24;
const PLOT_W = 576;
const PLOT_H = 416;
const X_MIN = -6;
const X_MAX = 6;
const Y_MIN = -6;
const Y_MAX = 6;
const POINT_STEP = 0.5;

const toSvgPoint = (x: number, y: number) => ({
  x: OFFSET_X + xToPx(x, X_MIN, X_MAX, PLOT_W),
  y: OFFSET_Y + yToPx(y, Y_MIN, Y_MAX, PLOT_H),
});

const fromSvgPoint = (svgX: number, svgY: number) => ({
  x: pxToX(svgX - OFFSET_X, X_MIN, X_MAX, PLOT_W),
  y: pxToY(svgY - OFFSET_Y, Y_MIN, Y_MAX, PLOT_H),
});

function formatEquation(m: number, b: number): string {
  const intercept = b < 0 ? ` - ${fmtNum(Math.abs(b))}` : ` + ${fmtNum(b)}`;
  return `y = ${fmtNum(m)}x${intercept}`;
}

export function LinearExplorer({ onComplete }: LinearExplorerProps) {
  const [m, setM] = useState(1);
  const [b, setB] = useState(1);
  const [pointX, setPointX] = useState(2);

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const clipId = `studium-linear-clip-${rawId}`;

  const pointY = linearY(m, b, pointX);
  const equation = formatEquation(m, b);

  // Line endpoints in pixel space; the clipPath keeps steep lines inside
  // the plot instead of drawing across the tick labels.
  const x1 = OFFSET_X + xToPx(X_MIN, X_MIN, X_MAX, PLOT_W);
  const x2 = OFFSET_X + xToPx(X_MAX, X_MIN, X_MAX, PLOT_W);
  const y1 = OFFSET_Y + yToPx(linearY(m, b, X_MIN), Y_MIN, Y_MAX, PLOT_H);
  const y2 = OFFSET_Y + yToPx(linearY(m, b, X_MAX), Y_MIN, Y_MAX, PLOT_H);

  const handlePointChange = (next: { x: number; y: number }) => {
    // next.y is intentionally ignored: the point lives ON the line, so
    // moving x alone (drag or ←/→) re-derives y from the equation.
    setPointX(clamp(snap(next.x, POINT_STEP), X_MIN, X_MAX));
  };

  return (
    <WidgetShell
      title="Linear Explorer"
      predictPrompt="If m doubles, the line gets steeper or shallower?"
      predictOptions={["Steeper", "Shallower", "It stays the same"]}
      check={{
        question: "What is y when x = 3 and the line is y = 2x + 1?",
        answer: "7",
        explanation: "Substitute x = 3 into y = 2x + 1: y = 2(3) + 1 = 7.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={`Graph of ${equation} on axes from -6 to 6. Drag the point or use the sliders to change the line.`}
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
        <g clipPath={`url(#${clipId})`}>
          <line className="studium-graph-line" x1={x1} y1={y1} x2={x2} y2={y2} />
        </g>
        <DraggablePoint
          x={pointX}
          y={pointY}
          onChange={handlePointChange}
          min={X_MIN}
          max={X_MAX}
          step={POINT_STEP}
          label="Point on the line"
          ariaValueText={`Point on the line: x = ${fmtNum(pointX)}, y = ${fmtNum(pointY)}`}
          toSvgPoint={toSvgPoint}
          fromSvgPoint={fromSvgPoint}
        />
      </svg>

      <div className="studium-control-row">
        <SliderRow label="Slope m" value={m} min={-3} max={3} step={0.5} onChange={setM} />
        <SliderRow label="Intercept b" value={b} min={-5} max={5} step={1} onChange={setB} />
      </div>

      <ReadoutLine text={`Line: ${equation}`} />
      <ReadoutLine
        text={`Point on the line: x = ${fmtNum(pointX)}, y = ${fmtNum(pointY)}`}
      />
    </WidgetShell>
  );
}
