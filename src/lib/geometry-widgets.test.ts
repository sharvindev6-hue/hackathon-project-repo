import { describe, expect, it } from "vitest";
import {
  angleAt,
  circleCA,
  classifyByAngles,
  classifyBySides,
  classifyTriangle,
  dist2,
  pythagorasC,
  quadrantOf,
  reflect,
  sideLengths,
  slopeBetween,
  squareOnSegment,
  triangleArea,
  triangleAngles,
  type Point,
} from "./geometry-widgets";

const pt = (x: number, y: number): Point => ({ x, y });

describe("dist2", () => {
  it("is the squared 3-4-5 distance", () => {
    expect(dist2(pt(0, 0), pt(3, 4))).toBe(25);
    expect(dist2(pt(3, 4), pt(0, 0))).toBe(25);
  });

  it("is 0 for identical points and handles negative coordinates", () => {
    expect(dist2(pt(2, -1), pt(2, -1))).toBe(0);
    expect(dist2(pt(-1, -1), pt(2, 3))).toBe(25);
  });
});

describe("sideLengths", () => {
  it("names sides opposite their vertices (a = BC, b = CA, c = AB)", () => {
    // A(0,0) B(3,0) C(0,4): AB=3, CA=4, BC=5.
    expect(sideLengths(pt(0, 0), pt(3, 0), pt(0, 4))).toEqual({ a: 5, b: 4, c: 3 });
  });

  it("matches dist on every side", () => {
    const s = sideLengths(pt(-4, -3), pt(5, -3), pt(-1, 2));
    expect(s.c).toBe(9);
    expect(s.a).toBeCloseTo(Math.sqrt(61), 12);
    expect(s.b).toBeCloseTo(Math.sqrt(34), 12);
  });
});

describe("angleAt", () => {
  it("finds the 90° corner of a 3-4-5 triangle", () => {
    expect(angleAt(pt(0, 0), pt(3, 0), pt(0, 4))).toBeCloseTo(90, 10);
  });

  it("finds 60°, 180° and 0° configurations", () => {
    const sixty = angleAt(pt(0, 0), pt(1, 0), pt(0.5, Math.sqrt(3) / 2));
    expect(sixty).toBeCloseTo(60, 10);
    expect(angleAt(pt(0, 0), pt(-1, 0), pt(1, 0))).toBeCloseTo(180, 10);
    expect(angleAt(pt(0, 0), pt(1, 0), pt(2, 0))).toBeCloseTo(0, 10);
  });

  it("returns 0 for a degenerate zero-length arm", () => {
    expect(angleAt(pt(1, 1), pt(1, 1), pt(3, 4))).toBe(0);
    expect(angleAt(pt(1, 1), pt(3, 4), pt(1, 1))).toBe(0);
  });
});

describe("triangleAngles + triangleArea", () => {
  const triangles: [Point, Point, Point][] = [
    [pt(0, 0), pt(3, 0), pt(0, 4)], // right at A
    [pt(-4, -3), pt(5, -3), pt(-1, 2)], // scalene acute (TriangleLab initial)
    [pt(0, 0), pt(6, 0), pt(2, 4)],
    [pt(-3, -2), pt(3, -2), pt(0, -2 + 3 * Math.sqrt(3))], // equilateral
    [pt(0, 0), pt(5, 1), pt(1, 3)], // obtuse somewhere
  ];

  it("angles sum to exactly 180° (within float noise) for fixed triangles", () => {
    for (const [a, b, c] of triangles) {
      const { A, B, C } = triangleAngles(a, b, c);
      expect(A + B + C).toBeCloseTo(180, 9);
    }
  });

  it("right triangle has A = 90° and the 3-4-5 angles", () => {
    const { A, B, C } = triangleAngles(pt(0, 0), pt(3, 0), pt(0, 4));
    expect(A).toBeCloseTo(90, 10);
    expect(B).toBeCloseTo(53.13010235415698, 9);
    expect(C).toBeCloseTo(36.86989764584302, 9);
  });

  it("equilateral has three 60° angles", () => {
    const { A, B, C } = triangleAngles(
      pt(-3, -2),
      pt(3, -2),
      pt(0, -2 + 3 * Math.sqrt(3)),
    );
    expect(A).toBeCloseTo(60, 9);
    expect(B).toBeCloseTo(60, 9);
    expect(C).toBeCloseTo(60, 9);
  });

  it("area matches base × height / 2 and is 0 when collinear", () => {
    expect(triangleArea(pt(0, 0), pt(4, 0), pt(0, 3))).toBe(6);
    expect(triangleArea(pt(0, 0), pt(0, 3), pt(4, 0))).toBe(6); // order-free
    expect(triangleArea(pt(0, 0), pt(1, 0), pt(2, 0))).toBe(0);
  });
});

