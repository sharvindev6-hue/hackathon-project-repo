/**
 * Shared widget registry — the single dispatch point for every
 * interactive + static math widget.
 *
 * Previously Lesson (ExploreWidget), QuestionVisual (QuestionWidget) and
 * MathLab (MATH_LAB_WIDGETS) each kept their own import list and switch,
 * so adding a widget meant editing three files with no compile check
 * tying Math Lab ids to WidgetKey. Now:
 *
 * - `WIDGET_COMPONENTS: Record<WidgetKey, WidgetComponent>` owns the
 *   components. Most widgets take `WidgetProps` ({ onComplete?, topicId? }).
 *   Only FunctionGrapher is wrapped (quadratic topics open in quadratic
 *   mode); LinearExplorer needs no wrapper — it simply ignores topicId.
 * - `WidgetRenderer` (./WidgetRenderer.tsx) is the one dispatch used by
 *   Lesson + QuestionVisual.
 * - `MATH_LAB_WIDGETS` is derived from the same keys, typed by WidgetKey,
 *   so a typo'd id is a compile error. Static diagrams are lesson-bound
 *   and deliberately have no gallery card.
 *
 * onComplete contract: interactive widgets call onComplete(true) once;
 * static diagrams call onComplete() with no argument. The registry types
 * the prop as `() => void` — the widest shape every widget accepts.
 * Passing a `() => void` INTO a widget whose prop is
 * `(success: boolean) => void` is safe (fewer parameters), which is why
 * the FunctionGrapher wrapper needs no cast; WidgetRenderer holds the
 * real `(success: boolean) => void` callback and casts it down — see
 * WidgetRenderer.tsx for why that direction is runtime-sound.
 *
 * Bundle note: entries are lazy-loaded per key, so Lesson/QuestionVisual
 * fetch only the one widget a topic needs. Consumers must render inside
 * a <Suspense> boundary (WidgetRenderer and MathLab both do), ideally
 * also inside WidgetErrorBoundary so an offline first-load degrades to
 * one card instead of unmounting the app.
 */
import { createElement, lazy, type ComponentType } from "react";
import type { WidgetKey } from "../../lib/widget-map";

/** Props every registry widget accepts (topicId is context-only for most). */
export interface WidgetProps {
  onComplete?: () => void;
  topicId?: string;
}

/** Registry component type — single source for the shape above. */
export type WidgetComponent = ComponentType<WidgetProps>;

/**
 * FunctionGrapher needs a topic-derived initial mode, so its lazy entry
 * closes over the loaded component. createElement (not JSX) keeps this
 * registry a .ts module.
 */
const FunctionGrapherForTopic = lazy(async () => {
  const m = await import("./FunctionGrapher");
  const Loaded = m.FunctionGrapher;
  return {
    default: (props: WidgetProps) =>
      createElement(Loaded, {
        onComplete: props.onComplete,
        topicId: props.topicId,
        initialMode: props.topicId?.includes("quadratic") ? "quadratic" : "linear",
      }),
  };
});

/** One-line lazy helper for the common { onComplete?, topicId? } shape. */
function lazyWidget<T extends string>(
  load: () => Promise<Record<T, ComponentType<WidgetProps>>>,
  key: T,
) {
  return lazy(async () => {
    const m = await load();
    return { default: m[key] };
  });
}

/** The single owner of widget components, keyed exhaustively by WidgetKey. */
export const WIDGET_COMPONENTS: Record<WidgetKey, WidgetComponent> = {
  "linear-explorer": lazyWidget(() => import("./LinearExplorer"), "LinearExplorer"),
  "number-line": lazyWidget(() => import("./NumberLine"), "NumberLine"),
  "integer-chips": lazyWidget(() => import("./NumberLine"), "IntegerChips"),
  "fraction-bars": lazyWidget(() => import("./FractionBars"), "FractionBars"),
  "percent-bar": lazyWidget(() => import("./PercentBar"), "PercentBar"),
  "place-value": lazyWidget(() => import("./PlaceValue"), "PlaceValue"),
  "coordinate-plane": lazyWidget(() => import("./CoordinatePlane"), "CoordinatePlane"),
  pythagoras: lazyWidget(() => import("./PythagorasLab"), "PythagorasLab"),
  "triangle-lab": lazyWidget(() => import("./TriangleLab"), "TriangleLab"),
  "circle-measure": lazyWidget(() => import("./CircleMeasure"), "CircleMeasure"),
  "function-grapher": FunctionGrapherForTopic,
  "algebra-balance": lazyWidget(() => import("./AlgebraBalance"), "AlgebraBalance"),
  "rate-secant": lazyWidget(() => import("./RateSecant"), "RateSecant"),
  spinner: lazyWidget(() => import("./SpinnerLab"), "SpinnerLab"),
  "bar-chart": lazyWidget(() => import("./BarChartBuilder"), "BarChartBuilder"),
  "box-plot": lazyWidget(() => import("./BoxPlotExplorer"), "BoxPlotExplorer"),
  "angle-builder": lazyWidget(() => import("./AngleBuilder"), "AngleBuilder"),
  "vector-arrow": lazyWidget(() => import("./VectorArrow"), "VectorArrow"),
  "static-code-trace": lazyWidget(() => import("./StaticDiagrams"), "CodeTraceDiagram"),
  "static-modelling-cycle": lazyWidget(() => import("./StaticDiagrams"), "ModellingCycleDiagram"),
  "static-views": lazyWidget(() => import("./StaticDiagrams"), "OrthographicViewsDiagram"),
  "static-derivative-tree": lazyWidget(() => import("./StaticDiagrams"), "DerivativeTreeDiagram"),
  "static-sampling": lazyWidget(() => import("./StaticDiagrams"), "SamplingDiagram"),
};

