import { describe, expect, it } from "vitest";
import {
  angleDegrees,
  angleFromDxDy,
  classifyAngle,
  complement,
  normalizeDegrees,
  vectorLocation,
  smallerAngle,
  supplement,
  unwrapDegreesNear,
  vectorDirection,
  vectorMagnitude,
  type Point,
} from "./geometry2-widgets";

const pt = (x: number, y: number): Point => ({ x, y });

describe("normalizeDegrees", () => {
  it("wraps negative measures into [0, 360)", () => {
    expect(normalizeDegrees(-90)).toBe(270);
    expect(normalizeDegrees(-1)).toBe(359);
    expect(normalizeDegrees(-270)).toBe(90);
  });

  it("wraps measures past a full turn", () => {
    expect(normalizeDegrees(450)).toBe(90);
    expect(normalizeDegrees(720)).toBe(0);
    expect(normalizeDegrees(361)).toBe(1);
  });

  it("maps exact full turns to 0 (never 360, never -0)", () => {
    expect(normalizeDegrees(360)).toBe(0);
    expect(normalizeDegrees(-360)).toBe(0);
    expect(Object.is(normalizeDegrees(-0), -0)).toBe(false);
    expect(Object.is(normalizeDegrees(0), 0)).toBe(true);
  });

  it("passes in-range values through untouched", () => {
    expect(normalizeDegrees(0)).toBe(0);
    expect(normalizeDegrees(80)).toBe(80);
    expect(normalizeDegrees(359)).toBe(359);
    expect(normalizeDegrees(80.5)).toBe(80.5);
  });

  it("returns NaN for non-finite input", () => {
    expect(normalizeDegrees(NaN)).toBeNaN();
    expect(normalizeDegrees(Infinity)).toBeNaN();
    expect(normalizeDegrees(-Infinity)).toBeNaN();
  });
});

describe("angleFromDxDy / angleDegrees", () => {
  it("gives the four cardinal directions", () => {
    expect(angleFromDxDy(1, 0)).toBeCloseTo(0, 10);
    expect(angleFromDxDy(0, 1)).toBeCloseTo(90, 10);
    expect(angleFromDxDy(-1, 0)).toBeCloseTo(180, 10);
    expect(angleFromDxDy(0, -1)).toBeCloseTo(270, 10);
  });

  it("gives diagonals and wraps the third/fourth quadrants above 180", () => {
    expect(angleFromDxDy(1, 1)).toBeCloseTo(45, 10);
    expect(angleFromDxDy(-1, 1)).toBeCloseTo(135, 10);
    expect(angleFromDxDy(-1, -1)).toBeCloseTo(225, 10);
    expect(angleFromDxDy(1, -1)).toBeCloseTo(315, 10);
    expect(angleFromDxDy(3, 4)).toBeCloseTo(53.13010235415598, 8);
  });

  it("scales-free: only the ratio matters", () => {
    expect(angleFromDxDy(5, 5)).toBeCloseTo(45, 10);
    expect(angleFromDxDy(0.5, 0.5)).toBeCloseTo(45, 10);
  });

  it("returns NaN for the zero displacement (no direction)", () => {
    expect(angleFromDxDy(0, 0)).toBeNaN();
    expect(angleDegrees(pt(2, 3), pt(2, 3))).toBeNaN();
  });

  it("angleDegrees measures from the first point to the second", () => {
    expect(angleDegrees(pt(0, 0), pt(1, 1))).toBeCloseTo(45, 10);
    expect(angleDegrees(pt(1, 1), pt(1, 5))).toBeCloseTo(90, 10);
    expect(angleDegrees(pt(3, 3), pt(0, 3))).toBeCloseTo(180, 10);
    expect(angleDegrees(pt(2, 2), pt(2, -1))).toBeCloseTo(270, 10);
  });
});

