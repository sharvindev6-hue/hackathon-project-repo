import { describe, expect, it } from "vitest";
import type { Question, QuizAttempt, Topic } from "../types";
import {
  TARGET_SUCCESS,
  buildLearnerModel,
  cloneLearnerModel,
  decayFactors,
  effectiveSkill,
  emptyLearnerModel,
  isDueForReview,
  logit,
  masteryLevel,
  masteryProbability,
  recordOutcome,
  reviewIntervalDays,
  sanitizeLearnerModel,
  seedTopicPrior,
  selectNextQuestion,
  sigmoid,
  stepK,
  summarizeLearner,
  targetDifficulty,
  topicPriority,
  topicReadiness,
  unmetPrerequisites,
} from "./learner-model";

const AT = new Date("2026-09-01T12:00:00Z");
const later = (days: number) => new Date(AT.getTime() + days * 86_400_000);

function answer(
  model: ReturnType<typeof emptyLearnerModel>,
  topicId: string,
  correct: boolean,
  difficulty = 2,
  at: Date = AT,
  extra: Partial<Parameters<typeof recordOutcome>[1]> = {},
) {
  return recordOutcome(model, { topicId, correct, difficulty, at, ...extra });
}

function topic(id: string, prereq: string[] = [], subjectId = "mathematics"): Topic {
  return {
    id, subjectId, title: id, level: "Core", blurb: "", definition: "", eli5: "",
    steps: [], example: "", aliases: [], keywords: [], practice: { q: "", a: "" }, prereq,
  };
}

function question(id: string, topicId: string, difficulty: 1 | 2 | 3, subjectId = "mathematics"): Question {
  return { id, subjectId, topicId, type: "numeric", prompt: id, answer: "1", explanation: "", difficulty };
}

describe("Elo-style update", () => {
  it("correct on hard moves theta more than correct on easy; wrong on easy costs more than wrong on hard", () => {
    const easyWin = answer(emptyLearnerModel(), "t", true, 1);
    const hardWin = answer(emptyLearnerModel(), "t", true, 3);
    expect(hardWin.skills["t"]!.theta).toBeGreaterThan(easyWin.skills["t"]!.theta);

    const easyMiss = answer(emptyLearnerModel(), "t", false, 1);
    const hardMiss = answer(emptyLearnerModel(), "t", false, 3);
    expect(easyMiss.skills["t"]!.theta).toBeLessThan(hardMiss.skills["t"]!.theta);
    // at theta 0 a d1 miss is expected ~71% likely to be wrong-side: bigger penalty
    expect(Math.abs(easyMiss.skills["t"]!.theta)).toBeGreaterThan(Math.abs(hardMiss.skills["t"]!.theta));
  });

  it("step size shrinks as evidence grows but never stalls completely", () => {
    expect(stepK(0)).toBeGreaterThan(stepK(6));
    expect(stepK(6)).toBeGreaterThan(stepK(60));
    expect(stepK(100000)).toBeGreaterThanOrEqual(0.15);
    const m = emptyLearnerModel();
    answer(m, "t", true, 1);
    const afterFirst = m.skills["t"]!.theta;
    answer(m, "t", true, 1);
    const secondStep = m.skills["t"]!.theta - afterFirst;
    expect(secondStep).toBeLessThan(afterFirst); // same outcome, smaller step: diminishing returns
    for (let i = 0; i < 8; i++) answer(m, "t", true, 1);
    expect(m.skills["t"]!.theta).toBeGreaterThan(afterFirst);
  });

  it("theta is clamped and a single slip after a long strong run does not collapse it", () => {
    const m = emptyLearnerModel();
    for (let i = 0; i < 15; i++) answer(m, "t", true, 3);
    const strong = m.skills["t"]!.theta;
    expect(strong).toBeLessThanOrEqual(4);
    answer(m, "t", false, 1);
    expect(m.skills["t"]!.theta).toBeGreaterThan(strong - 0.9); // MAX_DELTA cap
    expect(m.skills["t"]!.theta).toBeGreaterThan(1.5); // still clearly secure
  });

  it("tracks streaks, per-difficulty records and latency EMA", () => {
    const m = emptyLearnerModel();
    answer(m, "t", true, 2, AT, { latencyMs: 1000 });
    answer(m, "t", true, 3, AT, { latencyMs: 2000 });
    answer(m, "t", false, 2, AT);
    const s = m.skills["t"]!;
    expect(s.seen).toBe(3);
    expect(s.correct).toBe(2);
    expect(s.streakWrong).toBe(1);
    expect(s.streakCorrect).toBe(0);
    expect(s.byDifficulty["3"]).toEqual({ seen: 1, correct: 1 });
    expect(s.latencyEmaMs).toBeCloseTo(1300); // 1000, then 0.7*1000+0.3*2000
  });
});

