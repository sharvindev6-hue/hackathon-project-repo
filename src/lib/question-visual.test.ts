import { describe, expect, it } from "vitest";
import { QUESTIONS, TOPICS } from "../data/curriculum";
import { resolveQuestionVisual } from "./question-visual";
import { WIDGET_TOPICS, widgetForTopic } from "./widget-map";

/**
 * Contract C1 resolver coverage (scoped per assignment): every question
 * whose topicId is in `WIDGET_TOPICS` resolves non-null. The full
 * every-mathematics-question gate (67/67, incl. the C2 static-9 topics once
 * Ben Osei lands them in the registry) is Wave 2 QA — this assertion widens
 * automatically as `WIDGET_TOPICS` grows, because it reads the live registry.
 */
describe("resolveQuestionVisual", () => {
  it("maps mathematics topics through the widget-map registry", () => {
    for (const [topicId, key] of Object.entries(WIDGET_TOPICS)) {
      expect(resolveQuestionVisual({ topicId }), topicId).toBe(key);
      expect(resolveQuestionVisual({ topicId }), topicId).toBe(widgetForTopic(topicId));
    }
  });

  it("maps canonical mathematics topics to their expected keys", () => {
    const cases: Array<[string, string]> = [
      ["math-linear-functions-graphs", "linear-explorer"],
      ["g7-math-rational-numbers", "number-line"],
      ["g8-math-integer-number-sense", "integer-chips"],
      ["math-fractions-ratios-percentages", "fraction-bars"],
      ["g7-math-financial-literacy-goals", "percent-bar"],
      ["g9-math-number-sense", "place-value"],
      ["g10-math-linear-systems", "coordinate-plane"],
      ["math-geometry-pythagoras", "pythagoras"],
      ["g10-math-trigonometry", "triangle-lab"],
      ["g10-math-circle-equation", "circle-measure"],
      ["g10-math-quadratic-relations", "function-grapher"],
      ["math-algebra-foundations", "algebra-balance"],
      ["mcv4u-rates", "rate-secant"],
      ["g7-math-data-probability", "spinner"],
      ["g9-math-data", "bar-chart"],
      ["mdm4u-data-analysis", "box-plot"],
      ["g7-math-geometry-measurement", "angle-builder"],
      ["mcv4u-vectors", "vector-arrow"],
    ];
    for (const [topicId, key] of cases) {
      expect(resolveQuestionVisual({ topicId }), topicId).toBe(key);
    }
  });

  it("returns null for a real non-mathematics topic from TOPICS", () => {
    // Pinned real non-math topic: science, present in the curriculum library.
    const pinned = TOPICS.find((t) => t.id === "science-cells-photosynthesis");
    expect(pinned).toBeDefined();
    expect(pinned!.subjectId).not.toBe("mathematics");

    const firstNonMath = TOPICS.find((t) => t.subjectId !== "mathematics");
    expect(firstNonMath).toBeDefined();
    expect(resolveQuestionVisual({ topicId: firstNonMath!.id })).toBeNull();
    expect(resolveQuestionVisual({ topicId: pinned!.id })).toBeNull();
  });

  it("returns null for unknown topic ids", () => {
    expect(resolveQuestionVisual({ topicId: "no-such-topic" })).toBeNull();
    expect(resolveQuestionVisual({ topicId: "" })).toBeNull();
  });

  it("resolves every question whose topicId is in WIDGET_TOPICS", () => {
    const widgetTopicIds = new Set(Object.keys(WIDGET_TOPICS));
    const covered = QUESTIONS.filter((q) => widgetTopicIds.has(q.topicId));
    // Guard against a vacuous pass if the registry or bank ever empties.
    expect(covered.length).toBeGreaterThan(0);
    for (const q of covered) {
      const key = resolveQuestionVisual(q);
      expect(key, `${q.id} (${q.topicId}) should resolve a visual`).not.toBeNull();
      expect(key, `${q.id} (${q.topicId}) should match the registry`).toBe(WIDGET_TOPICS[q.topicId]);
    }
  });
});
