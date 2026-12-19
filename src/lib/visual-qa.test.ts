import { describe, expect, it } from "vitest";
// Source-text invariants are read via Vite `?raw` imports: `node:fs` types
// are excluded by tsconfig.app.json `"types": ["vite/client"]`, while
// `*?raw` is declared there and handled by Vitest's Vite pipeline.
import questionVisualSource from "../features/QuestionVisual.tsx?raw";
import placementSource from "../features/Placement.tsx?raw";
import quizSource from "../features/Quiz.tsx?raw";
import { TOPICS, syllabusTopicsForGrade } from "../data/curriculum";
import type { Profile } from "../types";
import { resolveQuestionVisual } from "./question-visual";
import { widgetForTopic } from "./widget-map";
import { buildPersonalPlan } from "./personal-plan";
import { addDays, diffDays } from "./dates";

/**
 * Independent QA invariants (Wave 2, Fatima Noor) — deliberately BEYOND the
 * coverage gate in `visual-coverage.test.ts` (which proves every math
 * topic/question resolves non-null). Here we pin:
 *  - resolver/registry AGREEMENT per topic (C1: resolve == widgetForTopic),
 *    incl. an explicit spot-check of the 5 static keys / 9 topics (C2);
 *  - contamination invariants read as source text: QuestionVisual must not
 *    touch the store/scoring (`useStudium` / `onAttempt` / `awardBonus`),
 *    and Placement (diagnostics) must not import QuestionVisual while Quiz
 *    (the playing surface) does;
 *  - personal-plan invariants (C3) on REAL catalogue data
 *    (`syllabusTopicsForGrade(9, ["mathematics"])` — the Planner's own
 *    queueing path) with a deterministic fixed `startDate`.
 */

const START = "2026-12-14"; // Monday (same anchor as personal-plan.test.ts)

const seqIds = (): (() => string) => {
  let n = 0;
  return () => `qa-${(n += 1)}`;
};

const makeProfile = (over: Partial<Profile> = {}): Profile => ({
  name: "QA Student",
  level: "Core",
  dailyGoalMinutes: 30,
  eli5: false,
  onboarded: true,
  goal: "keep-up",
  studyDaysPerWeek: 6,
  ...over,
});

type Blocks = ReturnType<typeof buildPersonalPlan>["blocks"];

/** UTC weekday (0=Sun..6=Sat) of a YYYY-MM-DD date — timezone-proof. */
const weekdayOf = (dateOnly: string): number =>
  new Date(`${dateOnly}T00:00:00Z`).getUTCDay();

const expectDailySumsWithinBudget = (blocks: Blocks, budget: number): void => {
  const totals = new Map<string, number>();
  for (const b of blocks) totals.set(b.date, (totals.get(b.date) ?? 0) + b.minutes);
  expect(totals.size).toBeGreaterThan(0);
  for (const [date, total] of totals) {
    expect(total, `daily sum on ${date}`).toBeLessThanOrEqual(budget);
  }
};

