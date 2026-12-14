import { describe, expect, it } from "vitest";
import { buildPersonalPlan } from "./personal-plan";
import { diffDays } from "./dates";
import type { Profile, Topic } from "../types";

// Mirrors the makeTopic factory in plan.test.ts, with optional overrides.
const makeTopic = (id: string, over: Partial<Topic> = {}): Topic => ({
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
  ...over,
});

const makeProfile = (over: Partial<Profile> = {}): Profile => ({
  name: "Test Student",
  level: "Core",
  dailyGoalMinutes: 30,
  eli5: false,
  onboarded: true,
  goal: "keep-up",
  studyDaysPerWeek: 6,
  ...over,
});

const seqIds = (): (() => string) => {
  let n = 0;
  return () => `test-${(n += 1)}`;
};

const learnsOf = (blocks: ReturnType<typeof buildPersonalPlan>["blocks"]) =>
  blocks.filter((b) => b.kind === "learn");

const perDayTotals = (blocks: ReturnType<typeof buildPersonalPlan>["blocks"]) => {
  const totals = new Map<string, number>();
  for (const b of blocks) totals.set(b.date, (totals.get(b.date) ?? 0) + b.minutes);
  return totals;
};

// 2026-12-14 is a Monday (same anchor as plan.test.ts).
const MON = "2026-12-14";

describe("buildPersonalPlan — study days per week (C3 §1)", () => {
  it("spreads 3 study days/week from startDate and puts no blocks on off-days", () => {
    const { blocks } = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2"), makeTopic("t3"), makeTopic("t4")],
      profile: makeProfile({ studyDaysPerWeek: 3 }),
      startDate: MON,
      makeId: seqIds(),
    });
    // Offsets floor(i*7/3) = 0,2,4 within each 7-day block from Monday.
    for (const b of blocks) {
      expect([0, 2, 4]).toContain(diffDays(b.date, MON) % 7);
    }
    expect(blocks.some((b) => b.date === "2026-12-15")).toBe(false); // Tuesday off
    expect(blocks.some((b) => b.date === "2026-12-19")).toBe(false); // Saturday off
    const firstWeekDays = new Set(
      blocks.filter((b) => diffDays(b.date, MON) < 7).map((b) => b.date),
    );
    expect(firstWeekDays).toEqual(new Set(["2026-12-14", "2026-12-16", "2026-12-18"]));
  });

  it("clamps studyDaysPerWeek to 1..7 (99 -> every day, 0 -> Mondays only)", () => {
    const weekly = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      profile: makeProfile({ studyDaysPerWeek: 99 }),
      startDate: MON,
      makeId: seqIds(),
    });
    // Sunday 2026-12-20 is a study day at 7/week (legacy Sunday-light is gone).
    expect(weekly.blocks.some((b) => b.date === "2026-12-20")).toBe(true);
    expect(weekly.notes.some((n) => n.includes("clamped to 7"))).toBe(true);

    const daily = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      profile: makeProfile({ studyDaysPerWeek: 0 }),
      startDate: MON,
      makeId: seqIds(),
    });
    for (const b of daily.blocks) expect(diffDays(b.date, MON) % 7).toBe(0);
  });

  it("defaults to 6 study days per week when unset", () => {
    const profile = makeProfile();
    delete profile.studyDaysPerWeek;
    const { blocks, notes } = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      profile,
      startDate: MON,
      makeId: seqIds(),
    });
    expect(notes.some((n) => n.includes("default 6"))).toBe(true);
    // 6/week from Monday: offsets 0-5, so Sundays (offset 6, 13, ...) are off.
    expect(blocks.some((b) => b.date === "2026-12-20")).toBe(false);
    expect(blocks.some((b) => b.date === "2026-12-14")).toBe(true);
  });
});