describe("classifyAngle", () => {
  it("classifies the boundaries exactly as specified", () => {
    expect(classifyAngle(0)).toBe("zero");
    expect(classifyAngle(89)).toBe("acute");
    expect(classifyAngle(90)).toBe("right");
    expect(classifyAngle(91)).toBe("obtuse");
    expect(classifyAngle(179)).toBe("obtuse");
    expect(classifyAngle(180)).toBe("straight");
    expect(classifyAngle(181)).toBe("reflex");
    expect(classifyAngle(359)).toBe("reflex");
  });

  it("covers interior representatives of every written class", () => {
    expect(classifyAngle(45)).toBe("acute");
    expect(classifyAngle(135)).toBe("obtuse");
    expect(classifyAngle(270)).toBe("reflex");
  });

  it("normalises before classifying", () => {
    expect(classifyAngle(-90)).toBe("reflex"); // 270
    expect(classifyAngle(450)).toBe("right"); // 90
    expect(classifyAngle(360)).toBe("zero"); // full turn lands on 0
    expect(classifyAngle(540)).toBe("straight"); // 180
  });
});

describe("supplement / complement", () => {
  it("supplement is 180 − θ up to and including a straight angle", () => {
    expect(supplement(65)).toBe(115);
    expect(supplement(0)).toBe(180);
    expect(supplement(90)).toBe(90);
    expect(supplement(180)).toBe(0);
  });

  it("supplement is null once the angle is reflex", () => {
    expect(supplement(181)).toBeNull();
    expect(supplement(270)).toBeNull();
    expect(supplement(359)).toBeNull();
  });

  it("complement is 90 − θ strictly below a right angle", () => {
    expect(complement(0)).toBe(90);
    expect(complement(30)).toBe(60);
    expect(complement(89)).toBe(1);
  });

  it("complement is null at and past a right angle", () => {
    expect(complement(90)).toBeNull();
    expect(complement(135)).toBeNull();
    expect(complement(270)).toBeNull();
  });

  it("both normalise their input first", () => {
    expect(supplement(425)).toBe(115); // 65 after wrapping
    expect(complement(-60)).toBeNull(); // 300 after wrapping
    expect(supplement(-180)).toBe(0); // 180 after wrapping
  });
});

describe("smallerAngle", () => {
  it("is the angle itself up to 180 and 360 − θ beyond it", () => {
    expect(smallerAngle(0)).toBe(0);
    expect(smallerAngle(80)).toBe(80);
    expect(smallerAngle(180)).toBe(180);
    expect(smallerAngle(270)).toBe(90);
    expect(smallerAngle(359)).toBe(1);
  });

  it("normalises first", () => {
    expect(smallerAngle(-90)).toBe(90); // 270 -> 90
    expect(smallerAngle(450)).toBe(90); // 90
  });
});

describe("unwrapDegreesNear", () => {
  it("leaves in-range angles untouched", () => {
    expect(unwrapDegreesNear(80, 80)).toBe(80);
    expect(unwrapDegreesNear(90, 45)).toBe(90);
    expect(unwrapDegreesNear(0, 0)).toBe(0);
    expect(unwrapDegreesNear(270, 200)).toBe(270);
  });

  it("takes the representative nearest the reference across the seam", () => {
    expect(unwrapDegreesNear(5, 350)).toBe(365);
    expect(unwrapDegreesNear(10, 350)).toBe(370);
    expect(unwrapDegreesNear(355, 5)).toBe(-5);
    expect(unwrapDegreesNear(350, 10)).toBe(-10);
    expect(unwrapDegreesNear(0, 359)).toBe(360);
    expect(unwrapDegreesNear(359, 1)).toBe(-1);
  });

  it("normalises both inputs before unwrapping", () => {
    expect(unwrapDegreesNear(365, 350)).toBe(365);
    expect(unwrapDegreesNear(-5, 5)).toBe(-5);
    expect(unwrapDegreesNear(5, -10)).toBe(365); // reference wraps to 350
  });

  it("keeps the antipode (±180 are the same direction) on its own side", () => {
    expect(unwrapDegreesNear(180, 0)).toBe(180);
    expect(unwrapDegreesNear(0, 180)).toBe(0);
  });

  it("walks clockwise through east continuously (350° → drag → 5°/10°)", () => {
    // Simulate the AngleBuilder drag pipeline: unwrap the cursor angle
    // near the stored angle, then normalise for storage. The stored
    // sequence must pass 358 → 1 → 5 → 10 — never snap to exactly 0
    // while the cursor is at 1°/5° (the old clamp-to-360 defect).
    let stored = 350;
    const sequence: number[] = [];
    for (const rawCursor of [355, 358, 1, 5, 10]) {
      stored = normalizeDegrees(unwrapDegreesNear(rawCursor, stored));
      sequence.push(stored);
    }
    expect(sequence).toEqual([355, 358, 1, 5, 10]);
  });

  it("walks counterclockwise through east back to the 350s", () => {
    let stored = 10;
    const sequence: number[] = [];
    for (const rawCursor of [8, 5, 358, 355, 350]) {
      stored = normalizeDegrees(unwrapDegreesNear(rawCursor, stored));
      sequence.push(stored);
    }
    expect(sequence).toEqual([8, 5, 358, 355, 350]);
  });

  it("returns NaN for non-finite input", () => {
    expect(unwrapDegreesNear(NaN, 80)).toBeNaN();
    expect(unwrapDegreesNear(80, NaN)).toBeNaN();
    expect(unwrapDegreesNear(Infinity, 0)).toBeNaN();
    expect(unwrapDegreesNear(0, -Infinity)).toBeNaN();
  });
});