// --- Math Lab gallery (derived from the same registry) --------------------

export type MathLabCategory = "Numbers" | "Geometry" | "Functions" | "Data";

export interface MathLabWidget {
  id: WidgetKey;
  title: string;
  blurb: string;
  category: MathLabCategory;
  Component: WidgetComponent;
}

export interface MathLabCategorySpec {
  id: string;
  label: MathLabCategory;
  blurb: string;
}

export const MATH_LAB_CATEGORIES: MathLabCategorySpec[] = [
  { id: "numbers", label: "Numbers", blurb: "Counting, sharing, and finding where numbers live." },
  { id: "geometry", label: "Geometry", blurb: "Shapes, angles, and circles — measured by hand." },
  { id: "functions", label: "Functions", blurb: "Lines, curves, and equations — change one thing, watch another move." },
  { id: "data", label: "Data", blurb: "Spinners, charts, and box plots — what the numbers are quietly telling you." },
];

/** Static diagrams are lesson-bound; they have no Math Lab gallery card. */
export type StaticWidgetKey =
  | "static-code-trace"
  | "static-modelling-cycle"
  | "static-views"
  | "static-derivative-tree"
  | "static-sampling";

/** Widget keys that appear in the Math Lab gallery. */
export type GalleryWidgetKey = Exclude<WidgetKey, StaticWidgetKey>;

/** Gallery order within each category (WidgetKey-typed; compile-checked). */
const MATH_LAB_ORDER: Record<MathLabCategory, GalleryWidgetKey[]> = {
  Numbers: ["number-line", "integer-chips", "fraction-bars", "percent-bar", "place-value"],
  Geometry: ["coordinate-plane", "pythagoras", "triangle-lab", "circle-measure", "angle-builder", "vector-arrow"],
  Functions: ["linear-explorer", "function-grapher", "algebra-balance", "rate-secant"],
  Data: ["spinner", "bar-chart", "box-plot"],
};

const MATH_LAB_COPY: Record<GalleryWidgetKey, { title: string; blurb: string }> = {
  "linear-explorer": { title: "Linear Explorer", blurb: "Drag the line's steepness and height, then read the equation it writes back." },
  "number-line": { title: "Number Line", blurb: "Slide along the line and feel how far each number sits from zero." },
  "integer-chips": { title: "Integer Chips", blurb: "Pair positive and negative chips until they cancel to zero." },
  "fraction-bars": { title: "Fraction Bars", blurb: "Re-cut the bars into new pieces and watch the same length change its name." },
  "percent-bar": { title: "Percent Bar", blurb: "Drag a share of the whole and see what a percent really buys you." },
  "place-value": { title: "Place Value", blurb: "Build a number block by block — hundreds, tens, and ones." },
  "coordinate-plane": { title: "Coordinate Plane", blurb: "Drag points around the grid and read their (x, y) story as they move." },
  pythagoras: { title: "Pythagoras Lab", blurb: "Stretch the legs of a right triangle and watch the three squares balance." },
  "triangle-lab": { title: "Triangle Lab", blurb: "Pull a triangle into new shapes and classify it by its sides and angles." },
  "circle-measure": { title: "Circle Measure", blurb: "Grow a circle and chase the ratio that never seems to change." },
  "function-grapher": { title: "Function Grapher", blurb: "Grab the curve and its sliders — lines and parabolas, live." },
  "algebra-balance": { title: "Algebra Balance", blurb: "Add tiles to both pans and keep the equation balancing while you simplify." },
  "rate-secant": { title: "Rate of Change", blurb: "Slide the second point closer and closer — watch a secant lean into a tangent." },
  spinner: { title: "Spinner Lab", blurb: "Spin, tally, and watch luck settle into a steady percentage." },
  "bar-chart": { title: "Bar Chart Builder", blurb: "Raise the bars yourself and see how the mean chases the tallest one." },
  "box-plot": { title: "Box Plot Explorer", blurb: "Stretch the five-number summary and find where the middle half lives." },
  "angle-builder": { title: "Angle Builder", blurb: "Swing the ray around a full turn and name the angle you made." },
  "vector-arrow": { title: "Vector Arrow", blurb: "Pull the arrow tip and watch its size and direction answer back." },
};

/** The Math Lab gallery, built from WIDGET_COMPONENTS (category order preserved). */
export const MATH_LAB_WIDGETS: MathLabWidget[] = (
  Object.entries(MATH_LAB_ORDER) as [MathLabCategory, GalleryWidgetKey[]][]
).flatMap(([category, keys]) =>
  keys.map((id) => ({
    id,
    title: MATH_LAB_COPY[id].title,
    blurb: MATH_LAB_COPY[id].blurb,
    category,
    Component: WIDGET_COMPONENTS[id],
  })),
);