describe("buildPersonalPlan — daily budget (C3 §3)", () => {
  it("never exceeds dailyGoalMinutes and fills ordinary study days to at least 60%", () => {
    const budget = 30;
    const { blocks } = buildPersonalPlan({
      topics: ["t1", "t2", "t3", "t4", "t5"].map((id) => makeTopic(id)),
      profile: makeProfile({ dailyGoalMinutes: budget, studyDaysPerWeek: 6 }),
      startDate: MON,
      makeId: seqIds(),
    });
    const totals = perDayTotals(blocks);
    for (const total of totals.values()) expect(total).toBeLessThanOrEqual(budget);
    // Ordinary study days in the first week (Mon-Sat) while topics remain.
    for (const date of ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"]) {
      expect(totals.get(date) ?? 0).toBeGreaterThanOrEqual(budget * 0.6);
      expect(blocks.some((b) => b.date === date)).toBe(true); // >= 1 block
    }
    for (const b of blocks) {
      expect(Number.isInteger(b.minutes)).toBe(true);
      expect(b.minutes).toBeGreaterThanOrEqual(1);
      expect(b.status).toBe("todo");
    }
  });
});

describe("buildPersonalPlan — horizon, mock-eve and exam day (C3 §2)", () => {
  it("puts a mock test the day before the exam and a 10-minute skim on exam day", () => {
    const { blocks } = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2"), makeTopic("t3")],
      profile: makeProfile({ targetDate: "2026-12-19" }),
      startDate: MON,
      makeId: seqIds(),
    });
    const mock = blocks.filter((b) => b.date === "2026-12-18");
    expect(mock.some((b) => b.kind === "test" && b.title.startsWith("Mock test"))).toBe(true);
    const examDay = blocks.filter((b) => b.date === "2026-12-19");
    expect(examDay).toHaveLength(1);
    expect(examDay[0]!.kind).toBe("test");
    expect(examDay[0]!.minutes).toBe(10);
    expect(examDay[0]!.title).toContain("final skim");
  });

  it("skips the mock-eve on plans shorter than 3 days", () => {
    const { blocks } = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      profile: makeProfile({ targetDate: "2026-12-15" }),
      startDate: MON,
      makeId: seqIds(),
    });
    expect(blocks.some((b) => b.title.startsWith("Mock test"))).toBe(false);
    const examDay = blocks.filter((b) => b.date === "2026-12-15");
    expect(examDay).toHaveLength(1);
    expect(examDay[0]!.minutes).toBe(10);
  });

  it("allows mock-eve/exam blocks on off-days, and only there", () => {
    // 6/week from Monday: Sunday 2026-12-20 is an off-day, but it is the
    // day before the Monday exam, so the mock test still lands there.
    const { blocks } = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2"), makeTopic("t3")],
      profile: makeProfile({ targetDate: "2026-12-21", studyDaysPerWeek: 6 }),
      startDate: MON,
      makeId: seqIds(),
    });
    expect(blocks.some((b) => b.date === "2026-12-20" && b.kind === "test")).toBe(true);
    // The following Sunday would be off with no exception — plan ends at exam.
    expect(blocks.every((b) => b.date <= "2026-12-21")).toBe(true);
  });

  it("caps a far-future target horizon at 180 days", () => {
    const { blocks, notes } = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2")],
      profile: makeProfile({ targetDate: "2027-12-31" }),
      startDate: MON,
      makeId: seqIds(),
    });
    const lastDate = blocks[blocks.length - 1]!.date;
    expect(diffDays(lastDate, MON)).toBeLessThanOrEqual(179);
    expect(notes.some((n) => n.includes("capped at 180"))).toBe(true);
  });
});

