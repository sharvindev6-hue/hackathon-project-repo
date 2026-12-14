import { describe, expect, it } from "vitest";
import {
  ONTARIO_GRADES,
  QUESTIONS,
  SEED_CARDS,
  SUBJECTS,
  SYLLABUS_ENTRIES,
  TOPICS,
  syllabusTopicsForGrade,
  topicById,
  topicsForGrade,
} from "./curriculum";
import { JUNIOR_ENTRIES } from "./ontario-junior";
import { SENIOR_ENTRIES } from "./ontario-senior";
import { PATHWAY_ENTRIES } from "./ontario-pathways";
import { MATH_JUNIOR_ENTRIES } from "./math-junior";
import { MATH_SENIOR_ENTRIES } from "./math-senior";

// Topics added after the brutal-review pass: authored at full depth (5 questions).
const DEEP_NEW_TOPICS = new Set([
  "g9-math-probability", "g9-math-financial-compound", "g9-math-systems",
  "g8-hist-indigenous-trc", "chy3u-worlds-1200-1800",
  "g11-cs-exceptions-testing", "g11-cs-sorting", "g12-cs-machine-learning",
  "eng2d-poetry-study", "eng3u-novel-study",
  "g12-sci-molecular-genetics", "g12-sci-energy-momentum",
  "mcv4u-implicit-related-rates", "mdm4u-confidence-intervals",
  "mbf3c-housing-geometry", "map4c-modelling",
]);

describe("Ontario syllabus (Grades 7-12)", () => {
  it("has 73 junior (7-9) + 80 senior (10-12) authored entries", () => {
    expect(JUNIOR_ENTRIES).toHaveLength(73);
    expect(SENIOR_ENTRIES).toHaveLength(80);
    expect(PATHWAY_ENTRIES).toHaveLength(16);
    expect(MATH_JUNIOR_ENTRIES).toHaveLength(19);
    expect(MATH_SENIOR_ENTRIES).toHaveLength(19);
    expect(SYLLABUS_ENTRIES).toHaveLength(207);
  });

  it("covers every grade x subject with at least 4 core authored topics (pathways add electives)", () => {
    const core = [...JUNIOR_ENTRIES, ...SENIOR_ENTRIES];
    for (const grade of ONTARIO_GRADES) {
      for (const subject of SUBJECTS) {
        const authored = core.filter(
          (e) => e.topic.grade === grade && e.topic.subjectId === subject.id,
        );
        expect(authored.length, `Grade ${grade} ${subject.id}`).toBeGreaterThanOrEqual(4);
        expect(topicsForGrade(grade, [subject.id]).length).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("every topic is mapped to an Ontario grade, course, unit and outcomes", () => {
    for (const t of TOPICS) {
      expect(t.grade, t.id).toBeGreaterThanOrEqual(7);
      expect(t.grade, t.id).toBeLessThanOrEqual(12);
      expect(t.course?.length, t.id).toBeGreaterThan(0);
      expect(t.unit?.length, t.id).toBeGreaterThan(0);
      expect(t.outcomes?.length ?? 0, t.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("ids are unique and prerequisites resolve", () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const t of TOPICS) {
      for (const p of t.prereq ?? []) {
        expect(topicById(p), `${t.id} -> ${p}`).toBeDefined();
      }
    }
  });

  it("each authored entry carries 3 questions (5 for original math topics and all science), and 2 cards", () => {
    // Karim Target-A expansion: the 32 original authored math topics
    // (junior/senior/pathways) were expanded 3 -> 5 questions.
    const expandedMath = new Set(
      [...JUNIOR_ENTRIES, ...SENIOR_ENTRIES, ...PATHWAY_ENTRIES]
        .filter((e) => e.topic.subjectId === "mathematics")
        .map((e) => e.topic.id),
    );
    for (const e of SYLLABUS_ENTRIES) {
      const expectFive = expandedMath.has(e.topic.id) || e.topic.subjectId === "science" || DEEP_NEW_TOPICS.has(e.topic.id);
      expect(e.questions, e.topic.id).toHaveLength(expectFive ? 5 : 3);
      expect(e.cards, e.topic.id).toHaveLength(2);
      for (const q of e.questions) {
        expect(q.topicId).toBe(e.topic.id);
        expect(q.subjectId).toBe(e.topic.subjectId);
      }
      for (const c of e.cards) {
        expect(c.topicId).toBe(e.topic.id);
        expect(c.subjectId).toBe(e.topic.subjectId);
      }
    }
    // And the assembled library agrees.
    for (const t of TOPICS) {
      expect(SEED_CARDS.filter((c) => c.topicId === t.id).length, t.id).toBe(2);
    }
  });

  it("syllabus study order respects prerequisites within each grade", () => {
    for (const grade of ONTARIO_GRADES) {
      const ordered = syllabusTopicsForGrade(grade);
      const index = new Map(ordered.map((t, i) => [t.id, i]));
      for (const t of ordered) {
        for (const p of t.prereq ?? []) {
          if (index.has(p)) {
            expect(index.get(p)! < index.get(t.id)!, `Grade ${grade}: ${p} before ${t.id}`).toBe(true);
          }
        }
      }
    }
  });
});
