import { describe, expect, it } from "vitest";
import { SUBJECTS, questionsForTopic, topicsForGrade } from "../data/curriculum";
import {
  adaptiveDifficultyForSecondItem,
  buildPlacementPlan,
  earnedWeight,
  orderedPlacementSlots,
  pickQuestionAtDifficulty,
  possibleWeight,
  readinessBand,
  resolveFirstItem,
  resolveSecondItem,
  samplePlacementTopics,
  weakestSubject,
  weightedAccuracy,
  type Rng,
} from "./placement";
import type { Question, Topic } from "../types";
import { clampDifficulty } from "./learner-model";

/** Deterministic seeded rng (mulberry32) so sampling tests never flake. */
function mulberry32(seed: number): Rng {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fakeTopic(id: string, subjectId: string, unit?: string): Topic {
  return {
    id,
    subjectId,
    title: id,
    level: "Core",
    blurb: "",
    definition: "",
    eli5: "",
    steps: [],
    example: "",
    aliases: [],
    keywords: [],
    practice: { q: "", a: "" },
    ...(unit !== undefined ? { unit } : {}),
  };
}

function fakeQuestion(topic: Topic, difficulty: 1 | 2 | 3): Question {
  return {
    id: `${topic.id}-d${difficulty}`,
    subjectId: topic.subjectId,
    topicId: topic.id,
    type: "numeric",
    prompt: `Question for ${topic.id} at ${difficulty}`,
    answer: "1",
    explanation: "",
    difficulty,
  };
}

/** Two subjects x four topics across two units each (2 topics per unit). */
function twoSubjectTopics(): Topic[] {
  return [
    fakeTopic("math-u1-a", "math", "Number"),
    fakeTopic("math-u1-b", "math", "Number"),
    fakeTopic("math-u2-a", "math", "Algebra"),
    fakeTopic("math-u2-b", "math", "Algebra"),
    fakeTopic("sci-u1-a", "science", "Biology"),
    fakeTopic("sci-u1-b", "science", "Biology"),
    fakeTopic("sci-u2-a", "science", "Physics"),
    fakeTopic("sci-u2-b", "science", "Physics"),
  ];
}

const questionsLookup = (topics: Topic[]) => (topicId: string): Question[] => {
  const topic = topics.find((t) => t.id === topicId);
  return topic ? [1, 2, 3].map((d) => fakeQuestion(topic, d as 1 | 2 | 3)) : [];
};

describe("samplePlacementTopics", () => {
  it("returns exactly 2 distinct topics per subject", () => {
    for (const seed of [1, 7, 42, 99]) {
      const topics = twoSubjectTopics();
      const sampled = samplePlacementTopics(topics, mulberry32(seed));
      expect(sampled).toHaveLength(4);
      for (const subjectId of ["math", "science"]) {
        const mine = sampled.filter((t) => t.subjectId === subjectId);
        expect(mine).toHaveLength(2);
        expect(new Set(mine.map((t) => t.id)).size).toBe(2);
        for (const t of mine) expect(topics).toContain(t);
      }
    }
  });

  it("spreads the pair across different units when the subject has units", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const sampled = samplePlacementTopics(twoSubjectTopics(), mulberry32(seed));
      for (const subjectId of ["math", "science"]) {
        const units = sampled.filter((t) => t.subjectId === subjectId).map((t) => t.unit);
        expect(new Set(units).size, `${subjectId} seed ${seed}`).toBe(2);
      }
    }
  });

  it("is deterministic under a seeded rng and does not mutate its input", () => {
    const topics = twoSubjectTopics();
    const inputOrder = topics.map((t) => t.id);
    const first = samplePlacementTopics(topics, mulberry32(123)).map((t) => t.id);
    const second = samplePlacementTopics(topics, mulberry32(123)).map((t) => t.id);
    expect(first).toEqual(second);
    expect(topics.map((t) => t.id)).toEqual(inputOrder);
  });

  it("falls back gracefully for a single-unit subject, missing units, and a 1-topic subject", () => {
    const oneUnit = [
      fakeTopic("a-1", "math", "Only Unit"),
      fakeTopic("a-2", "math", "Only Unit"),
      fakeTopic("a-3", "math", "Only Unit"),
    ];
    const fromOneUnit = samplePlacementTopics(oneUnit, mulberry32(5));
    expect(fromOneUnit).toHaveLength(2);
    expect(new Set(fromOneUnit.map((t) => t.id)).size).toBe(2);

    const noUnits = [fakeTopic("b-1", "math"), fakeTopic("b-2", "math"), fakeTopic("b-3", "math")];
    const fromNoUnits = samplePlacementTopics(noUnits, mulberry32(5));
    expect(fromNoUnits).toHaveLength(2);
    expect(new Set(fromNoUnits.map((t) => t.id)).size).toBe(2);

    const lone = [fakeTopic("lonely", "math", "Unit")];
    expect(samplePlacementTopics(lone, mulberry32(5)).map((t) => t.id)).toEqual(["lonely"]);
  });
});

