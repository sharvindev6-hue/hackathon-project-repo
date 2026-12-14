import { describe, expect, it } from "vitest";
import { sanitizePersisted } from "../store";

// Regression tests for the persistence sanitizer (src/store.ts:
// sanitizePersisted). Placement + seenLessons sanitization is already covered
// in insights.test.ts and intentionally NOT duplicated here; these cases
// focus on cards / progress counters / attempts edges.

type Raw = Record<string, unknown>;

const progress = (over: Raw = {}): Raw => ({
  xp: 10,
  totalReviews: 3,
  quizAnswered: 4,
  quizCorrect: 2,
  focusMinutes: 30,
  studyDates: [],
  topicsMastered: [],
  ...over,
});

const card = (over: Raw = {}): Raw => ({
  id: "c1",
  subjectId: "mathematics",
  topicId: "t1",
  front: "Front?",
  back: "Back",
  ease: 2.5,
  interval: 0,
  repetitions: 0,
  lapses: 0,
  dueDate: null,
  state: "new",
  tags: [],
  ...over,
});

const attempt = (over: Raw = {}): Raw => ({
  id: "a1",
  questionId: "q1",
  topicId: "t1",
  subjectId: "mathematics",
  correct: true,
  answeredAt: "2026-01-01T00:00:00.000Z",
  ...over,
});

const make = (over: Raw = {}): Raw => ({
  version: 1,
  profile: {
    name: "Test",
    level: "Core",
    grade: 9,
    dailyGoalMinutes: 20,
    eli5: false,
    onboarded: true,
  },
  progress: progress(),
  cards: [],
  attempts: [],
  plan: [],
  tutorMessages: [],
  tutorPendingQuiz: null,
  ...over,
});

describe("sanitizePersisted schema guard", () => {
  it("throws on non-objects and schema mismatches", () => {
    for (const bad of [null, undefined, "junk", 42, []]) {
      expect(() => sanitizePersisted(bad), String(bad)).toThrow();
    }
    expect(() => sanitizePersisted(make({ version: 2 }))).toThrow();
    expect(() => sanitizePersisted(make({ version: undefined }))).toThrow();
    expect(() => sanitizePersisted(make({ cards: "nope" }))).toThrow();
    expect(() => sanitizePersisted(make({ profile: null }))).toThrow();
    expect(() => sanitizePersisted(make({ profile: "x" }))).toThrow();
  });
});

describe("sanitizePersisted cards", () => {
  it("drops corrupt cards and keeps the valid ones", () => {
    const clean = sanitizePersisted(
      make({
        cards: [
          null,
          "x",
          42,
          {},
          card({ id: 7 }),
          card({ id: "no-front", front: 5 }),
          card({ id: "no-back", back: undefined }),
          card({ id: "good" }),
        ],
      }),
    );
    expect(clean.cards.map((c) => c.id)).toEqual(["good"]);
  });

  it("clamps ease into [1.3, 2.8] with a 2.5 fallback", () => {
    const clean = sanitizePersisted(
      make({
        cards: [
          card({ id: "low", ease: 0.5 }),
          card({ id: "high", ease: 99 }),
          card({ id: "junk", ease: "high" }),
          card({ id: "missing", ease: undefined }),
          card({ id: "inf", ease: Infinity }),
          card({ id: "str", ease: "2.0" }),
        ],
      }),
    );
    expect(clean.cards.map((c) => c.ease)).toEqual([1.3, 2.8, 2.5, 2.5, 2.5, 2]);
  });

  it("clamps interval to [0, 365] and rounds it; repetitions/lapses floor at 0", () => {
    const clean = sanitizePersisted(
      make({
        cards: [
          card({ id: "neg", interval: -10, repetitions: -3, lapses: 2.9 }),
          card({ id: "big", interval: 9999, repetitions: 3.9, lapses: "x" }),
          card({ id: "round", interval: 6.6 }),
        ],
      }),
    );
    expect(clean.cards[0]).toMatchObject({ interval: 0, repetitions: 0, lapses: 2 });
    expect(clean.cards[1]).toMatchObject({ interval: 365, repetitions: 3, lapses: 0 });
    expect(clean.cards[2]?.interval).toBe(7);
  });

  it("repairs card metadata: bad dueDate/state default, non-string fields cleaned", () => {
    const clean = sanitizePersisted(
      make({
        cards: [
          card({
            id: "bad-meta",
            dueDate: "2024-13-40",
            state: "bogus",
            subjectId: 7,
            topicId: null,
            hint: 42,
            tags: ["a", 1, "b"],
            lastReviewedAt: 5,
          }),
          card({ id: "ok-meta", dueDate: "2025-01-15", state: "review", hint: "nudge" }),
        ],
      }),
    );
    const [bad, ok] = clean.cards;
    expect(bad?.dueDate).toBeNull();
    expect(bad?.state).toBe("new");
    expect(bad?.subjectId).toBe("");
    expect(bad?.topicId).toBe("");
    expect(bad?.hint).toBeUndefined();
    expect(bad?.tags).toEqual(["a", "b"]);
    expect(bad?.lastReviewedAt).toBeNull();
    expect(ok?.dueDate).toBe("2025-01-15");
    expect(ok?.state).toBe("review");
    expect(ok?.hint).toBe("nudge");
  });
});

