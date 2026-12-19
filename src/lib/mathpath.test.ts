import { describe, expect, it } from "vitest";
import {
  blockingPrereqs, courseProgress, gradePrereqs, orderPathTopics, topicUnlocked,
} from "./path";
import { MATH_JUNIOR_ENTRIES } from "../data/math-junior";
import { MATH_SENIOR_ENTRIES } from "../data/math-senior";
import { orderSyllabusTopics, topicsForGrade } from "../data/curriculum";
import type { Topic } from "../types";

// Synthetic fixtures in the style of path.test.ts, using the real
// MATH-PATHWAY.md ids/prereq shapes where the graph shape matters.
const makeTopic = (id: string, prereq?: string[], extra: Partial<Topic> = {}): Topic => ({
  id, subjectId: "mathematics", title: `Topic ${id}`, level: "Core",
  blurb: "b", definition: "d", eli5: "e", steps: ["s"], example: "x",
  aliases: ["a"], keywords: ["k"], practice: { q: "q?", a: "a" }, prereq, ...extra,
});

/** Master topics in list order until fixpoint: who can ever unlock? */
const simulateMastery = (topics: Topic[], ids: Set<string>) => {
  const mastered = new Set<string>();
  const order: string[] = [];
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const t of topics) {
      if (!mastered.has(t.id) && topicUnlocked(t, ids, mastered)) {
        mastered.add(t.id);
        order.push(t.id);
        progressed = true;
      }
    }
  }
  return { mastered, order };
};

describe("math pathway locking (synthetic)", () => {
  it("cross-grade prereqs do not lock a per-grade path, but gate a spanning set", () => {
    // G9 9.1 builds on a G8 topic: in the G9 path that edge is display-only.
    const g9 = makeTopic("g9-math-number-sets-density", ["g8-math-scientific-notation-squareroots"]);
    const grade9Ids = new Set(["g9-math-number-sets-density", "g9-math-number-sense"]);
    expect(topicUnlocked(g9, grade9Ids, new Set())).toBe(true);
    expect(blockingPrereqs(g9, grade9Ids, new Set())).toEqual([]);
    // The same edge does gate when a caller spans grades in one id set.
    const spanning = new Set(["g8-math-scientific-notation-squareroots", g9.id]);
    expect(topicUnlocked(g9, spanning, new Set())).toBe(false);
    expect(blockingPrereqs(g9, spanning, new Set())).toEqual(["g8-math-scientific-notation-squareroots"]);
    expect(topicUnlocked(g9, spanning, new Set(["g8-math-scientific-notation-squareroots"]))).toBe(true);
  });

  it("unlocks the applied route chain step by step (MFM2P -> MBF3C -> MAP4C)", () => {
    const mfm = makeTopic("mfm2p-linear-modelling", ["g8-math-linear-relations", "g9-math-number-sense"]);
    const mbf = makeTopic("mbf3c-personal-finance", ["mfm2p-linear-modelling", "g9-math-number-sense"]);
    const map = makeTopic("map4c-finance-models", ["mbf3c-personal-finance", "g11-math-discrete-finance"]);
    const chain = [mfm, mbf, map];
    const ids = new Set(chain.map((t) => t.id)); // cross-grade edges fall outside the set
    expect(topicUnlocked(mfm, ids, new Set())).toBe(true);
    expect(blockingPrereqs(mbf, ids, new Set())).toEqual(["mfm2p-linear-modelling"]);
    expect(blockingPrereqs(map, ids, new Set())).toEqual(["mbf3c-personal-finance"]);
    expect(topicUnlocked(mbf, ids, new Set(["mfm2p-linear-modelling"]))).toBe(true);
    expect(topicUnlocked(map, ids, new Set(["mfm2p-linear-modelling"]))).toBe(false);
    expect(topicUnlocked(map, ids, new Set(["mfm2p-linear-modelling", "mbf3c-personal-finance"]))).toBe(true);
    expect(simulateMastery(chain, ids).order).toEqual([
      "mfm2p-linear-modelling", "mbf3c-personal-finance", "map4c-finance-models",
    ]);
  });

  it("diamond prerequisites unlock when both branches are mastered, with no deadlock", () => {
    // MCF3M -> MCT4C junction shape: the capstone needs both branches.
    const a = makeTopic("g10-math-quadratic-relations");
    const b = makeTopic("mcf3m-quadratic-functions", [a.id]);
    const c = makeTopic("mcf3m-exponential-functions", [a.id]);
    const d = makeTopic("mct4c-exponential-polynomial", [b.id, c.id]);
    const topics = [a, b, c, d];
    const ids = new Set(topics.map((t) => t.id));
    expect(topicUnlocked(a, ids, new Set())).toBe(true);
    expect(topicUnlocked(b, ids, new Set())).toBe(false);
    expect(topicUnlocked(b, ids, new Set([a.id]))).toBe(true);
    expect(topicUnlocked(c, ids, new Set([a.id]))).toBe(true);
    expect(blockingPrereqs(d, ids, new Set([a.id]))).toEqual([b.id, c.id]);
    expect(blockingPrereqs(d, ids, new Set([a.id, b.id]))).toEqual([c.id]);
    expect(topicUnlocked(d, ids, new Set([a.id, b.id, c.id]))).toBe(true);
    const { mastered, order } = simulateMastery(topics, ids);
    expect(order).toEqual([a.id, b.id, c.id, d.id]);
    expect(mastered.size).toBe(topics.length);
  });
});

