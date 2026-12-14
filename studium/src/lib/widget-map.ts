/**
 * Topic → widget registry for the "Explore it" section in Lesson.
 *
 * Source of truth: VISUAL-MATH.md §1 catalog (67 mathematics topics:
 * 55 Interactive / 9 Static / 3 Partial). This map follows its rows exactly:
 *
 * - Interactive topics map to their catalog widget. The last two —
 *   `angle-builder` (AngleBuilder) and `vector-arrow` (VectorArrow),
 *   Mateo Alvarez, Wave D — are wired the same way via the Lesson switch.
 * - Partial topics (3) ARE included: the catalog names an interactive
 *   sub-strand for each (triangle-lab, percent-bar, bar-chart-builder).
 * - Formerly-Static topics (9) ARE now included with honest static
 *   visuals (contract C2 in EVERY-QUESTION.md): code traces, the modelling
 *   cycle, orthographic views, derivative-rule trees, and sampling choice
 *   cards — steppers/selectors, never fake drag charts (VISUAL-MATH.md
 *   §211-215 pedagogy binding). Every mathematics topic (67) now maps.
 *
 * Linear topics: the catalog puts `math-linear-functions-graphs` and
 * `g8-math-linear-relations` under `function-grapher`; both are specifically
 * linear relations, so they use the built `linear-explorer` widget
 * (y = mx + b). All other function-grapher topics use `function-grapher`.
 */

/** Every widget key Lesson knows how to render. Keep in sync with the Lesson switch. */
export type WidgetKey =
  | "linear-explorer"
  | "number-line"
  | "integer-chips"
  | "fraction-bars"
  | "percent-bar"
  | "place-value"
  | "coordinate-plane"
  | "pythagoras"
  | "triangle-lab"
  | "circle-measure"
  | "function-grapher"
  | "algebra-balance"
  | "rate-secant"
  | "spinner"
  | "bar-chart"
  | "box-plot"
  | "angle-builder"
  | "vector-arrow"
  | "static-code-trace"
  | "static-modelling-cycle"
  | "static-views"
  | "static-derivative-tree"
  | "static-sampling";

