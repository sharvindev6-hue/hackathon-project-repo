/**
 * geometry2-widgets — pure helpers for the last two catalogued widgets
 * (AngleBuilder, VectorArrow; VISUAL-MATH §1). Framework-free and
 * side-effect-free, like widgetkit.ts / geometry-widgets.ts.
 *
 * Angle convention everywhere: degrees measured anticlockwise from the
 * positive x-axis, normalised to [0, 360) — so straight down is 270, not
 * −90. The zero vector has magnitude 0 and NO direction: vectorDirection
 * (and angleFromDxDy / angleDegrees for coincident points) return NaN for
 * it rather than inventing 0°, and callers must handle that case in words.
 */
import type { Point } from "./widgetkit";

export type { Point } from "./widgetkit";

/* ------------------------------------------------------------------ */
/* Angles                                                              */
/* ------------------------------------------------------------------ */

/**
 * Wrap any finite degree measure into [0, 360): −90 → 270, 450 → 90,
 * 360 → 0. Negative zero collapses to 0. Non-finite input returns NaN.
 */
export function normalizeDegrees(deg: number): number {
  if (!Number.isFinite(deg)) return NaN;
  const wrapped = ((deg % 360) + 360) % 360;
  return wrapped === 0 ? 0 : wrapped;
}

/**
 * Direction of the displacement (dx, dy) in degrees, [0, 360) from the
 * positive x-axis anticlockwise. The zero displacement has no direction
 * and returns NaN (see module header).
 */
export function angleFromDxDy(dx: number, dy: number): number {
  if (dx === 0 && dy === 0) return NaN;
  return normalizeDegrees((Math.atan2(dy, dx) * 180) / Math.PI);
}

/** Direction from point `from` to point `to`, in degrees [0, 360); NaN when they coincide. */
export function angleDegrees(from: Point, to: Point): number {
  return angleFromDxDy(to.x - from.x, to.y - from.y);
}

/**
 * Angle classes. "zero" is the degenerate case (the two rays coincide at
 * 0° after normalisation) that is neither acute nor reflex; it is included
 * so the classification is total over [0, 360) without mislabelling 0°.
 */
export type VectorAngleClass = "zero" | "acute" | "right" | "obtuse" | "straight" | "reflex";

/** @deprecated Original name; prefer VectorAngleClass (distinct from geometry-widgets.AngleClass). */
export type AngleClass = VectorAngleClass;

/**
 * Classify a normalised measure: 0 → "zero", (0, 90) → "acute", exactly
 * 90 → "right", (90, 180) → "obtuse", exactly 180 → "straight",
 * (180, 360) → "reflex". Input is normalised first, so classifyAngle(−90)
 * is "reflex" (270°) and classifyAngle(450) is "right" (90°).
 */
export function classifyAngle(deg: number): VectorAngleClass {
  const d = normalizeDegrees(deg);
  if (d === 0) return "zero";
  if (d < 90) return "acute";
  if (d === 90) return "right";
  if (d < 180) return "obtuse";
  if (d === 180) return "straight";
  return "reflex";
}

/** Supplement 180 − θ, defined only for θ ≤ 180 (after normalisation); otherwise null. */
export function supplement(deg: number): number | null {
  const d = normalizeDegrees(deg);
  return d <= 180 ? 180 - d : null;
}

/** Complement 90 − θ, defined only for θ < 90 (after normalisation); otherwise null. */
export function complement(deg: number): number | null {
  const d = normalizeDegrees(deg);
  return d < 90 ? 90 - d : null;
}

/** The smaller of θ and its turning-the-other-way partner 360 − θ: min(θ, 360 − θ) ∈ [0, 180]. */
export function smallerAngle(deg: number): number {
  const d = normalizeDegrees(deg);
  return Math.min(d, 360 - d);
}

/**
 * The representative of `rawDegrees` that lies within ±180° of
 * `referenceDegrees`: 355° near a 5° reference is −5, and 5° near a 355°
 * reference is 365. Both inputs are taken modulo 360 first, so the
 * result is always `reference ± ≤180` in wrapped terms. This is what
 * makes a drag across the 0° seam continuous — the value walks through
 * 360 (= 0) into small positives instead of jumping 359 → 0 — and the
 * caller normalises (normalizeDegrees) wherever it stores the result.
 * A raw angle exactly opposite the reference keeps its own side (±180
 * are the same direction; the choice is arbitrary). Non-finite input
 * returns NaN.
 */
export function unwrapDegreesNear(rawDegrees: number, referenceDegrees: number): number {
  if (!Number.isFinite(rawDegrees) || !Number.isFinite(referenceDegrees)) return NaN;
  const reference = normalizeDegrees(referenceDegrees);
  let unwrapped = normalizeDegrees(rawDegrees);
  while (unwrapped - reference > 180) unwrapped -= 360;
  while (unwrapped - reference < -180) unwrapped += 360;
  return unwrapped;
}

/* ------------------------------------------------------------------ */
/* Vectors                                                             */
/* ------------------------------------------------------------------ */

/** Magnitude |v| = √(dx² + dy²) (Pythagoras). */
export function vectorMagnitude(dx: number, dy: number): number {
  return Math.hypot(dx, dy);
}

/**
 * Direction of vector (dx, dy) in degrees [0, 360), anticlockwise from
 * the positive x-axis — the convention the VectorArrow readout states.
 * The zero vector has no direction and returns NaN.
 */
export function vectorDirection(dx: number, dy: number): number {
  return angleFromDxDy(dx, dy);
}

/**
 * Where a vector (dx, dy) sits, named for direct use in readout prose:
 * a standard quadrant when both components are non-zero, the signed axis
 * it lies on when exactly one is zero, and "origin" for the zero vector.
 * (Distinct from geometry-widgets.quadrantOf(point), which returns a
 * compact code for a point; this one takes components and returns the
 * exact readout words.)
 */
export type VectorLocation =
  | "Quadrant I"
  | "Quadrant II"
  | "Quadrant III"
  | "Quadrant IV"
  | "positive x-axis"
  | "negative x-axis"
  | "positive y-axis"
  | "negative y-axis"
  | "origin";

export function vectorLocation(dx: number, dy: number): VectorLocation {
  if (dx === 0 && dy === 0) return "origin";
  if (dy === 0) return dx > 0 ? "positive x-axis" : "negative x-axis";
  if (dx === 0) return dy > 0 ? "positive y-axis" : "negative y-axis";
  if (dx > 0) return dy > 0 ? "Quadrant I" : "Quadrant IV";
  return dy > 0 ? "Quadrant II" : "Quadrant III";
}

/** @deprecated Alias kept for existing imports; prefer vectorLocation. */
export const quadrantOf = vectorLocation;
