import { describe, expect, it } from "vitest";
import { awardsFor, masteryScore, recommendations, troubleSpots } from "./insights";
import { sanitizePersisted } from "../store";
import type { QuizAttempt, Topic } from "../types";

const attempt = (topicId: string, correct: boolean): QuizAttempt => ({
  id: `${topicId}-${Math.random()}`, questionId: "q", topicId, subjectId: "mathematics",
  correct, answeredAt: "2026-12-12T10:00:00.000Z",
});

const makeTopic = (id: string): Topic => ({
  id, subjectId: "mathematics", title: `Topic ${id}`, level: "Core",
  blurb: "b", definition: "d", eli5: "e", steps: ["s"], example: "x",
  aliases: ["a"], keywords: ["k"], practice: { q: "q?", a: "a" }, grade: 9,
});

describe("masteryScore", () => {
  it("is 0 with no attempts and caps thin evidence at 69", () => {
    expect(masteryScore([])).toBe(0);
    expect(masteryScore([attempt("t", true)])).toBe(69);
    expect(masteryScore([attempt("t", true), attempt("t", true)])).toBe(69);
  });
  it("equals accuracy once there are 3+ attempts", () => {
    expect(masteryScore([attempt("t", true), attempt("t", true), attempt("t", false), attempt("t", false)])).toBe(50);
    expect(masteryScore([attempt("t", true), attempt("t", true), attempt("t", true)])).toBe(100);
  });
});

describe("troubleSpots", () => {
  it("lists attempted topics under 50%, weakest first", () => {
    const attempts = [
      attempt("weak", false), attempt("weak", false), attempt("weak", true),
      attempt("mid", true), attempt("mid", false), attempt("mid", false),
      attempt("strong", true), attempt("strong", true), attempt("strong", true),
    ];
    const spots = troubleSpots(attempts);
    expect(spots.map((s) => s.topicId)).toEqual(["weak", "mid"]);
    expect(spots[0]!.score).toBe(33);
  });
});

describe("recommendations", () => {
  it("prioritises trouble spots, then next on path, deduped", () => {
    const topics = [makeTopic("a"), makeTopic("b"), makeTopic("c"), makeTopic("d")];
    const byId = (id: string) => topics.find((t) => t.id === id);
    const attempts = [attempt("c", false), attempt("c", false), attempt("c", false)];
    const recs = recommendations({
      gradeTopicsOrdered: topics, attempts, mastered: new Set(["a"]),
      dueReviewTopicIds: ["c", "b"], byId,
    });
    expect(recs.map((r) => r.topic.id)).toEqual(["c", "b", "d"]);
    expect(recs[0]!.reason).toBe("Needs another look");
    expect(recs[1]!.reason).toBe("Next on your path");
  });
});

describe("awardsFor", () => {
  it("earns awards at their thresholds only", () => {
    const none = awardsFor({ xp: 0, masteredCount: 0, longestStreak: 0 });
    expect(none.every((a) => !a.earned)).toBe(true);
    const some = awardsFor({ xp: 150, masteredCount: 1, longestStreak: 3 });
    const byId = new Map(some.map((a) => [a.id, a.earned]));
    expect(byId.get("first-steps")).toBe(true);
    expect(byId.get("xp-100")).toBe(true);
    expect(byId.get("xp-500")).toBe(false);
    expect(byId.get("streak-3")).toBe(true);
    expect(byId.get("streak-7")).toBe(false);
  });
});

describe("sanitizePersisted (placement + lessons)", () => {
  const base = {
    version: 1,
    cards: [],
    profile: { name: "T", level: "Core", dailyGoalMinutes: 20, eli5: false, onboarded: true },
    progress: {
      xp: 10, totalReviews: 0, quizAnswered: 0, quizCorrect: 0, focusMinutes: 0,
      studyDates: [], topicsMastered: [],
      seenLessons: ["t1", 42, "t1", "t2"],
      placement: {
        date: "2026-12-12", grade: 99,
        accuracyBySubject: { mathematics: 0.5, science: 2, bogus: "x" },
        answered: 12, correct: 5,
      },
    },
    attempts: [], plan: [],
  };
  it("keeps string lesson ids and clamps placement values", () => {
    const clean = sanitizePersisted(base);
    expect(clean.progress.seenLessons).toEqual(["t1", "t2"]);
    expect(clean.progress.placement?.grade).toBe(12);
    expect(clean.progress.placement?.accuracyBySubject).toEqual({ mathematics: 0.5, science: 1 });
  });
  it("drops a malformed placement to null", () => {
    const bad = { ...base, progress: { ...base.progress, placement: { date: "nope" } } };
    expect(sanitizePersisted(bad).progress.placement).toBeNull();
  });
});

describe("recommendations with a learner model", () => {
  it("prioritises a prerequisite-ready weak topic and surfaces its unmet prerequisite", async () => {
    const { emptyLearnerModel, recordOutcome } = await import("./learner-model");
    const at = new Date("2026-12-12T10:00:00.000Z");
    const lm = emptyLearnerModel();
    // base weak (with prereq 'foundation' never attempted); advanced ready but shaky
    recordOutcome(lm, { topicId: "base", difficulty: 2, correct: false, at });
    recordOutcome(lm, { topicId: "base", difficulty: 2, correct: false, at });
    recordOutcome(lm, { topicId: "ready", difficulty: 2, correct: false, at });
    recordOutcome(lm, { topicId: "ready", difficulty: 2, correct: true, at });
    const t = (id: string, prereq?: string[]): Topic => ({
      ...makeTopic(id), prereq,
    });
    const topics = [t("foundation"), t("base", ["foundation"]), t("ready")];
    const recs = recommendations({
      gradeTopicsOrdered: topics,
      attempts: [],
      mastered: new Set(),
      dueReviewTopicIds: [],
      byId: (id) => topics.find((x) => x.id === id),
      learnerModel: lm,
      now: at,
    }, 3);
    const ids = recs.map((r) => r.topic.id);
    expect(ids).toContain("ready"); // weak AND prerequisite-ready beats blocked 'base'
    expect(ids).toContain("foundation"); // surfaced as the build-first prerequisite
    expect(recs.find((r) => r.topic.id === "foundation")?.reason).toBe("Build this first");
  });

  it("without a learner model, legacy behaviour is preserved", () => {
    const topics = [makeTopic("a"), makeTopic("b")];
    const recs = recommendations({
      gradeTopicsOrdered: topics,
      attempts: [attempt("b", false), attempt("b", false)],
      mastered: new Set(),
      dueReviewTopicIds: [],
      byId: (id) => topics.find((x) => x.id === id),
    }, 2);
    expect(recs[0]?.topic.id).toBe("b");
    expect(recs[0]?.reason).toBe("Needs another look");
  });
});
