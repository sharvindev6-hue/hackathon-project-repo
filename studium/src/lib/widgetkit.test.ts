import { describe, expect, it } from "vitest";
import {
  clamp,
  dist,
  fmtNum,
  lerp,
  linearY,
  pxToX,
  pxToY,
  quadraticY,
  snap,
  xToPx,
  yToPx,
} from "./widgetkit";

describe("clamp", () => {
  it("passes through values inside the bounds", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(0, 0, 10)).toBe(0);
    expect(clamp(10, 0, 10)).toBe(10);
  });

  it("clamps below-range and above-range values to the bounds", () => {
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
    expect(clamp(-99, -6, 6)).toBe(-6);
    expect(clamp(99, -6, 6)).toBe(6);
  });

  it("handles negative ranges and reversed bounds", () => {
    expect(clamp(-5, -10, -1)).toBe(-5);
    expect(clamp(5, 10, 0)).toBe(5);
    expect(clamp(15, 10, 0)).toBe(10);
    expect(clamp(-5, 10, 0)).toBe(0);
    expect(clamp(5, 0, 0)).toBe(0);
  });
});

describe("lerp", () => {
  it("hits the endpoints at t=0 and t=1", () => {
    expect(lerp(2, 6, 0)).toBe(2);
    expect(lerp(2, 6, 1)).toBe(6);
  });

  it("interpolates midpoints and quarters", () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(lerp(-6, 6, 0.25)).toBe(-3);
    expect(lerp(0, 1, 0.3)).toBeCloseTo(0.3, 12);
  });

  it("extrapolates outside [0, 1] (t is not clamped)", () => {
    expect(lerp(0, 10, 1.5)).toBe(15);
    expect(lerp(0, 10, -0.5)).toBe(-5);
  });
});

describe("snap", () => {
  it("snaps to the nearest multiple of step", () => {
    expect(snap(1.24, 0.5)).toBe(1);
    expect(snap(1.26, 0.5)).toBe(1.5);
    expect(snap(-3.2, 1)).toBe(-3);
    expect(snap(7, 2)).toBe(8);
    expect(snap(0, 0.5)).toBe(0);
  });

  it("resolves ties toward +Infinity", () => {
    expect(snap(2.5, 1)).toBe(3);
    expect(snap(-2.5, 1)).toBe(-2); // tie goes up, not away from zero
    expect(snap(1.25, 0.5)).toBe(1.5);
    expect(snap(-1.25, 0.5)).toBe(-1);
    expect(snap(0.125, 0.25)).toBe(0.25);
  });

  it("cleans up binary floating-point noise", () => {
    expect(snap(0.30000000000000004, 0.1)).toBe(0.3);
    expect(snap(2.999999999, 0.5)).toBe(3);
  });

  it("returns the value unchanged for a non-positive or non-finite step", () => {
    expect(snap(1.7, 0)).toBe(1.7);
    expect(snap(1.7, -0.5)).toBe(1.7);
    expect(snap(1.7, Number.NaN)).toBe(1.7);
    expect(snap(1.7, Number.POSITIVE_INFINITY)).toBe(1.7);
  });
});

describe("fmtNum", () => {
  it("trims trailing zeros (2.50 -> '2.5')", () => {
    expect(fmtNum(2.5)).toBe("2.5");
    expect(fmtNum(2)).toBe("2");
    expect(fmtNum(2.0)).toBe("2");
    expect(fmtNum(0.5)).toBe("0.5");
    expect(fmtNum(-3.25)).toBe("-3.25");
  });

  it("rounds half away from zero at 2dp (0.125 -> '0.13')", () => {
    expect(fmtNum(0.125)).toBe("0.13");
    expect(fmtNum(-0.125)).toBe("-0.13");
    expect(fmtNum(0.124)).toBe("0.12");
    expect(fmtNum(0.126)).toBe("0.13");
    expect(fmtNum(1234.567)).toBe("1234.57");
  });

  it("never shows negative zero", () => {
    expect(fmtNum(-0)).toBe("0");
    expect(fmtNum(-0.004)).toBe("0");
    expect(fmtNum(0)).toBe("0");
  });

  it("honours a custom maxDecimals", () => {
    expect(fmtNum(1.2345, 3)).toBe("1.235");
    expect(fmtNum(1.2000, 3)).toBe("1.2");
    expect(fmtNum(2.5, 0)).toBe("3"); // half away from zero at 0dp
    expect(fmtNum(-2.5, 0)).toBe("-3");
    expect(fmtNum(2.4, 0)).toBe("2");
  });

  it("renders non-finite values plainly", () => {
    expect(fmtNum(Number.NaN)).toBe("NaN");
    expect(fmtNum(Number.POSITIVE_INFINITY)).toBe("Infinity");
    expect(fmtNum(Number.NEGATIVE_INFINITY)).toBe("-Infinity");
  });
});