/** topicId → widget key, for every mathematics topic with a built widget (67). */
export const WIDGET_TOPICS: Record<string, WidgetKey> = {
  // number-line (2 Interactive)
  "g7-math-rational-numbers": "number-line",
  "g9-math-number-sets-density": "number-line",
  // fraction-bars (2 Interactive)
  "math-fractions-ratios-percentages": "fraction-bars",
  "g7-math-ratios-rates-proportional": "fraction-bars",
  // percent-bar (5 Interactive + 1 Partial)
  "g7-math-financial-literacy-goals": "percent-bar",
  "g8-math-financial-literacy-interest": "percent-bar",
  "g9-math-financial-literacy-decisions": "percent-bar",
  "g11-math-discrete-finance": "percent-bar", // Partial: compound-interest sub-strand
  "mel3e-work-life-finance": "percent-bar",
  "map4c-finance-models": "percent-bar",
  // place-value (2 Interactive)
  "g8-math-scientific-notation-squareroots": "place-value",
  "g9-math-number-sense": "place-value",
  // coordinate-plane (6 Interactive; g8-math-views-tessellations-scale → static-views below)
  "g7-math-algebra-patterns": "coordinate-plane",
  "g7-math-transformations-scale": "coordinate-plane",
  "g8-math-modelling-scatter": "coordinate-plane",
  "g9-math-linear-nonlinear-relations": "coordinate-plane",
  "g10-math-linear-systems": "coordinate-plane",
  "mfm2p-linear-modelling": "coordinate-plane",
  // pythagoras (1 Interactive)
  "math-geometry-pythagoras": "pythagoras",
  // angle-builder (2 Interactive; Mateo Alvarez, Wave D)
  "g7-math-geometry-measurement": "angle-builder",
  "g12-math-trig-equations": "angle-builder",
  // triangle-lab (5 Interactive + 1 Partial)
  "g9-math-geometry-measurement": "triangle-lab",
  "g10-math-trigonometry": "triangle-lab",
  "g10-math-geometric-properties": "triangle-lab", // Partial: triangle sub-strand
  "g10-math-sine-cosine-law": "triangle-lab",
  "g11-math-trig-identities": "triangle-lab",
  "mfm2p-measurement-trigonometry": "triangle-lab",
  // function-grapher (13 Interactive; g7-math-coding-patterns → static-code-trace below).
  // The two specifically-linear topics use linear-explorer.
  "math-linear-functions-graphs": "linear-explorer",
  "g8-math-linear-relations": "linear-explorer",
  "g10-math-quadratic-relations": "function-grapher",
  "g10-math-quadratic-vertex-formula": "function-grapher",
  "g11-math-functions": "function-grapher",
  "g11-math-exponential-log": "function-grapher",
  "g12-math-polynomial-rational": "function-grapher",
  "g12-math-exponential-log-trig": "function-grapher",
  "mcf3m-quadratic-functions": "function-grapher",
  "mcf3m-exponential-functions": "function-grapher",
  "mcf3m-trigonometric-functions": "function-grapher",
  "mbf3c-personal-finance": "function-grapher",
  "mct4c-exponential-polynomial": "function-grapher",
  // algebra-balance (2 Interactive; g9-math-coding-algebra → static-code-trace below)
  "math-algebra-foundations": "algebra-balance",
  "g9-math-algebraic-manipulation": "algebra-balance",
  // rate-secant (3 Interactive; mcv4u-derivative-rules → static-derivative-tree below)
  "g12-math-rates-change": "rate-secant",
  "mcv4u-rates": "rate-secant",
  "mcv4u-applications": "rate-secant",
  // spinner (3 Interactive)
  "g7-math-data-probability": "spinner",
  "g8-math-data-probability": "spinner",
  "mdm4u-probability": "spinner",
  // bar-chart (2 Interactive + 1 Partial; 5 formerly-Static rows → static-* below)
  "g9-math-data": "bar-chart",
  "mdm4u-distributions": "bar-chart",
  "mel4e-data-finance-measurement": "bar-chart", // Partial: data-chart sub-strand
  // box-plot (2 Interactive)
  "mdm4u-data-analysis": "box-plot",
  "g9-math-data-quartiles-scatter": "box-plot",
  // integer-chips (1 Interactive)
  "g8-math-integer-number-sense": "integer-chips",
  // circle-measure (2 Interactive)
  "g8-math-geometry-measurement": "circle-measure",
  "g10-math-circle-equation": "circle-measure",
  // vector-arrow (2 Interactive; Mateo Alvarez, Wave D)
  "mcv4u-vectors": "vector-arrow",
  "mcv4u-vector-applications": "vector-arrow",
  // static-code-trace (3 formerly-Static; code → step-through trace → output)
  "g7-math-coding-patterns": "static-code-trace",
  "g8-math-coding-data": "static-code-trace",
  "g9-math-coding-algebra": "static-code-trace",
  // static-modelling-cycle (3 formerly-Static; Ask→Collect→Model→Critique)
  "g7-math-modelling-cycle": "static-modelling-cycle",
  "g9-math-modelling-cycle": "static-modelling-cycle",
  "mdm4u-culminating-investigation": "static-modelling-cycle",
  // static-views (1 formerly-Static; top/front/side orthographic views)
  "g8-math-views-tessellations-scale": "static-views",
  // static-derivative-tree (1 formerly-Static; rule selector + worked tree)
  "mcv4u-derivative-rules": "static-derivative-tree",
  // static-sampling (1 formerly-Static; sampling choice cards + bias)
  "mdm4u-data-collection": "static-sampling",
  // Later additions (74-topic catalogue): honest visuals reusing built widgets
  "g9-math-probability": "spinner",
  "g9-math-financial-compound": "percent-bar",
  "g9-math-systems": "linear-explorer",
  "mcv4u-implicit-related-rates": "static-derivative-tree",
  "mdm4u-confidence-intervals": "bar-chart",
  "mbf3c-housing-geometry": "triangle-lab",
  "map4c-modelling": "static-modelling-cycle",
};

/** The widget to render in a topic's Explore section, or null when there is none. */
export function widgetForTopic(topicId: string): WidgetKey | null {
  return WIDGET_TOPICS[topicId] ?? null;
}
