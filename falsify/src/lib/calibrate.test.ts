import { describe, expect, it } from "vitest";
import { BELIEFS } from "../data/beliefs";
import { confidentlyWrong, gapVerdict, statusFor, summarise } from "./calibrate";
import type { CalRecord } from "../types";

const rec = (beliefId: string, correct: boolean, confidence: number, context: CalRecord["context"] = "diagnose"): CalRecord => ({
  beliefId,
  correct,
  confidence,
  context,
  date: "2026-12-12",
});

describe("beliefs data integrity", () => {
  it("has 7 labs with unique ids and sims", () => {
    expect(BELIEFS).toHaveLength(7);
    expect(new Set(BELIEFS.map((b) => b.id)).size).toBe(7);
    expect(new Set(BELIEFS.map((b) => b.sim)).size).toBe(7);
  });

  it("every probe and rebuild question has a valid correct option", () => {
    for (const b of BELIEFS) {
      const ids = b.probe.options.map((o) => o.id);
      expect(ids).toContain(b.probe.correctId);
      if (b.diagnose) {
        expect(b.diagnose.options.map((o) => o.id)).toContain(b.diagnose.correctId);
        expect(b.diagnose.question).not.toBe(b.probe.question);
      }
      expect(b.probe.options.length).toBeGreaterThanOrEqual(3);
      expect(b.rebuild).toHaveLength(2);
      for (const q of b.rebuild) {
        expect(q.options.map((o) => o.id)).toContain(q.correctId);
        expect(q.why.length).toBeGreaterThan(10);
      }
      expect(b.explain.model.length).toBeGreaterThan(40);
      expect(b.explain.plain.length).toBeGreaterThan(20);
      expect(b.explain.eli5.length).toBeGreaterThan(20);
      expect(b.stat.length).toBeGreaterThan(20);
    }
  });

  it("the gravity lab is factually keyed: same-time landing is correct", () => {
    const g = BELIEFS.find((b) => b.id === "gravity")!;
    expect(g.probe.correctId).toBe("same");
  });
});

describe("summarise", () => {
  it("handles empty records", () => {
    const s = summarise([]);
    expect(s.answered).toBe(0);
    expect(s.accuracy).toBe(0);
    expect(s.avgConfidence).toBe(0);
    expect(s.gap).toBe(0);
  });

  it("computes accuracy, confidence and gap", () => {
    const s = summarise([rec("gravity", true, 80), rec("coin", false, 90), rec("tree", true, 60)]);
    expect(s.answered).toBe(3);
    expect(s.correct).toBe(2);
    expect(s.accuracy).toBeCloseTo(2 / 3);
    expect(s.avgConfidence).toBeCloseTo(230 / 3);
    expect(s.gap).toBeCloseTo(230 / 3 - (2 / 3) * 100);
  });
});

describe("statusFor", () => {
  const gravity = BELIEFS.find((b) => b.id === "gravity")!;

  it("untested with no records", () => {
    expect(statusFor(gravity, [], false)).toBe("untested");
  });

  it("confidently wrong → false", () => {
    expect(statusFor(gravity, [rec("gravity", false, 95)], false)).toBe("false");
  });

  it("correct but unsure → shaky; correct and sure → sound", () => {
    expect(statusFor(gravity, [rec("gravity", true, 55)], false)).toBe("shaky");
    expect(statusFor(gravity, [rec("gravity", true, 85)], false)).toBe("sound");
  });

  it("repaired overrides everything", () => {
    expect(statusFor(gravity, [rec("gravity", false, 95)], true)).toBe("repaired");
  });

  it("rebuild records don't change belief status", () => {
    expect(statusFor(gravity, [rec("gravity", true, 90, "rebuild")], false)).toBe("untested");
  });

  it("latest record wins", () => {
    const rs = [rec("gravity", false, 95), rec("gravity", true, 80, "predict")];
    expect(statusFor(gravity, rs, false)).toBe("sound");
  });
});

describe("confidentlyWrong + gapVerdict", () => {
  it("returns wrong beliefs sorted by confidence", () => {
    const out = confidentlyWrong(BELIEFS, [rec("gravity", false, 70), rec("coin", false, 98), rec("tree", true, 99)]);
    expect(out.map((x) => x.belief.id)).toEqual(["coin", "gravity"]);
  });

  it("verdicts describe over/under confidence", () => {
    expect(gapVerdict(30, 6)).toMatch(/Overconfident/);
    expect(gapVerdict(-30, 6)).toMatch(/Underconfident/);
    expect(gapVerdict(2, 6)).toMatch(/Well calibrated/);
    expect(gapVerdict(0, 0)).toMatch(/No data/);
  });
});
