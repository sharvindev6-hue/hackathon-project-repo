import { describe, expect, it } from "vitest";
import { TOPICS } from "../data/curriculum";
import { WIDGET_TOPICS, widgetForTopic, type WidgetKey } from "./widget-map";

/**
 * Completeness oracle transcribed independently from VISUAL-MATH.md §1:
 * 74 mathematics topics = 60 wired Interactive (incl. angle-builder ×2 +
 * vector-arrow ×2, built by Mateo Alvarez Wave D) + 3 Partial
 * (interactive sub-strand wired) + 9 formerly-Static topics, now wired to
 * honest static visuals under contract C2 (EVERY-QUESTION.md).
 */
const WIRED_INTERACTIVE_IDS = [
  // number-line
  "g7-math-rational-numbers",
  "g9-math-number-sets-density",
  // fraction-bars
  "math-fractions-ratios-percentages",
  "g7-math-ratios-rates-proportional",
  // percent-bar (Interactive rows; the Partial row is below)
  "g7-math-financial-literacy-goals",
  "g8-math-financial-literacy-interest",
  "g9-math-financial-literacy-decisions",
  "mel3e-work-life-finance",
  "map4c-finance-models",
  // place-value
  "g8-math-scientific-notation-squareroots",
  "g9-math-number-sense",
  // coordinate-plane (Interactive rows)
  "g7-math-algebra-patterns",
  "g7-math-transformations-scale",
  "g8-math-modelling-scatter",
  "g9-math-linear-nonlinear-relations",
  "g10-math-linear-systems",
  "mfm2p-linear-modelling",
  // pythagoras
  "math-geometry-pythagoras",
  // triangle-lab (Interactive rows)
  "g9-math-geometry-measurement",
  "g10-math-trigonometry",
  "g10-math-sine-cosine-law",
  "g11-math-trig-identities",
  "mfm2p-measurement-trigonometry",
  // function-grapher (Interactive rows; linear ones use linear-explorer)
  "math-linear-functions-graphs",
  "g8-math-linear-relations",
  "g10-math-quadratic-relations",
  "g10-math-quadratic-vertex-formula",
  "g11-math-functions",
  "g11-math-exponential-log",
  "g12-math-polynomial-rational",
  "g12-math-exponential-log-trig",
  "mcf3m-quadratic-functions",
  "mcf3m-exponential-functions",
  "mcf3m-trigonometric-functions",
  "mbf3c-personal-finance",
  "mct4c-exponential-polynomial",
  // algebra-balance (Interactive rows)
  "math-algebra-foundations",
  "g9-math-algebraic-manipulation",
  // rate-secant (Interactive rows)
  "g12-math-rates-change",
  "mcv4u-rates",
  "mcv4u-applications",
  // spinner
  "g7-math-data-probability",
  "g8-math-data-probability",
  "mdm4u-probability",
  // bar-chart (Interactive rows; Partial row below, Static rows below)
  "g9-math-data",
  "mdm4u-distributions",
  // box-plot
  "mdm4u-data-analysis",
  "g9-math-data-quartiles-scatter",
  // integer-chips
  "g8-math-integer-number-sense",
  // circle-measure
  "g8-math-geometry-measurement",
  "g10-math-circle-equation",
  // angle-builder + vector-arrow (Mateo Alvarez, Wave D)
  "g7-math-geometry-measurement",
  "g12-math-trig-equations",
  "mcv4u-vectors",
  "mcv4u-vector-applications",
  // Later additions (74-topic catalogue)
  "g9-math-probability",
  "g9-math-financial-compound",
  "g9-math-systems",
  "mdm4u-confidence-intervals",
  "mbf3c-housing-geometry",
];

/** Partial (§1): interactive sub-strand wired, rest stays static worked reasoning. */
const PARTIAL_TOPICS: Record<string, WidgetKey> = {
  "g10-math-geometric-properties": "triangle-lab",
  "g11-math-discrete-finance": "percent-bar",
  "mel4e-data-finance-measurement": "bar-chart",
};

/** Formerly-Static (§1): now mapped to a static visual (contract C2). */
const STATIC_VISUAL_TOPICS: Record<string, WidgetKey> = {
  "g8-math-views-tessellations-scale": "static-views",
  "g7-math-coding-patterns": "static-code-trace",
  "g9-math-coding-algebra": "static-code-trace",
  "mcv4u-derivative-rules": "static-derivative-tree",
  "g7-math-modelling-cycle": "static-modelling-cycle",
  "g8-math-coding-data": "static-code-trace",
  "g9-math-modelling-cycle": "static-modelling-cycle",
  "mdm4u-data-collection": "static-sampling",
  "mdm4u-culminating-investigation": "static-modelling-cycle",
  "mcv4u-implicit-related-rates": "static-derivative-tree",
  "map4c-modelling": "static-modelling-cycle",
};

