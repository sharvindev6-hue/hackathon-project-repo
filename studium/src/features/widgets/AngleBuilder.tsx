/**
 * AngleBuilder — a 0–360° protractor with a fixed ray at 0° and a second
 * ray whose amber endpoint handle drags around the circle (VISUAL-MATH
 * §1 angle-builder, §§2/3/5 binding: teal for the moving ray, amber only
 * on the handle, classification always as a word — never colour alone).
 *
 * The handle is essentially 1-D (one number: the angle), so it is fed to
 * DraggablePoint with the degrees as its x (y mirrors x; a keyboard
 * ↑/↓ press moves y and is read back as an angle change), giving sane
 * slider semantics: aria-valuemin/max/now are 0/360/θ and ariaValueText
 * reads "Angle NN degrees". A SliderRow (0–360) and ±1° steppers mirror
 * the drag for keyboard precision; values wrap past 360° back to 0°.
 *
 * Predict: an 80° angle is acute / right / obtuse (initial θ = 80°).
 * Check: supplement of 65° (numeric, exact, answer "115").
 */
import { useId, useState } from "react";
import { WidgetShell } from "./WidgetShell";
import { DraggablePoint, ReadoutLine, SliderRow } from "./primitives";
import { fmtNum } from "../../lib/widgetkit";
import {
  angleFromDxDy,
  classifyAngle,
  complement,
  normalizeDegrees,
  smallerAngle,
  supplement,
  unwrapDegreesNear,
  type VectorAngleClass,
} from "../../lib/geometry2-widgets";

export interface AngleBuilderProps {
  /** Forwarded to WidgetShell: fired once with true on the first correct check. */
  onComplete?: (success: boolean) => void;
  /** Analytics/context only; never branches curriculum logic. */
  topicId?: string;
}

const VIEW_W = 480;
const VIEW_H = 400;
const CX = 240;
const CY = 200;
const R_RAY = 140;
const R_ARC = 72;
const R_LABEL = 182;
const INITIAL_DEGREES = 80;

const INK = "var(--ink, #1c2321)";
const INK_2 = "var(--ink-2, #5b6561)";
const TEAL = "var(--teal, #0e6b5e)";

/** Maths polar point (degrees anticlockwise from +x) in SVG coords (y down). */
function polar(deg: number, radius: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY - radius * Math.sin(rad) };
}

const CLASS_WORDS: Record<VectorAngleClass, string> = {
  zero: "zero angle — the two rays coincide (0°)",
  acute: "acute — greater than 0° and less than 90°",
  right: "right angle — exactly 90°",
  obtuse: "obtuse — greater than 90° and less than 180°",
  straight: "straight angle — exactly 180°",
  reflex: "reflex — greater than 180° and less than 360°",
};

const PRESETS: { degrees: number; label: string }[] = [
  { degrees: 45, label: "45°" },
  { degrees: 90, label: "90°" },
  { degrees: 180, label: "180°" },
  { degrees: 270, label: "270°" },
];