describe("sanitizePersisted progress", () => {
  it("clamps negative/non-numeric counters to 0 and floors fractions", () => {
    const clean = sanitizePersisted(
      make({
        progress: progress({
          xp: -50,
          totalReviews: 3.9,
          quizAnswered: "many",
          quizCorrect: -1,
          focusMinutes: 12.8,
        }),
      }),
    );
    expect(clean.progress.xp).toBe(0);
    expect(clean.progress.totalReviews).toBe(3);
    expect(clean.progress.quizAnswered).toBe(0);
    expect(clean.progress.quizCorrect).toBe(0);
    expect(clean.progress.focusMinutes).toBe(12);
    // Upper bound: xp is capped at 1e9.
    expect(
      sanitizePersisted(make({ progress: progress({ xp: 2e9 }) })).progress.xp,
    ).toBe(1e9);
  });

  it("filters invalid studyDates, dedupes and sorts them", () => {
    const clean = sanitizePersisted(
      make({
        progress: progress({
          studyDates: [
            "2024-03-01",
            "2024-01-15",
            "2024-03-01",
            "bad",
            "2024-02-30",
            42,
            null,
          ],
        }),
      }),
    );
    expect(clean.progress.studyDates).toEqual(["2024-01-15", "2024-03-01"]);
  });

  it("keeps only string topicsMastered entries", () => {
    // NOTE: unlike studyDates/seenLessons, sanitizePersisted currently does
    // NOT dedupe topicsMastered (src/store.ts `topicsMastered: strArr(...)`),
    // it only filters to strings. These assertions therefore pin the
    // string-filtering contract without pinning duplicate behaviour, so they
    // stay green if/when a dedupe fix lands in store.ts (out of scope here).
    const clean = sanitizePersisted(
      make({
        progress: progress({
          topicsMastered: ["math", 42, null, "science", {}, "math"],
        }),
      }),
    );
    expect(clean.progress.topicsMastered.every((t) => typeof t === "string")).toBe(true);
    expect(new Set(clean.progress.topicsMastered)).toEqual(new Set(["math", "science"]));
    // Non-array input degrades to an empty list rather than throwing.
    expect(
      sanitizePersisted(make({ progress: progress({ topicsMastered: "math" }) }))
        .progress.topicsMastered,
    ).toEqual([]);
  });
});

describe("sanitizePersisted attempts", () => {
  it("drops malformed attempts and keeps the valid ones", () => {
    const clean = sanitizePersisted(
      make({
        attempts: [
          null,
          "x",
          {},
          attempt({ questionId: 1 }),
          attempt({ id: "no-topic", topicId: undefined }),
          attempt({ id: "good" }),
        ],
      }),
    );
    expect(clean.attempts.map((a) => a.id)).toEqual(["good"]);
  });

  it("coerces attempt fields strictly (only literal true is correct)", () => {
    const clean = sanitizePersisted(
      make({
        attempts: [
          attempt({ id: 9, subjectId: 9, correct: "yes", answeredAt: 5 }),
          attempt({ id: "a2", correct: true }),
        ],
      }),
    );
    const [first, second] = clean.attempts;
    expect(first?.correct).toBe(false);
    expect(first?.subjectId).toBe("");
    expect(typeof first?.id).toBe("string");
    expect(first?.id.length).toBeGreaterThan(0);
    expect(typeof first?.answeredAt).toBe("string");
    expect(Number.isNaN(Date.parse(first?.answeredAt ?? ""))).toBe(false);
    expect(second?.correct).toBe(true);
  });

  it("caps attempts at the most recent 2000", () => {
    const many = Array.from({ length: 2005 }, (_, i) =>
      attempt({ id: `a${i}`, questionId: `q${i}` }),
    );
    const clean = sanitizePersisted(make({ attempts: many }));
    expect(clean.attempts).toHaveLength(2000);
    expect(clean.attempts[0]?.id).toBe("a5");
    expect(clean.attempts[clean.attempts.length - 1]?.id).toBe("a2004");
  });
});

