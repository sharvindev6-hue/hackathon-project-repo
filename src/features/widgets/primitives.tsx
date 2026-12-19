/**
 * primitives — the shared interactive building blocks for Studium widgets.
 *
 * All numeric behaviour (clamp / snap / fmt / axis mapping) comes from
 * src/lib/widgetkit.ts so every widget rounds and scales identically.
 * Styling lives in ./widgets.css (imported by WidgetShell).
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { clamp, fmtNum, snap, xToPx, yToPx, type Point } from "../../lib/widgetkit";

/* ------------------------------------------------------------------ */
/* SliderRow                                                           */
/* ------------------------------------------------------------------ */

export interface SliderRowProps {
  /** Visible label, programmatically tied to the input via htmlFor/id. */
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** Optional unit appended to the readout, e.g. "cm". */
  unit?: string;
  onChange: (value: number) => void;
  /** Custom readout formatting; defaults to fmtNum (trailing zeros trimmed). */
  format?: (value: number) => string;
}

/**
 * A labelled native range slider with a number readout.
 * Keyboard support (arrows / PageUp / PageDown / Home / End) is the
 * browser's own <input type="range"> behaviour — nothing to reimplement.
 * The input carries --studium-slider-fill (0–100%) so widgets.css can paint
 * a flat teal track fill up to the thumb; degenerate ranges report 0%.
 */