describe("buildPersonalPlan — goal ordering (C3 §4)", () => {
  it("catch-up: weakest first, fragile topics get a re-teach learn before practice", () => {
    const topics = [makeTopic("t1"), makeTopic("t2"), makeTopic("t3"), makeTopic("t4")];
    const mastery = new Map([
      ["t1", { probability: 0.9 }], // mastered: leaves the learn queue
      ["t2", { probability: 0.3 }], // fragile
      ["t3", { probability: 0.6 }],
      ["t4", { probability: 0.5 }],
    ]);
    const { blocks, notes } = buildPersonalPlan({
      topics,
      profile: makeProfile({ goal: "catch-up" }),
      mastery,
      startDate: MON,
      makeId: seqIds(),
    });
    expect(learnsOf(blocks).map((b) => b.topicId)).toEqual(["t2", "t4", "t3"]);
    const relearn = blocks.find((b) => b.kind === "learn" && b.topicId === "t2")!;
    expect(relearn.title).toMatch(/re-teach/i);
    const practice = blocks.find((b) => b.kind === "practice" && b.topicId === "t2")!;
    expect(practice).toBeDefined();
    expect(relearn.date < practice.date).toBe(true);
    expect(notes.some((n) => n.includes("re-teach") && n.includes("Topic t2"))).toBe(true);
  });

  it("catch-up: equal mastery falls back to low subject confidence", () => {
    const topics = [
      makeTopic("confident", { subjectId: "history" }),
      makeTopic("shaky", { subjectId: "mathematics" }),
    ];
    const mastery = new Map([
      ["confident", { probability: 0.5 }],
      ["shaky", { probability: 0.5 }],
    ]);
    const { blocks } = buildPersonalPlan({
      topics,
      profile: makeProfile({
        goal: "catch-up",
        confidence: { mathematics: 1, history: 3 },
      }),
      mastery,
      startDate: MON,
      makeId: seqIds(),
    });
    expect(learnsOf(blocks).map((b) => b.topicId)).toEqual(["shaky", "confident"]);
  });

  it("exam-prep: weakest-first coverage with a review/test-only taper before the mock", () => {
    const topics = ["t1", "t2", "t3", "t4", "t5", "t6"].map((id) => makeTopic(id));
    const mastery = new Map([
      ["t1", { probability: 0.7 }],
      ["t2", { probability: 0.2 }],
      ["t3", { probability: 0.5 }],
      ["t4", { probability: 0.6 }],
      ["t5", { probability: 0.55 }],
      ["t6", { probability: 0.65 }],
    ]);
    const { blocks, notes } = buildPersonalPlan({
      topics,
      profile: makeProfile({ goal: "exam-prep", targetDate: "2026-12-21", studyDaysPerWeek: 6 }),
      mastery,
      startDate: MON,
      makeId: seqIds(),
    });
    expect(learnsOf(blocks)[0]!.topicId).toBe("t2"); // weakest first
    // Mock-eve is Sunday 2026-12-20; the last 2 study days before it are
    // Friday 18th and Saturday 19th — review/test only.
    for (const date of ["2026-12-18", "2026-12-19"]) {
      const dayBlocks = blocks.filter((b) => b.date === date);
      expect(dayBlocks.length).toBeGreaterThanOrEqual(1);
      expect(dayBlocks.every((b) => b.kind === "review" || b.kind === "test")).toBe(true);
    }
    expect(blocks.some((b) => b.date === "2026-12-20" && b.kind === "test")).toBe(true); // mock
    expect(notes.some((n) => n.includes("taper"))).toBe(true);
  });

  it("get-ahead: unattempted topics first (syllabus order), attempted later", () => {
    const topics = [makeTopic("a"), makeTopic("b"), makeTopic("c"), makeTopic("d")];
    const mastery = new Map([
      ["b", { probability: 0.5 }],
      ["c", { probability: 0.6 }],
    ]);
    const { blocks } = buildPersonalPlan({
      topics,
      profile: makeProfile({ goal: "get-ahead" }),
      mastery,
      startDate: MON,
      makeId: seqIds(),
    });
    expect(learnsOf(blocks).map((b) => b.topicId)).toEqual(["a", "d", "b", "c"]);
  });

  it("prerequisite: strict prereq-depth order within the topic set", () => {
    const topics = [
      makeTopic("deep2", { prereq: ["deep1"] }),
      makeTopic("mid", { prereq: ["root"] }),
      makeTopic("solo"),
      makeTopic("deep1", { prereq: ["root"] }),
      makeTopic("root"),
    ];
    const { blocks } = buildPersonalPlan({
      topics,
      profile: makeProfile({ goal: "prerequisite" }),
      startDate: MON,
      makeId: seqIds(),
    });
    // Depths: solo/root 0, mid/deep1 1, deep2 2 (input order breaks ties).
    expect(learnsOf(blocks).map((b) => b.topicId)).toEqual([
      "solo",
      "root",
      "mid",
      "deep1",
      "deep2",
    ]);
  });

  it("keep-up: syllabus order unchanged (and the default when goal is omitted)", () => {
    const topics = [makeTopic("first"), makeTopic("second"), makeTopic("third")];
    const explicit = buildPersonalPlan({
      topics,
      profile: makeProfile({ goal: "keep-up" }),
      startDate: MON,
      makeId: seqIds(),
    });
    expect(learnsOf(explicit.blocks).map((b) => b.topicId)).toEqual([
      "first",
      "second",
      "third",
    ]);

    const profile = makeProfile();
    delete profile.goal;
    const defaulted = buildPersonalPlan({
      topics,
      profile,
      startDate: MON,
      makeId: seqIds(),
    });
    expect(learnsOf(defaulted.blocks).map((b) => b.topicId)).toEqual([
      "first",
      "second",
      "third",
    ]);
  });
});

