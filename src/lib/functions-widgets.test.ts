import { describe, expect, it } from "vitest";
import {
  averageRateOfChange,
  balanceDifference,
  balanceState,
  balanceTiltDegrees,
  evalLinear,
  evalQuadratic,
  linearXIntercept,
  quadraticIntercepts,
  slopeBetween,
  solveLinear,
  vertexOf,
  vertexX,
} from "./functions-widgets";

const square = (x: number) => x * x;

describe("evalLinear / evalQuadratic signs", () => {
  it("evaluates y = mx + b, including negative slope and intercept", () => {
    expect(evalLinear(3, -1, 2)).toBe(5);
    expect(evalLinear(-2, 3, 4)).toBe(-5);
    expect(evalLinear(0, 4, 99)).toBe(4);
    expect(evalLinear(0.5, -2, 6)).toBe(1);
  });

  it("evaluates y = ax^2 + bx + c, including downward and shifted parabolas", () => {
    expect(evalQuadratic(1, 0, 0, 3)).toBe(9);
    expect(evalQuadratic(-1, 0, 0, 2)).toBe(-4); // downward parabola goes negative
    expect(evalQuadratic(1, -2, 1, 1)).toBe(0); // (x - 1)^2 at its vertex
    expect(evalQuadratic(-2, 3, 1, 2)).toBe(-1); // -8 + 6 + 1
    expect(evalQuadratic(2, -3, 1, 2)).toBe(3); // 8 - 6 + 1
    expect(evalQuadratic(0, 2, 1, 3)).toBe(7); // degenerates to a line
  });
});

describe("vertexOf / vertexX", () => {
  it("finds the vertex at x = -b / 2a", () => {
    expect(vertexOf(1, -2, 1)).toEqual({ x: 1, y: 0 });
    expect(vertexX(1, -2)).toBe(1);
    expect(vertexOf(2, 4, 1)).toEqual({ x: -1, y: -1 }); // 2 - 4 + 1 at x = -1
    expect(vertexOf(-1, 0, 4)).toEqual({ x: 0, y: 4 }); // opens downward, peak at 4
    expect(vertexOf(1, 0, -9)).toEqual({ x: 0, y: -9 });
  });

  it("has no vertex when a = 0", () => {
    expect(vertexOf(0, 2, 1)).toBeNull();
    expect(vertexX(0, 2)).toBeNull();
  });
});

describe("intercepts", () => {
  it("finds the linear x-intercept", () => {
    expect(linearXIntercept(3, -1)).toBeCloseTo(1 / 3, 12);
    expect(linearXIntercept(2, -4)).toBe(2);
    expect(linearXIntercept(0, 5)).toBeNull();
  });

  it("finds quadratic roots ascending, a repeated root once", () => {
    expect(quadraticIntercepts(1, -5, 6)).toEqual([2, 3]);
    expect(quadraticIntercepts(1, -2, 1)).toEqual([1]);
    expect(quadraticIntercepts(-1, 0, 4)).toEqual([-2, 2]);
  });

  it("returns [] when there is no real root, and the linear root when a = 0", () => {
    expect(quadraticIntercepts(1, 0, 1)).toEqual([]);
    expect(quadraticIntercepts(0, 2, -4)).toEqual([2]);
    expect(quadraticIntercepts(0, 0, 5)).toEqual([]);
  });
});

describe("slopeBetween / averageRateOfChange", () => {
  it("computes (1, 1) to (3, 9) as 4", () => {
    expect(slopeBetween({ x: 1, y: 1 }, { x: 3, y: 9 })).toBe(4);
  });

  it("handles negative, zero and reversed slopes", () => {
    expect(slopeBetween({ x: 0, y: 5 }, { x: 2, y: 1 })).toBe(-2);
    expect(slopeBetween({ x: -1, y: 3 }, { x: 4, y: 3 })).toBe(0);
    expect(slopeBetween({ x: 3, y: 9 }, { x: 1, y: 1 })).toBe(4);
  });

  it("is NaN for a vertical pair (same x)", () => {
    expect(Number.isNaN(slopeBetween({ x: 2, y: 1 }, { x: 2, y: 5 }))).toBe(true);
  });

  it("average rate of x^2 from 1 to 3 is 4, and it works backwards too", () => {
    expect(averageRateOfChange(square, 1, 3)).toBe(4); // (9 - 1) / (3 - 1)
    expect(averageRateOfChange(square, 3, 1)).toBe(4);
    expect(averageRateOfChange(square, 0, 2)).toBe(2);
    expect(Number.isNaN(averageRateOfChange(square, 1, 1))).toBe(true);
  });
});

describe("solveLinear", () => {
  it("solves 2x + 3 = 11 as x = 4", () => {
    expect(solveLinear(2, 3, 11)).toBe(4);
  });

  it("defaults to ax + b = 0 and handles negative coefficients", () => {
    expect(solveLinear(2, 3)).toBe(-1.5);
    expect(solveLinear(-2, 4)).toBe(2);
    expect(solveLinear(3, 4, 19)).toBe(5);
  });

  it("is NaN when a = 0 (no x term to solve for)", () => {
    expect(Number.isNaN(solveLinear(0, 3, 11))).toBe(true);
  });
});

describe("balanceState / balanceDifference / balanceTiltDegrees", () => {
  it("detects equality", () => {
    expect(balanceState(19, 19)).toBe("balanced");
    expect(balanceState(0, 0)).toBe("balanced");
    expect(balanceDifference(19, 19)).toBe(0);
  });

  it("detects both inequalities with the correct side heavier", () => {
    expect(balanceState(20, 19)).toBe("left-heavy");
    expect(balanceState(18, 19)).toBe("right-heavy");
    expect(balanceDifference(20, 19)).toBe(1);
    expect(balanceDifference(18, 19)).toBe(-1);
  });

  it("tilts toward the heavier pan (right-heavy positive/clockwise) and clamps", () => {
    expect(balanceTiltDegrees(19, 19)).toBe(0);
    expect(balanceTiltDegrees(20, 19)).toBeLessThan(0); // left heavy -> counter-clockwise
    expect(balanceTiltDegrees(18, 19)).toBeGreaterThan(0); // right heavy -> clockwise
    expect(balanceTiltDegrees(0, 100)).toBe(6); // clamped at default max
    expect(balanceTiltDegrees(100, 0)).toBe(-6);
    expect(balanceTiltDegrees(0, 100, 4)).toBe(4); // custom max
    // Proportional inside the clamp: 2 units of imbalance -> 1.8 degrees.
    expect(balanceTiltDegrees(10, 12)).toBeCloseTo(1.8, 10);
  });
});