describe("forgetting", () => {
  it("theta decays toward the prior with a 45-day half-life; evidence slower", () => {
    expect(decayFactors(45).theta).toBeCloseTo(0.5);
    expect(decayFactors(45).evidence).toBeGreaterThan(0.7);
    expect(decayFactors(0)).toEqual({ theta: 1, evidence: 1 });
  });

  it("a mastered topic becomes due for review after months idle, and effectiveSkill is pure", () => {
    const m = emptyLearnerModel();
    for (let i = 0; i < 6; i++) answer(m, "t", true, 2);
    expect(masteryLevel(m, "t", AT)).toBe("mastered");
    expect(isDueForReview(m, "t", AT)).toBe(false);
    const storedTheta = m.skills["t"]!.theta;
    const inDecember = later(90);
    expect(masteryProbability(m, "t", inDecember)).toBeLessThan(masteryProbability(m, "t", AT)!);
    expect(isDueForReview(m, "t", inDecember)).toBe(true);
    // reading did not mutate stored state
    expect(m.skills["t"]!.theta).toBe(storedTheta);
    expect(effectiveSkill(m.skills["t"], inDecember)!.theta).toBeLessThan(storedTheta);
  });

  it("review intervals grow with mastery", () => {
    const m = emptyLearnerModel();
    answer(m, "weak", false, 2);
    expect(reviewIntervalDays(m, "weak", AT)).toBe(1);
    for (let i = 0; i < 5; i++) answer(m, "t", true, 2);
    expect(reviewIntervalDays(m, "t", AT)).toBe(21);
    expect(reviewIntervalDays(m, "never", AT)).toBeNull();
  });
});

describe("mastery levels need evidence, not luck", () => {
  it("one correct answer can never be mastered or secure", () => {
    const m = emptyLearnerModel();
    answer(m, "t", true, 3);
    expect(["developing", "emerging"]).toContain(masteryLevel(m, "t", AT));
    expect(masteryLevel(m, "t", AT)).not.toBe("mastered");
  });

  it("mastered requires enough attempts AND a medium/hard success", () => {
    const m = emptyLearnerModel();
    for (let i = 0; i < 6; i++) answer(m, "easyonly", true, 1);
    // high theta from easy wins alone -> secure at best until a d2/d3 success lands
    expect(masteryLevel(m, "easyonly", AT)).not.toBe("mastered");
    answer(m, "easyonly", true, 2);
    expect(masteryLevel(m, "easyonly", AT)).toBe("mastered");
  });

  it("unseen topic is not-started with null probability", () => {
    const m = emptyLearnerModel();
    expect(masteryLevel(m, "nope", AT)).toBe("not-started");
    expect(masteryProbability(m, "nope", AT)).toBeNull();
  });
});