describe("orderPathTopics", () => {
  it("keeps registry input order for independent branches that depth-bucket ordering would swap", () => {
    // Real G7 shapes: 7.3 coding sits on a deeper chain (patterns) than
    // 7.4 finance-goals (rational numbers), so depth ordering swaps them.
    const topics = [
      makeTopic("math-fractions-ratios-percentages"),
      makeTopic("g7-math-rational-numbers", ["math-fractions-ratios-percentages"]),
      makeTopic("g7-math-algebra-patterns", ["g7-math-rational-numbers"]),
      makeTopic("g7-math-data-probability", ["g7-math-rational-numbers"]),
      makeTopic("g7-math-coding-patterns", ["g7-math-algebra-patterns"]), // 7.3
      makeTopic("g7-math-financial-literacy-goals", ["g7-math-rational-numbers", "math-fractions-ratios-percentages"]), // 7.4
      makeTopic("g7-math-modelling-cycle", ["g7-math-data-probability", "g7-math-algebra-patterns"]), // 7.5
    ];
    expect(orderPathTopics(topics).map((t) => t.id)).toEqual(topics.map((t) => t.id));
  });

  it("places every in-list prerequisite before its dependent, ignoring out-of-list prereqs", () => {
    const topics = [
      makeTopic("d", ["b", "c", "outside-topic"]),
      makeTopic("c", ["a"]),
      makeTopic("b", ["a"]),
      makeTopic("a"),
      makeTopic("e", ["g8-math-linear-relations"]),
    ];
    const ordered = orderPathTopics(topics).map((t) => t.id);
    expect(ordered).toEqual(["a", "c", "b", "d", "e"]); // a first; c before b keeps input order
    expect(topics.map((t) => t.id)).toEqual(["d", "c", "b", "a", "e"]); // input not mutated
  });

  it("never drops cycle members: roots first, cycle appended in input order, still locked", () => {
    const topics = [
      makeTopic("x", ["y"]),
      makeTopic("y", ["x"]),
      makeTopic("z"),
    ];
    expect(orderPathTopics(topics).map((t) => t.id)).toEqual(["z", "x", "y"]);
    const ids = new Set(topics.map((t) => t.id));
    expect(topicUnlocked(topics[2]!, ids, new Set())).toBe(true);
    expect(blockingPrereqs(topics[0]!, ids, new Set(["z"]))).toEqual(["y"]);
    expect(simulateMastery(topics, ids).mastered).toEqual(new Set(["z"]));
  });
});

