import { describe, expect, it } from "vitest";
import { buildStudyPlan } from "./plan";
import { orderSyllabusTopics } from "../data/curriculum";
import type { Topic } from "../types";

const makeTopic = (id: string, prereq?: string[]): Topic => ({
  id,
  subjectId: "mathematics",
  title: `Topic ${id}`,
  level: "Core",
  blurb: "Blurb",
  definition: "Definition",
  eli5: "Simple explanation",
  steps: ["Step one"],
  example: "Example",
  aliases: ["alias"],
  keywords: ["keyword"],
  practice: { q: "Question?", a: "Answer" },
  prereq,
});

describe("buildStudyPlan", () => {
  it("keeps Sundays light: reviews only, no new learning", () => {
    // 2026-12-13 is a Sunday.
    const blocks = buildStudyPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      days: 4,
      minutesPerDay: 20,
      startDate: "2026-12-13",
    });
    const sunday = blocks.filter((b) => b.date === "2026-12-13");
    expect(sunday.every((b) => b.kind === "review")).toBe(true);
    expect(blocks.some((b) => b.date === "2026-12-14" && b.kind === "learn")).toBe(true);
  });

  it("schedules spaced reviews at +3 and +7 days after practice", () => {
    const blocks = buildStudyPlan({
      topics: [makeTopic("t1"), makeTopic("t2"), makeTopic("t3"), makeTopic("t4")],
      days: 10,
      minutesPerDay: 30,
      startDate: "2026-12-14", // Monday: learn t1
    });
    // Practice for t1 lands the next study day (15th); reviews at +3d and +7d.
    expect(blocks.some((b) => b.kind === "review" && b.topicId === "t1" && b.date === "2026-12-18")).toBe(true);
    expect(blocks.some((b) => b.kind === "review" && b.topicId === "t1" && b.date === "2026-12-22")).toBe(true);
  });

  it("never exceeds the daily minute budget on ordinary days", () => {
    const minutesPerDay = 25;
    const blocks = buildStudyPlan({
      topics: [makeTopic("t1"), makeTopic("t2"), makeTopic("t3"), makeTopic("t4"), makeTopic("t5")],
      days: 14,
      minutesPerDay,
      startDate: "2026-12-14",
    });
    const perDay = new Map<string, number>();
    for (const b of blocks) perDay.set(b.date, (perDay.get(b.date) ?? 0) + b.minutes);
    for (const total of perDay.values()) expect(total).toBeLessThanOrEqual(minutesPerDay);
  });

  it("puts a mock test the day before the exam and a skim on exam day", () => {
    const blocks = buildStudyPlan({
      topics: [makeTopic("t1"), makeTopic("t2"), makeTopic("t3")],
      days: 28,
      minutesPerDay: 20,
      examDate: "2026-12-19",
      startDate: "2026-12-14",
    });
    expect(blocks.some((b) => b.kind === "test" && b.date === "2026-12-18" && b.title.startsWith("Mock test"))).toBe(true);
    const examDay = blocks.filter((b) => b.date === "2026-12-19");
    expect(examDay).toHaveLength(1);
    expect(examDay[0]!.minutes).toBe(10);
  });

  it("learns topics in the order given (syllabus order)", () => {
    const blocks = buildStudyPlan({
      topics: [makeTopic("first"), makeTopic("second"), makeTopic("third")],
      days: 5,
      minutesPerDay: 20,
      startDate: "2026-12-14",
    });
    const learns = blocks.filter((b) => b.kind === "learn").map((b) => b.topicId);
    expect(learns).toEqual(["first", "second", "third"]);
  });
});

describe("orderSyllabusTopics", () => {
  it("places prerequisites before the topics that need them", () => {
    const base = makeTopic("base");
    const dependent = makeTopic("dependent", ["base"]);
    const grandchild = makeTopic("grandchild", ["dependent"]);
    const ordered = orderSyllabusTopics([grandchild, dependent, base]).map((t) => t.id);
    expect(ordered.indexOf("base")).toBeLessThan(ordered.indexOf("dependent"));
    expect(ordered.indexOf("dependent")).toBeLessThan(ordered.indexOf("grandchild"));
  });

  it("ignores prerequisites outside the given list", () => {
    const ordered = orderSyllabusTopics([makeTopic("a", ["missing"]), makeTopic("b")]).map((t) => t.id);
    expect(ordered).toHaveLength(2);
  });
});

describe("buildStudyPlan with learner mastery (adaptive)", () => {
  it("does not re-teach mastered topics as new learning", () => {
    const mastery = new Map([
      ["t1", { probability: 0.95 }],
      ["t2", { probability: 0.3 }],
    ]);
    const blocks = buildStudyPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      days: 3,
      minutesPerDay: 20,
      startDate: "2026-12-14", // Monday
      mastery,
    });
    expect(blocks.some((b) => b.kind === "learn" && b.topicId === "t1")).toBe(false);
    expect(blocks.some((b) => b.kind === "learn" && b.topicId === "t2")).toBe(true);
  });

  it("tightens review spacing for fragile topics (+1d) and stretches it for secure ones", () => {
    const topics = [makeTopic("fragile"), makeTopic("secure"), makeTopic("x"), makeTopic("y")];
    const mastery = new Map([
      ["fragile", { probability: 0.3 }],
      ["secure", { probability: 0.7 }],
    ]);
    const blocks = buildStudyPlan({ topics, days: 12, minutesPerDay: 30, startDate: "2026-12-14", mastery });
    // fragile learned Mon 14th, practised Tue 15th -> review Wed 16th (+1d)
    expect(blocks.some((b) => b.kind === "review" && b.topicId === "fragile" && b.date === "2026-12-16")).toBe(true);
    // secure practised Wed 16th -> first review +7d = 23rd, NOT at the legacy +3d (19th)
    expect(blocks.some((b) => b.kind === "review" && b.topicId === "secure" && b.date === "2026-12-19")).toBe(false);
  });

  it("without mastery the classic +3/+7 rhythm is unchanged", () => {
    const blocks = buildStudyPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      days: 10,
      minutesPerDay: 30,
      startDate: "2026-12-14",
    });
    expect(blocks.some((b) => b.kind === "review" && b.topicId === "t1" && b.date === "2026-12-18")).toBe(true);
  });
});
