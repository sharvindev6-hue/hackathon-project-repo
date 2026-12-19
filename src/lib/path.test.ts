import { describe, expect, it } from "vitest";
import {
  LEAGUES, allQuestsDone, blockingPrereqs, dailyQuests, leagueForXp, topicUnlocked,
} from "./path";
import type { QuizAttempt, Topic } from "../types";

const makeTopic = (id: string, prereq?: string[]): Topic => ({
  id, subjectId: "mathematics", title: `Topic ${id}`, level: "Core",
  blurb: "b", definition: "d", eli5: "e", steps: ["s"], example: "x",
  aliases: ["a"], keywords: ["k"], practice: { q: "q?", a: "a" }, prereq,
});

const attempt = (topicId: string, correct: boolean, date = "2026-12-12"): QuizAttempt => ({
  id: `${topicId}-${correct}-${Math.random()}`,
  questionId: "q1", topicId, subjectId: "mathematics", correct,
  answeredAt: `${date}T10:00:00.000Z`,
});

describe("path unlocking", () => {
  const gradeIds = new Set(["a", "b", "c"]);
  it("unlocks only when in-grade prerequisites are mastered", () => {
    const b = makeTopic("b", ["a"]);
    expect(topicUnlocked(b, gradeIds, new Set())).toBe(false);
    expect(blockingPrereqs(b, gradeIds, new Set())).toEqual(["a"]);
    expect(topicUnlocked(b, gradeIds, new Set(["a"]))).toBe(true);
  });
  it("ignores prerequisites from other grades", () => {
    const c = makeTopic("c", ["g8-topic"]);
    expect(topicUnlocked(c, gradeIds, new Set())).toBe(true);
    expect(topicUnlocked(makeTopic("a"), gradeIds, new Set())).toBe(true);
  });
});

describe("leagueForXp", () => {
  it("places XP in the right tier with progress to the next", () => {
    expect(leagueForXp(0).tier.name).toBe("Bronze");
    expect(leagueForXp(149).tier.name).toBe("Bronze");
    expect(leagueForXp(150).tier.name).toBe("Silver");
    const gold = leagueForXp(400);
    expect(gold.tier.name).toBe("Gold");
    expect(gold.next?.name).toBe("Sapphire");
    expect(gold.xpToNext).toBe(400);
    const top = leagueForXp(99999);
    expect(top.tier.name).toBe(LEAGUES[LEAGUES.length - 1]!.name);
    expect(top.next).toBeNull();
    expect(top.progress).toBe(1);
  });
});

describe("dailyQuests", () => {
  it("derives progress only from today's attempts (+10 correct / +0 wrong)", () => {
    const attempts: QuizAttempt[] = [
      attempt("t1", true), attempt("t1", true), attempt("t2", false),
      // Yesterday's perfect run must not count today.
      attempt("t1", true, "2026-12-11"), attempt("t1", true, "2026-12-11"), attempt("t1", true, "2026-12-11"),
    ];
    const quests = dailyQuests(attempts, "2026-12-12");
    const byId = new Map(quests.map((q) => [q.id, q]));
    expect(byId.get("xp")!.current).toBe(20) // 2 correct x10; wrong answers earn 0; // 10 + 10 + 2
    expect(byId.get("topics")!.current).toBe(2);
    expect(byId.get("correct")!.current).toBe(2);
    expect(allQuestsDone(quests)).toBe(false);
  });
  it("reports completion when every goal is met", () => {
    const attempts: QuizAttempt[] = [
      ...Array.from({ length: 10 }, () => attempt("t1", true)),
      attempt("t2", true),
    ];
    expect(allQuestsDone(dailyQuests(attempts, "2026-12-12"))).toBe(true);
  });
});