describe("buildPersonalPlan — prerequisites, weakTopics, confidence, mastery (C3 §4–7)", () => {
  it("never schedules a learn before its in-set prereq's learn, even when weakTopics pulls it earlier", () => {
    const topics = [
      makeTopic("base", { title: "Number Basics" }),
      makeTopic("target", { title: "Graphs", keywords: ["graphs"], prereq: ["base"] }),
      makeTopic("other", { title: "Shapes" }),
    ];
    const { blocks } = buildPersonalPlan({
      topics,
      profile: makeProfile({ goal: "keep-up", weakTopics: "graphs" }),
      startDate: MON,
      makeId: seqIds(),
    });
    const order = learnsOf(blocks).map((b) => b.topicId);
    // Weak pull lifts target above other, but base must still learn first.
    expect(order).toEqual(["base", "target", "other"]);
    expect(order.indexOf("base")).toBeLessThan(order.indexOf("target"));
  });

  it("confidence 1: learn blocks are titled 'Learn + Explore — …' with guaranteed next-study-day practice", () => {
    const topics = [makeTopic("t1"), makeTopic("t2")];
    const { blocks, notes } = buildPersonalPlan({
      topics,
      profile: makeProfile({ confidence: { mathematics: 1 } }),
      startDate: MON,
      makeId: seqIds(),
    });
    const learn = blocks.find((b) => b.kind === "learn" && b.topicId === "t1")!;
    expect(learn.title).toBe("Learn + Explore — Topic t1");
    const practice = blocks.find((b) => b.kind === "practice" && b.topicId === "t1")!;
    expect(practice.date).toBe("2026-12-15"); // next study day after Monday
    expect(notes.some((n) => n.includes("Confidence 1"))).toBe(true);
  });

  it("confidence 3 + mastery >= 0.8 (and any mastered topic) gets no learn block", () => {
    const topics = [
      makeTopic("t1"), // mathematics, confidence 3, mastered
      makeTopic("t2", { subjectId: "science" }), // confidence 2, mastered
      makeTopic("t3"), // still needs learning
    ];
    const mastery = new Map([
      ["t1", { probability: 0.85 }],
      ["t2", { probability: 0.95 }],
      ["t3", { probability: 0.5 }],
    ]);
    const { blocks, notes } = buildPersonalPlan({
      topics,
      profile: makeProfile({ confidence: { mathematics: 3, science: 2 } }),
      mastery,
      startDate: MON,
      makeId: seqIds(),
    });
    expect(blocks.some((b) => b.kind === "learn" && b.topicId === "t1")).toBe(false);
    expect(blocks.some((b) => b.kind === "learn" && b.topicId === "t2")).toBe(false);
    expect(blocks.some((b) => b.kind === "learn" && b.topicId === "t3")).toBe(true);
    expect(notes.some((n) => n.includes("Confidence 3"))).toBe(true);
    expect(notes.some((n) => n.includes("Mastered topics"))).toBe(true);
  });

  it("weakTopics: case-insensitive phrase match pulls topics earlier and names them in notes", () => {
    const topics = [
      makeTopic("fractions", { title: "Fractions", keywords: ["fractions"] }),
      makeTopic("graphs", { title: "Graphs", keywords: ["graphs"], unit: "Data" }),
      makeTopic("shapes", { title: "Shapes", keywords: ["shapes"] }),
    ];
    const { blocks, notes } = buildPersonalPlan({
      topics,
      profile: makeProfile({ goal: "keep-up", weakTopics: "GRAPHS" }),
      startDate: MON,
      makeId: seqIds(),
    });
    expect(learnsOf(blocks).map((b) => b.topicId)).toEqual(["graphs", "fractions", "shapes"]);
    const weakNote = notes.find((n) => n.includes("Weak topics pulled earlier"));
    expect(weakNote).toBeDefined();
    expect(weakNote).toContain("Graphs");
  });
});