describe("vectorMagnitude", () => {
  it("is Pythagoras for the 3-4-5 vector and friends", () => {
    expect(vectorMagnitude(3, 4)).toBe(5);
    expect(vectorMagnitude(0, 0)).toBe(0);
    expect(vectorMagnitude(5, 0)).toBe(5);
    expect(vectorMagnitude(0, -7)).toBe(7);
    expect(vectorMagnitude(-3, -4)).toBe(5);
  });

  it("matches √13 for (2, 3) and irrational magnitudes generally", () => {
    expect(vectorMagnitude(2, 3)).toBeCloseTo(Math.sqrt(13), 12);
    expect(vectorMagnitude(1, 1)).toBeCloseTo(Math.SQRT2, 12);
  });
});

describe("vectorDirection", () => {
  it("gives the cardinal directions in the 0–360 convention", () => {
    expect(vectorDirection(1, 0)).toBeCloseTo(0, 10);
    expect(vectorDirection(0, 1)).toBeCloseTo(90, 10);
    expect(vectorDirection(-1, 0)).toBeCloseTo(180, 10);
    expect(vectorDirection(0, -1)).toBeCloseTo(270, 10);
  });

  it("gives 45 for (1, 1) and the 3-4-5 direction for (3, 4)", () => {
    expect(vectorDirection(1, 1)).toBeCloseTo(45, 10);
    expect(vectorDirection(3, 4)).toBeCloseTo(53.13010235415598, 8);
    expect(vectorDirection(-3, -4)).toBeCloseTo(233.13010235415598, 8);
  });

  it("returns NaN for the zero vector", () => {
    expect(vectorDirection(0, 0)).toBeNaN();
  });

  it("agrees with angleFromDxDy", () => {
    expect(vectorDirection(2, -2)).toBeCloseTo(angleFromDxDy(2, -2), 10);
  });
});

describe("vectorLocation", () => {
  it("names the four standard quadrants from the signs", () => {
    expect(vectorLocation(3, 4)).toBe("Quadrant I");
    expect(vectorLocation(-3, 4)).toBe("Quadrant II");
    expect(vectorLocation(-3, -4)).toBe("Quadrant III");
    expect(vectorLocation(3, -4)).toBe("Quadrant IV");
  });

  it("names each signed axis when exactly one component is zero", () => {
    expect(vectorLocation(5, 0)).toBe("positive x-axis");
    expect(vectorLocation(-5, 0)).toBe("negative x-axis");
    expect(vectorLocation(0, 5)).toBe("positive y-axis");
    expect(vectorLocation(0, -5)).toBe("negative y-axis");
  });

  it("names the origin for the zero vector", () => {
    expect(vectorLocation(0, 0)).toBe("origin");
  });

  it("treats fractional components by sign alone", () => {
    expect(vectorLocation(0.5, -0.25)).toBe("Quadrant IV");
    expect(vectorLocation(-0.1, 0)).toBe("negative x-axis");
  });
});
