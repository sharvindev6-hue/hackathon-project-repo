/**
 * functions-widgets — pure helpers for Lena's functions widgets
 * (function-grapher, algebra-balance, rate-secant).
 *
 * Framework-free and side-effect-free, like widgetkit.ts. Plain evaluation
 * delegates to widgetkit's linearY/quadraticY so every widget rounds and
 * scales identically; this module only adds the function-specific facts:
 * vertex, intercepts, secant/average slopes, linear solving, and the
 * balance-scale state/tilt.
 *
 * Conventions:
 * - vertexOf returns null when a === 0 (the "quadratic" is a line).
 * - slopeBetween returns NaN for a vertical pair (same x), never Infinity,
 *   so a coincident draggable point stays visible as a bug, not a slope.
 * - solveLinear(a, b, target = 0) solves a*x + b = target; NaN when a === 0.
 * - balanceTiltDegrees is positive clockwise (SVG rotate), i.e. positive
 *   means the RIGHT pan is heavier and sinks; left-heavy is negative.
 */
import { linearY, quadraticY, type Point } from "./widgetkit";

export type { Point };

/** y = m*x + b */
export function evalLinear(m: number, b: number, x: number): number {
  return linearY(m, b, x);
}

/** y = a*x^2 + b*x + c */
export function evalQuadratic(a: number, b: number, c: number, x: number): number {
  return quadraticY(a, b, c, x);
}

/** Collapse -0 to 0 so exact-equality checks on roots/vertices behave. */
function cleanZero(value: number): number {
  return value === 0 ? 0 : value;
}

/** x-coordinate of the vertex, -b / (2a); null when a === 0 (no vertex). */
export function vertexX(a: number, b: number): number | null {
  if (a === 0) return null;
  return cleanZero(-b / (2 * a));
}

/** Vertex (h, k) of y = a*x^2 + b*x + c; null when a === 0. */
export function vertexOf(a: number, b: number, c: number): Point | null {
  const h = vertexX(a, b);
  if (h === null) return null;
  return { x: h, y: evalQuadratic(a, b, c, h) };
}

/** Root of y = m*x + b; null when m === 0 (horizontal line never crosses, or lies on the axis). */
export function linearXIntercept(m: number, b: number): number | null {
  if (m === 0) return null;
  return -b / m;
}

/**
 * Real roots of y = a*x^2 + b*x + c, ascending.
 * a === 0 degenerates to the linear root (or [] when b === 0);
 * a negative discriminant gives [].
 */
export function quadraticIntercepts(a: number, b: number, c: number): number[] {
  if (a === 0) {
    const root = linearXIntercept(b, c);
    return root === null ? [] : [root];
  }
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return [];
  if (discriminant === 0) return [-b / (2 * a)];
  const sqrtD = Math.sqrt(discriminant);
  const r1 = cleanZero((-b - sqrtD) / (2 * a));
  const r2 = cleanZero((-b + sqrtD) / (2 * a));
  return r1 <= r2 ? [r1, r2] : [r2, r1];
}

/**
 * Slope (dy/dx) between two points; NaN when dx === 0.
 * Kept NaN (not null) because RateSecant renders the value directly and
 * relies on NaN formatting. Callers that must distinguish a vertical
 * line should use geometry-widgets.slopeBetween (null sentinel) instead
 * of printing this NaN by accident.
 */
export function slopeBetween(p: Point, q: Point): number {
  const dx = q.x - p.x;
  if (dx === 0) return Number.NaN;
  return (q.y - p.y) / dx;
}


/**
 * Average rate of change of `fn` from `from` to `to`:
 * (fn(to) - fn(from)) / (to - from). NaN when from === to.
 */
export function averageRateOfChange(fn: (x: number) => number, from: number, to: number): number {
  if (from === to) return Number.NaN;
  return (fn(to) - fn(from)) / (to - from);
}

/** Solve a*x + b = target for x (default target 0). NaN when a === 0. */
export function solveLinear(a: number, b: number, target = 0): number {
  if (a === 0) return Number.NaN;
  return (target - b) / a;
}

export type BalanceState = "left-heavy" | "balanced" | "right-heavy";

/** Which way a balance tips for pan totals `left` vs `right` (near-equal counts as balanced). */
export function balanceState(left: number, right: number): BalanceState {
  const diff = left - right;
  if (Math.abs(diff) < 1e-9) return "balanced";
  return diff > 0 ? "left-heavy" : "right-heavy";
}

/** Signed imbalance, left - right (positive = left pan heavier). */
export function balanceDifference(left: number, right: number): number {
  return left - right;
}

/**
 * Beam tilt in degrees for the balance SVG, proportional to the imbalance
 * (right - left) and clamped to ±maxDegrees. Positive rotates clockwise in
 * SVG coordinates, sinking the right pan — so right-heavy is positive and
 * left-heavy is negative. Apply with an SVG transform attribute (no CSS
 * transition), which keeps reduced-motion users on instant changes.
 */
export function balanceTiltDegrees(left: number, right: number, maxDegrees = 6): number {
  const perUnit = 0.9;
  const tilt = (right - left) * perUnit;
  return Math.min(maxDegrees, Math.max(-maxDegrees, tilt));
}