describe("target difficulty (serve at the edge, ~70% success)", () => {
  it("unseen skill opens at difficulty 2; weak skill gets foundations; strong gets stretch", () => {
    expect(targetDifficulty(undefined, { at: AT })).toBe(2);
    const m = emptyLearnerModel();
    answer(m, "weak", false, 2);
    answer(m, "weak", false, 2);
    expect(targetDifficulty(m.skills["weak"], { at: AT })).toBe(1);
    for (let i = 0; i < 8; i++) answer(m, "strong", true, 2);
    expect(targetDifficulty(m.skills["strong"], { at: AT })).toBe(3);
  });

  it("two session errors ease the target, three session corrects stretch it", () => {
    const m = emptyLearnerModel();
    for (let i = 0; i < 4; i++) answer(m, "mid", true, 2);
    const base = targetDifficulty(m.skills["mid"], { at: AT });
    expect(targetDifficulty(m.skills["mid"], { at: AT, sessionStreakWrong: 2 })).toBeLessThanOrEqual(base);
    expect(targetDifficulty(m.skills["mid"], { at: AT, sessionStreakCorrect: 3 })).toBeGreaterThanOrEqual(base);
    expect(TARGET_SUCCESS).toBe(0.7);
    expect(logit(TARGET_SUCCESS)).toBeCloseTo(0.847, 2);
    expect(sigmoid(logit(0.7))).toBeCloseTo(0.7);
  });
});

describe("adaptive selection", () => {
  const topics = [topic("weak"), topic("mid"), topic("strong"), topic("child", ["weak"])];
  const byId = new Map(topics.map((t) => [t.id, t]));
  const pool = [
    question("w1", "weak", 1), question("w2", "weak", 2),
    question("m1", "mid", 1), question("m2", "mid", 2), question("m3", "mid", 3),
    question("s1", "strong", 1), question("s3", "strong", 3),
    question("c2", "child", 2),
  ];

  function trainedModel() {
    const m = emptyLearnerModel();
    answer(m, "weak", false, 1); answer(m, "weak", false, 2); answer(m, "weak", true, 1);
    answer(m, "mid", true, 2); answer(m, "mid", false, 2); answer(m, "mid", true, 2);
    for (let i = 0; i < 6; i++) answer(m, "strong", true, 2);
    return m;
  }

  it("serves the weak ready topic at foundational difficulty, not the mastered one", () => {
    const m = trainedModel();
    const q = selectNextQuestion(pool, m, { at: AT, topicsById: byId, rng: () => 0.5 });
    expect(q?.topicId).toBe("weak");
    expect(q?.difficulty).toBe(1);
  });

  it("deprioritises a topic whose prerequisite is unmet, but still serves it in a topic-only pool", () => {
    const m = trainedModel();
    expect(unmetPrerequisites(m, byId.get("child")!, AT)).toEqual(["weak"]);
    expect(topicReadiness(m, byId.get("child")!, AT)).toBeLessThan(0.5);
    const childPriority = topicPriority(m, byId.get("child")!, { at: AT });
    const weakPriority = topicPriority(m, byId.get("weak")!, { at: AT });
    expect(childPriority).toBeLessThan(weakPriority);
    const onlyChild = selectNextQuestion(pool.filter((x) => x.topicId === "child"), m, { at: AT, topicsById: byId, rng: () => 0.5 });
    expect(onlyChild?.id).toBe("c2");
  });

  it("explores unseen topics over known-secure ones", () => {
    const m = trainedModel();
    // mid is partially known; remove weak/child so unseen-vs-known is isolated:
    const sub = pool.filter((x) => x.topicId === "mid" || x.topicId === "strong");
    const q = selectNextQuestion(sub, m, { at: AT, topicsById: byId, rng: () => 0.5 });
    expect(q?.topicId).toBe("mid");
  });

  it("never repeats a question in-session while alternatives exist; unseen preferred over seen", () => {
    const m = trainedModel();
    const seen = new Map(pool.map((q, i) => [q.id, i]));
    const q = selectNextQuestion(pool, m, {
      at: AT, topicsById: byId, rng: () => 0.5,
      excludeQuestionIds: new Set(["w1"]), seenQuestionIds: seen,
    });
    expect(q?.id).not.toBe("w1");
    const fresh = selectNextQuestion(pool, m, {
      at: AT, topicsById: byId, rng: () => 0.5,
      seenQuestionIds: new Map([["w1", 0]]),
    });
    expect(fresh?.topicId).toBe("weak");
    // w1 is the weak topic's only difficulty-1 item = target tier, so the edge wins over unseen w2
    expect(fresh?.id).toBe("w1");
    // within the target tier, unseen beats seen:
    const tierPool = [question("x1", "weak", 1), question("x2", "weak", 1)];
    const unseenFirst = selectNextQuestion(tierPool, m, {
      at: AT, topicsById: byId, rng: () => 0.5,
      seenQuestionIds: new Map([["x1", 0]]),
    });
    expect(unseenFirst?.id).toBe("x2");
  });

  it("adapts WITHIN a session: after two errors the served difficulty drops", () => {
    const m = emptyLearnerModel();
    for (let i = 0; i < 4; i++) answer(m, "mid", true, 2);
    const hard = selectNextQuestion(pool.filter((x) => x.topicId === "mid"), m, {
      at: AT, topicsById: byId, rng: () => 0.5,
    });
    // simulate two more wrong answers in-session via a working clone
    const working = cloneLearnerModel(m);
    answer(working, "mid", false, 2);
    answer(working, "mid", false, 2);
    const easier = selectNextQuestion(pool.filter((x) => x.topicId === "mid"), working, {
      at: AT, topicsById: byId, rng: () => 0.5, sessionStreakWrong: 2,
    });
    expect(easier!.difficulty).toBeLessThanOrEqual(hard!.difficulty);
    expect(easier!.difficulty).toBe(1);
  });

  it("spreads topics within a session (just-served topic deprioritised)", () => {
    const m = emptyLearnerModel();
    const first = selectNextQuestion(pool, m, { at: AT, topicsById: byId, rng: () => 0.5 });
    const second = selectNextQuestion(pool, m, {
      at: AT, topicsById: byId, rng: () => 0.5, lastTopicId: first!.topicId,
      excludeQuestionIds: new Set([first!.id]),
    });
    expect(second?.topicId).not.toBe(first!.topicId);
  });

  it("empty pool returns undefined", () => {
    expect(selectNextQuestion([], emptyLearnerModel(), { at: AT })).toBeUndefined();
  });
});