/** The full WidgetKey union — mirrors the type in widget-map.ts by construction. */
const EXPECTED_KEYS: WidgetKey[] = [
  "linear-explorer",
  "number-line",
  "integer-chips",
  "fraction-bars",
  "percent-bar",
  "place-value",
  "coordinate-plane",
  "pythagoras",
  "triangle-lab",
  "circle-measure",
  "function-grapher",
  "algebra-balance",
  "rate-secant",
  "spinner",
  "bar-chart",
  "box-plot",
  "angle-builder",
  "vector-arrow",
  "static-code-trace",
  "static-modelling-cycle",
  "static-views",
  "static-derivative-tree",
  "static-sampling",
];

const mathTopics = TOPICS.filter((t) => t.subjectId === "mathematics");
const mathIds = new Set(mathTopics.map((t) => t.id));

describe("widget-map completeness vs VISUAL-MATH §1 catalog", () => {
  it("accounts for every mathematics topic exactly once (74 = 60 + 3 + 11)", () => {
    expect(mathTopics).toHaveLength(74);
    expect(WIRED_INTERACTIVE_IDS).toHaveLength(60);
    expect(Object.keys(PARTIAL_TOPICS)).toHaveLength(3);
    expect(Object.keys(STATIC_VISUAL_TOPICS)).toHaveLength(11);

    const accounted = [
      ...WIRED_INTERACTIVE_IDS,
      ...Object.keys(PARTIAL_TOPICS),
      ...Object.keys(STATIC_VISUAL_TOPICS),
    ];
    expect(new Set(accounted).size).toBe(74); // no duplicates across sets
    expect(new Set(accounted)).toEqual(mathIds); // no topic missing, none invented
  });

  it("maps every wired Interactive, Partial, and formerly-Static topic, and only those", () => {
    const expectedMapped = new Set([
      ...WIRED_INTERACTIVE_IDS,
      ...Object.keys(PARTIAL_TOPICS),
      ...Object.keys(STATIC_VISUAL_TOPICS),
    ]);
    expect(new Set(Object.keys(WIDGET_TOPICS))).toEqual(expectedMapped);
    expect(Object.keys(WIDGET_TOPICS)).toHaveLength(74);

    for (const t of mathTopics) {
      const key = widgetForTopic(t.id);
      if (expectedMapped.has(t.id)) {
        expect(key, `${t.id} should have a widget`).not.toBeNull();
        expect(key).toBe(WIDGET_TOPICS[t.id]);
      } else {
        expect(key, `${t.id} should have no widget`).toBeNull();
      }
    }
  });

  it("maps Partial topics to their catalogued interactive sub-strand widget", () => {
    for (const [topicId, key] of Object.entries(PARTIAL_TOPICS)) {
      expect(widgetForTopic(topicId)).toBe(key);
    }
  });

  it("returns a static visual for every formerly-static topic", () => {
    for (const [id, key] of Object.entries(STATIC_VISUAL_TOPICS)) {
      expect(widgetForTopic(id), id).toBe(key);
      expect(id in WIDGET_TOPICS).toBe(true);
    }
  });

  it("maps the angle-builder and vector-arrow topics (Mateo, Wave D)", () => {
    expect(widgetForTopic("g7-math-geometry-measurement")).toBe("angle-builder");
    expect(widgetForTopic("g12-math-trig-equations")).toBe("angle-builder");
    expect(widgetForTopic("mcv4u-vectors")).toBe("vector-arrow");
    expect(widgetForTopic("mcv4u-vector-applications")).toBe("vector-arrow");
  });

  it("returns null for unknown and non-mathematics topic ids", () => {
    expect(widgetForTopic("no-such-topic")).toBeNull();
    expect(widgetForTopic("")).toBeNull();
    const nonMath = TOPICS.find((t) => t.subjectId !== "mathematics");
    expect(nonMath).toBeDefined();
    expect(widgetForTopic(nonMath!.id)).toBeNull();
  });
});

describe("widget-map keys", () => {
  it("uses exactly the WidgetKey union — every key mapped, no unknown keys", () => {
    const used = new Set(Object.values(WIDGET_TOPICS));
    expect(used).toEqual(new Set(EXPECTED_KEYS));
    for (const key of Object.values(WIDGET_TOPICS)) {
      expect(EXPECTED_KEYS).toContain(key);
    }
  });

  it("maps canonical topics to their expected keys", () => {
    const cases: Array<[string, WidgetKey]> = [
      ["math-linear-functions-graphs", "linear-explorer"],
      ["g8-math-linear-relations", "linear-explorer"],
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
    for (const [topicId, key] of cases) {
      expect(widgetForTopic(topicId), topicId).toBe(key);
    }
  });
});
