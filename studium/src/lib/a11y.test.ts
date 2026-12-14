import { describe, expect, it } from "vitest";
import { createElement, type JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QUESTIONS, SEED_CARDS, SUBJECTS, TOPICS, topicById } from "../data/curriculum";
import * as icons from "../components/icons";

// Pure-logic accessibility guardrails that need no DOM:
//  - subject identity must resolve consistently, because Quiz / Flashcards /
//    Placement render subject badges and eyebrow labels from SUBJECTS by id
//    (an unknown id would leak a raw slug to assistive technology);
//  - subject colours must stay legible on their tint chips (WCAG AA);
//  - learning content read aloud by screen readers must be non-blank,
//    trimmed and sentence-terminated;
//  - decorative icons must be hidden from AT and non-focusable.
// Deliberately NOT duplicated here: the length/count contracts already in
// lib.test.ts (definition/eli5 > 40 chars, >= 3 questions per topic, MCQ
// option counts/uniqueness, hex-format colours).

/** WCAG 2.x relative luminance for a #RRGGBB colour. */
function luminance(hex: string): number {
  const channels = hex
    .slice(1)
    .match(/../g)!
    .map((h) => {
      const v = parseInt(h, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** --ink from src/styles.css; the text colour rendered on subject tint chips
 *  (Placement/Dashboard/Syllabus kind-tags use `background: tint, color: ink`). */
const INK = "#1C2321";

describe("accessible subject identity", () => {
  it("every topic's subjectId resolves and the topic is listed under that subject", () => {
    const subjectIds = new Set(SUBJECTS.map((s) => s.id));
    for (const topic of TOPICS) {
      expect(subjectIds.has(topic.subjectId), `${topic.id} -> ${topic.subjectId}`).toBe(true);
      const subject = SUBJECTS.find((s) => s.id === topic.subjectId);
      expect(subject?.topics, `${topic.id} listed under ${topic.subjectId}`).toContain(topic.id);
    }
  });

  it("every question's subjectId matches its topic's subject", () => {
    for (const q of QUESTIONS) {
      expect(topicById(q.topicId)?.subjectId, `${q.id} topic ${q.topicId}`).toBe(q.subjectId);
    }
  });

  it("subject names/ids and topic titles are non-blank, trimmed and unique", () => {
    for (const s of SUBJECTS) {
      expect(s.id.trim().length, s.id).toBeGreaterThan(0);
      expect(s.name, s.id).toBe(s.name.trim());
      expect(s.name.trim().length, s.id).toBeGreaterThan(0);
    }
    expect(new Set(SUBJECTS.map((s) => s.id)).size).toBe(SUBJECTS.length);
    expect(new Set(SUBJECTS.map((s) => s.name)).size).toBe(SUBJECTS.length);
    for (const t of TOPICS) {
      expect(t.title.trim().length, t.id).toBeGreaterThan(0);
      expect(t.title, t.id).toBe(t.title.trim());
    }
    // Duplicate titles would be indistinguishable in SR heading navigation.
    expect(new Set(TOPICS.map((t) => t.title)).size).toBe(TOPICS.length);
  });
});

describe("subject colour contrast (WCAG AA)", () => {
  it("ink text on each subject tint meets 4.5:1", () => {
    for (const s of SUBJECTS) {
      expect(contrastRatio(INK, s.tint), `${s.id} ink-on-tint`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("subject colour on its tint and on white meets 4.5:1", () => {
    for (const s of SUBJECTS) {
      expect(contrastRatio(s.color, s.tint), `${s.id} colour-on-tint`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(s.color, "#FFFFFF"), `${s.id} colour-on-white`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("screen-reader-friendly learning content", () => {
  it("every topic step is non-blank trimmed text (no silent pauses when read aloud)", () => {
    for (const t of TOPICS) {
      for (const step of t.steps) {
        expect(step.trim().length, `${t.id}: ${JSON.stringify(step)}`).toBeGreaterThan(0);
      }
    }
  });

  it("every definition and ELI5 ends with sentence punctuation", () => {
    for (const t of TOPICS) {
      expect(/[.!?]["']?$/.test(t.definition.trim()), `${t.id} definition`).toBe(true);
      expect(/[.!?]["']?$/.test(t.eli5.trim()), `${t.id} eli5`).toBe(true);
    }
  });

  it("questions, answers, options and seed cards are non-blank trimmed text", () => {
    for (const q of QUESTIONS) {
      expect(q.prompt.trim().length, q.id).toBeGreaterThan(0);
      expect(q.explanation.trim().length, q.id).toBeGreaterThan(0);
      expect(q.answer.trim().length, q.id).toBeGreaterThan(0);
      for (const option of q.options ?? []) {
        expect(option.trim().length, `${q.id} option`).toBeGreaterThan(0);
      }
    }
    for (const c of SEED_CARDS) {
      expect(c.front.trim().length, c.front).toBeGreaterThan(0);
      expect(c.back.trim().length, c.back).toBeGreaterThan(0);
      expect(c.hint.trim().length, c.hint).toBeGreaterThan(0);
    }
  });

  it("no question prompt or explanation relies on visual-only references", () => {
    const visualOnly = /\b(highlighted above|shown above|see above|click here|in the diagram|in the picture)\b/i;
    for (const q of QUESTIONS) {
      expect(visualOnly.test(q.prompt), `${q.id} prompt`).toBe(false);
      expect(visualOnly.test(q.explanation), `${q.id} explanation`).toBe(false);
    }
  });
});

describe("decorative icons", () => {
  it("every exported icon is aria-hidden, untitled and non-focusable", () => {
    const exported = Object.values(icons).filter(
      (v): v is () => JSX.Element => typeof v === "function",
    );
    expect(exported.length).toBeGreaterThan(0);
    for (const Icon of exported) {
      const html = renderToStaticMarkup(createElement(Icon));
      expect(html).toContain('aria-hidden="true"');
      expect(html).not.toContain("<title");
      expect(html.toLowerCase()).not.toContain("tabindex=");
    }
  });
});
