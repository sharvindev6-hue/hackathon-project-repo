import { describe, expect, it } from "vitest";
import {
  QUESTIONS,
  SEED_CARDS,
  TOPICS,
  topicById,
  topicsForGrade,
} from "../data/curriculum";
import type { Question, SeedCardInput, Topic } from "../types";

// Morgan Reid (QA Engineer, #9) — math-graph integrity suite for the expanded
// Grades 7-12 mathematics pathway (231-topic catalogue, 74 math topics).
// All assertions run against the REAL catalogue assembled in curriculum.ts
// (TOPICS / QUESTIONS / SEED_CARDS), not fixtures. Floors use >= where the
// spec allows a later expansion wave to add questions (MATH-ASSESSMENT §6.9).
//
// KNOWN BUG (documented, not fixed here — QA reports, data owners fix):
// two pre-existing math topics have no numeric question at all, a monoculture
// already flagged in MATH-ASSESSMENT.md §3.2: g8-math-data-probability (3 MCQ,
// 0 numeric) and g9-math-algebraic-manipulation (3 MCQ, 0 numeric). The
// numeric-floor test below enforces >= 1 numeric on every other math topic
// and pins the exception set EXACTLY, so it fails loudly if a third topic
// loses its numeric item — and also fails (asking for this list to be
// shrunk) the moment either topic gains one.

const MATH_TOPICS: Topic[] = TOPICS.filter((t) => t.subjectId === "mathematics");
const MATH_QUESTIONS: Question[] = QUESTIONS.filter((q) => q.subjectId === "mathematics");

const groupByTopicId = <T extends { topicId: string }>(rows: T[]): Map<string, T[]> => {
  const byTopic = new Map<string, T[]>();
  for (const row of rows) {
    const arr = byTopic.get(row.topicId) ?? [];
    arr.push(row);
    byTopic.set(row.topicId, arr);
  }
  return byTopic;
};

const questionsByTopic = groupByTopicId(QUESTIONS);
const cardsByTopic = groupByTopicId<SeedCardInput>(SEED_CARDS);

/** Course-prefix match as the data uses it: "CODE - ..." / bare code, or the Grade 7/8 title pattern. */
const courseMatchesPrefix = (course: string | undefined, prefix: string): boolean => {
  if (!course) return false;
  if (prefix === "Grade 7" || prefix === "Grade 8") return course.includes(`${prefix} Mathematics`);
  return course.startsWith(`${prefix} -`) || course === prefix;
};

const normaliseStem = (prompt: string): string =>
  prompt.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");

describe("math topic counts per grade (real catalogue)", () => {
  it("matches the verified actual counts and totals 74 math topics", () => {
    // Verified by running against the catalogue; matches MATH-PATHWAY.md totals
    // for the expansion (215 topics overall is asserted in ontario.test.ts).
    const expectedPerGrade: Record<number, number> = {
      7: 10,
      8: 12,
      9: 13,
      10: 9,
      11: 10,
      12: 20,
    };
    let sum = 0;
    for (const [grade, count] of Object.entries(expectedPerGrade)) {
      const actual = topicsForGrade(Number(grade), ["mathematics"]);
      expect(actual, `Grade ${grade} mathematics`).toHaveLength(count);
      sum += actual.length;
    }
    expect(MATH_TOPICS, "total mathematics topics").toHaveLength(74);
    expect(sum, "per-grade counts sum to the math total").toBe(MATH_TOPICS.length);
  });
});

describe("math course coverage", () => {
  const REQUIRED_PREFIXES = [
    "Grade 7",
    "Grade 8",
    "MTH1W",
    "MPM2D",
    "MFM2P",
    "MCR3U",
    "MCF3M",
    "MBF3C",
    "MEL3E",
    "MHF4U",
    "MCV4U",
    "MCT4C",
    "MAP4C",
    "MEL4E",
    "MDM4U",
  ] as const;

  it("has mathematics topics for every required course prefix", () => {
    for (const prefix of REQUIRED_PREFIXES) {
      const found = MATH_TOPICS.filter((t) => courseMatchesPrefix(t.course, prefix));
      expect(found.length, `course prefix ${prefix}`).toBeGreaterThanOrEqual(1);
    }
  });

  it('never contains the wrong Grade 10 Applied code "MFM2D" in a math course string', () => {
    const offenders = MATH_TOPICS.filter((t) => (t.course ?? "").includes("MFM2D")).map((t) => t.id);
    expect(offenders, "topics whose course contains MFM2D").toEqual([]);
  });
});