export function AngleBuilder({ onComplete }: AngleBuilderProps) {
  const [degrees, setDegrees] = useState(INITIAL_DEGREES);

  const rawId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const titleId = `studium-angle-title-${rawId}`;
  const descId = `studium-angle-desc-${rawId}`;

  /** Single entry point: every control wraps into [0, 360). */
  const setAngle = (next: number) => {
    if (Number.isFinite(next)) setDegrees(normalizeDegrees(next));
  };

  // DraggablePoint speaks (x, y); here both carry the angle in degrees.
  // Pointer drags arrive with x === y === cursor angle (unwrapped near the
  // current angle so crossing the 0° seam stays continuous — the point is
  // given clampToRange={false} below so the unwrapped 365° past the seam
  // reaches here intact instead of being clamped to 360° and snapping the
  // ray to exactly 0°); arrow keys move only one axis (+1° right/up,
  // −1° left/down, Shift = fine 0.1°). Reading back whichever axis moved
  // keeps all of those paths working; setAngle wraps the result.
  const handlePointChange = (next: { x: number; y: number }) => {
    const dxChange = next.x - degrees;
    const dyChange = next.y - degrees;
    const delta = Math.abs(dxChange) >= Math.abs(dyChange) ? dxChange : dyChange;
    setAngle(degrees + delta);
  };

  const classification = classifyAngle(degrees);
  const sup = supplement(degrees);
  const comp = complement(degrees);

  const arcPath =
    degrees === 0
      ? null
      : (() => {
          const start = polar(0, R_ARC);
          const end = polar(degrees, R_ARC);
          const largeArc = degrees > 180 ? 1 : 0;
          // sweep 0: anticlockwise in maths coords (screen-counterclockwise).
          return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${R_ARC} ${R_ARC} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
        })();
  const arcLabelPos = polar(degrees / 2, R_ARC + 22);
  const secondRayEnd = polar(degrees, R_RAY);
  const fixedRayEnd = polar(0, R_RAY);

  const readoutMain = `Angle θ = ${fmtNum(degrees)}°: ${CLASS_WORDS[classification]}.`;
  const readoutExtraParts: string[] = [];
  if (sup !== null) readoutExtraParts.push(`Supplement (180° − θ) = ${fmtNum(sup)}°.`);
  if (comp !== null) readoutExtraParts.push(`Complement (90° − θ) = ${fmtNum(comp)}°.`);
  if (degrees > 180) {
    readoutExtraParts.push(
      `Reflex note: the smaller angle the other way is 360° − θ = ${fmtNum(smallerAngle(degrees))}°.`,
    );
  }
  const readoutExtra = readoutExtraParts.join(" ");

  const canvasSentence = `Protractor, 0 to 360 degrees. Second ray at ${fmtNum(degrees)} degrees, ${classification}.`;

  return (
    <WidgetShell
      title="Angle builder: measure with a protractor"
      predictPrompt="An angle of 80° is:"
      predictOptions={["acute", "right", "obtuse"]}
      check={{
        question: "Check: What is the supplement of a 65° angle, in degrees? (Type just the number.)",
        answer: "115",
        explanation: "Supplement = 180° − 65° = 115°, so a 65° angle and a 115° angle add to a straight angle.",
      }}
      onComplete={onComplete}
    >
      <svg
        className="studium-canvas"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="group"
        aria-label={canvasSentence}
      >
        <title id={titleId}>Protractor with two rays forming an angle</title>
        <desc id={descId}>
          Fixed ray pointing at 0 degrees. Second ray at {fmtNum(degrees)} degrees ({classification}). Drag
          the amber endpoint, or use the slider and steppers below, to move the second ray.
        </desc>

        {/* The protractor diagram itself is an image; the draggable handle
            below is a sibling control, not image content. */}
        <g role="img" aria-labelledby={titleId}>
          {/* ring */}
          <circle cx={CX} cy={CY} r={166} fill="none" stroke={INK_2} strokeWidth={1.5} aria-hidden="true" />

          {/* ticks every 15°, longer every 30°; labels every 30° */}
          {Array.from({ length: 24 }, (_, i) => i * 15).map((tick) => {
            const major = tick % 30 === 0;
            const inner = polar(tick, major ? 150 : 157);
            const outer = polar(tick, major ? 166 : 160);
            return (
              <line
                key={tick}
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke={INK_2}
                strokeWidth={major ? 2 : 1.25}
                aria-hidden="true"
              />
            );
          })}
          {Array.from({ length: 12 }, (_, i) => i * 30).map((tick) => {
            const pos = polar(tick, R_LABEL);
            return (
              <text
                key={tick}
                className="studium-axis-label"
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                aria-hidden="true"
              >
                {tick}°
              </text>
            );
          })}

          {/* fixed ray at 0° (ink) and the moving ray (teal) */}
          <line x1={CX} y1={CY} x2={fixedRayEnd.x} y2={fixedRayEnd.y} stroke={INK} strokeWidth={3} aria-hidden="true" />
          <line x1={CX} y1={CY} x2={secondRayEnd.x} y2={secondRayEnd.y} stroke={TEAL} strokeWidth={3} aria-hidden="true" />

          {/* swept arc + its live label (visible copy of the readout) */}
          {arcPath && <path d={arcPath} fill="none" stroke={TEAL} strokeWidth={2.5} aria-hidden="true" />}
          {degrees !== 0 && (
            <text
              className="studium-axis-label"
              x={arcLabelPos.x}
              y={arcLabelPos.y}
              textAnchor="middle"
              dominantBaseline="central"
              aria-hidden="true"
            >
              {fmtNum(degrees)}°
            </text>
          )}

          {/* vertex + fixed-ray endpoint dots */}
          <circle cx={CX} cy={CY} r={5} fill={INK} aria-hidden="true" />
          <circle cx={fixedRayEnd.x} cy={fixedRayEnd.y} r={4} fill={INK} aria-hidden="true" />
        </g>

        <DraggablePoint
          x={degrees}
          y={degrees}
          onChange={handlePointChange}
          min={0}
          max={360}
          step={1}
          clampToRange={false}
          label="Second ray endpoint"
          ariaValueText={`Angle ${fmtNum(degrees)} degrees`}
          toSvgPoint={(x) => polar(x, R_RAY)}
          fromSvgPoint={(svgX, svgY) => {
            const dx = svgX - CX;
            const dy = CY - svgY;
            if (Math.hypot(dx, dy) < 1e-9) return { x: degrees, y: degrees };
            const raw = angleFromDxDy(dx, dy);
            if (!Number.isFinite(raw)) return { x: degrees, y: degrees };
            // Unwrap across the 0°/360° seam so a drag through east stays
            // continuous: 355° near a 350° reference stays 355, and 5° near
            // 355° reads as 365 (setAngle normalises it back to 5).
            const unwrapped = unwrapDegreesNear(raw, degrees);
            return { x: unwrapped, y: unwrapped };
          }}
        />

        <text className="studium-axis-label" x={8} y={VIEW_H - 8} aria-hidden="true">
          ↔ drag the amber endpoint around the circle
        </text>
      </svg>

      <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
        <SliderRow
          label="Second ray angle"
          value={degrees}
          min={0}
          max={360}
          step={1}
          unit="degrees"
          onChange={setAngle}
          format={(v) => fmtNum(v)}
        />
        <div className="studium-stepper" role="group" aria-label="Angle steppers">
          <span className="studium-stepper__label">Step by 1°:</span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label="Decrease angle by 1 degree"
            onClick={() => setAngle(degrees - 1)}
          >
            −
          </button>
          <span className="studium-stepper__value" aria-live="off">
            {fmtNum(degrees)}°
          </span>
          <button
            type="button"
            className="studium-stepper__btn"
            aria-label="Increase angle by 1 degree"
            onClick={() => setAngle(degrees + 1)}
          >
            +
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Angle presets"
        style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.degrees}
            type="button"
            className="studium-widget__btn studium-widget__btn--secondary"
            aria-label={`Set second ray to ${preset.degrees} degrees`}
            onClick={() => setAngle(preset.degrees)}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          className="studium-widget__btn studium-widget__btn--secondary"
          onClick={() => setAngle(INITIAL_DEGREES)}
        >
          Reset to 80°
        </button>
      </div>

      <ReadoutLine text={readoutMain} />
      <ReadoutLine text={readoutExtra} />
    </WidgetShell>
  );
}