describe("sanitizePersisted per-user setup profile", () => {
  const withProfile = (over: Raw) =>
    sanitizePersisted(make({ profile: { name: "Test", level: "Core", grade: 10, dailyGoalMinutes: 20, eli5: false, onboarded: true, ...over } })).profile;

  it("defaults a legacy profile (no setup fields) without breaking old saves", () => {
    const p = withProfile({});
    expect(p.province).toBe("ON");
    expect(p.studyDaysPerWeek).toBe(5);
    expect(p.targetDate).toBeNull();
    expect(p.focusedCourses).toBeUndefined();
    expect(p.goal).toBeUndefined();
  });

  it("keeps a valid Grade 10 MPM2D-only setup", () => {
    const course = "MPM2D - Principles of Mathematics Grade 10 (Academic)";
    const p = withProfile({
      province: "BC", focusedSubjects: ["mathematics"], focusedCourses: [course],
      mathCourse: course, goal: "exam-prep", targetDate: "2026-06-20",
      studyDaysPerWeek: 4, confidence: { mathematics: 2 }, weakTopics: "factoring",
      helpStyle: "eli5",
    });
    expect(p.province).toBe("BC");
    expect(p.focusedCourses).toEqual([course]);
    expect(p.mathCourse).toBe(course);
    expect(p.goal).toBe("exam-prep");
    expect(p.targetDate).toBe("2026-06-20");
    expect(p.confidence).toEqual({ mathematics: 2 });
    expect(p.helpStyle).toBe("eli5");
  });

  it("drops invalid setup values instead of trusting them", () => {
    const p = withProfile({
      province: "XX", focusedSubjects: ["mathematics", "nonsense"], focusedCourses: ["", 7],
      goal: "procrastinate", targetDate: "next Friday", studyDaysPerWeek: 99,
      confidence: { mathematics: 9, fake: 2 }, helpStyle: "answers",
    });
    expect(p.province).toBe("ON");
    expect(p.focusedSubjects).toEqual(["mathematics"]);
    expect(p.focusedCourses).toBeUndefined();
    expect(p.goal).toBeUndefined();
    expect(p.targetDate).toBeNull();
    expect(p.studyDaysPerWeek).toBe(7);
    expect(p.confidence).toBeUndefined();
    expect(p.helpStyle).toBeUndefined();
  });
});

describe("sanitizePersisted learner model (adaptive background)", () => {
  it("rebuilds the learner model from attempts when absent (pre-model saves migrate)", () => {
    const data = sanitizePersisted(make({
      attempts: [
        attempt({ id: "a1", correct: true, difficulty: 3 }),
        attempt({ id: "a2", correct: true, difficulty: 3, answeredAt: "2026-01-02T00:00:00.000Z" }),
        attempt({ id: "a3", correct: false, difficulty: 1, answeredAt: "2026-01-03T00:00:00.000Z" }),
      ],
    }));
    const skill = data.learnerModel.skills["t1"];
    expect(skill).toBeDefined();
    expect(skill!.seen).toBe(3);
    expect(skill!.byDifficulty["3"]?.correct).toBe(2);
    expect(data.learnerModel.totalAttempts).toBe(3);
  });

  it("keeps a valid persisted learner model and preserves attempt difficulty/latency snapshots", () => {
    const data = sanitizePersisted(make({
      attempts: [attempt({ difficulty: 2, latencyMs: 1500 })],
    }));
    expect(data.attempts[0]!.difficulty).toBe(2);
    expect(data.attempts[0]!.latencyMs).toBe(1500);
    // legacy attempt without snapshots stays valid (difficulty rebuilt from bank/default)
    const legacy = sanitizePersisted(make({ attempts: [attempt()] }));
    expect(legacy.attempts[0]!.difficulty).toBeUndefined();
    expect(legacy.learnerModel.skills["t1"]!.seen).toBe(1);
  });

  it("falls back to rebuild when the persisted learner model is corrupt", () => {
    const data = sanitizePersisted(make({
      learnerModel: { version: 99, skills: "garbage" },
      attempts: [attempt({ correct: false })],
    }));
    expect(data.learnerModel.version).toBe(1);
    expect(data.learnerModel.skills["t1"]!.seen).toBe(1);
    expect(data.learnerModel.skills["t1"]!.correct).toBe(0);
  });
});
