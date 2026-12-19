import { describe, expect, it } from "vitest";
import { classifyIntent, replyOffline } from "./tutor";
import { computeMasteredTopics, deriveStreak, heatmapDays } from "./stats";

describe("stats", () => {
  it("streak counts back from today, survives not-yet-today", () => {
    const s = deriveStreak(["2026-01-01", "2026-01-02", "2026-01-03"], "2026-01-04");
    expect(s.current).toBe(3);
    expect(s.longest).toBe(3);
    expect(s.last7).toHaveLength(7);
  });
  it("one rest day mid-streak is forgiven, two are not", () => {
    const withRest = deriveStreak(["2026-01-01", "2026-01-02", "2026-01-04"], "2026-01-04");
    expect(withRest.current).toBe(3); // Jan4, (Jan3 freeze), Jan2, Jan1 -> 3 studied days
    expect(withRest.longest).toBe(2); // longest true run
    const twoMissed = deriveStreak(["2026-01-01", "2026-01-04"], "2026-01-04");
    expect(twoMissed.current).toBe(1);
  });
  it("missed yesterday breaks current streak", () => {
    const s = deriveStreak(["2026-01-01"], "2026-01-04");
    expect(s.current).toBe(0);
    expect(s.longest).toBe(1);
  });
  it("mastery needs 4+ recent attempts at 80%+ on >=2 distinct questions", () => {
    const mk = (correct: boolean, i: number) => ({ id: `${i}`, questionId: `q${i % 2}`, topicId: "t1", subjectId: "s1", correct, answeredAt: "2026-01-01T00:00:00Z" });
    expect(computeMasteredTopics([mk(true, 1), mk(true, 2), mk(true, 3), mk(true, 4), mk(false, 5)])).toContain("t1"); // 4/5 = 80%, 2 distinct
    expect(computeMasteredTopics([mk(true, 1), mk(false, 2), mk(false, 3)])).not.toContain("t1");
    // Repeating ONE memorized question cannot earn the badge:
    const oneQ = [1,2,3,4,5].map((i) => ({ id: `${i}`, questionId: "q", topicId: "t1", subjectId: "s1", correct: true, answeredAt: "2026-01-01T00:00:00Z" }));
    expect(computeMasteredTopics(oneQ)).not.toContain("t1");
    // Recent weak practice removes it (no sticky badge):
    const faded = [...oneQ.map((a,i)=>({...a, questionId: `q${i%2}`})), mk(false,6), mk(false,7), mk(false,8), mk(false,9)];
    expect(computeMasteredTopics(faded)).not.toContain("t1");
  });
  it("heatmap excludes future days", () => {
    const h = heatmapDays(["2026-01-05"], 2, "2026-01-05");
    expect(h.every((d) => d.date <= "2026-01-05")).toBe(true);
    expect(h.some((d) => d.studied)).toBe(true);
  });
});

describe("tutor percent-of", () => {
  it("classifies and solves 'what is 15% of 240?'", () => {
    expect(classifyIntent("What is 15% of 240?")).toBe("math");
    const r = replyOffline("What is 15% of 240?", { eli5: false, dueCards: [] });
    expect(r.text).not.toContain("Result: 36"); // final step left for the student
    expect(r.quiz?.answer).toBe("36");
  });
});
