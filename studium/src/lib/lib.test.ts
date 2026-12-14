import { describe, expect, it } from "vitest";
import {
  QUESTIONS,
  SEED_CARDS,
  SUBJECTS,
  TOPICS,
  questionsForTopic,
  searchTopics,
  topicById,
} from "../data/curriculum";
import {
  addDays,
  diffDays,
  formatDate,
  lastNDays,
  mondayOf,
  toDateOnly,
  todayDateOnly,
} from "./dates";
import { evaluateExpression, extractExpression, solveLinearEquation } from "./mathEval";
import { GRADE_Q, previewIntervalDays, previewLabel, reviewCard } from "./sm2";
import {
  classifyIntent,
  gradeAnswer,
  replyOffline,
  summarizeText,
} from "./tutor";
import type { StudyCard } from "../types";

type CardSlice = Pick<StudyCard, "ease" | "interval" | "repetitions" | "lapses" | "state">;

const newCard: CardSlice = {
  ease: 2.5,
  interval: 0,
  repetitions: 0,
  lapses: 0,
  state: "new",
};

// ---------------------------------------------------------------------------
// dates
// ---------------------------------------------------------------------------

describe("dates", () => {
  it("formats local dates zero-padded", () => {
    expect(toDateOnly(new Date(2024, 0, 5, 23, 59))).toBe("2024-01-05");
    expect(todayDateOnly()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("addDays crosses month and year boundaries", () => {
    expect(addDays("2024-01-31", 1)).toBe("2024-02-01");
    expect(addDays("2023-12-31", 1)).toBe("2024-01-01");
    expect(addDays("2024-03-01", -1)).toBe("2024-02-29"); // 2024 is a leap year
    expect(addDays("2024-01-15", 0)).toBe("2024-01-15");
  });

  it("diffDays counts calendar days", () => {
    expect(diffDays("2024-01-10", "2024-01-01")).toBe(9);
    expect(diffDays("2024-01-01", "2024-01-10")).toBe(-9);
    expect(diffDays("2025-01-01", "2024-01-01")).toBe(366);
    expect(diffDays("2024-04-01", "2024-03-30")).toBe(2);
  });

  it("formatDate looks like 'Fri 12 Jan'", () => {
    expect(formatDate("2024-01-12")).toBe("Fri 12 Jan");
  });

  it("mondayOf returns the Monday of the week", () => {
    expect(mondayOf("2024-01-12")).toBe("2024-01-08"); // Friday -> Monday
    expect(mondayOf("2024-01-08")).toBe("2024-01-08"); // already Monday
    expect(mondayOf("2024-01-14")).toBe("2024-01-08"); // Sunday -> previous Monday
  });

  it("lastNDays is ascending and inclusive", () => {
    expect(lastNDays(3, "2024-01-03")).toEqual(["2024-01-01", "2024-01-02", "2024-01-03"]);
    expect(lastNDays(0, "2024-01-03")).toEqual([]);
    const days = lastNDays(7, "2024-02-02");
    expect(days).toHaveLength(7);
    expect(days[0]).toBe("2024-01-27");
    expect(days[6]).toBe("2024-02-02");
  });
});

// ---------------------------------------------------------------------------
// SM-2
// ---------------------------------------------------------------------------

describe("sm2", () => {
  it("maps grades to SM-2 qualities", () => {
    expect(GRADE_Q).toEqual({ again: 0, hard: 3, good: 4, easy: 5 });
  });

  it("new card graded Good gives intervals 1, 6, 15, 38 at ease 2.5", () => {
    let card: CardSlice = { ...newCard };
    const intervals: number[] = [];
    for (let i = 0; i < 4; i++) {
      const r = reviewCard(card, "good", "2024-01-01");
      intervals.push(r.interval);
      expect(r.ease).toBeCloseTo(2.5, 10);
      expect(r.state).toBe("review");
      card = r;
    }
    expect(intervals).toEqual([1, 6, 15, 38]);
  });

  it("new card graded Easy gives interval 1 and ease 2.6", () => {
    const r = reviewCard({ ...newCard }, "easy", "2024-01-01");
    expect(r.interval).toBe(1);
    expect(r.ease).toBeCloseTo(2.6, 10);
    expect(r.dueDate).toBe("2024-01-02");
  });

  it("a lapse on a mature card resets repetitions and counts a lapse", () => {
    const mature: CardSlice = {
      ease: 2.5,
      interval: 38,
      repetitions: 4,
      lapses: 0,
      state: "review",
    };
    const r = reviewCard(mature, "again", "2024-01-10");
    expect(r.repetitions).toBe(0);
    expect(r.lapses).toBe(1);
    expect(r.interval).toBe(1);
    expect(r.state).toBe("learning");
    expect(r.ease).toBeCloseTo(2.3, 10); // gentle lapse penalty: 2.5 - 0.2 (not SM-2's -0.8 crater)
    expect(r.dueDate).toBe("2024-01-11");
  });

  it("again on a brand-new card does not count a lapse", () => {
    const r = reviewCard({ ...newCard }, "again", "2024-01-10");
    expect(r.lapses).toBe(0);
    expect(r.repetitions).toBe(0);
    expect(r.state).toBe("learning");
  });

  it("hard on a mature card uses the OLD ease x0.9 for the interval, then lowers ease", () => {
    const mature: CardSlice = {
      ease: 2.5,
      interval: 20,
      repetitions: 3,
      lapses: 0,
      state: "review",
    };
    const r = reviewCard(mature, "hard", "2024-01-01");
    expect(r.interval).toBe(45); // round(20 * 2.5 * 0.9) with the old ease: Hard is visibly shorter than Good
    expect(r.ease).toBeCloseTo(2.36, 10); // 2.5 - 0.14
    expect(r.repetitions).toBe(4);
  });

  it("clamps ease into [1.3, 2.8] and caps intervals at 365", () => {
    const low: CardSlice = { ease: 1.3, interval: 10, repetitions: 5, lapses: 0, state: "review" };
    expect(reviewCard(low, "again", "2024-01-01").ease).toBe(1.3);
    const high: CardSlice = { ease: 2.8, interval: 300, repetitions: 5, lapses: 0, state: "review" };
    const r = reviewCard(high, "easy", "2024-01-01");
    expect(r.ease).toBe(2.8);
    expect(r.interval).toBe(365);
  });

  it("previews intervals and labels without mutating the card", () => {
    const card: CardSlice = { ease: 2.5, interval: 15, repetitions: 2, lapses: 0, state: "review" };
    const snapshot = { ...card };
    expect(previewIntervalDays(card, "again")).toBe(0);
    expect(previewLabel(card, "again")).toBe("1d");
    expect(previewIntervalDays(card, "good")).toBe(38);
    expect(previewLabel(card, "good")).toBe("38d");
    expect(previewIntervalDays({ ...newCard }, "good")).toBe(1);
    expect(previewLabel({ ...newCard }, "good")).toBe("1d");
    const yearly: CardSlice = { ease: 2.5, interval: 300, repetitions: 5, lapses: 0, state: "review" };
    expect(previewLabel(yearly, "good")).toBe("1y");
    expect(card).toEqual(snapshot);
  });
});

// ---------------------------------------------------------------------------
// mathEval
// ---------------------------------------------------------------------------

describe("mathEval.evaluateExpression", () => {
  it("evaluates brackets before other operations", () => {
    const r = evaluateExpression("12*(3+4)-5");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toBe(79);
      expect(r.steps).toContain("3 + 4 = 7");
      expect(r.normalized).toContain("*");
    }
  });

  it("respects precedence and is right-associative for ^", () => {
    const prec = evaluateExpression("2+3*4");
    expect(prec.ok && prec.value).toBe(14);
    if (prec.ok) expect(prec.steps[0]).toBe("3 * 4 = 12");
    const pow = evaluateExpression("2^3^2");
    expect(pow.ok && pow.value).toBe(512);
  });

  it("handles unary minus, decimals and modulo", () => {
    expect(evaluateExpression("-3+5")).toMatchObject({ ok: true, value: 2 });
    expect(evaluateExpression("2*-3")).toMatchObject({ ok: true, value: -6 });
    expect(evaluateExpression("10%3")).toMatchObject({ ok: true, value: 1 });
    expect(evaluateExpression("1.5+2.25")).toMatchObject({ ok: true, value: 3.75 });
  });

  it("normalizes × and ÷ symbols", () => {
    const mul = evaluateExpression("6×7");
    expect(mul.ok && mul.value).toBe(42);
    if (mul.ok) expect(mul.normalized).toBe("6 * 7");
    expect(evaluateExpression("8÷2")).toMatchObject({ ok: true, value: 4 });
  });

  it("supports pi, e, tau and one-argument functions", () => {
    const pi = evaluateExpression("pi");
    expect(pi.ok && pi.value).toBeCloseTo(Math.PI, 10);
    expect(evaluateExpression("tau")).toMatchObject({ ok: true, value: Math.PI * 2 });
    expect(evaluateExpression("sqrt(16)")).toMatchObject({ ok: true, value: 4 });
    expect(evaluateExpression("abs(-5)")).toMatchObject({ ok: true, value: 5 });
    expect(evaluateExpression("round(2.6)")).toMatchObject({ ok: true, value: 3 });
  });

  it("rejects code injection and other unsafe input", () => {
    for (const bad of ["alert(1)", "x=1;2", "__proto__", "'1+1'", "1,000+1", "constructor", "2+", "sqrt(-1)"]) {
      const r = evaluateExpression(bad);
      expect(r.ok, bad).toBe(false);
    }
  });

  it("reports division and modulo by zero", () => {
    const div = evaluateExpression("1/0");
    expect(div.ok).toBe(false);
    if (!div.ok) expect(div.error).toMatch(/division by zero/i);
    const mod = evaluateExpression("5%0");
    expect(mod.ok).toBe(false);
    if (!mod.ok) expect(mod.error).toMatch(/division by zero/i);
  });

  it("enforces length, token and depth limits", () => {
    expect(evaluateExpression("1+".repeat(70)).ok).toBe(false);
    expect(evaluateExpression(`${"(".repeat(30)}1${")".repeat(30)}`).ok).toBe(false);
    expect(evaluateExpression("").ok).toBe(false);
  });
});

describe("mathEval.extractExpression", () => {
  it("strips question phrases and returns the maths substring", () => {
    expect(extractExpression("What is 12 * (3 + 4)?")).toBe("12 * (3 + 4)");
    expect(extractExpression("Can you calculate 45 + 67 for me?")).toBe("45 + 67");
    expect(extractExpression("calculate: 8*9")).toBe("8*9");
    expect(extractExpression("What is 15% of 240?")).toBe("((15 / 100) * 240)");
  });

  it("returns null when there is no expression", () => {
    expect(extractExpression("explain photosynthesis")).toBeNull();
    expect(extractExpression("what is photosynthesis?")).toBeNull();
    expect(extractExpression("solve 3x + 5 = 20")).toBeNull();
    expect(extractExpression("")).toBeNull();
  });
});

describe("mathEval.solveLinearEquation", () => {
  it("solves ax + b = c with Socratic steps", () => {
    const r = solveLinearEquation("3x + 5 = 20");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.solution).toBe(5);
      expect(r.variable).toBe("x");
      expect(r.steps[0]).toBe("Subtract 5 from both sides: 3x = 15");
      expect(r.steps[1]).toBe("Divide both sides by 3: x = 5");
    }
  });

  it("solves ax = c, x + b = c and ax - b = c with other variables", () => {
    expect(solveLinearEquation("2x=10")).toMatchObject({ ok: true, solution: 5 });
    expect(solveLinearEquation("x + 7 = 12")).toMatchObject({ ok: true, solution: 5 });
    const r = solveLinearEquation("3y - 2 = 7");
    expect(r.ok && r.solution).toBe(3);
    if (r.ok) {
      expect(r.variable).toBe("y");
      expect(r.steps[0]).toBe("Add 2 to both sides: 3y = 9");
    }
  });

  it("rejects unsupported or invalid equations", () => {
    expect(solveLinearEquation("2(x+1)=10").ok).toBe(false);
    expect(solveLinearEquation("3e + 5 = 20").ok).toBe(false); // e is a constant, not a variable
    expect(solveLinearEquation("hello").ok).toBe(false);
    expect(solveLinearEquation("x + y = 5").ok).toBe(false);
    expect(solveLinearEquation("5 = 5").ok).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// curriculum data contract
// ---------------------------------------------------------------------------

describe("curriculum", () => {
  it("has 6 subjects and the full Ontario Grades 7-12 library (231 topics)", () => {
    expect(SUBJECTS).toHaveLength(6);
    // 24 starter topics (mapped to Ontario grades) + 144 core syllabus entries
    // (Grades 7-12 × 6 subjects × 4 topics) + 16 pathway electives (BIO3U/SCH3U/MDM4U/MCV4U) + 31 math-pathway topics.
    expect(TOPICS).toHaveLength(231);
    for (const subject of SUBJECTS) {
      expect(subject.topics.length).toBeGreaterThanOrEqual(24);
      for (const topicId of subject.topics) {
        expect(topicById(topicId)?.subjectId).toBe(subject.id);
      }
    }
  });

  it("every topic has teaching content", () => {
    for (const topic of TOPICS) {
      expect(topic.definition.length).toBeGreaterThan(40);
      expect(topic.eli5.length).toBeGreaterThan(40);
      expect(topic.steps.length).toBeGreaterThanOrEqual(3);
      expect(topic.steps.length).toBeLessThanOrEqual(5);
      expect(topic.example.length).toBeGreaterThan(10);
      expect(topic.aliases.length).toBeGreaterThanOrEqual(3);
      expect(topic.keywords.length).toBeGreaterThanOrEqual(5);
      expect(topic.practice.q.length).toBeGreaterThan(0);
      expect(topic.practice.a.length).toBeGreaterThan(0);
    }
  });

  it("has at least 3 valid questions per topic and 2 seed cards per topic", () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(717);
    for (const topic of TOPICS) {
      expect(questionsForTopic(topic.id).length).toBeGreaterThanOrEqual(3);
      expect(SEED_CARDS.filter((c) => c.topicId === topic.id)).toHaveLength(2);
    }
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(q.explanation.length).toBeGreaterThan(0);
      expect([1, 2, 3]).toContain(q.difficulty);
      if (q.type === "mcq") {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
      } else {
        expect(q.answer).toMatch(/^-?\d+(\.\d+)?$/);
      }
    }
  });

  it("subjects have distinct colours and seed cards are complete", () => {
    expect(new Set(SUBJECTS.map((s) => s.color)).size).toBe(SUBJECTS.length);
    for (const s of SUBJECTS) {
      expect(s.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(s.tint).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
    for (const c of SEED_CARDS) {
      expect(topicById(c.topicId)?.subjectId).toBe(c.subjectId);
      expect(c.front.length).toBeGreaterThan(0);
      expect(c.back.length).toBeGreaterThan(0);
      expect(c.hint.length).toBeGreaterThan(0);
    }
  });

  it("searchTopics finds topics and ignores stopword-only queries", () => {
    expect(searchTopics("explain photosynthesis")[0]?.title).toContain("Photosynthesis");
    expect(searchTopics("pythagoras hypotenuse")[0]?.id).toBe("math-geometry-pythagoras");
    expect(searchTopics("what is the")).toEqual([]);
    expect(searchTopics("zzzqqq unknownword")).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// tutor
// ---------------------------------------------------------------------------

describe("tutor.classifyIntent", () => {
  it("classifies greetings, quiz, define, explain, math and fallback", () => {
    expect(classifyIntent("hi")).toBe("greeting");
    expect(classifyIntent("hello there friend")).toBe("greeting");
    expect(classifyIntent("quiz me on science")).toBe("quiz");
    expect(classifyIntent("test me please")).toBe("quiz");
    expect(classifyIntent("what is photosynthesis?")).toBe("define");
    expect(classifyIntent("define fraction")).toBe("define");
    expect(classifyIntent("explain photosynthesis")).toBe("explain");
    expect(classifyIntent("how do plants make food?")).toBe("explain");
    expect(classifyIntent("why is the sky blue?")).toBe("explain");
    expect(classifyIntent("what is 2 + 2?")).toBe("math");
    expect(classifyIntent("solve 3x + 5 = 20")).toBe("math");
    expect(classifyIntent("tell me something interesting")).toBe("fallback");
  });

  it("classifies long multi-sentence text as fallback (essays are graded as writing, not auto-summarized)", () => {
    const long = Array.from({ length: 5 }, (_, i) => `Sentence number ${i} has enough words to count properly here.`).join(" ");
    expect(long.length).toBeGreaterThan(300 - 200); // sanity, padded below
    const text = `${long} ${"Extra detail follows here for length and context. ".repeat(6)}`;
    expect(text.length).toBeGreaterThan(300);
    expect(classifyIntent(text)).toBe("fallback");
    expect(classifyIntent("please summarize this paragraph")).toBe("summarize");
  });
});

describe("tutor.summarizeText", () => {
  it("returns a subset of sentences in original order", () => {
    const sentences = [
      "Photosynthesis is how plants make food using sunlight.",
      "The weather today is sunny and warm in the valley.",
      "Chlorophyll in the leaves absorbs light energy from the sun.",
      "Carbon dioxide enters the leaf through tiny openings called stomata.",
      "Trees also need water, which roots absorb from the soil below.",
      "The glucose produced stores energy for the plant to grow.",
      "Oxygen is released into the air as a by-product of photosynthesis.",
      "Rain fell over the hills last night and flooded the road.",
    ];
    const summary = summarizeText(sentences.join(" "));
    const picked = summary.match(/[^.!?]+(?:[.!?]+|$)/g)?.map((s) => s.trim()) ?? [];
    expect(picked.length).toBeGreaterThanOrEqual(3);
    expect(picked.length).toBeLessThanOrEqual(5);
    let lastIndex = -1;
    for (const sentence of picked) {
      const idx = sentences.indexOf(sentence);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeGreaterThan(lastIndex);
      lastIndex = idx;
    }
  });

  it("refuses text that is too short", () => {
    expect(summarizeText("Only one sentence here.")).toContain("too short");
    expect(summarizeText("")).toContain("too short");
  });
});

describe("tutor.gradeAnswer", () => {
  it("accepts exact, contained, mostly-matching and numeric answers", () => {
    expect(gradeAnswer("5.0", "5")).toBe(true);
    expect(gradeAnswer("20", "20.0")).toBe(true);
    expect(gradeAnswer("the Nile river", "The Nile")).toBe(true);
    expect(gradeAnswer("chloroplasts absorb sunlight", "Chloroplasts absorb light")).toBe(true);
    expect(gradeAnswer("Joules.", "joules")).toBe(true);
  });

  it("rejects wrong answers", () => {
    expect(gradeAnswer("6", "5")).toBe(false);
    expect(gradeAnswer("Paris", "London")).toBe(false);
    expect(gradeAnswer("cats and dogs", "photosynthesis converts carbon dioxide into glucose")).toBe(false);
    expect(gradeAnswer("", "anything")).toBe(false);
  });
});

describe("tutor.replyOffline", () => {
  const ctx = { eli5: false, dueCards: [] as { front: string; back: string }[] };

  it("explains photosynthesis with steps and sets a practice quiz", () => {
    const reply = replyOffline("explain photosynthesis", ctx);
    expect(reply.intent).toBe("explain");
    expect(reply.text).toContain("Photosynthesis");
    expect(reply.text).toContain("Step 1:");
    expect(reply.text).toContain("Chlorophyll");
    expect(reply.quiz?.topicTitle).toBe("Cells & Photosynthesis");
    expect(reply.quiz?.question).toContain("gas");
  });

  it("uses the ELI5 wording when eli5 is on", () => {
    const reply = replyOffline("explain photosynthesis", { eli5: true, dueCards: [] });
    expect(reply.text).toContain("solar-powered kitchen");
    expect(reply.text).not.toContain("basic units of life");
  });

  it("defines a known topic and honours ELI5", () => {
    const reply = replyOffline("what is a fraction?", ctx);
    expect(reply.intent).toBe("define");
    expect(reply.text).toContain("Fractions");
    expect(reply.text).toContain("equal parts of a whole");
    const kid = replyOffline("what is a fraction?", { eli5: true, dueCards: [] });
    expect(kid.text).toContain("pizza");
  });

  it("solves expressions and equations step by step", () => {
    const expr = replyOffline("what is 12 * (3 + 4)?", ctx);
    expect(expr.intent).toBe("math");
    expect(expr.text).toContain("3 + 4 = 7");
    expect(expr.text).not.toContain("Result:"); // Socratic: final step is the student's
    expect(expr.text).toContain("= ?");
    expect(expr.quiz?.answer).toBe("84");

    const pct = replyOffline("What is 15% of 240?", ctx);
    expect(pct.intent).toBe("math");
    expect(pct.text).not.toContain("Result:");
    expect(pct.quiz?.answer).toBe("36");

    const eq = replyOffline("solve 3x + 5 = 20", ctx);
    expect(eq.intent).toBe("math");
    expect(eq.text).toContain("Subtract 5 from both sides");
    expect(eq.text).toContain("Divide both sides by 3");
    expect(eq.text).toContain("what is x?");

    const suffixed = replyOffline("Solve 3x + 5 = 20 step by step", ctx);
    expect(suffixed.intent).toBe("math");
    expect(suffixed.text).toContain("Subtract 5 from both sides");
  });

  it("greets with capabilities and examples", () => {
    const reply = replyOffline("hello", ctx);
    expect(reply.intent).toBe("greeting");
    expect(reply.text).toContain("explain photosynthesis");
    expect(reply.text).toContain("quiz me");
  });

  it("quizzes from due cards first, otherwise from topic practice", () => {
    const due = replyOffline("quiz me", {
      eli5: false,
      dueCards: [{ front: "What is 2+2?", back: "4" }],
    });
    expect(due.intent).toBe("quiz");
    expect(due.quiz).toEqual({
      question: "What is 2+2?",
      answer: "4",
      topicTitle: "Due review card",
    });

    const fresh = replyOffline("quiz me please", ctx);
    expect(fresh.quiz?.question.length).toBeGreaterThan(0);
    expect(fresh.quiz?.answer.length).toBeGreaterThan(0);
  });

  it("grades a pending quiz answer; wrong first attempt hints and keeps the quiz", () => {
    const first = replyOffline("explain photosynthesis", ctx);
    expect(first.quiz).toBeDefined();
    const pending = first.quiz!;

    const correct = replyOffline(pending.answer, { ...ctx, pendingQuiz: pending });
    expect(correct.text.toLowerCase()).toContain("correct");
    expect(correct.text).toContain(pending.answer);
    expect(correct.text).toContain("quiz me");
    expect(correct.quiz).toBeUndefined();

    const wrong = replyOffline("oxygen", { ...ctx, pendingQuiz: pending });
    expect(wrong.text).toContain("Not quite");
    expect(wrong.text).not.toContain(pending.answer); // hint first, answer withheld
    expect(wrong.quiz).toBeDefined(); // same question stays pending for a retry
    const wrong2 = replyOffline("oxygen", { ...ctx, pendingQuiz: wrong.quiz! });
    expect(wrong2.text).toContain(pending.answer); // second miss reveals
    expect(wrong2.quiz).toBeUndefined();
  });

  it("a new command interrupts a pending quiz instead of grading", () => {
    const first = replyOffline("explain photosynthesis", ctx);
    const reply = replyOffline("quiz me", { ...ctx, pendingQuiz: first.quiz! });
    expect(reply.intent).toBe("quiz");
    expect(reply.text).not.toContain("Correct");
    expect(reply.text).not.toContain("Not quite");
    expect(reply.quiz).toBeDefined();
  });

  it("never invents a definition for unknown topics", () => {
    // "zinfandel" matches no topic in the Grades 7-12 library, unlike
    // "quantum", which now legitimately matches the quantum-model topic.
    const define = replyOffline("what is zinfandel?", ctx);
    expect(define.intent).toBe("define");
    expect(define.text).toContain("don't have that offline yet");
    expect(define.text).not.toContain("basic units of life");
    expect(define.quiz).toBeUndefined();

    const explain = replyOffline("explain zinfandel", ctx);
    expect(explain.text).toContain("don't have that offline yet");
    expect(explain.quiz).toBeUndefined();
  });

  it("summarizes through the tutor", () => {
    const text =
      "Electricity flows through circuits when a voltage pushes charge along a wire. Resistance slows that flow and is measured in ohms. Ohm's law links voltage, current and resistance in one formula. Batteries and generators supply the voltage that drives a circuit.";
    const reply = replyOffline(`summarize: ${text}`, ctx);
    expect(reply.intent).toBe("summarize");
    expect(reply.text).toContain("voltage");
    expect(reply.text.length).toBeLessThanOrEqual(text.length);
  });

  it("falls back warmly, with an explain-lite for strong topic-name matches", () => {
    const lite = replyOffline("photosynthesis", ctx);
    expect(lite.intent).toBe("fallback");
    expect(lite.text).toContain("Cells & Photosynthesis");

    const unknown = replyOffline("zinfandel quantum bananas", ctx);
    expect(unknown.intent).toBe("fallback");
    // Fallback offers a suggested topic to explain (which one depends on the
    // input hash into the full library) without inventing a definition.
    expect(unknown.text).toMatch(/explain .+/i);
    expect(unknown.text).not.toContain("basic units of life");
  });
});
