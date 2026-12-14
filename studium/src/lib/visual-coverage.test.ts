import { describe, expect, it } from "vitest";
import { QUESTIONS, TOPICS } from "../data/curriculum";
import { resolveQuestionVisual } from "./question-visual";
import { WIDGET_TOPICS, widgetForTopic } from "./widget-map";

/**
 * EVERY-QUESTION coverage gate (CEO integration, Wave 1):
 * every mathematics topic has a visual in its lesson, and every
 * mathematics quiz question resolves a visual in the quiz.
 * If a future topic/question is added without a visual, this fails.
 */
describe("visual coverage — every math topic & question", () => {
  const mathTopics = TOPICS.filter((t) => t.subjectId === "mathematics");

  it("covers all 74 mathematics topics with a widget or static visual", () => {
    expect(mathTopics).toHaveLength(74);
    for (const t of mathTopics) {
      expect(widgetForTopic(t.id), t.id).not.toBeNull();
    }
    expect(Object.keys(WIDGET_TOPICS)).toHaveLength(74);
  });

  it("resolves a visual for every mathematics question", () => {
    const mathQuestions = QUESTIONS.filter((q) => q.subjectId === "mathematics");
    expect(mathQuestions.length).toBeGreaterThan(0);
    for (const q of mathQuestions) {
      expect(resolveQuestionVisual(q), `${q.id} (${q.topicId})`).not.toBeNull();
    }
  });

  it("resolves no visual for non-mathematics questions (honest scope)", () => {
    const nonMath = QUESTIONS.filter((q) => q.subjectId !== "mathematics");
    expect(nonMath.length).toBeGreaterThan(0);
    for (const q of nonMath) {
      expect(resolveQuestionVisual(q), q.id).toBeNull();
    }
  });
});