describe("visual-qa — resolver/registry agreement (C1/C2)", () => {
  it("resolveQuestionVisual agrees with widgetForTopic for all 74 math topics", () => {
    const mathTopics = TOPICS.filter((t) => t.subjectId === "mathematics");
    expect(mathTopics).toHaveLength(74);
    for (const t of mathTopics) {
      const viaWidgetMap = widgetForTopic(t.id);
      expect(viaWidgetMap, t.id).not.toBeNull();
      expect(resolveQuestionVisual({ topicId: t.id }), t.id).toBe(viaWidgetMap);
    }
  });

  it("spot-checks all 5 static keys map from their 9 topics (both resolvers)", () => {
    const cases: Array<[string, string]> = [
      ["g7-math-coding-patterns", "static-code-trace"],
      ["g8-math-coding-data", "static-code-trace"],
      ["g9-math-coding-algebra", "static-code-trace"],
      ["g7-math-modelling-cycle", "static-modelling-cycle"],
      ["g9-math-modelling-cycle", "static-modelling-cycle"],
      ["mdm4u-culminating-investigation", "static-modelling-cycle"],
      ["g8-math-views-tessellations-scale", "static-views"],
      ["mcv4u-derivative-rules", "static-derivative-tree"],
      ["mdm4u-data-collection", "static-sampling"],
    ];
    // Guard the table itself: 9 distinct topics spanning exactly 5 keys.
    expect(cases).toHaveLength(9);
    expect(new Set(cases.map(([topicId]) => topicId)).size).toBe(9);
    expect(new Set(cases.map(([, key]) => key))).toEqual(
      new Set([
        "static-code-trace",
        "static-modelling-cycle",
        "static-views",
        "static-derivative-tree",
        "static-sampling",
      ]),
    );
    const mathTopicIds = new Set(
      TOPICS.filter((t) => t.subjectId === "mathematics").map((t) => t.id),
    );
    for (const [topicId, key] of cases) {
      expect(mathTopicIds.has(topicId), `${topicId} is a real math topic`).toBe(true);
      expect(widgetForTopic(topicId), topicId).toBe(key);
      expect(resolveQuestionVisual({ topicId }), topicId).toBe(key);
    }
  });
});

describe("visual-qa — contamination invariants (source text)", () => {
  it("QuestionVisual contains no store import and no scoring/attempt call", () => {
    expect(questionVisualSource).not.toContain("useStudium");
    expect(questionVisualSource).not.toContain("onAttempt");
    expect(questionVisualSource).not.toContain("awardBonus");
    expect(questionVisualSource).not.toContain("../store");
  });

  it("Placement.tsx does not import QuestionVisual; Quiz.tsx wires it", () => {
    expect(placementSource).not.toContain("QuestionVisual");
    expect(quizSource).toContain("QuestionVisual");
  });
});

describe("visual-qa — personal-plan invariants on real Grade 9 math catalogue", () => {
  const grade9MathTopics = () => syllabusTopicsForGrade(9, ["mathematics"]);

  it("studyDaysPerWeek=2 yields blocks on at most 2 distinct weekdays", () => {
    const topics = grade9MathTopics();
    expect(topics.length).toBeGreaterThan(0);
    expect(topics.every((t) => t.subjectId === "mathematics")).toBe(true);

    const { blocks } = buildPersonalPlan({
      topics,
      profile: makeProfile({ studyDaysPerWeek: 2, goal: "keep-up", targetDate: null }),
      startDate: START,
      makeId: seqIds(),
    });
    expect(blocks.length).toBeGreaterThan(0);
    const weekdays = new Set(blocks.map((b) => weekdayOf(b.date)));
    expect(weekdays.size).toBeLessThanOrEqual(2);
    expectDailySumsWithinBudget(blocks, 30);
  });

  it("exam-prep with target 21 days out: mock-eve is a test block, exam day is one 10-min test, sums within budget", () => {
    const topics = grade9MathTopics();
    expect(topics.length).toBeGreaterThan(0);

    const target = addDays(START, 21);
    expect(diffDays(target, START)).toBe(21);
    const dayBeforeTarget = addDays(target, -1);

    const { blocks } = buildPersonalPlan({
      topics,
      profile: makeProfile({
        goal: "exam-prep",
        targetDate: target,
        studyDaysPerWeek: 5,
        dailyGoalMinutes: 30,
      }),
      startDate: START,
      makeId: seqIds(),
    });
    expect(blocks.length).toBeGreaterThan(0);

    const mockEveBlocks = blocks.filter((b) => b.date === dayBeforeTarget);
    expect(mockEveBlocks.length).toBeGreaterThan(0);
    expect(mockEveBlocks.some((b) => b.kind === "test")).toBe(true);

    const examDayBlocks = blocks.filter((b) => b.date === target);
    expect(examDayBlocks).toHaveLength(1);
    expect(examDayBlocks[0]!.kind).toBe("test");
    expect(examDayBlocks[0]!.minutes).toBe(10);

    expectDailySumsWithinBudget(blocks, 30);
  });
});