describe("placement item plan", () => {
  it("builds item A at difficulty 1 (kind start) from topic A and reserves a different topic B", () => {
    const topics = twoSubjectTopics();
    const plans = buildPlacementPlan(topics, questionsLookup(topics), mulberry32(11));
    expect(plans.map((p) => p.subjectId)).toEqual(["math", "science"]);
    for (const plan of plans) {
      const first = resolveFirstItem(plan);
      expect(first.slot).toBe("A");
      expect(first.topic.id).toBe(plan.topicA.id);
      expect(first.question.difficulty).toBe(1);
      expect(plan.topicB).not.toBeNull();
      expect(plan.topicB!.id).not.toBe(plan.topicA.id);
    }
  });

  it("resolves item B from topic B at adaptive difficulty within 1..3", () => {
    const topics = twoSubjectTopics();
    const plans = buildPlacementPlan(topics, questionsLookup(topics), mulberry32(3));
    for (const plan of plans) {
      const afterCorrect = resolveSecondItem(plan, true, mulberry32(1));
      const afterWrong = resolveSecondItem(plan, false, mulberry32(1));
      expect(afterCorrect).not.toBeNull();
      expect(afterWrong).not.toBeNull();
      // Correct on A (d1) -> B at d2; wrong on A -> B stays d1.
      expect(afterCorrect!.targetDifficulty).toBe(2);
      expect(afterCorrect!.question.difficulty).toBe(2);
      expect(afterWrong!.targetDifficulty).toBe(1);
      expect(afterWrong!.question.difficulty).toBe(1);
      for (const item of [afterCorrect!, afterWrong!]) {
        expect(item.slot).toBe("B");
        expect(item.topic.id).toBe(plan.topicB!.id);
        expect(item.topic.id).not.toBe(plan.topicA.id);
        expect([1, 2, 3]).toContain(item.question.difficulty);
      }
    }
    expect(adaptiveDifficultyForSecondItem(true)).toBe(2); // kind start: correct on diff-1 earns diff-2
    expect(adaptiveDifficultyForSecondItem(false)).toBe(1);
    expect(clampDifficulty(99)).toBe(3);
    expect(clampDifficulty(-4)).toBe(1);
  });

  it("falls back to the nearest available difficulty when the target is missing", () => {
    const topic = fakeTopic("only-easy", "math", "Unit");
    const easyOnly = [fakeQuestion(topic, 1)];
    expect(pickQuestionAtDifficulty(easyOnly, 3, mulberry32(1))?.difficulty).toBe(1);
    expect(pickQuestionAtDifficulty([], 2, mulberry32(1))).toBeUndefined();
  });

  it("interleaves slots round-robin: all A items, then all B items", () => {
    const topics = twoSubjectTopics();
    const plans = buildPlacementPlan(topics, questionsLookup(topics), mulberry32(9));
    expect(orderedPlacementSlots(plans)).toEqual([
      { subjectId: "math", slot: "A" },
      { subjectId: "science", slot: "A" },
      { subjectId: "math", slot: "B" },
      { subjectId: "science", slot: "B" },
    ]);
  });

  it("builds a valid 12-item plan for every Ontario grade from the real curriculum", () => {
    for (const grade of [7, 8, 9, 10, 11, 12]) {
      const topics = SUBJECTS.flatMap((s) => topicsForGrade(grade, [s.id]));
      const plans = buildPlacementPlan(topics, questionsForTopic, mulberry32(grade * 31));
      expect(plans.map((p) => p.subjectId), `grade ${grade}`).toEqual(SUBJECTS.map((s) => s.id));
      expect(orderedPlacementSlots(plans), `grade ${grade}`).toHaveLength(12);
      for (const plan of plans) {
        const first = resolveFirstItem(plan);
        if (questionsForTopic(plan.topicA.id).some((q) => q.difficulty === 1)) {
          expect(first.question.difficulty, `grade ${grade} ${plan.subjectId}`).toBe(1);
        }
        const second = resolveSecondItem(plan, true, mulberry32(2));
        // Exact band when the topic has one; otherwise pickQuestionAtDifficulty's
        // nearest-band fallback (honest recalibration removed slot-filled d3s).
        const topicBQuestions = plan.topicB ? questionsForTopic(plan.topicB.id) : [];
        if (topicBQuestions.some((q) => q.difficulty === 2)) {
          expect(second?.question.difficulty, `grade ${grade} ${plan.subjectId}`).toBe(2);
        } else {
          expect(second?.question.difficulty, `grade ${grade} ${plan.subjectId}`).toBeGreaterThanOrEqual(1);
          expect(second?.question.difficulty).toBeLessThanOrEqual(3);
        }
        expect(second?.topic.id).not.toBe(plan.topicA.id);
      }
    }
  });
});

