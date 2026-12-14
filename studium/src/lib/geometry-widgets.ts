/**
 * geometry-widgets — pure helpers for the geometry widgets
 * (CoordinatePlane, PythagorasLab, TriangleLab, CircleMeasure).
 *
 * Framework-free and side-effect-free, like widgetkit.ts. Coordinate
 * convention everywhere: standard maths axes, x right, y up, angles in
 * degrees. Triangle side/angle naming (used by every helper below):
 * vertices are A, B, C; side a is BC (opposite A), side b is CA
 * (opposite B), side c is AB (opposite C); angle A is at vertex A, etc.
 */
import { dist, type Point } from "./widgetkit";

export type { Point } from "./widgetkit";

export interface SideLengths {
  /** |BC|, opposite vertex A. */
  a: number;
  /** |CA|, opposite vertex B. */
  b: number;
  /** |AB|, opposite vertex C. */
  c: number;
}

export interface TriangleAngles {
  /** Angle at vertex A, degrees. */
  A: number;
  /** Angle at vertex B, degrees. */
  B: number;
  /** Angle at vertex C, degrees. */
  C: number;
}

export type AngleClass = "acute" | "right" | "obtuse";
export type SideClass = "equilateral" | "isosceles" | "scalene";

export interface TriangleClassification {
  byAngles: AngleClass;
  bySides: SideClass;
  /** Lower-case combined label, e.g. "right scalene". */
  label: string;
}

export type QuadrantLabel = "I" | "II" | "III" | "IV";
/** Where a point sits: a quadrant, on an axis, or at the origin. */
export type PointLocation = QuadrantLabel | "x-axis" | "y-axis" | "origin";

export type ReflectAxis = "x" | "y";

/** Squared Euclidean distance between two points (avoids the sqrt when only comparing). */
export function dist2(a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy;
}

/** Side lengths of triangle ABC: a = |BC|, b = |CA|, c = |AB|. */
export function sideLengths(a: Point, b: Point, c: Point): SideLengths {
  return { a: dist(b, c), b: dist(c, a), c: dist(a, b) };
}

/**
 * Angle at `vertex` between the rays to `p1` and `p2`, in degrees
 * (law of cosines, result clamped into [0, 180]). A zero-length arm
 * (vertex coincides with p1 or p2) has no defined angle; returns 0.
 */
export function angleAt(vertex: Point, p1: Point, p2: Point): number {
  const adj1 = Math.sqrt(dist2(vertex, p1));
  const adj2 = Math.sqrt(dist2(vertex, p2));
  if (adj1 === 0 || adj2 === 0) return 0;
  const opp2 = dist2(p1, p2);
  const cos = (adj1 * adj1 + adj2 * adj2 - opp2) / (2 * adj1 * adj2);
  const clamped = Math.min(1, Math.max(-1, cos));
  return (Math.acos(clamped) * 180) / Math.PI;
}

/** The three interior angles of triangle ABC, in degrees. They always sum to 180 for a genuine triangle. */
export function triangleAngles(a: Point, b: Point, c: Point): TriangleAngles {
  return {
    A: angleAt(a, b, c),
    B: angleAt(b, c, a),
    C: angleAt(c, a, b),
  };
}

/** Area of triangle ABC (shoelace formula); 0 when the points are collinear or coincident. */
export function triangleArea(a: Point, b: Point, c: Point): number {
  return Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
}

function angleTuple(
  angles: TriangleAngles | readonly [number, number, number],
): readonly [number, number, number] {
  return "A" in angles ? [angles.A, angles.B, angles.C] : angles;
}

function sideTuple(
  sides: SideLengths | readonly [number, number, number],
): readonly [number, number, number] {
  return "a" in sides ? [sides.a, sides.b, sides.c] : sides;
}

/**
 * Classify by angles: "right" when any angle is within `toleranceDeg`
 * of 90°, else "obtuse" when any angle exceeds 90° by more than the
 * tolerance, else "acute". The right check runs first so an angle a
 * hair over 90° (rounding noise) still reads as right.
 */
export function classifyByAngles(
  angles: TriangleAngles | readonly [number, number, number],
  toleranceDeg = 1e-6,
): AngleClass {
  const [x, y, z] = angleTuple(angles);
  if ([x, y, z].some((v) => Math.abs(v - 90) <= toleranceDeg)) return "right";
  if ([x, y, z].some((v) => v > 90 + toleranceDeg)) return "obtuse";
  return "acute";
}

