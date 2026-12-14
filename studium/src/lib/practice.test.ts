import { describe, expect, it } from "vitest";
import { QUESTIONS, TOPICS } from "../data/curriculum";
import {
  figureCaption, figureForQuestion, hintsForTopic,
  parseFraction, parseLinear, parseParabola, parsePercentOf, parseTwoPoints,
} from "./practice";
import type { Topic } from "../types";

const fig = (prompt: string) => figureForQuestion({ prompt });

describe("figure parsers — question-linked visuals", () => {
  it("parses y = mx + b incl. implicit/negative coefficients", () => {
    expect(parseLinear("What is the gradient of the line y = 5x - 2?")).toEqual({ m: 5, b: -2 });
    expect(parseLinear("What is the slope of y = 3x + 2?")).toEqual({ m: 3, b: 2 });
    expect(parseLinear("For y = 2x + 3, what is y when x = 4?")).toEqual({ m: 2, b: 3, pointX: 4 });
    expect(parseLinear("Line: y = x + 1.")).toEqual({ m: 1, b: 1 });
    expect(parseLinear("Solve: y = -x + 7. What is x?")).toEqual({ m: -1, b: 7 });
    expect(parseLinear("A line is y = 4x - 5. What is its y-value when x = 3?")).toEqual({ m: 4, b: -5, pointX: 3 });
  });

  it("never misreads a quadratic as a line", () => {
    expect(parseLinear("What is the y-intercept of y = 2x^2 - 3x + 5?")).toBeNull();
    expect(parseLinear("What are the zeros of y = x^2 - 5x + 6?")).toBeNull();
    expect(fig("What is the y-intercept of y = 2x^2 - 3x + 5?")).toBeNull();
  });

  it("parses two points only for gradient/slope questions", () => {
    expect(parseTwoPoints("What is the gradient of the line through (1, 3) and (4, 12)?"))
      .toEqual({ x1: 1, y1: 3, x2: 4, y2: 12 });
    expect(fig("What is the gradient of the line through (1, 3) and (4, 12)?"))
      .toEqual({ kind: "two-points", x1: 1, y1: 3, x2: 4, y2: 12 });
    expect(fig("A line passes through (0, 10) and (3, 25). What is its equation?"))
      .toEqual({ kind: "two-points", x1: 0, y1: 10, x2: 3, y2: 25 });
    expect(parseTwoPoints("Evaluate f(2) and g(3)")).toBeNull();
    expect(parseTwoPoints("points (1, 2) and (1, 5)")).toBeNull(); // vertical
  });

  it("parses vertex-form parabolas", () => {
    expect(parseParabola("What is the vertex of y = 3(x - 2)^2 + 1?")).toEqual({ a: 3, h: 2, k: 1 });
    expect(parseParabola("Vertex of y = (x - 4)^2 - 5?")).toEqual({ a: 1, h: 4, k: -5 });
    expect(parseParabola("Vertex of y = 2(x + 1)^2 + 3?")).toEqual({ a: 2, h: -1, k: 3 });
    expect(fig("What is the vertex of y = 3(x - 2)^2 + 1?")).toEqual({ kind: "parabola", a: 3, h: 2, k: 1 });
  });

  it("parses direct percent-of and fractions, conservatively", () => {
    expect(parsePercentOf("What is 25% of 80?")).toEqual({ pct: 25, of: 80 });
    expect(parsePercentOf("What is 30% of 50? Give the number only.")).toEqual({ pct: 30, of: 50 });
    expect(parsePercentOf("In Python, what is 7 % 3?")).toBeNull();
    expect(parsePercentOf("A sweater costs $80. It is discounted by 25%. What is the sale price?")).toBeNull();
    expect(parseFraction("Simplify the fraction 12/18.")).toEqual({ num: 12, den: 18 });
    expect(parseFraction("What is 1/99?")).toBeNull(); // bar would be dishonest noise
    expect(fig("What is 25% of 80?")).toEqual({ kind: "percent-of", pct: 25, of: 80 });
  });

  it("returns null for prompts with no figure", () => {
    expect(fig("What does a loop do in a simple program?")).toBeNull();
    expect(fig("Which transformation flips a figure to make a mirror image?")).toBeNull();
  });

  it("produces figures for real catalogue questions of several kinds", () => {
    const kinds = new Map<string, number>();
    for (const q of QUESTIONS) {
      const f = figureForQuestion(q);
      if (f) kinds.set(f.kind, (kinds.get(f.kind) ?? 0) + 1);
    }
    expect(kinds.get("linear") ?? 0).toBeGreaterThanOrEqual(5);
    expect(kinds.get("percent-of") ?? 0).toBeGreaterThanOrEqual(2);
    expect(kinds.get("fraction") ?? 0).toBeGreaterThanOrEqual(1);
    expect(kinds.get("two-points") ?? 0).toBeGreaterThanOrEqual(1);
    expect(kinds.get("parabola") ?? 0).toBeGreaterThanOrEqual(1);
  });

  it("captions change when revealed and never state a linear gradient early", () => {
    const spec = { kind: "linear", m: 5, b: -2 } as const;
    expect(figureCaption(spec, false)).not.toContain("5");
    expect(figureCaption(spec, true)).toContain("5");
  });
});

describe("hint ladder", () => {
  const topic: Topic = {
    id: "t", subjectId: "mathematics", title: "T", level: "Core",
    blurb: "B", definition: "The gradient is the rise over one run. Extra detail here.",
    eli5: "Steepness tells how fast y climbs.", steps: ["Write the line as y = mx + c.", "Read off m."],
    example: "y = 2x + 1", aliases: [], keywords: [], practice: { q: "?", a: "?" },
  };

  it("gives key-idea then first-step hints, max 2", () => {
    const hints = hintsForTopic(topic);
    expect(hints).toHaveLength(2);
    expect(hints[0]).toContain("rise over one run");
    expect(hints[0]).not.toContain("Extra detail");
    expect(hints[1]).toContain("y = mx + c");
  });

  it("falls back to the simple explanation and handles missing topics", () => {
    expect(hintsForTopic(undefined)).toEqual([]);
    const noSteps: Topic = { ...topic, steps: [] };
    const hints = hintsForTopic(noSteps);
    expect(hints).toHaveLength(2);
    expect(hints[1]).toContain("Steepness");
  });

  it("every catalogue topic yields 2 hints", () => {
    for (const t of TOPICS) {
      expect(hintsForTopic(t), t.id).toHaveLength(2);
    }
  });
});
