/**
 * Canada mathematics registry — machine-readable mirror of
 * CANADA-MATH-LESSON-PLANS.md (Parts A-C) and CANADA-MATH-RESEARCH.md.
 * GENERATED from the markdown: regenerate whenever a lesson is added;
 * do not hand-edit counts. Standalone by design (not wired into curriculum.ts) —
 * see the Build order section of the lesson-plans file for the integration wave.
 * Invariants asserted by canada-math.test.ts: unique contiguous lesson ids,
 * and every course lessonId resolves in CANADA_LESSONS.
 */

export interface CanadaLesson {
  id: string;
  title: string;
  family: string;
  widget: string;
}

export interface CanadaCourse {
  jurisdiction: string;
  /** Picker convention: "CODE - Name" (senior) or "Grade N Mathematics (AB)" (K-9). */
  name: string;
  grade: number; // 0 = Kindergarten
  lessonIds: string[];
  rangeText: string;
  notes: string;
}

export const CANADA_LESSONS: CanadaLesson[] =[
  {
    "id": "gk-01",
    "title": "Count & subitize to 10",
    "family": "gk",
    "widget": "ten-frame"
  },
  {
    "id": "gk-02",
    "title": "More, fewer, same",
    "family": "gk",
    "widget": "ten-frame"
  },
  {
    "id": "gk-03",
    "title": "Make 10",
    "family": "gk",
    "widget": "ten-frame"
  },
  {
    "id": "gk-04",
    "title": "Repeat & grow patterns",
    "family": "gk",
    "widget": "pattern-blocks"
  },
  {
    "id": "gk-05",
    "title": "Shapes all around",
    "family": "gk",
    "widget": "shape-sorter"
  },
  {
    "id": "gk-06",
    "title": "3-D solids in the room",
    "family": "gk",
    "widget": "nets-3d"
  },
  {
    "id": "gk-07",
    "title": "Measure by comparing",
    "family": "gk",
    "widget": "shape-sorter"
  },
  {
    "id": "gk-08",
    "title": "Data & chance language",
    "family": "gk",
    "widget": "bar-chart-builder"
  },
  {
    "id": "g1-01",
    "title": "Numbers to 100, tens & ones",
    "family": "g1",
    "widget": "place-value"
  },
  {
    "id": "g1-02",
    "title": "Skip counting",
    "family": "g1",
    "widget": "number-line"
  },
  {
    "id": "g1-03",
    "title": "Add/subtract to 20 with strategies",
    "family": "g1",
    "widget": "ten-frame"
  },
  {
    "id": "g1-04",
    "title": "Add/subtract to 100",
    "family": "g1",
    "widget": "place-value"
  },
  {
    "id": "g1-05",
    "title": "Money & equality",
    "family": "g1",
    "widget": "percent-bar"
  },
  {
    "id": "g1-06",
    "title": "Pattern rules in words",
    "family": "g1",
    "widget": "pattern-grower"
  },
  {
    "id": "g1-07",
    "title": "Shapes: sides, vertices, symmetry",
    "family": "g1",
    "widget": "triangle-lab"
  },
  {
    "id": "g1-08",
    "title": "Measure in centimetres",
    "family": "g1",
    "widget": "ruler"
  },
  {
    "id": "g1-09",
    "title": "Time to the hour & half-hour",
    "family": "g1",
    "widget": "clock"
  },
  {
    "id": "g1-10",
    "title": "Graphs that tell a story",
    "family": "g1",
    "widget": "bar-chart-builder"
  },
  {
    "id": "g2-01",
    "title": "Numbers to 1 000",
    "family": "g2",
    "widget": "place-value"
  },
  {
    "id": "g2-02",
    "title": "Odd/even & skip patterns",
    "family": "g2",
    "widget": "number-line"
  },
  {
    "id": "g2-03",
    "title": "Two-digit add/subtract fluently",
    "family": "g2",
    "widget": "place-value"
  },
  {
    "id": "g2-04",
    "title": "Equal groups & arrays",
    "family": "g2",
    "widget": "fraction-bars"
  },
  {
    "id": "g2-05",
    "title": "Fractions of a whole",
    "family": "g2",
    "widget": "fraction-bars"
  },
  {
    "id": "g2-06",
    "title": "Patterns: rules, tables, charts",
    "family": "g2",
    "widget": "pattern-grower"
  },
  {
    "id": "g2-07",
    "title": "3-D objects, nets, views",
    "family": "g2",
    "widget": "nets-3d"
  },
  {
    "id": "g2-08",
    "title": "Perimeter idea & standard units",
    "family": "g2",
    "widget": "circle-measure"
  },
  {
    "id": "g2-09",
    "title": "Bar graphs at scale",
    "family": "g2",
    "widget": "bar-chart-builder"
  },
  {
    "id": "g2-10",
    "title": "Probability experiments",
    "family": "g2",
    "widget": "spinner"
  },
  {
    "id": "g3-01",
    "title": "Place value to 10 000",
    "family": "g3",
    "widget": "place-value"
  },
  {
    "id": "g3-02",
    "title": "Multiply/divide facts & strategies",
    "family": "g3",
    "widget": "array-grid"
  },
  {
    "id": "g3-03",
    "title": "Multi-digit × 1-digit; ÷ with remainders",
    "family": "g3",
    "widget": "array-grid"
  },
  {
    "id": "g3-04",
    "title": "Unit fractions on the number line",
    "family": "g3",
    "widget": "number-line"
  },
  {
    "id": "g3-05",
    "title": "Pattern rules as expressions",
    "family": "g3",
    "widget": "pattern-grower"
  },
  {
    "id": "g3-06",
    "title": "Angles & lines",
    "family": "g3",
    "widget": "triangle-lab"
  },
  {
    "id": "g3-07",
    "title": "Perimeter & area (arrays)",
    "family": "g3",
    "widget": "pythagoras"
  },
  {
    "id": "g3-08",
    "title": "Time: minutes, elapsed time",
    "family": "g3",
    "widget": "clock"
  },
  {
    "id": "g3-09",
    "title": "Mass/capacity",
    "family": "g3",
    "widget": "balance-scale"
  },
  {
    "id": "g3-10",
    "title": "Data: bar & line graphs at scale",
    "family": "g3",
    "widget": "bar-chart-builder"
  },
  {
    "id": "g3-11",
    "title": "Chance: certain/probable/impossible",
    "family": "g3",
    "widget": "spinner"
  },
  {
    "id": "g3-12",
    "title": "Modelling mini-cycle (QC/ON style)",
    "family": "g3",
    "widget": "bar-chart-builder"
  },
  {
    "id": "g4-01",
    "title": "Decimals to hundredths",
    "family": "g4",
    "widget": "number-line"
  },
  {
    "id": "g4-02",
    "title": "Add/subtract decimals & money",
    "family": "g4",
    "widget": "place-value"
  },
  {
    "id": "g4-03",
    "title": "3-digit × 1-digit; division with remainders as fractions",
    "family": "g4",
    "widget": "array-grid"
  },
  {
    "id": "g4-04",
    "title": "Fraction equivalence & comparison",
    "family": "g4",
    "widget": "fraction-bars"
  },
  {
    "id": "g4-05",
    "title": "Patterns: tables, charts, first graphs",
    "family": "g4",
    "widget": "pattern-grower"
  },
  {
    "id": "g4-06",
    "title": "Angles & symmetry deepened",
    "family": "g4",
    "widget": "triangle-lab"
  },
  {
    "id": "g4-07",
    "title": "Area & perimeter of rectangles/composties",
    "family": "g4",
    "widget": "area-grid"
  },
  {
    "id": "g4-08",
    "title": "Elapsed time & schedules",
    "family": "g4",
    "widget": "clock"
  },
  {
    "id": "g4-09",
    "title": "Line graphs & averages as fair share",
    "family": "g4",
    "widget": "bar-chart-builder"
  },
  {
    "id": "g4-10",
    "title": "Probability: theoretical vs experimental",
    "family": "g4",
    "widget": "spinner"
  },
  {
    "id": "g4-11",
    "title": "Transformations intro",
    "family": "g4",
    "widget": "coordinate-plane"
  },
  {
    "id": "g4-12",
    "title": "Financial numeracy (ON/BC)",
    "family": "g4",
    "widget": "percent-bar"
  },
  {
    "id": "g5-01",
    "title": "Place value to millions & thousandths",
    "family": "g5",
    "widget": "place-value"
  },
  {
    "id": "g5-02",
    "title": "Multiply/divide decimals",
    "family": "g5",
    "widget": "area-grid"
  },
  {
    "id": "g5-03",
    "title": "Add/subtract fractions (unlike denominators)",
    "family": "g5",
    "widget": "fraction-bars"
  },
  {
    "id": "g5-04",
    "title": "Mixed numbers & improper fractions",
    "family": "g5",
    "widget": "number-line"
  },
  {
    "id": "g5-05",
    "title": "Integers in context",
    "family": "g5",
    "widget": "integer-chips"
  },
  {
    "id": "g5-06",
    "title": "Expressions & one-step equations",
    "family": "g5",
    "widget": "algebra-balance"
  },
  {
    "id": "g5-07",
    "title": "Coordinate plane (first quadrant)",
    "family": "g5",
    "widget": "coordinate-plane"
  },
  {
    "id": "g5-08",
    "title": "Area of triangles/parallelograms; volume of prisms",
    "family": "g5",
    "widget": "pythagoras"
  },
  {
    "id": "g5-09",
    "title": "Transformations & angle sums",
    "family": "g5",
    "widget": "coordinate-plane"
  },
  {
    "id": "g5-10",
    "title": "Data: mean/median/mode & range",
    "family": "g5",
    "widget": "box-plot"
  },
  {
    "id": "g5-11",
    "title": "Probability: trees & two events",
    "family": "g5",
    "widget": "spinner"
  },
  {
    "id": "g5-12",
    "title": "Financial & estimation fluency (ON/BC)",
    "family": "g5",
    "widget": "percent-bar"
  },
  {
    "id": "g6-01",
    "title": "Factors, multiples, prime/composite; GCF/LCM",
    "family": "g6",
    "widget": "factor-venn"
  },
  {
    "id": "g6-02",
    "title": "Integer operations",
    "family": "g6",
    "widget": "integer-chips"
  },
  {
    "id": "g6-03",
    "title": "Fractions ×/÷ fractions",
    "family": "g6",
    "widget": "fraction-bars"
  },
  {
    "id": "g6-04",
    "title": "Percent & ratio as operators",
    "family": "g6",
    "widget": "percent-bar"
  },
  {
    "id": "g6-05",
    "title": "Ratios, rates, unit rates",
    "family": "g6",
    "widget": "percent-bar"
  },
  {
    "id": "g6-06",
    "title": "Linear patterns: tables→graphs→rules",
    "family": "g6",
    "widget": "linear-explorer"
  },
  {
    "id": "g6-07",
    "title": "Expressions & equations (1-step, rational coefficients)",
    "family": "g6",
    "widget": "algebra-balance"
  },
  {
    "id": "g6-08",
    "title": "Geometry: angles, polygons, constructions",
    "family": "g6",
    "widget": "angle-builder"
  },
  {
    "id": "g6-09",
    "title": "Transformations: congruence & similarity",
    "family": "g6",
    "widget": "coordinate-plane"
  },
  {
    "id": "g6-10",
    "title": "Area, surface area, volume",
    "family": "g6",
    "widget": "nets-3d"
  },
  {
    "id": "g6-11",
    "title": "Circles: circumference & area",
    "family": "g6",
    "widget": "circle-measure"
  },
  {
    "id": "g6-12",
    "title": "Data: scatter-plot intro & spread",
    "family": "g6",
    "widget": "scatter-builder"
  },
  {
    "id": "g6-13",
    "title": "Probability two events & fairness",
    "family": "g6",
    "widget": "spinner"
  },
  {
    "id": "g6-14",
    "title": "Modelling & financial synthesis",
    "family": "g6",
    "widget": "finance-graph"
  },
  {
    "id": "g7-01",
    "title": "Rational numbers: order & equivalence",
    "family": "g7",
    "widget": "number-line"
  },
  {
    "id": "g7-02",
    "title": "Add/subtract rationals",
    "family": "g7",
    "widget": "integer-chips"
  },
  {
    "id": "g7-03",
    "title": "Multiply/divide rationals",
    "family": "g7",
    "widget": "fraction-bars"
  },
  {
    "id": "g7-04",
    "title": "Proportional reasoning I",
    "family": "g7",
    "widget": "percent-bar"
  },
  {
    "id": "g7-05",
    "title": "Linear patterns → algebraic expressions",
    "family": "g7",
    "widget": "pattern-grower"
  },
  {
    "id": "g7-06",
    "title": "Solve equations & inequalities",
    "family": "g7",
    "widget": "algebra-balance"
  },
  {
    "id": "g7-07",
    "title": "Coding I: events, sequential & concurrent",
    "family": "g7",
    "widget": "code-blocks"
  },
  {
    "id": "g7-08",
    "title": "Transformations & similarity",
    "family": "g7",
    "widget": "coordinate-plane"
  },
  {
    "id": "g7-09",
    "title": "Angles: parallel lines & polygons",
    "family": "g7",
    "widget": "triangle-lab"
  },
  {
    "id": "g7-10",
    "title": "Circles: area, circumference, sectors",
    "family": "g7",
    "widget": "circle-measure"
  },
  {
    "id": "g7-11",
    "title": "Surface area & volume (prisms/cylinders)",
    "family": "g7",
    "widget": "nets-3d"
  },
  {
    "id": "g7-12",
    "title": "Data: circle graphs & honest graphs",
    "family": "g7",
    "widget": "bar-chart-builder"
  },
  {
    "id": "g7-13",
    "title": "Probability: independent events",
    "family": "g7",
    "widget": "spinner"
  },
  {
    "id": "g7-14",
    "title": "Financial literacy: budgets & simple growth",
    "family": "g7",
    "widget": "finance-graph"
  },
  {
    "id": "g7-15",
    "title": "Estimation & reasonableness",
    "family": "g7",
    "widget": "number-line"
  },
  {
    "id": "g7-16",
    "title": "Modelling cycle (full)",
    "family": "g7",
    "widget": "linear-explorer"
  },
  {
    "id": "g8-01",
    "title": "Real numbers & square roots",
    "family": "g8",
    "widget": "number-line"
  },
  {
    "id": "g8-02",
    "title": "Scientific notation",
    "family": "g8",
    "widget": "place-value"
  },
  {
    "id": "g8-03",
    "title": "Polynomials (integer coefficients)",
    "family": "g8",
    "widget": "algebra-balance"
  },
  {
    "id": "g8-04",
    "title": "Linear relations: growing AND shrinking",
    "family": "g8",
    "widget": "linear-explorer"
  },
  {
    "id": "g8-05",
    "title": "Equations & inequalities fluent",
    "family": "g8",
    "widget": "algebra-balance"
  },
  {
    "id": "g8-06",
    "title": "Coding II: variables & data",
    "family": "g8",
    "widget": "code-blocks"
  },
  {
    "id": "g8-07",
    "title": "Pythagoras: model & solve",
    "family": "g8",
    "widget": "pythagoras"
  },
  {
    "id": "g8-08",
    "title": "Views, tessellations & scale models",
    "family": "g8",
    "widget": "nets-3d"
  },
  {
    "id": "g8-09",
    "title": "Composite measurement",
    "family": "g8",
    "widget": "area-grid"
  },
  {
    "id": "g8-10",
    "title": "Metric prefixes & conversions",
    "family": "g8",
    "widget": "number-line"
  },
  {
    "id": "g8-11",
    "title": "Two-variable data: scatter & correlation",
    "family": "g8",
    "widget": "scatter-builder"
  },
  {
    "id": "g8-12",
    "title": "Outliers & shape of distributions",
    "family": "g8",
    "widget": "box-plot"
  },
  {
    "id": "g8-13",
    "title": "Probability: dependent events, Venn & trees",
    "family": "g8",
    "widget": "spinner"
  },
  {
    "id": "g8-14",
    "title": "Financial: compound interest & credit",
    "family": "g8",
    "widget": "finance-graph"
  },
  {
    "id": "g8-15",
    "title": "Similarity & dimension effects",
    "family": "g8",
    "widget": "triangle-lab"
  },
  {
    "id": "g8-16",
    "title": "Modelling synthesis (G8)",
    "family": "g8",
    "widget": "linear-explorer"
  },
  {
    "id": "g9-01",
    "title": "Powers & exponent laws",
    "family": "g9",
    "widget": "number-line"
  },
  {
    "id": "g9-02",
    "title": "Scientific notation & rational ops",
    "family": "g9",
    "widget": "place-value"
  },
  {
    "id": "g9-03",
    "title": "Number sets, density & ratios",
    "family": "g9",
    "widget": "number-line"
  },
  {
    "id": "g9-04",
    "title": "Polynomial equivalence",
    "family": "g9",
    "widget": "algebra-balance"
  },
  {
    "id": "g9-05",
    "title": "Solve equations fluently (rational coefficients)",
    "family": "g9",
    "widget": "algebra-balance"
  },
  {
    "id": "g9-06",
    "title": "Linear relations: triangulate",
    "family": "g9",
    "widget": "linear-explorer"
  },
  {
    "id": "g9-07",
    "title": "Transformations of linear functions",
    "family": "g9",
    "widget": "function-grapher"
  },
  {
    "id": "g9-08",
    "title": "Non-linear relations",
    "family": "g9",
    "widget": "function-grapher"
  },
  {
    "id": "g9-09",
    "title": "Inequalities & feasible regions (intro)",
    "family": "g9",
    "widget": "linear-explorer"
  },
  {
    "id": "g9-10",
    "title": "Coding with variables (ON C2)",
    "family": "g9",
    "widget": "code-blocks"
  },
  {
    "id": "g9-11",
    "title": "Data: quartiles & box plots",
    "family": "g9",
    "widget": "box-plot"
  },
  {
    "id": "g9-12",
    "title": "Scatter, line of best fit & regression (tech)",
    "family": "g9",
    "widget": "scatter-builder"
  },
  {
    "id": "g9-13",
    "title": "Geometry: Pythagoras composites & similarity",
    "family": "g9",
    "widget": "pythagoras"
  },
  {
    "id": "g9-14",
    "title": "3-D measurement relationships",
    "family": "g9",
    "widget": "nets-3d"
  },
  {
    "id": "g9-15",
    "title": "Financial: appreciation, depreciation, interest",
    "family": "g9",
    "widget": "finance-graph"
  },
  {
    "id": "g9-16",
    "title": "Modelling cycle (assessed)",
    "family": "g9",
    "widget": "box-plot"
  },
  {
    "id": "g9-17",
    "title": "Number fluency sprint (exam mode)",
    "family": "g9",
    "widget": "quiz-timer"
  },
  {
    "id": "g9-18",
    "title": "Grade 10 readiness bridge",
    "family": "g9",
    "widget": "function-grapher"
  },
  {
    "id": "c10-01",
    "title": "Exponent laws with integral bases",
    "family": "c10",
    "widget": "number-line"
  },
  {
    "id": "c10-02",
    "title": "Radicals: simplify & operations",
    "family": "c10",
    "widget": "pythagoras"
  },
  {
    "id": "c10-03",
    "title": "Polynomial factoring fluency",
    "family": "c10",
    "widget": "algebra-balance"
  },
  {
    "id": "c10-04",
    "title": "Relations vs functions",
    "family": "c10",
    "widget": "function-grapher"
  },
  {
    "id": "c10-05",
    "title": "Linear functions & slope-point form",
    "family": "c10",
    "widget": "linear-explorer"
  },
  {
    "id": "c10-06",
    "title": "Systems of linear equations",
    "family": "c10",
    "widget": "linear-explorer"
  },
  {
    "id": "c10-07",
    "title": "Analytic geometry",
    "family": "c10",
    "widget": "coordinate-plane"
  },
  {
    "id": "c10-08",
    "title": "Circles: equation & properties",
    "family": "c10",
    "widget": "circle-measure"
  },
  {
    "id": "c10-09",
    "title": "Quadratic functions: vertex form & formula",
    "family": "c10",
    "widget": "function-grapher"
  },
  {
    "id": "c10-10",
    "title": "Solving quadratics",
    "family": "c10",
    "widget": "function-grapher"
  },
  {
    "id": "c10-11",
    "title": "Right-triangle trigonometry",
    "family": "c10",
    "widget": "triangle-lab"
  },
  {
    "id": "c10-12",
    "title": "Sine & cosine laws (acute contexts)",
    "family": "c10",
    "widget": "triangle-lab"
  },
  {
    "id": "c10-13",
    "title": "Permutations & combinations intro",
    "family": "c10",
    "widget": "counting-tree"
  },
  {
    "id": "c10-14",
    "title": "Probability of mutually exclusive / independent events",
    "family": "c10",
    "widget": "spinner"
  },
  {
    "id": "c10-15",
    "title": "Finance: simple & compound growth",
    "family": "c10",
    "widget": "finance-graph"
  },
  {
    "id": "c10-16",
    "title": "Slope of a line as rate (pre-calculus bridge)",
    "family": "c10",
    "widget": "rate-secant"
  },
  {
    "id": "c10-17",
    "title": "Function transformations (linear/quadratic)",
    "family": "c10",
    "widget": "function-grapher"
  },
  {
    "id": "c10-18",
    "title": "Common-course synthesis & stream choice",
    "family": "c10",
    "widget": "quiz-timer"
  },
  {
    "id": "pc-01",
    "title": "Function transformations systematic",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-02",
    "title": "Function operations & composition",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-03",
    "title": "Inverses: graphs & equations",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-04",
    "title": "Polynomial functions: leading behaviour",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-05",
    "title": "Factor/remainder theorems & graphing",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-06",
    "title": "Rational functions",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-07",
    "title": "Radical & reciprocal parents",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-08",
    "title": "Exponential laws & rational exponents",
    "family": "pc",
    "widget": "finance-graph"
  },
  {
    "id": "pc-09",
    "title": "Logarithms: meaning & laws",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-10",
    "title": "Exponential & logarithmic equations",
    "family": "pc",
    "widget": "finance-graph"
  },
  {
    "id": "pc-11",
    "title": "Applications: finance & decay modelling",
    "family": "pc",
    "widget": "finance-graph"
  },
  {
    "id": "pc-12",
    "title": "Arithmetic sequences & series",
    "family": "pc",
    "widget": "pattern-grower"
  },
  {
    "id": "pc-13",
    "title": "Geometric sequences & series",
    "family": "pc",
    "widget": "finance-graph"
  },
  {
    "id": "pc-14",
    "title": "Radians & arc length",
    "family": "pc",
    "widget": "unit-circle"
  },
  {
    "id": "pc-15",
    "title": "Trig graphs: sin/cos/tan transformations",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-16",
    "title": "Trig identities I",
    "family": "pc",
    "widget": "unit-circle"
  },
  {
    "id": "pc-17",
    "title": "Compound angle & double-angle identities",
    "family": "pc",
    "widget": "unit-circle"
  },
  {
    "id": "pc-18",
    "title": "Trig equations",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-19",
    "title": "Sine law & cosine law (oblique, ambiguous case)",
    "family": "pc",
    "widget": "triangle-lab"
  },
  {
    "id": "pc-20",
    "title": "Vector & resultant preview (where PC includes it)",
    "family": "pc",
    "widget": "vector-arrow"
  },
  {
    "id": "pc-21",
    "title": "Conic sections as relations (BC PC12 / AB)",
    "family": "pc",
    "widget": "conic-grapher"
  },
  {
    "id": "pc-22",
    "title": "Binomial theorem",
    "family": "pc",
    "widget": "counting-tree"
  },
  {
    "id": "pc-23",
    "title": "Rational expressions & equations (senior)",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-24",
    "title": "Systems & inequalities (senior)",
    "family": "pc",
    "widget": "linear-explorer"
  },
  {
    "id": "pc-25",
    "title": "Modelling with sinusoidal data",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "pc-26",
    "title": "Limits preview (bridge to calculus)",
    "family": "pc",
    "widget": "rate-secant"
  },
  {
    "id": "pc-27",
    "title": "Rates of change preview",
    "family": "pc",
    "widget": "rate-secant"
  },
  {
    "id": "pc-28",
    "title": "Pre-calculus synthesis exam mode",
    "family": "pc",
    "widget": "quiz-timer"
  },
  {
    "id": "pc-29",
    "title": "Calculus-readiness bridge",
    "family": "pc",
    "widget": "rate-secant"
  },
  {
    "id": "pc-30",
    "title": "Advanced applications (extension)",
    "family": "pc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-01",
    "title": "Limits: one-sided & infinity",
    "family": "calc",
    "widget": "rate-secant"
  },
  {
    "id": "calc-02",
    "title": "Limit laws & indeterminate forms",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-03",
    "title": "Continuity & IVT",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-04",
    "title": "Derivative as limit",
    "family": "calc",
    "widget": "rate-secant"
  },
  {
    "id": "calc-05",
    "title": "Power rule & basic derivatives",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-06",
    "title": "Product & quotient rules",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-07",
    "title": "Chain rule",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-08",
    "title": "Trigonometric derivatives",
    "family": "calc",
    "widget": "unit-circle"
  },
  {
    "id": "calc-09",
    "title": "Exponential/log derivatives",
    "family": "calc",
    "widget": "finance-graph"
  },
  {
    "id": "calc-10",
    "title": "Implicit differentiation (where in POS)",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-11",
    "title": "Tangents, normals & velocities",
    "family": "calc",
    "widget": "rate-secant"
  },
  {
    "id": "calc-12",
    "title": "First derivative test & extrema",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-13",
    "title": "Second derivative & concavity",
    "family": "calc",
    "widget": "triple-graph"
  },
  {
    "id": "calc-14",
    "title": "Curve sketching synthesis",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-15",
    "title": "Optimization I (geometric)",
    "family": "calc",
    "widget": "rate-secant"
  },
  {
    "id": "calc-16",
    "title": "Optimization II (applied)",
    "family": "calc",
    "widget": "finance-graph"
  },
  {
    "id": "calc-17",
    "title": "Related rates (where in POS)",
    "family": "calc",
    "widget": "circle-measure"
  },
  {
    "id": "calc-18",
    "title": "Antiderivatives & initial conditions",
    "family": "calc",
    "widget": "function-grapher"
  },
  {
    "id": "calc-19",
    "title": "Definite integrals & area (intro)",
    "family": "calc",
    "widget": "rate-secant"
  },
  {
    "id": "calc-20",
    "title": "Fundamental theorem fluency",
    "family": "calc",
    "widget": "finance-graph"
  },
  {
    "id": "calc-21",
    "title": "Vectors: 2-D operations",
    "family": "calc",
    "widget": "vector-arrow"
  },
  {
    "id": "calc-22",
    "title": "Vectors: 3-D, dot product & angles",
    "family": "calc",
    "widget": "vector-arrow"
  },
  {
    "id": "calc-23",
    "title": "Lines & planes in 3-D",
    "family": "calc",
    "widget": "vector-arrow"
  },
  {
    "id": "calc-24",
    "title": "Calculus & vectors synthesis",
    "family": "calc",
    "widget": "quiz-timer"
  },
  {
    "id": "found-01",
    "title": "Quadratic modelling: graphs",
    "family": "found",
    "widget": "function-grapher"
  },
  {
    "id": "found-02",
    "title": "Quadratic solving in context",
    "family": "found",
    "widget": "function-grapher"
  },
  {
    "id": "found-03",
    "title": "Exponential modelling",
    "family": "found",
    "widget": "finance-graph"
  },
  {
    "id": "found-04",
    "title": "Finance: compound interest & annuities",
    "family": "found",
    "widget": "finance-graph"
  },
  {
    "id": "found-05",
    "title": "Finance: mortgages & credit cost",
    "family": "found",
    "widget": "finance-graph"
  },
  {
    "id": "found-06",
    "title": "Right-triangle trig applications",
    "family": "found",
    "widget": "triangle-lab"
  },
  {
    "id": "found-07",
    "title": "Sine & cosine laws applied",
    "family": "found",
    "widget": "triangle-lab"
  },
  {
    "id": "found-08",
    "title": "Combinatorics: permutations",
    "family": "found",
    "widget": "counting-tree"
  },
  {
    "id": "found-09",
    "title": "Combinations & binomial probability",
    "family": "found",
    "widget": "counting-tree"
  },
  {
    "id": "found-10",
    "title": "Probability: conditional & two-way tables",
    "family": "found",
    "widget": "bar-chart-builder"
  },
  {
    "id": "found-11",
    "title": "Probability distributions: binomial & normal intro",
    "family": "found",
    "widget": "spinner"
  },
  {
    "id": "found-12",
    "title": "Statistics: one-variable analysis",
    "family": "found",
    "widget": "box-plot"
  },
  {
    "id": "found-13",
    "title": "Statistics: normal distribution problems",
    "family": "found",
    "widget": "normal-curve"
  },
  {
    "id": "found-14",
    "title": "Logical reasoning & optimization (discrete)",
    "family": "found",
    "widget": "linear-explorer"
  },
  {
    "id": "found-15",
    "title": "Set theory & logic",
    "family": "found",
    "widget": "venn-canvas"
  },
  {
    "id": "found-16",
    "title": "Geometry: circles & angles",
    "family": "found",
    "widget": "circle-measure"
  },
  {
    "id": "found-17",
    "title": "Conic sections as relations (BC F12)",
    "family": "found",
    "widget": "conic-grapher"
  },
  {
    "id": "found-18",
    "title": "Sequences in contexts",
    "family": "found",
    "widget": "pattern-grower"
  },
  {
    "id": "found-19",
    "title": "Functions fluency for foundations",
    "family": "found",
    "widget": "function-grapher"
  },
  {
    "id": "found-20",
    "title": "Data mini-investigation",
    "family": "found",
    "widget": "box-plot"
  },
  {
    "id": "found-21",
    "title": "Foundations synthesis (diploma-style)",
    "family": "found",
    "widget": "quiz-timer"
  },
  {
    "id": "found-22",
    "title": "Post-secondary bridge",
    "family": "found",
    "widget": "math-path"
  },
  {
    "id": "work-01",
    "title": "Proportional reasoning for work",
    "family": "work",
    "widget": "percent-bar"
  },
  {
    "id": "work-02",
    "title": "Measurement: SI & imperial, precision",
    "family": "work",
    "widget": "number-line"
  },
  {
    "id": "work-03",
    "title": "Percent in pay & pricing",
    "family": "work",
    "widget": "percent-bar"
  },
  {
    "id": "work-04",
    "title": "Personal finance I: budgeting",
    "family": "work",
    "widget": "finance-graph"
  },
  {
    "id": "work-05",
    "title": "Personal finance II: credit & loans",
    "family": "work",
    "widget": "finance-graph"
  },
  {
    "id": "work-06",
    "title": "Personal finance III: saving & investing basics",
    "family": "work",
    "widget": "finance-graph"
  },
  {
    "id": "work-07",
    "title": "Small business basics",
    "family": "work",
    "widget": "linear-explorer"
  },
  {
    "id": "work-08",
    "title": "Geometry: angles & Pythagoras on site",
    "family": "work",
    "widget": "pythagoras"
  },
  {
    "id": "work-09",
    "title": "Right-triangle trigonometry",
    "family": "work",
    "widget": "triangle-lab"
  },
  {
    "id": "work-10",
    "title": "Sine & cosine laws (Grade 12 workplace)",
    "family": "work",
    "widget": "triangle-lab"
  },
  {
    "id": "work-11",
    "title": "Area, surface area & volume for work",
    "family": "work",
    "widget": "nets-3d"
  },
  {
    "id": "work-12",
    "title": "Linear models at work",
    "family": "work",
    "widget": "linear-explorer"
  },
  {
    "id": "work-13",
    "title": "Interpreting quadratics",
    "family": "work",
    "widget": "function-grapher"
  },
  {
    "id": "work-14",
    "title": "Statistics literacy I: graphs & centre",
    "family": "work",
    "widget": "bar-chart-builder"
  },
  {
    "id": "work-15",
    "title": "Statistics literacy II: spread & probability",
    "family": "work",
    "widget": "box-plot"
  },
  {
    "id": "work-16",
    "title": "Spatial & logical reasoning",
    "family": "work",
    "widget": "nets-3d"
  },
  {
    "id": "work-17",
    "title": "Data in trades: measurement error",
    "family": "work",
    "widget": "number-line"
  },
  {
    "id": "work-18",
    "title": "Workplace project I: housing costs",
    "family": "work",
    "widget": "finance-graph"
  },
  {
    "id": "work-19",
    "title": "Workplace project II: vehicle costs",
    "family": "work",
    "widget": "finance-graph"
  },
  {
    "id": "work-20",
    "title": "Workplace project III: business plan numerics",
    "family": "work",
    "widget": "linear-explorer"
  },
  {
    "id": "work-21",
    "title": "Workplace synthesis (exam/course mode)",
    "family": "work",
    "widget": "quiz-timer"
  },
  {
    "id": "work-22",
    "title": "Apprenticeship bridge",
    "family": "work",
    "widget": "math-path"
  },
  {
    "id": "data-01",
    "title": "Sampling designs & bias",
    "family": "data",
    "widget": "sample-builder"
  },
  {
    "id": "data-02",
    "title": "One-variable analysis",
    "family": "data",
    "widget": "box-plot"
  },
  {
    "id": "data-03",
    "title": "Counting: permutations & combinations",
    "family": "data",
    "widget": "counting-tree"
  },
  {
    "id": "data-04",
    "title": "Binomial theorem & probability",
    "family": "data",
    "widget": "counting-tree"
  },
  {
    "id": "data-05",
    "title": "Probability: conditional, Bayes intro",
    "family": "data",
    "widget": "venn-canvas"
  },
  {
    "id": "data-06",
    "title": "Random variables & expectation",
    "family": "data",
    "widget": "spinner"
  },
  {
    "id": "data-07",
    "title": "Binomial distribution",
    "family": "data",
    "widget": "binomial-hist"
  },
  {
    "id": "data-08",
    "title": "Normal distribution & z-scores",
    "family": "data",
    "widget": "normal-curve"
  },
  {
    "id": "data-09",
    "title": "Sampling distributions & CLT intro",
    "family": "data",
    "widget": "sampling-sim"
  },
  {
    "id": "data-10",
    "title": "Confidence intervals intro (where offered)",
    "family": "data",
    "widget": "normal-curve"
  },
  {
    "id": "data-11",
    "title": "Two-variable: correlation & regression",
    "family": "data",
    "widget": "scatter-builder"
  },
  {
    "id": "data-12",
    "title": "Chi-square & categorical intro (extension where offered)",
    "family": "data",
    "widget": "venn-canvas"
  },
  {
    "id": "data-13",
    "title": "Probability distributions synthesis",
    "family": "data",
    "widget": "spinner"
  },
  {
    "id": "data-14",
    "title": "Investigation design",
    "family": "data",
    "widget": "plan-sheet"
  },
  {
    "id": "data-15",
    "title": "Data ethics & misleading displays",
    "family": "data",
    "widget": "bar-chart-builder"
  },
  {
    "id": "data-16",
    "title": "Data synthesis exam mode",
    "family": "data",
    "widget": "quiz-timer"
  },
  {
    "id": "geom-01",
    "title": "Euclidean proof structure",
    "family": "geom",
    "widget": "triangle-lab"
  },
  {
    "id": "geom-02",
    "title": "Triangle congruence & similarity proofs",
    "family": "geom",
    "widget": "triangle-lab"
  },
  {
    "id": "geom-03",
    "title": "Circle theorems",
    "family": "geom",
    "widget": "circle-measure"
  },
  {
    "id": "geom-04",
    "title": "Transformations & isometries",
    "family": "geom",
    "widget": "coordinate-plane"
  },
  {
    "id": "geom-05",
    "title": "Constructions",
    "family": "geom",
    "widget": "construction-canvas"
  },
  {
    "id": "geom-06",
    "title": "Conic sections geometrically",
    "family": "geom",
    "widget": "conic-grapher"
  },
  {
    "id": "geom-07",
    "title": "Analytic geometry proofs",
    "family": "geom",
    "widget": "coordinate-plane"
  },
  {
    "id": "geom-08",
    "title": "Spherical & non-Euclidean taste (extension)",
    "family": "geom",
    "widget": "globe-canvas"
  },
  {
    "id": "geom-09",
    "title": "Projective/desargues taste (extension)",
    "family": "geom",
    "widget": "coordinate-plane"
  },
  {
    "id": "geom-10",
    "title": "Geometry synthesis I",
    "family": "geom",
    "widget": "quiz-timer"
  },
  {
    "id": "geom-11",
    "title": "Geometry synthesis II: constructions + conics",
    "family": "geom",
    "widget": "construction-canvas"
  },
  {
    "id": "geom-12",
    "title": "Geometry capstone",
    "family": "geom",
    "widget": "plan-sheet"
  }
];