describe("weightedAccuracy", () => {
  it("is earned weight over possible weight, and 0 with no items", () => {
    expect(weightedAccuracy([])).toBe(0);
    expect(weightedAccuracy([{ difficulty: 2, correct: true }, { difficulty: 3, correct: true }])).toBe(1);
    expect(weightedAccuracy([{ difficulty: 2, correct: true }, { difficulty: 1, correct: false }]))
      .toBeCloseTo(2 / 3, 10);
    expect(earnedWeight([{ difficulty: 3, correct: true }, { difficulty: 2, correct: false }])).toBe(3);
    expect(possibleWeight([{ difficulty: 3, correct: true }, { difficulty: 2, correct: false }])).toBe(5);
  });

  it("rewards a harder adaptive path: more earned weight, and higher accuracy at the same raw score", () => {
    // All-correct at the hard path earns strictly more weight than all-correct
    // at the easy path (weightedAccuracy normalizes both to 1 by design).
    const hardPathEarned = earnedWeight([
      { difficulty: 2, correct: true },
      { difficulty: 3, correct: true },
    ]);
    const easyPathEarned = earnedWeight([
      { difficulty: 1, correct: true },
      { difficulty: 1, correct: true },
    ]);
    expect(hardPathEarned).toBe(5);
    expect(easyPathEarned).toBe(2);
    expect(hardPathEarned).toBeGreaterThan(easyPathEarned);

    // Same raw score (1 of 2 correct): the correct answer at d3 is worth more.
    const correctAtHard = weightedAccuracy([
      { difficulty: 3, correct: true },
      { difficulty: 2, correct: false },
    ]);
    const correctAtEasy = weightedAccuracy([
      { difficulty: 1, correct: true },
      { difficulty: 2, correct: false },
    ]);
    expect(correctAtHard).toBeCloseTo(3 / 5, 10);
    expect(correctAtEasy).toBeCloseTo(1 / 3, 10);
    expect(correctAtHard).toBeGreaterThan(correctAtEasy);
  });
});

describe("readinessBand", () => {
  it("applies the 0.8 / 0.4 weighted-accuracy thresholds", () => {
    expect(readinessBand(1)).toBe("Ready to stretch");
    expect(readinessBand(0.8)).toBe("Ready to stretch");
    expect(readinessBand(0.79)).toBe("On track");
    expect(readinessBand(0.4)).toBe("On track");
    expect(readinessBand(0.39)).toBe("Start with foundations");
    expect(readinessBand(0)).toBe("Start with foundations");
  });
});

describe("weakestSubject", () => {
  it("picks the lowest weighted accuracy", () => {
    expect(weakestSubject({ mathematics: 0.9, science: 0.25, english: 0.6 })).toBe("science");
    expect(weakestSubject({})).toBeNull();
  });

  it("breaks ties by SUBJECTS order regardless of insertion order", () => {
    // science inserted first, but mathematics precedes it in SUBJECTS.
    expect(SUBJECTS.map((s) => s.id)).toEqual([
      "mathematics", "science", "english", "history", "geography", "computer-science",
    ]);
    expect(weakestSubject({ science: 0.5, mathematics: 0.5 })).toBe("mathematics");
    expect(weakestSubject({ mathematics: 0.5, science: 0.5 })).toBe("mathematics");
    expect(weakestSubject({ "computer-science": 0.2, geography: 0.2 })).toBe("geography");
  });

  it("honours an injected subject order deterministically and ignores non-finite values", () => {
    expect(weakestSubject({ a: 0.5, b: 0.5 }, ["b", "a"])).toBe("b");
    expect(weakestSubject({ a: 0.5, b: 0.5 }, ["a", "b"])).toBe("a");
    expect(weakestSubject({ mathematics: Number.NaN, science: 0.5 })).toBe("science");
  });
});