describe("rebuild, priors, sanitize", () => {
  const attempts: QuizAttempt[] = [
    { id: "a2", questionId: "q2", topicId: "t", subjectId: "mathematics", correct: false, answeredAt: "2026-09-02T12:00:00Z", difficulty: 3 },
    { id: "a1", questionId: "q1", topicId: "t", subjectId: "mathematics", correct: true, answeredAt: "2026-09-01T12:00:00Z", difficulty: 1 },
    { id: "a3", questionId: "q3", topicId: "t", subjectId: "mathematics", correct: true, answeredAt: "2026-09-03T12:00:00Z" },
  ];

  it("rebuild replays chronologically, snapshots difficulty, defaults legacy attempts to 2", () => {
    const m = buildLearnerModel(attempts, { at: AT });
    const s = m.skills["t"]!;
    expect(s.seen).toBe(3);
    expect(s.correct).toBe(2);
    expect(s.byDifficulty["1"]?.correct).toBe(1);
    expect(s.byDifficulty["3"]?.seen).toBe(1);
    expect(s.byDifficulty["2"]?.seen).toBe(1); // legacy attempt defaulted
    expect(s.subjectId).toBe("mathematics");
    // deterministic: same history, same model
    expect(buildLearnerModel(attempts, { at: AT })).toEqual(m);
  });

  it("incremental recording equals replaying the same history", () => {
    const inc = emptyLearnerModel();
    for (const a of [...attempts].sort((x, y) => x.answeredAt.localeCompare(y.answeredAt))) {
      answer(inc, a.topicId, a.correct, a.difficulty ?? 2, new Date(a.answeredAt), { questionId: a.questionId, subjectId: a.subjectId });
    }
    expect(buildLearnerModel(attempts, { at: AT })).toEqual(inc);
  });

  it("placement prior seeds unseen topics weakly and never overrides real evidence", () => {
    const m = emptyLearnerModel();
    seedTopicPrior(m, "t", 0.9);
    expect(m.skills["t"]!.theta).toBeGreaterThan(0.8);
    expect(m.skills["t"]!.evidence).toBeLessThan(1);
    answer(m, "t", false, 2);
    const afterEvidence = m.skills["t"]!.theta;
    seedTopicPrior(m, "t", 0.05);
    expect(m.skills["t"]!.theta).toBe(afterEvidence);
  });

  it("sanitize accepts its own output and rejects garbage/clamps abuse", () => {
    const m = emptyLearnerModel();
    answer(m, "t", true, 2);
    expect(sanitizeLearnerModel(JSON.parse(JSON.stringify(m)))).toEqual(m);
    expect(sanitizeLearnerModel(null)).toBeNull();
    expect(sanitizeLearnerModel({ version: 99, skills: {} })).toBeNull();
    const evil = sanitizeLearnerModel({ version: 1, totalAttempts: -5, skills: { t: { theta: 999, seen: 3, byDifficulty: { "2": { seen: 3, correct: 2 } } } } });
    expect(evil?.skills["t"]!.theta).toBe(4);
    expect(evil?.totalAttempts).toBe(0);
  });
});