describe("global prerequisite graph integrity", () => {
  it("resolves every prereq id to a real topic, with no self-prerequisites", () => {
    for (const t of TOPICS) {
      for (const p of t.prereq ?? []) {
        expect(topicById(p), `${t.id} -> ${p}`).toBeDefined();
        expect(p, `${t.id} must not prerequisite itself`).not.toBe(t.id);
      }
    }
  });

  it("is acyclic: a topological sort covers every topic, prerequisites first", () => {
    const ids = new Set(TOPICS.map((t) => t.id));
    const indegree = new Map<string, number>();
    const dependents = new Map<string, string[]>();
    for (const t of TOPICS) {
      const prereqs = [...new Set((t.prereq ?? []).filter((p) => ids.has(p)))];
      indegree.set(t.id, prereqs.length);
      for (const p of prereqs) {
        const arr = dependents.get(p) ?? [];
        arr.push(t.id);
        dependents.set(p, arr);
      }
    }
    const queue = TOPICS.filter((t) => (indegree.get(t.id) ?? 0) === 0).map((t) => t.id);
    const ordered: string[] = [];
    for (let head = 0; head < queue.length; head += 1) {
      const id = queue[head]!;
      ordered.push(id);
      for (const dependent of dependents.get(id) ?? []) {
        const next = (indegree.get(dependent) ?? 0) - 1;
        indegree.set(dependent, next);
        if (next === 0) queue.push(dependent);
      }
    }
    expect(ordered, "topological sort must cover all topics (a cycle would strand some)").toHaveLength(
      TOPICS.length,
    );
    const position = new Map(ordered.map((id, i) => [id, i]));
    for (const t of TOPICS) {
      for (const p of t.prereq ?? []) {
        if (position.has(p)) {
          expect(position.get(p)! < position.get(t.id)!, `${p} before ${t.id}`).toBe(true);
        }
      }
    }
  });
});

describe("per-math-topic content floors", () => {
  it("gives every math topic at least 3 questions and exactly 2 seed cards", () => {
    for (const t of MATH_TOPICS) {
      const questions = questionsByTopic.get(t.id) ?? [];
      expect(questions.length, `${t.id} question count`).toBeGreaterThanOrEqual(3);
      const cards = cardsByTopic.get(t.id) ?? [];
      expect(cards.length, `${t.id} seed-card count`).toBe(2);
    }
  });

  // Round-2 expansion (June Park) gave the two §3.2 monocultures numeric
  // items, so the exception set is now empty and the floor applies to all.
  const KNOWN_NO_NUMERIC: string[] = [];

  it("gives every math topic at least 1 numeric question", () => {
    for (const t of MATH_TOPICS) {
      const questions = questionsByTopic.get(t.id) ?? [];
      expect(
        questions.some((q) => q.type === "numeric"),
        `${t.id} must have at least one numeric question`,
      ).toBe(true);
    }
  });

  it("pins the no-numeric exceptions to the (now empty) known list", () => {
    const withoutNumeric = MATH_TOPICS.filter(
      (t) => !(questionsByTopic.get(t.id) ?? []).some((q) => q.type === "numeric"),
    )
      .map((t) => t.id)
      .sort();
    expect(withoutNumeric).toEqual([...KNOWN_NO_NUMERIC].sort());
  });

  it("keeps every math question difficulty within {1, 2, 3}", () => {
    for (const q of MATH_QUESTIONS) {
      expect([1, 2, 3], `${q.id} difficulty`).toContain(q.difficulty);
    }
  });

  it("has every MCQ answer verbatim in its options", () => {
    for (const q of MATH_QUESTIONS) {
      if (q.type !== "mcq") continue;
      expect(q.options, `${q.id} mcq options`).toBeDefined();
      expect(q.options!.includes(q.answer), `${q.id} answer verbatim in options`).toBe(true);
    }
  });

  it("has no duplicate normalised question stems within mathematics", () => {
    const seen = new Map<string, string>();
    const duplicates: string[] = [];
    for (const q of MATH_QUESTIONS) {
      const stem = normaliseStem(q.prompt);
      const first = seen.get(stem);
      if (first) duplicates.push(`"${stem}" in ${first} and ${q.id}`);
      else seen.set(stem, q.id);
    }
    expect(duplicates, "duplicate normalised math question stems").toEqual([]);
  });
});