describe("linearY / quadraticY", () => {
  it("evaluates y = mx + b", () => {
    expect(linearY(2, 1, 3)).toBe(7);
    expect(linearY(0, 5, 99)).toBe(5);
    expect(linearY(-1, 0, 4)).toBe(-4);
    expect(linearY(0.5, -2, 6)).toBe(1);
  });

  it("evaluates y = ax^2 + bx + c", () => {
    expect(quadraticY(1, 0, 0, 3)).toBe(9);
    expect(quadraticY(2, -3, 1, 2)).toBe(3); // 8 - 6 + 1
    expect(quadraticY(0, 2, 1, 3)).toBe(7); // degenerates to linear
    expect(quadraticY(1, -2, 1, 1)).toBe(0); // (x-1)^2 vertex
  });
});

describe("dist", () => {
  it("finds the 3-4-5 distance", () => {
    expect(dist({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(dist({ x: 3, y: 4 }, { x: 0, y: 0 })).toBe(5);
  });

  it("also accepts [x, y] tuples and a flat (x1, y1, x2, y2) call", () => {
    expect(dist([0, 0], [3, 4])).toBe(5);
    expect(dist(0, 0, 3, 4)).toBe(5);
    expect(dist([1, 1], { x: 1, y: 1 })).toBe(0);
  });

  it("handles identical, axis-aligned and negative-coordinate points", () => {
    expect(dist({ x: 2, y: 2 }, { x: 2, y: 2 })).toBe(0);
    expect(dist({ x: -1, y: 0 }, { x: 4, y: 0 })).toBe(5);
    expect(dist({ x: 0, y: 0 }, { x: 1, y: 1 })).toBeCloseTo(Math.SQRT2, 12);
  });
});

describe("xToPx / yToPx + inverses", () => {
  it("maps domain ends and centre to pixel ends and centre", () => {
    expect(xToPx(-6, -6, 6, 600)).toBe(0);
    expect(xToPx(6, -6, 6, 600)).toBe(600);
    expect(xToPx(0, -6, 6, 600)).toBe(300);
    expect(xToPx(3, -6, 6, 600)).toBe(450);
  });

  it("inverts the y axis (SVG y grows downward)", () => {
    expect(yToPx(6, -6, 6, 400)).toBe(0);
    expect(yToPx(-6, -6, 6, 400)).toBe(400);
    expect(yToPx(0, -6, 6, 400)).toBe(200);
    expect(yToPx(3, -6, 6, 400)).toBe(100);
  });

  it("pxToX / pxToY are exact inverses of xToPx / yToPx", () => {
    for (const v of [-6, -2.5, 0, 1.25, 6]) {
      expect(pxToX(xToPx(v, -6, 6, 600), -6, 6, 600)).toBeCloseTo(v, 10);
    }
    for (const v of [-6, -1.5, 0, 4.5, 6]) {
      expect(pxToY(yToPx(v, -6, 6, 400), -6, 6, 400)).toBeCloseTo(v, 10);
    }
    expect(pxToX(0, -6, 6, 600)).toBe(-6);
    expect(pxToX(600, -6, 6, 600)).toBe(6);
    expect(pxToY(0, -6, 6, 400)).toBe(6);
    expect(pxToY(400, -6, 6, 400)).toBe(-6);
  });

  it("degenerate domains map to the midpoint", () => {
    expect(xToPx(5, 3, 3, 600)).toBe(300);
    expect(yToPx(5, 3, 3, 400)).toBe(200);
    expect(pxToX(123, 3, 3, 600)).toBe(3);
    expect(pxToY(123, 3, 3, 400)).toBe(3);
  });
});