/**
 * Classify by sides: two sides are equal when they differ by at most
 * `relativeTolerance * max(1, |x|, |y|)`. All three equal → equilateral
 * (checked before isosceles), any pair equal → isosceles, else scalene.
 */
export function classifyBySides(
  sides: SideLengths | readonly [number, number, number],
  relativeTolerance = 1e-6,
): SideClass {
  const [x, y, z] = sideTuple(sides);
  const eq = (p: number, q: number) =>
    Math.abs(p - q) <= relativeTolerance * Math.max(1, Math.abs(p), Math.abs(q));
  const xy = eq(x, y);
  const yz = eq(y, z);
  const zx = eq(z, x);
  if (xy && yz && zx) return "equilateral";
  if (xy || yz || zx) return "isosceles";
  return "scalene";
}

/**
 * Full classification: angle class (tolerance in degrees) plus side
 * class (the same numeric tolerance used as a relative side tolerance).
 * Angles and sides are classified independently — callers pass the
 * triangle's real angles and sides, which always agree.
 */
export function classifyTriangle(
  angles: TriangleAngles | readonly [number, number, number],
  sides: SideLengths | readonly [number, number, number],
  tolerance = 1e-6,
): TriangleClassification {
  const byAngles = classifyByAngles(angles, tolerance);
  const bySides = classifyBySides(sides, tolerance);
  return { byAngles, bySides, label: `${byAngles} ${bySides}` };
}

/** Hypotenuse c from legs a and b: c = √(a² + b²). */
export function pythagorasC(a: number, b: number): number {
  return Math.hypot(a, b);
}

export interface CircleMeasures {
  /** Circumference C = 2πr (r taken as |r|). */
  C: number;
  /** Area A = πr². */
  A: number;
  /** C / (2r) — identically π for r > 0; defined as π at r = 0 (the limit). */
  ratio: number;
}

/** Circumference and area for radius r, plus the constant ratio C/d = π. */
export function circleCA(r: number): CircleMeasures {
  const radius = Math.abs(r);
  const C = 2 * Math.PI * radius;
  const A = Math.PI * radius * radius;
  return { C, A, ratio: radius === 0 ? Math.PI : C / (2 * radius) };
}

/**
 * Reflect a point in an axis: "x" mirrors over the x-axis
 * ((x, y) → (x, −y)), "y" mirrors over the y-axis ((x, y) → (−x, y)).
 * Negative zero is normalised to 0.
 */
export function reflect(point: Point, axis: ReflectAxis): Point {
  const nz = (v: number) => (v === 0 ? 0 : v);
  return axis === "x"
    ? { x: nz(point.x), y: nz(-point.y) }
    : { x: nz(-point.x), y: nz(point.y) };
}

/** Quadrant (I–IV) containing the point, or which axis / the origin it sits on. */
export function quadrantOf(point: Point): PointLocation {
  if (point.x === 0 && point.y === 0) return "origin";
  if (point.y === 0) return "x-axis";
  if (point.x === 0) return "y-axis";
  if (point.x > 0) return point.y > 0 ? "I" : "IV";
  return point.y > 0 ? "II" : "III";
}

/**
 * Slope Δy/Δx of the line through two points, or null for a vertical
 * line (Δx = 0, slope undefined — including coincident points).
 */
export function slopeBetween(a: Point, b: Point): number | null {
  const dx = b.x - a.x;
  if (dx === 0) return null;
  return (b.y - a.y) / dx;
}

/**
 * The four corners of the square built on segment p→q, in order
 * [p, q, q + perp, p + perp], where perp is the segment vector rotated
 * 90° counter-clockwise in maths coords ((vx, vy) → (−vy, vx)).
 * Pass side = -1 to build the square on the clockwise side instead.
 */
export function squareOnSegment(
  p: Point,
  q: Point,
  side: 1 | -1 = 1,
): [Point, Point, Point, Point] {
  const vx = q.x - p.x;
  const vy = q.y - p.y;
  const px = side * -vy;
  const py = side * vx;
  return [
    { x: p.x, y: p.y },
    { x: q.x, y: q.y },
    { x: q.x + px, y: q.y + py },
    { x: p.x + px, y: p.y + py },
  ];
}