describe("buildPersonalPlan — spaced reviews (legacy offsets shifted to study days)", () => {
  it("schedules reviews after practice, shifted off non-study days", () => {
    const { blocks } = buildPersonalPlan({
      topics: [makeTopic("t1"), makeTopic("t2"), makeTopic("t3"), makeTopic("t4")],
      profile: makeProfile({ studyDaysPerWeek: 3 }),
      startDate: MON, // learn t1 Mon 14th, practice Wed 16th
      makeId: seqIds(),
    });
    const practice = blocks.find((b) => b.kind === "practice" && b.topicId === "t1")!;
    expect(practice.date).toBe("2026-12-16");
    // Legacy +3d = Sat 19th (off-day at 3/week) shifts to Mon 21st.
    expect(
      blocks.some((b) => b.kind === "review" && b.topicId === "t1" && b.date === "2026-12-21"),
    ).toBe(true);
    for (const b of blocks.filter((x) => x.kind === "review")) {
      expect([0, 2, 4]).toContain(diffDays(b.date, MON) % 7);
    }
  });
});

describe("buildPersonalPlan — empty topics and determinism (C3 §8)", () => {
  it("empty topics -> no blocks, one explanatory note, never throws", () => {
    let result: ReturnType<typeof buildPersonalPlan> | undefined;
    expect(() => {
      result = buildPersonalPlan({
        topics: [],
        profile: makeProfile(),
        startDate: MON,
        makeId: seqIds(),
      });
    }).not.toThrow();
    expect(result!.blocks).toEqual([]);
    expect(result!.notes).toHaveLength(1);
    expect(result!.notes[0]).toMatch(/no topics/i);
  });

  it("is deterministic: same input + same makeId sequence -> identical blocks and notes", () => {
    const topics = [
      makeTopic("base"),
      makeTopic("graphs", { title: "Graphs", keywords: ["graphs"], prereq: ["base"] }),
      makeTopic("fractions", { title: "Fractions" }),
    ];
    const input = {
      topics,
      profile: makeProfile({
        goal: "catch-up",
        studyDaysPerWeek: 5,
        confidence: { mathematics: 1 },
        weakTopics: "graphs",
        targetDate: "2026-12-28",
      }),
      mastery: new Map([
        ["base", { probability: 0.45 }],
        ["fractions", { probability: 0.3 }],
      ]),
      startDate: MON,
    };
    const first = buildPersonalPlan({ ...input, makeId: seqIds() });
    const second = buildPersonalPlan({ ...input, makeId: seqIds() });
    expect(second).toEqual(first);
    expect(second.blocks.map((b) => [b.date, b.title, b.kind])).toEqual(
      first.blocks.map((b) => [b.date, b.title, b.kind]),
    );
    // Input order is not mutated.
    expect(topics.map((t) => t.id)).toEqual(["base", "graphs", "fractions"]);
  });
});