export const CANADA_COURSES: CanadaCourse[] = [
  {
    "jurisdiction": "BC",
    "name": "Kindergarten Mathematics (BC)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 1 Mathematics (BC)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 2 Mathematics (BC)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 3 Mathematics (BC)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 4 Mathematics (BC)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 5 Mathematics (BC)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 6 Mathematics (BC)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 7 Mathematics (BC)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Grade 8 Mathematics (BC)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Kindergarten Mathematics (AB)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 1 Mathematics (AB)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 2 Mathematics (AB)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 3 Mathematics (AB)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 4 Mathematics (AB)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 5 Mathematics (AB)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 6 Mathematics (AB)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 7 Mathematics (AB)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "AB",
    "name": "Grade 8 Mathematics (AB)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Kindergarten Mathematics (SK)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 1 Mathematics (SK)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 2 Mathematics (SK)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 3 Mathematics (SK)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 4 Mathematics (SK)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 5 Mathematics (SK)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 6 Mathematics (SK)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 7 Mathematics (SK)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "SK",
    "name": "Grade 8 Mathematics (SK)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Kindergarten Mathematics (MB)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 1 Mathematics (MB)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 2 Mathematics (MB)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 3 Mathematics (MB)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 4 Mathematics (MB)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 5 Mathematics (MB)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 6 Mathematics (MB)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 7 Mathematics (MB)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "MB",
    "name": "Grade 8 Mathematics (MB)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Kindergarten Mathematics (ON)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 1 Mathematics (ON)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 2 Mathematics (ON)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 3 Mathematics (ON)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 4 Mathematics (ON)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 5 Mathematics (ON)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 6 Mathematics (ON)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 7 Mathematics (ON)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "ON",
    "name": "Grade 8 Mathematics (ON)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Kindergarten Mathematics (QC)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 1 Mathematics (QC)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 2 Mathematics (QC)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 3 Mathematics (QC)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 4 Mathematics (QC)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 5 Mathematics (QC)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 6 Mathematics (QC)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 7 Mathematics (QC)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "QC",
    "name": "Grade 8 Mathematics (QC)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Kindergarten Mathematics (NS)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 1 Mathematics (NS)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 2 Mathematics (NS)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 3 Mathematics (NS)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 4 Mathematics (NS)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 5 Mathematics (NS)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 6 Mathematics (NS)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 7 Mathematics (NS)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NS",
    "name": "Grade 8 Mathematics (NS)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Kindergarten Mathematics (NB)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 1 Mathematics (NB)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 2 Mathematics (NB)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 3 Mathematics (NB)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 4 Mathematics (NB)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 5 Mathematics (NB)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 6 Mathematics (NB)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 7 Mathematics (NB)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NB",
    "name": "Grade 8 Mathematics (NB)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Kindergarten Mathematics (PEI)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 1 Mathematics (PEI)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 2 Mathematics (PEI)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 3 Mathematics (PEI)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 4 Mathematics (PEI)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 5 Mathematics (PEI)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 6 Mathematics (PEI)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 7 Mathematics (PEI)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "PEI",
    "name": "Grade 8 Mathematics (PEI)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Kindergarten Mathematics (NL)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 1 Mathematics (NL)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 2 Mathematics (NL)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 3 Mathematics (NL)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 4 Mathematics (NL)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 5 Mathematics (NL)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 6 Mathematics (NL)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 7 Mathematics (NL)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NL",
    "name": "Grade 8 Mathematics (NL)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Kindergarten Mathematics (YT)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 1 Mathematics (YT)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 2 Mathematics (YT)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 3 Mathematics (YT)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 4 Mathematics (YT)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 5 Mathematics (YT)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 6 Mathematics (YT)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 7 Mathematics (YT)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 8 Mathematics (YT)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "YT",
    "name": "Grade 9 Mathematics (YT)",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01,g9-02,g9-03,g9-04,g9-05,g9-06,g9-07,g9-08,g9-09,g9-10,g9-11,g9-12,g9-13,g9-14,g9-15,g9-16,g9-17,g9-18",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Kindergarten Mathematics (NT)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 1 Mathematics (NT)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 2 Mathematics (NT)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 3 Mathematics (NT)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 4 Mathematics (NT)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 5 Mathematics (NT)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 6 Mathematics (NT)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 7 Mathematics (NT)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 8 Mathematics (NT)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NT",
    "name": "Grade 9 Mathematics (NT)",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01,g9-02,g9-03,g9-04,g9-05,g9-06,g9-07,g9-08,g9-09,g9-10,g9-11,g9-12,g9-13,g9-14,g9-15,g9-16,g9-17,g9-18",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Kindergarten Mathematics (NU)",
    "grade": 0,
    "lessonIds": [
      "gk-01",
      "gk-02",
      "gk-03",
      "gk-04",
      "gk-05",
      "gk-06",
      "gk-07",
      "gk-08"
    ],
    "rangeText": "gk-01,gk-02,gk-03,gk-04,gk-05,gk-06,gk-07,gk-08",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 1 Mathematics (NU)",
    "grade": 1,
    "lessonIds": [
      "g1-01",
      "g1-02",
      "g1-03",
      "g1-04",
      "g1-05",
      "g1-06",
      "g1-07",
      "g1-08",
      "g1-09",
      "g1-10"
    ],
    "rangeText": "g1-01,g1-02,g1-03,g1-04,g1-05,g1-06,g1-07,g1-08,g1-09,g1-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 2 Mathematics (NU)",
    "grade": 2,
    "lessonIds": [
      "g2-01",
      "g2-02",
      "g2-03",
      "g2-04",
      "g2-05",
      "g2-06",
      "g2-07",
      "g2-08",
      "g2-09",
      "g2-10"
    ],
    "rangeText": "g2-01,g2-02,g2-03,g2-04,g2-05,g2-06,g2-07,g2-08,g2-09,g2-10",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 3 Mathematics (NU)",
    "grade": 3,
    "lessonIds": [
      "g3-01",
      "g3-02",
      "g3-03",
      "g3-04",
      "g3-05",
      "g3-06",
      "g3-07",
      "g3-08",
      "g3-09",
      "g3-10",
      "g3-11",
      "g3-12"
    ],
    "rangeText": "g3-01,g3-02,g3-03,g3-04,g3-05,g3-06,g3-07,g3-08,g3-09,g3-10,g3-11,g3-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 4 Mathematics (NU)",
    "grade": 4,
    "lessonIds": [
      "g4-01",
      "g4-02",
      "g4-03",
      "g4-04",
      "g4-05",
      "g4-06",
      "g4-07",
      "g4-08",
      "g4-09",
      "g4-10",
      "g4-11",
      "g4-12"
    ],
    "rangeText": "g4-01,g4-02,g4-03,g4-04,g4-05,g4-06,g4-07,g4-08,g4-09,g4-10,g4-11,g4-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 5 Mathematics (NU)",
    "grade": 5,
    "lessonIds": [
      "g5-01",
      "g5-02",
      "g5-03",
      "g5-04",
      "g5-05",
      "g5-06",
      "g5-07",
      "g5-08",
      "g5-09",
      "g5-10",
      "g5-11",
      "g5-12"
    ],
    "rangeText": "g5-01,g5-02,g5-03,g5-04,g5-05,g5-06,g5-07,g5-08,g5-09,g5-10,g5-11,g5-12",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 6 Mathematics (NU)",
    "grade": 6,
    "lessonIds": [
      "g6-01",
      "g6-02",
      "g6-03",
      "g6-04",
      "g6-05",
      "g6-06",
      "g6-07",
      "g6-08",
      "g6-09",
      "g6-10",
      "g6-11",
      "g6-12",
      "g6-13",
      "g6-14"
    ],
    "rangeText": "g6-01,g6-02,g6-03,g6-04,g6-05,g6-06,g6-07,g6-08,g6-09,g6-10,g6-11,g6-12,g6-13,g6-14",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 7 Mathematics (NU)",
    "grade": 7,
    "lessonIds": [
      "g7-01",
      "g7-02",
      "g7-03",
      "g7-04",
      "g7-05",
      "g7-06",
      "g7-07",
      "g7-08",
      "g7-09",
      "g7-10",
      "g7-11",
      "g7-12",
      "g7-13",
      "g7-14",
      "g7-15",
      "g7-16"
    ],
    "rangeText": "g7-01,g7-02,g7-03,g7-04,g7-05,g7-06,g7-07,g7-08,g7-09,g7-10,g7-11,g7-12,g7-13,g7-14,g7-15,g7-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 8 Mathematics (NU)",
    "grade": 8,
    "lessonIds": [
      "g8-01",
      "g8-02",
      "g8-03",
      "g8-04",
      "g8-05",
      "g8-06",
      "g8-07",
      "g8-08",
      "g8-09",
      "g8-10",
      "g8-11",
      "g8-12",
      "g8-13",
      "g8-14",
      "g8-15",
      "g8-16"
    ],
    "rangeText": "g8-01,g8-02,g8-03,g8-04,g8-05,g8-06,g8-07,g8-08,g8-09,g8-10,g8-11,g8-12,g8-13,g8-14,g8-15,g8-16",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "NU",
    "name": "Grade 9 Mathematics (NU)",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01,g9-02,g9-03,g9-04,g9-05,g9-06,g9-07,g9-08,g9-09,g9-10,g9-11,g9-12,g9-13,g9-14,g9-15,g9-16,g9-17,g9-18",
    "notes": "Canonical K-9 spine (Part A); jurisdiction strand-name variants in CANADA-MATH-LESSON-PLANS.md C0."
  },
  {
    "jurisdiction": "BC",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "Common course; no provincial exam"
  },
  {
    "jurisdiction": "BC",
    "name": "Foundations of Mathematics and Pre-Calculus 10",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12",
      "c10-13",
      "c10-14",
      "c10-15",
      "c10-16",
      "c10-17",
      "c10-18"
    ],
    "rangeText": "c10-01…18",
    "notes": "Common course; feeds F11 or PC11"
  },
  {
    "jurisdiction": "BC",
    "name": "Workplace Mathematics 10",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-09"
    ],
    "rangeText": "work-01…06, work-09",
    "notes": "Workplace stream entry"
  },
  {
    "jurisdiction": "BC",
    "name": "Foundations of Mathematics 11",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-06",
      "found-07",
      "found-08",
      "found-09",
      "found-10",
      "found-11",
      "found-12",
      "found-13"
    ],
    "rangeText": "found-01…03, found-06…13",
    "notes": "→ Foundations 12"
  },
  {
    "jurisdiction": "BC",
    "name": "Pre-Calculus 11",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…08, pc-22…23",
    "notes": "→ Pre-Calculus 12"
  },
  {
    "jurisdiction": "BC",
    "name": "Workplace Mathematics 11",
    "grade": 11,
    "lessonIds": [
      "work-08",
      "work-09",
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-08…17",
    "notes": "→ Apprenticeship 12"
  },
  {
    "jurisdiction": "BC",
    "name": "Foundations of Mathematics 12",
    "grade": 12,
    "lessonIds": [
      "found-04",
      "found-05",
      "found-10",
      "found-11",
      "found-12",
      "found-13",
      "found-14",
      "found-15",
      "found-16",
      "found-17",
      "found-21",
      "found-22"
    ],
    "rangeText": "found-04…05, found-10…17, found-21…22",
    "notes": "Conics-as-relations (found-17) is BC-specific here"
  },
  {
    "jurisdiction": "BC",
    "name": "Pre-Calculus 12",
    "grade": 12,
    "lessonIds": [
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-09…21, pc-24…30",
    "notes": "→ Calculus 12 / university"
  },
  {
    "jurisdiction": "BC",
    "name": "Apprenticeship Mathematics 12",
    "grade": 12,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-10…11, work-18…22",
    "notes": "Trade-entry outcomes"
  },
  {
    "jurisdiction": "BC",
    "name": "Calculus 12",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20"
    ],
    "rangeText": "calc-01…20",
    "notes": "Elective; PC12 prerequisite"
  },
  {
    "jurisdiction": "BC",
    "name": "Geometry 12",
    "grade": 12,
    "lessonIds": [
      "geom-01",
      "geom-02",
      "geom-03",
      "geom-04",
      "geom-05",
      "geom-06",
      "geom-07",
      "geom-08",
      "geom-09",
      "geom-10",
      "geom-11",
      "geom-12"
    ],
    "rangeText": "geom-01…12",
    "notes": "Elective enrichment"
  },
  {
    "jurisdiction": "BC",
    "name": "Statistics 12",
    "grade": 12,
    "lessonIds": [
      "data-01",
      "data-02",
      "data-03",
      "data-04",
      "data-05",
      "data-06",
      "data-07",
      "data-08",
      "data-09",
      "data-10",
      "data-11",
      "data-12",
      "data-13",
      "data-14",
      "data-15",
      "data-16"
    ],
    "rangeText": "data-01…16",
    "notes": "Elective; new-curriculum course"
  },
  {
    "jurisdiction": "BC",
    "name": "History of Mathematics 11",
    "grade": 11,
    "lessonIds": [
      "geom-08",
      "geom-09"
    ],
    "rangeText": "extension reading around geom-08…09",
    "notes": "Enrichment elective — no exam; build as reading+reflection lessons ◐"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "PAT: Part A non-calculator + Part B application"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 10C",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12",
      "c10-13",
      "c10-14",
      "c10-15",
      "c10-16",
      "c10-17",
      "c10-18"
    ],
    "rangeText": "c10-01…18",
    "notes": "Common; prerequisite for 20-1/20-2"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 10-3",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-09"
    ],
    "rangeText": "work-01…09",
    "notes": "Workplace stream"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 20-1",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…13, pc-22…23",
    "notes": "→ 30-1"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 20-2",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09",
      "found-10",
      "found-11",
      "found-12",
      "found-13"
    ],
    "rangeText": "found-01…13",
    "notes": "→ 30-2 (diploma)"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 20-3",
    "grade": 11,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-10…17",
    "notes": "→ 30-3"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 30-1",
    "grade": 12,
    "lessonIds": [
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-14…21, pc-24…30",
    "notes": "**Diploma exam 30%**"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 31 (Calculus)",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20"
    ],
    "rangeText": "calc-01…20",
    "notes": "Concurrent with/after 30-1"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 30-2",
    "grade": 12,
    "lessonIds": [
      "data-08"
    ],
    "rangeText": "found-14…22 + stats units data-02, data-08",
    "notes": "**Diploma exam 30%**"
  },
  {
    "jurisdiction": "AB",
    "name": "Mathematics 30-3",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22",
      "work-10"
    ],
    "rangeText": "work-18…22 + work-10",
    "notes": "Workplace capstone"
  },
  {
    "jurisdiction": "SK",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "Continuum outcomes N9.x/PR9.x…"
  },
  {
    "jurisdiction": "SK",
    "name": "Foundations and Pre-Calculus 10",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12",
      "c10-13",
      "c10-14",
      "c10-15",
      "c10-16",
      "c10-17",
      "c10-18"
    ],
    "rangeText": "c10-01…18",
    "notes": "Common"
  },
  {
    "jurisdiction": "SK",
    "name": "Workplace and Apprenticeship Mathematics 10",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-09"
    ],
    "rangeText": "work-01…09",
    "notes": "WA stream"
  },
  {
    "jurisdiction": "SK",
    "name": "Foundations 20",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09"
    ],
    "rangeText": "found-01…09",
    "notes": "→ Foundations 30"
  },
  {
    "jurisdiction": "SK",
    "name": "Pre-Calculus 20",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…13, pc-22…23",
    "notes": "→ Pre-Calculus 30"
  },
  {
    "jurisdiction": "SK",
    "name": "Workplace and Apprenticeship 20",
    "grade": 11,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-10…17",
    "notes": "→ WA 30"
  },
  {
    "jurisdiction": "SK",
    "name": "Foundations 30",
    "grade": 12,
    "lessonIds": [
      "found-14",
      "found-15",
      "found-16",
      "found-17",
      "found-18",
      "found-19",
      "found-20",
      "found-21",
      "found-22"
    ],
    "rangeText": "found-14…22",
    "notes": "University/college non-calc"
  },
  {
    "jurisdiction": "SK",
    "name": "Pre-Calculus 30",
    "grade": 12,
    "lessonIds": [
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-14…21, pc-24…30",
    "notes": "→ Calculus 30"
  },
  {
    "jurisdiction": "SK",
    "name": "Workplace and Apprenticeship 30",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-18…22",
    "notes": "Trade/workforce"
  },
  {
    "jurisdiction": "SK",
    "name": "Calculus 30",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20"
    ],
    "rangeText": "calc-01…20",
    "notes": "Elective capstone"
  },
  {
    "jurisdiction": "MB",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "—"
  },
  {
    "jurisdiction": "MB",
    "name": "Essential Mathematics 20S",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-09"
    ],
    "rangeText": "work-01…09",
    "notes": "**Four senior math credits required to graduate**"
  },
  {
    "jurisdiction": "MB",
    "name": "Introduction to Applied and Pre-Calculus 20S",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12",
      "c10-13",
      "c10-14",
      "c10-15",
      "c10-16",
      "c10-17",
      "c10-18"
    ],
    "rangeText": "c10-01…18 (applied-leaning order)",
    "notes": "Common fork course"
  },
  {
    "jurisdiction": "MB",
    "name": "Essential Mathematics 30S",
    "grade": 11,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-10…17",
    "notes": "→ Essential 40S"
  },
  {
    "jurisdiction": "MB",
    "name": "Applied Mathematics 30S",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09",
      "found-10",
      "found-11",
      "found-12",
      "found-13"
    ],
    "rangeText": "found-01…13",
    "notes": "→ Applied 40S"
  },
  {
    "jurisdiction": "MB",
    "name": "Pre-Calculus Mathematics 30S",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…13, pc-22…23",
    "notes": "→ Pre-Calculus 40S"
  },
  {
    "jurisdiction": "MB",
    "name": "Essential Mathematics 40S",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-18…22",
    "notes": "Terminal workplace"
  },
  {
    "jurisdiction": "MB",
    "name": "Applied Mathematics 40S",
    "grade": 12,
    "lessonIds": [
      "found-14",
      "found-15",
      "found-16",
      "found-17",
      "found-18",
      "found-19",
      "found-20",
      "found-21",
      "found-22"
    ],
    "rangeText": "found-14…22",
    "notes": "Foundations capstone"
  },
  {
    "jurisdiction": "MB",
    "name": "Pre-Calculus Mathematics 40S",
    "grade": 12,
    "lessonIds": [
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-14…21, pc-24…30",
    "notes": "University-bound"
  },
  {
    "jurisdiction": "MB",
    "name": "AP Calculus AB 42S",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20",
      "calc-21",
      "calc-22"
    ],
    "rangeText": "calc-01…22",
    "notes": "School-offered only ◐"
  },
  {
    "jurisdiction": "ON",
    "name": "MTH1W — Grade 9 Mathematics",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "De-streamed; EQAO (Algebra 36%) counts in mark"
  },
  {
    "jurisdiction": "ON",
    "name": "MPM2D — Grade 10 Mathematics (Academic)",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12"
    ],
    "rangeText": "c10-01…12, c10-16…17 + geom intro geom-01…02",
    "notes": "→ university/college"
  },
  {
    "jurisdiction": "ON",
    "name": "MFM2P — Grade 10 Mathematics (Applied)",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06"
    ],
    "rangeText": "c10-01…07, work-01…06",
    "notes": "→ college/workplace"
  },
  {
    "jurisdiction": "ON",
    "name": "MCR3U — Functions",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18"
    ],
    "rangeText": "pc-01…08, pc-14…18",
    "notes": "→ MHF4U"
  },
  {
    "jurisdiction": "ON",
    "name": "MCF3M — Functions and Applications",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-06",
      "found-07",
      "found-19"
    ],
    "rangeText": "found-01…03, found-06…07, found-19",
    "notes": "→ MAP4C / college"
  },
  {
    "jurisdiction": "ON",
    "name": "MBF3C — Foundations for College Mathematics",
    "grade": 11,
    "lessonIds": [
      "found-04",
      "found-05",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07"
    ],
    "rangeText": "found-04…05, work-03…07",
    "notes": "→ MAP4C"
  },
  {
    "jurisdiction": "ON",
    "name": "MEL3E — Mathematics for Everyday Life",
    "grade": 11,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-14",
      "work-15",
      "work-16"
    ],
    "rangeText": "work-01…08, work-14…16",
    "notes": "→ MEL4E"
  },
  {
    "jurisdiction": "ON",
    "name": "MHF4U — Advanced Functions",
    "grade": 12,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-01…13, pc-22…30",
    "notes": "→ MCV4U"
  },
  {
    "jurisdiction": "ON",
    "name": "MCV4U — Calculus and Vectors",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20",
      "calc-21",
      "calc-22",
      "calc-23",
      "calc-24"
    ],
    "rangeText": "calc-01…24",
    "notes": "University math/physics/engineering"
  },
  {
    "jurisdiction": "ON",
    "name": "MDM4U — Mathematics of Data Management",
    "grade": 12,
    "lessonIds": [
      "data-01",
      "data-02",
      "data-03",
      "data-04",
      "data-05",
      "data-06",
      "data-07",
      "data-08",
      "data-09",
      "data-10",
      "data-11",
      "data-12",
      "data-13",
      "data-14",
      "data-15",
      "data-16"
    ],
    "rangeText": "data-01…16",
    "notes": "Standalone data stream (unique in Canada)"
  },
  {
    "jurisdiction": "ON",
    "name": "MCT4C — Mathematics for College Technology",
    "grade": 12,
    "lessonIds": [
      "found-06",
      "found-07",
      "found-19",
      "pc-15"
    ],
    "rangeText": "found-06…07, found-19, pc-15",
    "notes": "College tech bridge"
  },
  {
    "jurisdiction": "ON",
    "name": "MAP4C — Foundations for College Mathematics",
    "grade": 12,
    "lessonIds": [
      "work-09",
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17",
      "found-12",
      "found-13"
    ],
    "rangeText": "work-09…17, found-12…13",
    "notes": "College/apprenticeship"
  },
  {
    "jurisdiction": "ON",
    "name": "MEL4E — Mathematics for Everyday Life",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-18…22",
    "notes": "Direct-entry terminal"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique CST, 3e secondaire",
    "grade": 9,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "found-08",
      "found-09",
      "found-10",
      "found-11"
    ],
    "rangeText": "work-01…03, found-08…11, data-01…02 ◐",
    "notes": "Option entry begins Sec III"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique TS, 3e secondaire",
    "grade": 9,
    "lessonIds": [
      "pc-01",
      "pc-04",
      "pc-26",
      "pc-27"
    ],
    "rangeText": "pc-01, pc-04, pc-26…27, found-14 ◐",
    "notes": "Modelling emphasis"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique SN, 3e secondaire",
    "grade": 9,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07"
    ],
    "rangeText": "pc-01…07 ◐",
    "notes": "Functions/algebra emphasis"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique CST, 4e secondaire",
    "grade": 10,
    "lessonIds": [
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "found-04",
      "found-05"
    ],
    "rangeText": "work-04…07, found-04…05",
    "notes": "**Unified exam Sec IV**"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique TS, 4e secondaire",
    "grade": 10,
    "lessonIds": [
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "found-14"
    ],
    "rangeText": "pc-08…13, found-14",
    "notes": "Unified exam Sec IV"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique SN, 4e secondaire",
    "grade": 10,
    "lessonIds": [
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18"
    ],
    "rangeText": "pc-08…18",
    "notes": "Unified exam Sec IV"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique CST, 5e secondaire",
    "grade": 11,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "data-05",
      "data-06"
    ],
    "rangeText": "work-18…20, data-05…06, data-11 ◐",
    "notes": "Terminal; no unified exam ◐"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique TS, 5e secondaire",
    "grade": 11,
    "lessonIds": [
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-22",
      "pc-23",
      "pc-24",
      "pc-25",
      "data-11"
    ],
    "rangeText": "pc-19…25, data-11",
    "notes": "**Unified exam; CEGEP science prereq**"
  },
  {
    "jurisdiction": "QC",
    "name": "Mathématique SN, 5e secondaire",
    "grade": 11,
    "lessonIds": [
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-22",
      "pc-23",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-19…30 (no calculus)",
    "notes": "**Unified exam; CEGEP science prereq**"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "WNCP-adopted (2015)"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics 10",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12",
      "c10-13",
      "c10-14",
      "c10-15",
      "c10-16",
      "c10-17",
      "c10-18"
    ],
    "rangeText": "c10-01…18",
    "notes": "**2 credits (220 h)**"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics at Work 10",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-09"
    ],
    "rangeText": "work-01…09",
    "notes": "Workplace pathway"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics Essentials 10",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06"
    ],
    "rangeText": "work-01…06",
    "notes": "Essentials pathway"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics 11",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09",
      "found-10",
      "found-11",
      "found-12",
      "found-13"
    ],
    "rangeText": "found-01…13",
    "notes": "Academic pathway"
  },
  {
    "jurisdiction": "NS",
    "name": "Extended Mathematics 11",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09"
    ],
    "rangeText": "found-01…09, pc-01…05 ◐",
    "notes": "Enriched academic"
  },
  {
    "jurisdiction": "NS",
    "name": "Pre-Calculus 11",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…13, pc-22…23",
    "notes": "→ Pre-Calculus 12"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics at Work 11",
    "grade": 11,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-10…17",
    "notes": "→ at Work 12"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics Essentials 11",
    "grade": 11,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16"
    ],
    "rangeText": "work-10…16 ◐",
    "notes": "→ workplace outcomes"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics 12",
    "grade": 12,
    "lessonIds": [
      "found-14",
      "found-15",
      "found-16",
      "found-17",
      "found-18",
      "found-19",
      "found-20",
      "found-21",
      "found-22"
    ],
    "rangeText": "found-14…22",
    "notes": "Academic capstone"
  },
  {
    "jurisdiction": "NS",
    "name": "Pre-Calculus 12",
    "grade": 12,
    "lessonIds": [
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-14…21, pc-24…30",
    "notes": "→ Calculus 12"
  },
  {
    "jurisdiction": "NS",
    "name": "Calculus 12",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20"
    ],
    "rangeText": "calc-01…20",
    "notes": "Advanced elective"
  },
  {
    "jurisdiction": "NS",
    "name": "Mathematics at Work 12",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-18…22",
    "notes": "Workplace capstone"
  },
  {
    "jurisdiction": "NB",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "—"
  },
  {
    "jurisdiction": "NB",
    "name": "Geometry, Measurement and Finance 10",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-08",
      "work-09",
      "work-10",
      "work-11",
      "found-04",
      "found-05"
    ],
    "rangeText": "work-01…02, work-08…11, found-04…05",
    "notes": "**Compulsory (4 CrH)** — NB-only split"
  },
  {
    "jurisdiction": "NB",
    "name": "Number, Relations and Functions 10",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-16",
      "c10-17"
    ],
    "rangeText": "c10-01…10, c10-16…17",
    "notes": "**Compulsory (4 CrH)** — NB-only split"
  },
  {
    "jurisdiction": "NB",
    "name": "Financial and Workplace Mathematics 110",
    "grade": 11,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-09",
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-01…17",
    "notes": "→ FW 120"
  },
  {
    "jurisdiction": "NB",
    "name": "Foundations of Mathematics 110",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09",
      "found-10",
      "found-11",
      "found-12",
      "found-13"
    ],
    "rangeText": "found-01…13",
    "notes": "→ Foundations 120"
  },
  {
    "jurisdiction": "NB",
    "name": "Pre-Calculus 110",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…13, pc-22…23",
    "notes": "→ Pre-Calculus 120A/B"
  },
  {
    "jurisdiction": "NB",
    "name": "Financial and Workplace Mathematics 120",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-18…22",
    "notes": "Capstone"
  },
  {
    "jurisdiction": "NB",
    "name": "Foundations of Mathematics 120",
    "grade": 12,
    "lessonIds": [
      "found-14",
      "found-15",
      "found-16",
      "found-17",
      "found-18",
      "found-19",
      "found-20",
      "found-21",
      "found-22"
    ],
    "rangeText": "found-14…22",
    "notes": "Capstone"
  },
  {
    "jurisdiction": "NB",
    "name": "Pre-Calculus 120A",
    "grade": 12,
    "lessonIds": [
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21"
    ],
    "rangeText": "pc-14…21",
    "notes": "Split-course part A ◐"
  },
  {
    "jurisdiction": "NB",
    "name": "Pre-Calculus 120B",
    "grade": 12,
    "lessonIds": [
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-24…30",
    "notes": "Split-course part B ◐"
  },
  {
    "jurisdiction": "NB",
    "name": "Calculus 120",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20"
    ],
    "rangeText": "calc-01…20",
    "notes": "Elective"
  },
  {
    "jurisdiction": "NB",
    "name": "NBCC Math 1208 / Dual Credit Skilled Trades Math",
    "grade": 12,
    "lessonIds": [
      "work-09",
      "work-10",
      "work-11"
    ],
    "rangeText": "work-09…11, work-16…17 ◐",
    "notes": "College/trades dual credit"
  },
  {
    "jurisdiction": "PEI",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "—"
  },
  {
    "jurisdiction": "PEI",
    "name": "Foundations and Pre-Calculus 10",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12",
      "c10-13",
      "c10-14",
      "c10-15",
      "c10-16",
      "c10-17",
      "c10-18"
    ],
    "rangeText": "c10-01…18",
    "notes": "Common"
  },
  {
    "jurisdiction": "PEI",
    "name": "Apprenticeship and Workplace Mathematics 10",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-09"
    ],
    "rangeText": "work-01…09",
    "notes": "WA entry"
  },
  {
    "jurisdiction": "PEI",
    "name": "Foundations 11",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09",
      "found-10",
      "found-11",
      "found-12",
      "found-13"
    ],
    "rangeText": "found-01…13",
    "notes": "→ Foundations 12"
  },
  {
    "jurisdiction": "PEI",
    "name": "Pre-Calculus 11",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…13, pc-22…23",
    "notes": "→ Pre-Calculus 12"
  },
  {
    "jurisdiction": "PEI",
    "name": "Apprenticeship and Workplace 11",
    "grade": 11,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-10…17",
    "notes": "→ A&W 12"
  },
  {
    "jurisdiction": "PEI",
    "name": "Foundations 12",
    "grade": 12,
    "lessonIds": [
      "found-14",
      "found-15",
      "found-16",
      "found-17",
      "found-18",
      "found-19",
      "found-20",
      "found-21",
      "found-22"
    ],
    "rangeText": "found-14…22",
    "notes": "Capstone"
  },
  {
    "jurisdiction": "PEI",
    "name": "Pre-Calculus 12",
    "grade": 12,
    "lessonIds": [
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-14…21, pc-24…30",
    "notes": "→ calculus/university"
  },
  {
    "jurisdiction": "PEI",
    "name": "Apprenticeship and Workplace 12",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-18…22",
    "notes": "Capstone"
  },
  {
    "jurisdiction": "PEI",
    "name": "Calculus (where offered)",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20"
    ],
    "rangeText": "calc-01…20",
    "notes": "Verify current POS offering ◐"
  },
  {
    "jurisdiction": "NL",
    "name": "Mathematics 9",
    "grade": 9,
    "lessonIds": [
      "g9-01",
      "g9-02",
      "g9-03",
      "g9-04",
      "g9-05",
      "g9-06",
      "g9-07",
      "g9-08",
      "g9-09",
      "g9-10",
      "g9-11",
      "g9-12",
      "g9-13",
      "g9-14",
      "g9-15",
      "g9-16",
      "g9-17",
      "g9-18"
    ],
    "rangeText": "g9-01…18",
    "notes": "—"
  },
  {
    "jurisdiction": "NL",
    "name": "Mathematics 1201 (Academic)",
    "grade": 10,
    "lessonIds": [
      "c10-01",
      "c10-02",
      "c10-03",
      "c10-04",
      "c10-05",
      "c10-06",
      "c10-07",
      "c10-08",
      "c10-09",
      "c10-10",
      "c10-11",
      "c10-12",
      "c10-13",
      "c10-14",
      "c10-15",
      "c10-16",
      "c10-17",
      "c10-18"
    ],
    "rangeText": "c10-01…18",
    "notes": "Academic entry"
  },
  {
    "jurisdiction": "NL",
    "name": "Mathematics 1202 (Applied)",
    "grade": 10,
    "lessonIds": [
      "work-01",
      "work-02",
      "work-03",
      "work-04",
      "work-05",
      "work-06",
      "work-07",
      "work-08",
      "work-09",
      "c10-11"
    ],
    "rangeText": "work-01…09, c10-11",
    "notes": "Applied entry"
  },
  {
    "jurisdiction": "NL",
    "name": "Advanced Mathematics 2200",
    "grade": 11,
    "lessonIds": [
      "pc-01",
      "pc-02",
      "pc-03",
      "pc-04",
      "pc-05",
      "pc-06",
      "pc-07",
      "pc-08",
      "pc-09",
      "pc-10",
      "pc-11",
      "pc-12",
      "pc-13",
      "pc-22",
      "pc-23"
    ],
    "rangeText": "pc-01…13, pc-22…23",
    "notes": "Advanced stream"
  },
  {
    "jurisdiction": "NL",
    "name": "Mathematics 2201 (Academic)",
    "grade": 11,
    "lessonIds": [
      "found-01",
      "found-02",
      "found-03",
      "found-04",
      "found-05",
      "found-06",
      "found-07",
      "found-08",
      "found-09",
      "found-10",
      "found-11",
      "found-12",
      "found-13"
    ],
    "rangeText": "found-01…13",
    "notes": "→ 3201"
  },
  {
    "jurisdiction": "NL",
    "name": "Mathematics 2202 (Applied)",
    "grade": 11,
    "lessonIds": [
      "work-10",
      "work-11",
      "work-12",
      "work-13",
      "work-14",
      "work-15",
      "work-16",
      "work-17"
    ],
    "rangeText": "work-10…17",
    "notes": "→ 3202"
  },
  {
    "jurisdiction": "NL",
    "name": "Advanced Mathematics 3200",
    "grade": 12,
    "lessonIds": [
      "pc-14",
      "pc-15",
      "pc-16",
      "pc-17",
      "pc-18",
      "pc-19",
      "pc-20",
      "pc-21",
      "pc-24",
      "pc-25",
      "pc-26",
      "pc-27",
      "pc-28",
      "pc-29",
      "pc-30"
    ],
    "rangeText": "pc-14…21, pc-24…30",
    "notes": "Concurrent with Calculus 3208"
  },
  {
    "jurisdiction": "NL",
    "name": "Mathematics 3201 (Academic)",
    "grade": 12,
    "lessonIds": [
      "found-14",
      "found-15",
      "found-16",
      "found-17",
      "found-18",
      "found-19",
      "found-20",
      "found-21",
      "found-22"
    ],
    "rangeText": "found-14…22",
    "notes": "Academic capstone"
  },
  {
    "jurisdiction": "NL",
    "name": "Mathematics 3202 (Applied)",
    "grade": 12,
    "lessonIds": [
      "work-18",
      "work-19",
      "work-20",
      "work-21",
      "work-22"
    ],
    "rangeText": "work-18…22",
    "notes": "Applied capstone"
  },
  {
    "jurisdiction": "NL",
    "name": "Calculus 3208",
    "grade": 12,
    "lessonIds": [
      "calc-01",
      "calc-02",
      "calc-03",
      "calc-04",
      "calc-05",
      "calc-06",
      "calc-07",
      "calc-08",
      "calc-09",
      "calc-10",
      "calc-11",
      "calc-12",
      "calc-13",
      "calc-14",
      "calc-15",
      "calc-16",
      "calc-17",
      "calc-18",
      "calc-19",
      "calc-20"
    ],
    "rangeText": "calc-01…20",
    "notes": "Concurrent elective with 3200"
  }
];