describe("summary (learning background)", () => {
  it("aggregates subjects, weakest topics and due reviews", () => {
    const m = emptyLearnerModel();
    // mathematics topic weak; science topic strong but stale
    answer(m, "mt", false, 2, AT, { subjectId: "mathematics" });
    answer(m, "mt", false, 2, AT, { subjectId: "mathematics" });
    for (let i = 0; i < 6; i++) answer(m, "st", true, 2, AT, { subjectId: "science" });
    const nowSummary = summarizeLearner(m, { at: AT });
    expect(nowSummary.subjects["mathematics"]!.probability).toBeLessThan(0.35);
    const summary = summarizeLearner(m, { at: later(60) });
    expect(summary.topicsSeen).toBe(2);
    expect(summary.subjects["mathematics"]!.weakestTopicId).toBe("mt");
    expect(summary.weakestTopics[0]!.topicId).toBe("mt");
    expect(summary.dueForReview).toContain("st"); // decayed after 60 idle days
    expect(summary.overallProbability).not.toBeNull();
  });

  it("empty model summarizes to nulls, not NaN", () => {
    const s = summarizeLearner(emptyLearnerModel(), { at: AT });
    expect(s.overallProbability).toBeNull();
    expect(s.topicsSeen).toBe(0);
    expect(s.weakestTopics).toEqual([]);
  });
});

describe("two simulated students diverge (no one-size-fits-all)", () => {
  it("same pool, different histories -> different topics AND difficulties served", () => {
    const topics = [topic("a"), topic("b")];
    const byId = new Map(topics.map((t) => [t.id, t]));
    const pool = [
      question("a1", "a", 1), question("a2", "a", 2), question("a3", "a", 3),
      question("b1", "b", 1), question("b2", "b", 2), question("b3", "b", 3),
    ];
    // Student 1: strong at A, never touched B. Student 2: struggling at A, never touched B.
    const strong = emptyLearnerModel();
    for (let i = 0; i < 8; i++) answer(strong, "a", true, 2);
    const struggling = emptyLearnerModel();
    answer(struggling, "a", false, 2); answer(struggling, "a", false, 2); answer(struggling, "a", true, 1);

    const forStrong = selectNextQuestion(pool, strong, { at: AT, topicsById: byId, rng: () => 0.5 });
    const forStruggling = selectNextQuestion(pool, struggling, { at: AT, topicsById: byId, rng: () => 0.5 });
    // Strong student: pushed to stretch on A (or explored on B at Core) — never Foundations.
    // Struggling student: served Foundations on A to rebuild.
    expect(forStruggling?.topicId).toBe("a");
    expect(forStruggling?.difficulty).toBe(1);
    expect(forStrong?.difficulty).toBeGreaterThan(1);
    expect(forStrong?.id).not.toBe(forStruggling?.id);
  });

  it("a fresh student opens at Core difficulty on an unseen topic (diagnostic)", () => {
    const pool = [question("x1", "a", 1), question("x2", "a", 2), question("x3", "a", 3)];
    const q = selectNextQuestion(pool, emptyLearnerModel(), { at: AT, rng: () => 0.5 });
    expect(q?.difficulty).toBe(2);
  });
});