describe("courseProgress", () => {
  const MFM2P = "MFM2P - Foundations of Mathematics Grade 10 (Applied)";
  const MCF3M = "MCF3M - Functions & Applications Grade 11 (University/College Preparation)";

  it("counts mastered topics per course in first-appearance order and flags completion", () => {
    const topics = [
      makeTopic("mfm2p-linear-modelling", undefined, { course: MFM2P }),
      makeTopic("mcf3m-quadratic-functions", undefined, { course: MCF3M }),
      makeTopic("mfm2p-measurement-trigonometry", undefined, { course: MFM2P }),
      makeTopic("mcf3m-exponential-functions", undefined, { course: MCF3M }),
      makeTopic("mcf3m-trigonometric-functions", undefined, { course: MCF3M }),
    ];
    const mastered = new Set([
      "mfm2p-linear-modelling",
      "mcf3m-quadratic-functions", "mcf3m-exponential-functions", "mcf3m-trigonometric-functions",
      "not-in-the-list",
    ]);
    expect(courseProgress(topics, mastered)).toEqual([
      { course: MFM2P, total: 2, mastered: 1, complete: false },
      { course: MCF3M, total: 3, mastered: 3, complete: true },
    ]);
  });

  it("handles empty lists and groups courseless topics by subjectId", () => {
    expect(courseProgress([], new Set(["x"]))).toEqual([]);
    const topics = [
      makeTopic("m1"),
      makeTopic("s1", undefined, { subjectId: "science" }),
      makeTopic("m2"),
    ];
    expect(courseProgress(topics, new Set(["m2"]))).toEqual([
      { course: "mathematics", total: 2, mastered: 1, complete: false },
      { course: "science", total: 1, mastered: 0, complete: false },
    ]);
    expect(courseProgress(topics, new Set(["m1", "m2", "s1"])).every((r) => r.complete)).toBe(true);
  });
});

describe("expanded 38-topic catalogue (real data)", () => {
  const newTopics = [...MATH_JUNIOR_ENTRIES, ...MATH_SENIOR_ENTRIES].map((e) => e.topic);
  const newIds = new Set(newTopics.map((t) => t.id));

  it("every new math topic can unlock and be mastered within its own grade's path", () => {
    expect(newIds.size).toBe(38);
    for (const grade of [7, 8, 9, 10, 11, 12]) {
      const gradeTopics = topicsForGrade(grade);
      const gradeIds = new Set(gradeTopics.map((t) => t.id));
      const { mastered } = simulateMastery(gradeTopics, gradeIds);
      // No topic in any grade is permanently locked under Path semantics.
      expect(gradeTopics.filter((t) => !mastered.has(t.id))).toEqual([]);
      for (const t of newTopics.filter((n) => n.grade === grade)) {
        expect(mastered.has(t.id)).toBe(true);
      }
    }
  });

  it("ordered math paths are prerequisite-first, and orderPathTopics preserves registry order of new topics", () => {
    for (const grade of [7, 8, 9, 10, 11, 12]) {
      const mathIn = topicsForGrade(grade, ["mathematics"]);
      const mathIds = new Set(mathIn.map((t) => t.id));
      for (const ordered of [orderSyllabusTopics(mathIn), orderPathTopics(mathIn)]) {
        const pos = new Map(ordered.map((t, i) => [t.id, i]));
        expect(ordered).toHaveLength(mathIn.length); // nothing skipped
        for (const t of mathIn) {
          for (const p of gradePrereqs(t, mathIds)) {
            expect(pos.get(p)!).toBeLessThan(pos.get(t.id)!);
          }
        }
      }
      const inputNew = mathIn.filter((t) => newIds.has(t.id)).map((t) => t.id);
      const orderedNew = orderPathTopics(mathIn).filter((t) => newIds.has(t.id)).map((t) => t.id);
      expect(orderedNew).toEqual(inputNew);
    }
  });
});
