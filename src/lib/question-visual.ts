/**
 * Question → visual resolver (EVERY-QUESTION contract C1).
 *
 * Derivation is deliberately trivial: a question inherits the visual of its
 * topic via the topic→widget registry in `./widget-map`
 * (`widgetForTopic`). No per-question data is authored here — every
 * mathematics question automatically gets the Explore widget its topic
 * already declares in Lesson, and a topic gaining a widget later flows
 * through with no change to this file.
 *
 * Non-mathematics and unknown topic ids resolve to `null` (the registry
 * only contains mathematics topics), and `QuestionVisual` renders nothing
 * for them.
 */
import type { Question } from "../types";
import { widgetForTopic, type WidgetKey } from "./widget-map";

/** The widget key to show above a question, or null when its topic has none. */
export function resolveQuestionVisual(q: Pick<Question, "topicId">): WidgetKey | null {
  return widgetForTopic(q.topicId);
}