export function SliderRow({ label, value, min, max, step, unit, onChange, format }: SliderRowProps) {
  const inputId = useId();
  const readout = `${format ? format(value) : fmtNum(value)}${unit ? ` ${unit}` : ""}`;
  const fillPct = max > min ? clamp(((value - min) / (max - min)) * 100, 0, 100) : 0;
  return (
    <div className="studium-slider-row">
      <label className="studium-slider-row__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className="studium-slider-row__input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--studium-slider-fill": `${Number(fillPct.toFixed(2))}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
      />
      <output className="studium-slider-row__value" htmlFor={inputId} aria-live="off">
        {readout}
      </output>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DraggablePoint                                                      */
/* ------------------------------------------------------------------ */

export interface DraggablePointProps {
  /** Current data coordinates. */
  x: number;
  y: number;
  /** Called with snapped, clamped data coordinates while dragging / arrowing. */
  onChange: (next: Point) => void;
  /** Inclusive bound applied to BOTH axes (square domains such as -6..6). */
  min: number;
  max: number;
  /** Grid step for snapping and for one arrow-key press (Shift+Arrow = step/10). */
  step: number;
  /** Accessible name, e.g. "Point on the line". Also prefixes aria-valuetext. */
  label: string;
  /**
   * Verbatim aria-valuetext override for essentially 1-D points (a percent
   * handle, a number-line marker) whose meaningful position is one number,
   * not an (x, y) pair: when provided it is announced exactly as given,
   * instead of the default `"${label}: x = …, y = …"`. The caller owns the
   * wording and units; it re-renders with the position like any other prop.
   * Omit it for genuine 2-D points (coordinate plane, circle centre, …).
   */
  ariaValueText?: string;
  /**
   * Overrides aria-valuenow (default: x). Pass this for a point whose
   * movable axis is y (e.g. a leg endpoint on the y-axis), so the slider
   * value sits inside aria-valuemin/max and tracks the moving coordinate;
   * ariaValueText still carries the full spoken position.
   */
  ariaValueNow?: number;
  /**
   * Map data coords -> SVG coords for rendering. Defaults to identity
   * (x/y ARE SVG coords). Widgets with data axes pass
   * `(x, y) => ({ x: offsetX + xToPx(x, …), y: offsetY + yToPx(y, …) })`.
   */
  toSvgPoint?: (x: number, y: number) => Point;
  /**
   * Inverse of toSvgPoint: SVG coords -> data coords, used for pointer
   * drags. Defaults to identity.
   */
  fromSvgPoint?: (svgX: number, svgY: number) => Point;
  /** When true the point is inert and removed from the tab order. */
  disabled?: boolean;
  /**
   * Clamp settled values into [min, max] (default true). Pass false for
   * cyclic quantities (an angle) whose caller wraps out-of-range results
   * itself: pointer drags arrive UNWRAPPED near the current value (e.g.
   * 365° just past the 0° seam) and clamping would destroy the
   * seam-crossing delta, pinning the point at the boundary. Snapping
   * still applies; aria-valuemin/max are unaffected.
   */
  clampToRange?: boolean;
}

function svgPointFromClient(el: SVGGElement, clientX: number, clientY: number): Point {
  const svg = el.ownerSVGElement;
  if (svg && typeof svg.createSVGPoint === "function") {
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const p = pt.matrixTransform(ctm.inverse());
      return { x: p.x, y: p.y };
    }
  }
  // Fallback: scale from the element rect through the viewBox.
  const rect = (svg ?? el).getBoundingClientRect();
  const vb = svg?.viewBox.baseVal;
  if (rect.width === 0 || rect.height === 0 || !vb || vb.width === 0 || vb.height === 0) {
    return { x: clientX, y: clientY };
  }
  return {
    x: vb.x + ((clientX - rect.left) / rect.width) * vb.width,
    y: vb.y + ((clientY - rect.top) / rect.height) * vb.height,
  };
}

/* Hit-disc sizing (44px touch target, VISUAL-MATH §5): the disc is sized
 * in SCREEN pixels via the live SVG transform, so a canvas rendered at
 * 0.4× on a 360px phone still gets a 44px target while desktop renders
 * keep today's exact 22-unit disc. The 22-unit floor means the disc
 * never shrinks below the size it has always had; the 72-unit cap stops
 * degenerate tiny-scale contexts from producing absurd discs. */
const HIT_SCREEN_RADIUS_PX = 22;
const HIT_RADIUS_MIN_UNITS = 22;
const HIT_RADIUS_MAX_UNITS = 72;

/**
 * A draggable point for SVG charts.
 *
 * - Pointer: pointerdown captures the pointer; move/up continue the drag
 *   outside the point's hit circle. The grab offset is preserved (the
 *   point does not jump to the cursor).
 * - Keyboard: the point is focusable (tabIndex 0, role="slider").
 *   ←/→ move x, ↑/↓ move y (↑ increases the maths y) by one grid step;
 *   hold Shift for a FINE step (step/10, VISUAL-MATH §5), snapped at that
 *   fine grain so the small move is not rounded back to the coarse grid.
 *   Home/End jump x to min/max. aria-valuetext reads the current
 *   coordinates (or the ariaValueText prop verbatim when supplied), so
 *   screen-reader users hear the live position.
 *
 * Constraining to a curve (e.g. "point must stay on y = mx + b") is the
 * parent's job inside onChange — this component only snaps/clamps.
 */
export function DraggablePoint({
  x,
  y,
  onChange,
  min,
  max,
  step,
  label,
  ariaValueText,
  ariaValueNow,
  toSvgPoint,
  fromSvgPoint,
  disabled = false,
  clampToRange = true,
}: DraggablePointProps) {
  const dragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);
  const groupRef = useRef<SVGGElement | null>(null);
  const [hitRadius, setHitRadius] = useState(HIT_RADIUS_MIN_UNITS);
  const pos = toSvgPoint ? toSvgPoint(x, y) : { x, y };

  // Size the invisible hit disc to a constant 44px on screen: measure the
  // SVG's screen transform (px per viewBox unit) and convert. Re-measure
  // when the SVG's box changes (viewport resize, canvas min-width flip);
  // a hidden SVG reports no transform and simply keeps its last size.
  useEffect(() => {
    const svg = groupRef.current?.ownerSVGElement;
    if (!svg) return;
    const update = () => {
      let scale = 0;
      try {
        scale = Math.abs(svg.getScreenCTM?.()?.a ?? 0);
      } catch {
        scale = 0;
      }
      if (scale > 0) {
        const next = clamp(HIT_SCREEN_RADIUS_PX / scale, HIT_RADIUS_MIN_UNITS, HIT_RADIUS_MAX_UNITS);
        setHitRadius((prev) => (Math.abs(prev - next) < 0.25 ? prev : next));
      }
    };
    update();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(update);
      observer.observe(svg);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const settleWith = (next: Point, snapStep: number): Point => {
    const snapped = { x: snap(next.x, snapStep), y: snap(next.y, snapStep) };
    return clampToRange
      ? { x: clamp(snapped.x, min, max), y: clamp(snapped.y, min, max) }
      : snapped;
  };
  const settle = (next: Point): Point => settleWith(next, step);

  const toData = (el: SVGGElement, clientX: number, clientY: number): Point => {
    const svgPt = svgPointFromClient(el, clientX, clientY);
    return fromSvgPoint ? fromSvgPoint(svgPt.x, svgPt.y) : svgPt;
  };

  const handlePointerDown = (e: ReactPointerEvent<SVGGElement>) => {
    if (disabled) return;
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* capture is best-effort; window-level moves still work in practice */
    }
    const data = toData(el, e.clientX, e.clientY);
    dragRef.current = { pointerId: e.pointerId, offsetX: data.x - x, offsetY: data.y - y };
    el.focus({ preventScroll: true });
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId || disabled) return;
    const data = toData(e.currentTarget, e.clientX, e.clientY);
    onChange(settle({ x: data.x - drag.offsetX, y: data.y - drag.offsetY }));
  };

  const endDrag = (e: ReactPointerEvent<SVGGElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };

  const handleKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (disabled) return;
    // Plain arrow = one grid step; Shift = fine step (step/10, §5). Snapping
    // must use the effective step, otherwise settle() would round a fine
    // move (e.g. 3 -> 3.1 at step 1) straight back to the coarse grid.
    const stepSize = e.shiftKey ? step / 10 : step;
    let next: Point | null = null;
    let snapStep = stepSize;
    switch (e.key) {
      case "ArrowLeft":
        next = { x: x - stepSize, y };
        break;
      case "ArrowRight":
        next = { x: x + stepSize, y };
        break;
      case "ArrowUp":
        next = { x, y: y + stepSize };
        break;
      case "ArrowDown":
        next = { x, y: y - stepSize };
        break;
      case "Home":
        next = { x: min, y };
        snapStep = step;
        break;
      case "End":
        next = { x: max, y };
        snapStep = step;
        break;
      default:
        return;
    }
    e.preventDefault();
    onChange(settleWith(next, snapStep));
  };

  return (
    <g
      ref={groupRef}
      className="studium-point"
      transform={`translate(${pos.x} ${pos.y})`}
      tabIndex={disabled ? -1 : 0}
      role="slider"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={ariaValueNow ?? x}
      aria-valuetext={ariaValueText ?? `${label}: x = ${fmtNum(x)}, y = ${fmtNum(y)}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
    >
      <circle className="studium-point__ring" r={17} aria-hidden="true" />
      <circle className="studium-point__hit" r={hitRadius} aria-hidden="true" />
      <circle className="studium-point__body" r={10} aria-hidden="true" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* SvgAxes                                                             */
/* ------------------------------------------------------------------ */

export interface SvgAxesProps {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  /** Plot width/height in SVG user units (the axes area, excl. label padding). */
  width: number;
  height: number;
  /** Top-left of the plot area inside the SVG; leave room for tick labels. */
  offsetX?: number;
  offsetY?: number;
  /** Distance between grid lines / tick labels, in data units. Default 1. */
  tickStep?: number;
  showLabels?: boolean;
}

function ticksInRange(min: number, max: number, step: number): number[] {
  if (!Number.isFinite(step) || step <= 0) return [];
  const ticks: number[] = [];
  const first = Math.ceil((min - 1e-9) / step);
  const last = Math.floor((max + 1e-9) / step);
  for (let i = first; i <= last; i += 1) {
    ticks.push(Number((i * step).toFixed(10)));
  }
  return ticks;
}

/**
 * Grid lines, the two axes and tick labels for a maths domain, rendered in
 * SVG user units. Purely decorative (aria-hidden): the widget's sliders,
 * draggable point and ReadoutLine are the accessible source of truth.
 * Placement uses xToPx/yToPx from widgetkit plus the plot offset.
 */
export function SvgAxes({
  xMin,
  xMax,
  yMin,
  yMax,
  width,
  height,
  offsetX = 0,
  offsetY = 0,
  tickStep = 1,
  showLabels = true,
}: SvgAxesProps) {
  const px = (v: number) => offsetX + xToPx(v, xMin, xMax, width);
  const py = (v: number) => offsetY + yToPx(v, yMin, yMax, height);
  const xTicks = ticksInRange(xMin, xMax, tickStep);
  const yTicks = ticksInRange(yMin, yMax, tickStep);
  const axisX = px(clamp(0, xMin, xMax));
  const axisY = py(clamp(0, yMin, yMax));
  const zeroOnXAxis = yMin <= 0 && 0 <= yMax;
  const zeroOnYAxis = xMin <= 0 && 0 <= xMax;
  // X tick labels sit just below the x-axis (or the plot when 0 is off-axis);
  // the "0" x-label is skipped when the y-axis already labels the origin.
  const xLabelY = zeroOnXAxis ? axisY + 16 : offsetY + height + 16;
  const yLabelX = zeroOnYAxis ? axisX - 8 : offsetX - 8;

  return (
    <g aria-hidden="true">
      {xTicks.map((t) => (
        <line
          key={`vx-${t}`}
          className="studium-axis-grid"
          x1={px(t)}
          y1={offsetY}
          x2={px(t)}
          y2={offsetY + height}
        />
      ))}
      {yTicks.map((t) => (
        <line
          key={`hz-${t}`}
          className="studium-axis-grid"
          x1={offsetX}
          y1={py(t)}
          x2={offsetX + width}
          y2={py(t)}
        />
      ))}
      <line className="studium-axis-line" x1={offsetX} y1={axisY} x2={offsetX + width} y2={axisY} />
      <line className="studium-axis-line" x1={axisX} y1={offsetY} x2={axisX} y2={offsetY + height} />
      {showLabels &&
        xTicks
          .filter((t) => !(zeroOnXAxis && t === 0))
          .map((t) => (
            <text
              key={`lx-${t}`}
              className="studium-axis-label"
              x={px(t)}
              y={xLabelY}
              textAnchor="middle"
            >
              {fmtNum(t)}
            </text>
          ))}
      {showLabels &&
        yTicks
          .filter((t) => !(zeroOnYAxis && t === 0))
          .map((t) => (
            <text
              key={`ly-${t}`}
              className="studium-axis-label"
              x={yLabelX}
              y={py(t)}
              textAnchor="end"
              dominantBaseline="middle"
            >
              {fmtNum(t)}
            </text>
          ))}
      {showLabels && zeroOnXAxis && zeroOnYAxis && (
        <text className="studium-axis-label" x={axisX + 8} y={axisY + 16} textAnchor="start">
          0
        </text>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* ReadoutLine                                                         */
/* ------------------------------------------------------------------ */

export interface ReadoutLineProps {
  text: string;
  className?: string;
}

/** A polite live region for values that change while exploring (max 1/frame concerns are the caller's). */
export function ReadoutLine({ text, className }: ReadoutLineProps) {
  return (
    <p className={`studium-readout${className ? ` ${className}` : ""}`} aria-live="polite" aria-atomic="true">
      {text}
    </p>
  );
}