export const CANADA_JURISDICTIONS = [
  { code: "BC", name: "British Columbia", follows: "" },
  { code: "AB", name: "Alberta", follows: "" },
  { code: "SK", name: "Saskatchewan", follows: "" },
  { code: "MB", name: "Manitoba", follows: "" },
  { code: "ON", name: "Ontario", follows: "" },
  { code: "QC", name: "Quebec", follows: "" },
  { code: "NS", name: "Nova Scotia", follows: "" },
  { code: "NB", name: "New Brunswick", follows: "" },
  { code: "PEI", name: "Prince Edward Island", follows: "" },
  { code: "NL", name: "Newfoundland and Labrador", follows: "" },
  { code: "YT", name: "Yukon", follows: "BC" },
  { code: "NT", name: "Northwest Territories", follows: "BC-adapted transition (AB historically; re-verify yearly)" },
  { code: "NU", name: "Nunavut", follows: "AB" },
] as const;

const LESSON_BY_ID = new Map(CANADA_LESSONS.map((l) => [l.id, l]));
export function canadaLessonById(id: string): CanadaLesson | undefined {
  return LESSON_BY_ID.get(id);
}
export function canadaCoursesForJurisdiction(jur: string): CanadaCourse[] {
  return CANADA_COURSES.filter((c) => c.jurisdiction === jur);
}
export function canadaLessonsForCourse(course: CanadaCourse): CanadaLesson[] {
  return course.lessonIds
    .map((id) => LESSON_BY_ID.get(id))
    .filter((l): l is CanadaLesson => Boolean(l));
}