describe("classifyByAngles", () => {
  it("classifies right, obtuse and acute cases", () => {
    expect(classifyByAngles([90, 50, 40])).toBe("right");
    expect(classifyByAngles([110, 35, 35])).toBe("obtuse");
    expect(classifyByAngles([60, 70, 50])).toBe("acute");
    expect(classifyByAngles({ A: 100, B: 45, C: 35 })).toBe("obtuse");
  });

  it("treats angles within tolerance of 90° as right", () => {
    expect(classifyByAngles([89.9999999, 50, 40.0000001])).toBe("right");
    expect(classifyByAngles([90.005, 45, 44.995], 0.01)).toBe("right");
    expect(classifyByAngles([89.5, 50, 40.5])).toBe("acute");
    expect(classifyByAngles([90.5, 45, 44.5])).toBe("obtuse");
  });
});

describe("classifyBySides", () => {
  it("classifies equilateral, isosceles and scalene cases", () => {
    expect(classifyBySides([5, 5, 5])).toBe("equilateral");
    expect(classifyBySides([5, 5, 8])).toBe("isosceles");
    expect(classifyBySides({ a: 3, b: 4, c: 5 })).toBe("scalene");
  });

  it("equilateral wins over isosceles, and near-equal sides respect tolerance", () => {
    expect(classifyBySides([5, 5.0000001, 5])).toBe("equilateral");
    expect(classifyBySides([5, 5.01, 8])).toBe("scalene"); // 0.01 off is beyond 1e-6 relative
    expect(classifyBySides([5, 5.01, 8], 0.01)).toBe("isosceles");
  });
});

describe("classifyTriangle", () => {
  it("combines angle and side classes into a label", () => {
    expect(classifyTriangle([90, 53.13, 36.87], [5, 4, 3])).toEqual({
      byAngles: "right",
      bySides: "scalene",
      label: "right scalene",
    });
    expect(classifyTriangle([110, 35, 35], [9, 5, 5]).label).toBe("obtuse isosceles");
    expect(classifyTriangle([60, 60, 60], [6, 6, 6]).label).toBe("acute equilateral");
    expect(classifyTriangle([70, 60, 50], [6, 5, 4]).label).toBe("acute scalene");
  });

  it("agrees with angles/sides computed from real vertices", () => {
    const a = pt(0, 0);
    const b = pt(4, 0);
    const c = pt(0, 3); // right at A, sides 5-4-3 scalene
    const cls = classifyTriangle(triangleAngles(a, b, c), sideLengths(a, b, c));
    expect(cls.label).toBe("right scalene");
  });
});

describe("pythagorasC", () => {
  it("is exact on the classic triples", () => {
    expect(pythagorasC(3, 4)).toBe(5);
    expect(pythagorasC(6, 8)).toBe(10);
    expect(pythagorasC(5, 12)).toBe(13);
    expect(pythagorasC(9, 12)).toBe(15);
  });

  it("satisfies a² + b² = c² and handles a zero leg", () => {
    expect(pythagorasC(1, 1)).toBeCloseTo(Math.SQRT2, 12);
    expect(pythagorasC(7, 0)).toBe(7);
    const c = pythagorasC(2, 5);
    expect(c * c).toBeCloseTo(29, 10);
  });
});

describe("circleCA", () => {
  it("matches 2πr and πr²", () => {
    const m = circleCA(3);
    expect(m.C).toBeCloseTo(6 * Math.PI, 12);
    expect(m.A).toBeCloseTo(9 * Math.PI, 12);
    expect(circleCA(1).A).toBeCloseTo(Math.PI, 12);
  });

  it("ratio C/d equals π within 1e-9 at every radius", () => {
    for (const r of [0.5, 1, 1.5, 2, 3, 4.5, 6]) {
      expect(Math.abs(circleCA(r).ratio - Math.PI)).toBeLessThan(1e-9);
      expect(Math.abs(circleCA(r).C / (2 * r) - Math.PI)).toBeLessThan(1e-9);
    }
  });

  it("defines r = 0 as the limit (C = A = 0, ratio π)", () => {
    expect(circleCA(0)).toEqual({ C: 0, A: 0, ratio: Math.PI });
  });
});

