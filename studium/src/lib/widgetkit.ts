/**
 * widgetkit — pure math helpers for Studium interactive widgets.
 *
 * Everything here is framework-free, side-effect-free and unit-tested
 * (see widgetkit.test.ts). Widget engineers should import from this module
 * instead of re-deriving clamp/snap/mapping logic inside components, so
 * sliders, draggable points and readouts all agree on rounding.
 *
 * Rounding conventions (the contract the tests pin down):
 * - snap() rounds to the nearest multiple of `step`; exact ties go toward
 *   +Infinity (2.5 -> 3 at step 1, -2.5 -> -2 at step 1).
 * - fmtNum() rounds half away from zero at the requested decimals
 *   (0.125 -> "0.13", -0.125 -> "-0.13") based on the represented double,
 *   then trims trailing zeros (2.50 -> "2.5"). Negative zero is "0".
 */

export interface Point {
  x: number;
  y: number;
}

/** Constrain `value` to the inclusive range [min, max] (bounds may be given in either order). */
export function clamp(value: number, min: number, max: number): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return Math.min(hi, Math.max(lo, value));
}

/** Linear interpolation between `a` and `b` at fraction `t` (t is NOT clamped: t<0 / t>1 extrapolate). */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Snap `value` to the nearest multiple of `step`.
 * Ties (exactly halfway) go toward +Infinity. A non-positive or
 * non-finite step leaves `value` unchanged.
 */
export function snap(value: number, step: number): number {
  if (!Number.isFinite(step) || step <= 0 || !Number.isFinite(value)) return value;
  // toFixed(10) scrubs binary noise such as 0.30000000000000004 -> 0.3.
  return Number((Math.round(value / step) * step).toFixed(10));
}

/**
 * Format a number for display: round half away from zero to `maxDecimals`
 * decimal places (default 2), trim trailing zeros, never show "-0".
 * Non-finite values render as "NaN" / "Infinity" / "-Infinity".
 */
export function fmtNum(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return String(value);
  const decimals = clamp(Math.trunc(maxDecimals), 0, 10);
  const factor = 10 ** decimals;
  const rounded = (Math.sign(value) * Math.round(Math.abs(value) * factor)) / factor;
  const normalized = rounded === 0 ? 0 : rounded; // collapse -0
  let text = normalized.toFixed(decimals);
  if (decimals > 0) text = text.replace(/\.?0+$/, "");
  return text === "-0" ? "0" : text;
}

/** y = m*x + b */
export function linearY(m: number, b: number, x: number): number {
  return m * x + b;
}

/** y = a*x^2 + b*x + c */
export function quadraticY(a: number, b: number, c: number, x: number): number {
  return a * x * x + b * x + c;
}

/** Euclidean distance between two points. Primary form takes Point objects; [x, y] tuples and a flat (x1, y1, x2, y2) call are also accepted. */
export function dist(a: Point | readonly [number, number], b: Point | readonly [number, number]): number;
export function dist(x1: number, y1: number, x2: number, y2: number): number;
export function dist(
  a: Point | readonly [number, number] | number,
  b?: Point | readonly [number, number] | number,
  c?: number,
  d?: number,
): number {
  const toPoint = (p: Point | readonly [number, number]): Point =>
    "x" in p ? p : { x: p[0], y: p[1] };
  if (typeof a === "number") {
    // Flat form: dist(x1, y1, x2, y2) — c/d are required by the overload.
    return Math.hypot((c ?? 0) - a, (d ?? 0) - (b as number));
  }
  const p1 = toPoint(a);
  const p2 = toPoint(b as Point | readonly [number, number]);
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

/**
 * Map a data value to an SVG x pixel: domain [xMin, xMax] -> [0, width].
 * A degenerate domain (xMin === xMax) maps everything to the midpoint.
 */
export function xToPx(value: number, xMin: number, xMax: number, width: number): number {
  if (xMax === xMin) return width / 2;
  return ((value - xMin) / (xMax - xMin)) * width;
}

/**
 * Map a data value to an SVG y pixel: domain [yMin, yMax] -> [height, 0].
 * SVG y grows downward, maths y grows upward, so this axis is inverted.
 * A degenerate domain (yMin === yMax) maps everything to the midpoint.
 */
export function yToPx(value: number, yMin: number, yMax: number, height: number): number {
  if (yMax === yMin) return height / 2;
  return ((yMax - value) / (yMax - yMin)) * height;
}

/** Inverse of xToPx. A zero width or a degenerate domain returns xMin. */
export function pxToX(px: number, xMin: number, xMax: number, width: number): number {
  if (width === 0 || xMax === xMin) return xMin;
  return xMin + (px / width) * (xMax - xMin);
}

/** Inverse of yToPx. A zero height or a degenerate domain returns yMin. */
export function pxToY(py: number, yMin: number, yMax: number, height: number): number {
  if (height === 0 || yMax === yMin) return yMin;
  return yMax - (py / height) * (yMax - yMin);
}