describe("MATH-PATHWAY.md §1 registry fidelity (31 topics)", () => {
  // Hardcoded from MATH-PATHWAY.md §1: [id, grade, course prefix].
  // Grade 7/8 rows match the "Grade N Mathematics" course-title pattern;
  // senior rows match the course-code prefix ("CODE - ...").
  const REGISTRY: ReadonlyArray<readonly [string, number, string]> = [
    ["g7-math-ratios-rates-proportional", 7, "Grade 7"],
    ["g7-math-transformations-scale", 7, "Grade 7"],
    ["g7-math-coding-patterns", 7, "Grade 7"],
    ["g7-math-financial-literacy-goals", 7, "Grade 7"],
    ["g7-math-modelling-cycle", 7, "Grade 7"],
    ["g8-math-scientific-notation-squareroots", 8, "Grade 8"],
    ["g8-math-views-tessellations-scale", 8, "Grade 8"],
    ["g8-math-coding-data", 8, "Grade 8"],
    ["g8-math-modelling-scatter", 8, "Grade 8"],
    ["g8-math-financial-literacy-interest", 8, "Grade 8"],
    ["g9-math-number-sets-density", 9, "MTH1W"],
    ["g9-math-coding-algebra", 9, "MTH1W"],
    ["g9-math-linear-nonlinear-relations", 9, "MTH1W"],
    ["g9-math-data-quartiles-scatter", 9, "MTH1W"],
    ["g9-math-financial-literacy-decisions", 9, "MTH1W"],
    ["g9-math-modelling-cycle", 9, "MTH1W"],
    ["g10-math-circle-equation", 10, "MPM2D"],
    ["g10-math-quadratic-vertex-formula", 10, "MPM2D"],
    ["g10-math-sine-cosine-law", 10, "MPM2D"],
    ["mfm2p-linear-modelling", 10, "MFM2P"],
    ["mfm2p-measurement-trigonometry", 10, "MFM2P"],
    ["mcf3m-quadratic-functions", 11, "MCF3M"],
    ["mcf3m-exponential-functions", 11, "MCF3M"],
    ["mcf3m-trigonometric-functions", 11, "MCF3M"],
    ["mbf3c-personal-finance", 11, "MBF3C"],
    ["mel3e-work-life-finance", 11, "MEL3E"],
    ["mcv4u-derivative-rules", 12, "MCV4U"],
    ["mct4c-exponential-polynomial", 12, "MCT4C"],
    ["map4c-finance-models", 12, "MAP4C"],
    ["mel4e-data-finance-measurement", 12, "MEL4E"],
    ["mdm4u-culminating-investigation", 12, "MDM4U"],
  ];

  it("contains exactly the 31 registry ids, each once", () => {
    expect(REGISTRY).toHaveLength(31);
    expect(new Set(REGISTRY.map(([id]) => id)).size).toBe(31);
  });

  it("finds every registry topic as a mathematics topic with its registry grade and course prefix", () => {
    for (const [id, grade, prefix] of REGISTRY) {
      const topic = topicById(id);
      expect(topic, `${id} exists`).toBeDefined();
      expect(topic!.subjectId, `${id} subjectId`).toBe("mathematics");
      expect(topic!.grade, `${id} grade`).toBe(grade);
      expect(
        courseMatchesPrefix(topic!.course, prefix),
        `${id} course "${topic!.course}" matches registry prefix ${prefix}`,
      ).toBe(true);
    }
  });
});