describe("reflect", () => {
  it("mirrors over the x-axis by flipping y", () => {
    expect(reflect(pt(2, -5), "x")).toEqual({ x: 2, y: 5 });
    expect(reflect(pt(-3, 4), "x")).toEqual({ x: -3, y: -4 });
  });

  it("mirrors over the y-axis by flipping x", () => {
    expect(reflect(pt(2, -5), "y")).toEqual({ x: -2, y: -5 });
    expect(reflect(pt(-3, 4), "y")).toEqual({ x: 3, y: 4 });
  });

  it("keeps on-axis coordinates put and never returns −0", () => {
    const overX = reflect(pt(2, 0), "x");
    expect(overX).toEqual({ x: 2, y: 0 });
    expect(Object.is(overX.y, -0)).toBe(false);
    const overY = reflect(pt(0, -3), "y");
    expect(overY).toEqual({ x: 0, y: -3 });
    expect(Object.is(overY.x, -0)).toBe(false);
    expect(reflect(pt(0, 0), "x")).toEqual({ x: 0, y: 0 });
  });

  it("reflection is its own inverse", () => {
    const p = pt(-3, 4);
    expect(reflect(reflect(p, "x"), "x")).toEqual(p);
    expect(reflect(reflect(p, "y"), "y")).toEqual(p);
  });
});

describe("quadrantOf", () => {
  it("names all four quadrants", () => {
    expect(quadrantOf(pt(2, 5))).toBe("I");
    expect(quadrantOf(pt(-3, 4))).toBe("II");
    expect(quadrantOf(pt(-3, -4))).toBe("III");
    expect(quadrantOf(pt(2, -5))).toBe("IV");
  });

  it("names axis and origin points as being in no quadrant", () => {
    expect(quadrantOf(pt(0, 0))).toBe("origin");
    expect(quadrantOf(pt(5, 0))).toBe("x-axis");
    expect(quadrantOf(pt(0, -2))).toBe("y-axis");
  });
});

describe("slopeBetween", () => {
  it("computes Δy/Δx including horizontal and negative slopes", () => {
    expect(slopeBetween(pt(0, 0), pt(2, 4))).toBe(2);
    expect(slopeBetween(pt(0, 5), pt(3, 5))).toBe(0);
    expect(slopeBetween(pt(0, 0), pt(3, -2))).toBeCloseTo(-2 / 3, 12);
  });

  it("returns null for vertical and coincident points (undefined slope)", () => {
    expect(slopeBetween(pt(1, 0), pt(1, 9))).toBeNull();
    expect(slopeBetween(pt(1, 1), pt(1, 1))).toBeNull();
  });
});

describe("squareOnSegment", () => {
  it("builds the counter-clockwise square by default", () => {
    expect(squareOnSegment(pt(0, 0), pt(2, 0))).toEqual([
      pt(0, 0),
      pt(2, 0),
      pt(2, 2),
      pt(0, 2),
    ]);
    expect(squareOnSegment(pt(0, 0), pt(0, 3))).toEqual([
      pt(0, 0),
      pt(0, 3),
      pt(-3, 3),
      pt(-3, 0),
    ]);
  });

  it("builds the clockwise square with side -1", () => {
    expect(squareOnSegment(pt(0, 0), pt(2, 0), -1)).toEqual([
      pt(0, 0),
      pt(2, 0),
      pt(2, -2),
      pt(0, -2),
    ]);
  });

  it("hypotenuse square for the 3-4-5 triangle sits outward with side-5 edges", () => {
    const corners = squareOnSegment(pt(0, 4), pt(3, 0), 1);
    expect(corners).toEqual([pt(0, 4), pt(3, 0), pt(7, 3), pt(4, 7)]);
    for (let i = 0; i < 4; i += 1) {
      expect(dist2(corners[i], corners[(i + 1) % 4])).toBe(25);
    }
  });
});
