# Studium — Visual Math: Interactive Widget Build Contract

**Role:** Ines Duarte, Visualisation Designer (Employee #1, Studium Visual Math Program)
**Status:** FINAL build contract for the widget engineers. No reinterpretation of §§2–3, 5 without designer sign-off.
**Scope:** Turn the mathematics topics in `src/data/` into drag/slider/predict experiences inside `src/features/Lesson.tsx`. This document specifies design only — no widget code is authorised by it beyond the contracts below.

**Source snapshot (verified by grep, do not recount differently):** every topic with `subjectId: "mathematics"` in `curriculum.ts` (4 legacy), `ontario-junior.ts` (12), `ontario-senior.ts` (12), `ontario-pathways.ts` (8), `math-junior.ts` (16), `math-senior.ts` (15) = **67 topics**. Grade/course per topic below are copied from the data; the 4 legacy topics carry no `grade`/`course` field in the data (Lesson shows the learner's grade instead) and are marked `Legacy`. Topic registry/order authority remains `MATH-PATHWAY.md` §1 — this document does not change ids, titles, grades, or prereqs.

**Where widgets live in a lesson (binding placement):** a new *Explore it* section between **Worked example** and **Steps**, with a chip-nav entry (`#lesson-explore`) between *Example* and *Steps*. Flow: Idea → Worked example → **Explore it (widget)** → Steps → Try it (existing `topic.practice` reveal, unchanged) → Practice (existing quiz route, unchanged). The widget's internal CHECK (§3) is neither Try-it nor the quiz; do not wire it into either.

---

## 1. Topic → widget catalog (all 67 topics)

Every topic gets exactly **one primary widget**. Delivery key: **Interactive** (55) · **Static** (9 — static diagram beats interaction, see notes under the table) · **Partial** (3 — interactive companion for one sub-strand, static core for the rest). Static/Partial topics still list their nearest widget; that widget is delivered there as a labelled static diagram, not a drag experience.

**Two extensions to the starter palette — the only ones authorised:**

- `circle-measure` — no starter widget encodes *radius → circumference/area* scaling, or *centre + radius → circle equation*. Forcing this into `triangle-lab`/`coordinate-plane` would teach the wrong object. Includes a grid mode for the G10 equation topic. (2 topics)
- `vector-arrow` — no starter widget encodes direction + magnitude, components, parallel/perpendicular, or dot product. Draggable points on `coordinate-plane` do not carry arrow semantics. (2 topics)

**Deliberately not built:** `clock/elapsed` has **zero** primary topics in the current 67 — no topic owns time/elapsed duration. It stays in the palette on paper and is **not** built until a topic claims it. Palette membership is not a build order. Likewise `place-value` (2 topics), `integer-chips` (1), and `pythagoras` (1) are thin variants built on shared primitives (§6), not standalone engines.

### Catalog counts

| Widget | Interactive | Static | Partial | Total |
|---|---:|---:|---:|---:|
| function-grapher | 13 | 1 | 0 | 14 |
| coordinate-plane | 6 | 1 | 0 | 7 |
| triangle-lab | 5 | 0 | 1 | 6 |
| percent-bar | 5 | 0 | 1 | 6 |
| bar-chart-builder | 2 | 5 | 1 | 8 |
| algebra-balance | 2 | 1 | 0 | 3 |
| rate-secant | 3 | 1 | 0 | 4 |
| spinner | 3 | 0 | 0 | 3 |
| number-line | 2 | 0 | 0 | 2 |
| fraction-bars | 2 | 0 | 0 | 2 |
| place-value | 2 | 0 | 0 | 2 |
| angle-builder | 2 | 0 | 0 | 2 |
| box-plot | 2 | 0 | 0 | 2 |
| circle-measure *(ext.)* | 2 | 0 | 0 | 2 |
| vector-arrow *(ext.)* | 2 | 0 | 0 | 2 |
| pythagoras | 1 | 0 | 0 | 1 |
| integer-chips | 1 | 0 | 0 | 1 |
| clock/elapsed | 0 | 0 | 0 | 0 |
| **Total** | **55** | **9** | **3** | **67** |

### number-line (2)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g7-math-rational-numbers` | Rational Numbers & Order | 7 | Interactive |
| `g9-math-number-sets-density` | Number Sets, Density & Limits (Intuition) | 9 | Interactive |

### fraction-bars (2)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `math-fractions-ratios-percentages` | Fractions, Ratios & Percentages | Legacy | Interactive |
| `g7-math-ratios-rates-proportional` | Ratios, Rates & Proportional Reasoning | 7 | Interactive |

### percent-bar (6)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g7-math-financial-literacy-goals` | Financial Goals, Value for Money & Budgets | 7 | Interactive |
| `g8-math-financial-literacy-interest` | Exchange Rates, Interest & Credit Choices | 8 | Interactive |
| `g9-math-financial-literacy-decisions` | Financial Decisions: Interest, Depreciation & Budgets | 9 | Interactive |
| `g11-math-discrete-finance` | Discrete Mathematics & Personal Finance | 11 | Partial |
| `mel3e-work-life-finance` | Earning, Purchasing, Saving & Borrowing (Workplace) | 11 | Interactive |
| `map4c-finance-models` | Annuities, Mortgages & Mathematical Models | 12 | Interactive |

### place-value (2)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g8-math-scientific-notation-squareroots` | Real Numbers, Scientific Notation & Square Roots | 8 | Interactive |
| `g9-math-number-sense` | Number Sense: Powers, Scientific Notation & Rational Numbers | 9 | Interactive |

### coordinate-plane (7)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g7-math-algebra-patterns` | Algebraic Patterns & Expressions | 7 | Interactive |
| `g7-math-transformations-scale` | Transformations, Similarity & Scale Drawings | 7 | Interactive |
| `g8-math-views-tessellations-scale` | Views, Tessellations & Scale Models | 8 | Static |
| `g8-math-modelling-scatter` | Two-Variable Data & Mathematical Modelling | 8 | Interactive |
| `g9-math-linear-nonlinear-relations` | Linear & Non-Linear Relations: Graphs, Regions & Transformations | 9 | Interactive |
| `g10-math-linear-systems` | Linear Systems & Analytic Geometry | 10 | Interactive |
| `mfm2p-linear-modelling` | Modelling Linear Relations & Systems (Applied) | 10 | Interactive |

Mode note for builders: one shell, three modes — *points/patterns*, *scatter + line of best fit*, *shape vertices* (transformations/systems reuse the points mode with lines drawn through them). Do not build three widgets.

### pythagoras (1)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `math-geometry-pythagoras` | Geometry & Pythagoras | Legacy | Interactive |

### angle-builder (2)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g7-math-geometry-measurement` | Geometry, Angles & Area | 7 | Interactive |
| `g12-math-trig-equations` | Trigonometric Equations & Identities | 12 | Interactive |

### triangle-lab (6)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g9-math-geometry-measurement` | Measurement, Geometry & Trigonometry Foundations | 9 | Interactive |
| `g10-math-trigonometry` | Trigonometry & Acute Triangles | 10 | Interactive |
| `g10-math-geometric-properties` | Geometric Properties: Chords, Tangents & Triangles | 10 | Partial |
| `g10-math-sine-cosine-law` | Sine Law & Cosine Law for Acute Triangles | 10 | Interactive |
| `g11-math-trig-identities` | Trigonometry: Sine Law, Cosine Law & Identities | 11 | Interactive |
| `mfm2p-measurement-trigonometry` | Measurement & Right-Triangle Trigonometry (Applied) | 10 | Interactive |

### function-grapher (14)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `math-linear-functions-graphs` | Linear Functions & Graphs | Legacy | Interactive |
| `g8-math-linear-relations` | Linear Relations & Equations | 8 | Interactive |
| `g10-math-quadratic-relations` | Quadratic Relations & Graphing | 10 | Interactive |
| `g10-math-quadratic-vertex-formula` | Vertex Form, Completing the Square & Quadratic Formula | 10 | Interactive |
| `g11-math-functions` | Functions: Notation, Inverse & Transformations | 11 | Interactive |
| `g11-math-exponential-log` | Exponential & Logarithmic Relations | 11 | Interactive |
| `g12-math-polynomial-rational` | Polynomial & Rational Functions | 12 | Interactive |
| `g12-math-exponential-log-trig` | Exponential, Logarithmic & Trigonometric Functions | 12 | Interactive |
| `g7-math-coding-patterns` | Coding Patterns & Simple Programs | 7 | Static |
| `mcf3m-quadratic-functions` | Quadratic Functions & Applications | 11 | Interactive |
| `mcf3m-exponential-functions` | Exponential Functions & Applications | 11 | Interactive |
| `mcf3m-trigonometric-functions` | Trigonometric Functions & Applications | 11 | Interactive |
| `mbf3c-personal-finance` | Personal Finance: Compound Interest, Saving & Borrowing | 11 | Interactive |
| `mct4c-exponential-polynomial` | Exponential & Polynomial Functions for Technology | 12 | Interactive |

Mode note: linear / quadratic / exponential (`b` slider) / sinusoidal / polynomial-rational are configurations of one widget (function family + which parameters are draggable), not five widgets.

### algebra-balance (3)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `math-algebra-foundations` | Algebra Foundations | Legacy | Interactive |
| `g9-math-algebraic-manipulation` | Algebraic Manipulation & Polynomials | 9 | Interactive |
| `g9-math-coding-algebra` | Coding Algebra: Variables, Equations & Inequalities | 9 | Static |

### rate-secant (4)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g12-math-rates-change` | Rates of Change: Introduction to Calculus Concepts | 12 | Interactive |
| `mcv4u-rates` | Rates of Change & Introduction to Derivatives | 12 | Interactive |
| `mcv4u-applications` | Applications of Derivatives | 12 | Interactive |
| `mcv4u-derivative-rules` | Derivative Rules: Product, Quotient, Chain & Beyond Polynomials | 12 | Static |


### spinner (3)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g7-math-data-probability` | Data Literacy & Probability | 7 | Interactive |
| `g8-math-data-probability` | Data Analysis & Probability | 8 | Interactive |
| `mdm4u-probability` | Probability & Conditional Probability | 12 | Interactive |

### bar-chart-builder (8)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g9-math-data` | Data Literacy & Mathematical Modelling | 9 | Interactive |
| `g7-math-modelling-cycle` | Mathematical Modelling: Ask, Collect, Model, Critique | 7 | Static |
| `g8-math-coding-data` | Coding to Analyse Data | 8 | Static |
| `g9-math-modelling-cycle` | Mathematical Modelling: Question to Model to Report | 9 | Static |
| `mdm4u-data-collection` | Data Collection & Sampling | 12 | Static |
| `mdm4u-distributions` | Normal Distribution & Statistical Inference | 12 | Interactive |
| `mel4e-data-finance-measurement` | Reasoning With Data, Personal Finance & Measurement | 12 | Partial |
| `mdm4u-culminating-investigation` | Culminating Data Management Investigation | 12 | Static |

### box-plot (2)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `mdm4u-data-analysis` | One-Variable & Two-Variable Data Analysis | 12 | Interactive |
| `g9-math-data-quartiles-scatter` | Quartiles, Box Plots, Scatter Plots & Regression | 9 | Interactive |

### clock/elapsed (0)

No current topic. Do not build (§1 above). If a future time/duration topic lands, Marco owns it.

### integer-chips (1)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g8-math-integer-number-sense` | Integers & Number Sense | 8 | Interactive |

### circle-measure *(extension)* (2)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `g8-math-geometry-measurement` | Circles, Surface Area & Volume | 8 | Interactive |
| `g10-math-circle-equation` | Equations of Circles & Analytic Properties | 10 | Interactive |

### vector-arrow *(extension)* (2)

| Topic id | Title | Gr | Delivery |
|---|---|---|---|
| `mcv4u-vectors` | Geometric Vectors & Lines in Space | 12 | Interactive |
| `mcv4u-vector-applications` | Vector Applications | 12 | Interactive |

### Why the Static/Partial topics are flagged (binding — do not “fix” by adding drag)

- **Coding topics** (`g7-math-coding-patterns`, `g8-math-coding-data`, `g9-math-coding-algebra` — Static): the learning objective is reading/writing code and tracing control flow. Dragging a graph or bars hides the syntax being assessed and manufactures false fluency. Deliver a static code-trace diagram (code → step table → output), annotated in the lesson text.
- **Modelling-cycle / culminating topics** (`g7-math-modelling-cycle`, `g9-math-modelling-cycle`, `mdm4u-culminating-investigation` — Static): the objective is the whole Ask→Collect→Model→Critique process, including judging limits. One drag interaction trivialises critique. Deliver a static annotated cycle/report diagram.
- **Sampling** (`mdm4u-data-collection` — Static): bias and representativeness are design decisions made *before* data exists; a chart-builder drag implies a good-looking chart means a good sample. Static annotated diagram of sampling choices.
- **Views** (`g8-math-views-tessellations-scale` — Static): top/front/side projections are 3D→2D mappings. A 2D drag widget cannot represent orthographic projection honestly (a future 3D viewer is a separate programme). Static aligned-view diagram on a grid.
- **Derivative rules** (`mcv4u-derivative-rules` — Static): product/quotient/chain selection is symbolic. The secant→tangent *meaning* is already taught interactively in `g12-math-rates-change`/`mcv4u-rates`; here a static worked differentiation tree per rule beats re-dragging a curve.
- **Partial — `g10-math-geometric-properties`:** triangle-lab interactively covers triangle inequality/medians; chord/tangent *proofs* are stepwise symbolic arguments and stay static.
- **Partial — `g11-math-discrete-finance`:** `percent-bar` interactively covers the compound-interest sub-strand; counting (permutations/combinations) and sequences stay as static worked reasoning — dragging hides the counting logic being assessed.
- **Partial — `mel4e-data-finance-measurement`:** synthesis topic spanning three strands; the data-chart sub-strand may reuse `bar-chart-builder`, finance/measurement sub-strands stay static worked cases. Do not pretend one widget teaches the topic.

---

## 2. Visual semantics (binding for every widget)

Tokens already exist in `src/styles.css` — widgets **consume** them, never redefine brand colours locally.

| Role | Value | Token / source | Binding use |
|---|---|---|---|
| Target / correct / path | teal `#0E6B5E` | `var(--primary)` | The thing being aimed at or checked: target line/point, correct-state outline, the student's path, filled result. Never a handle. |
| Draggable handle / attention | amber `#E8A33D` | `var(--accent)` | Handles and the one control that needs attention *now*. Fill only — never text (see contrast). Always paired with an ink ring + direction cue (§5). |
| Axes / text | ink `#1C2321` | `var(--ink)` | Axes, tick labels, all canvas text, outlines of shapes. |
| Canvas background | paper `#FBFAF7` | `var(--bg)` | Widget canvas interior. Card surface stays `var(--surface)` white; the paper tint is what separates “manipulable space” from “reading space”. |
| Grid | muted `#E7E2D6` | widget-local constant (between `--border #E4DED2` and `--surface-2 #F2EEE5`) | Gridlines only. Never borders, never text. |
| Secondary text | `#5B6561` | `var(--ink-2)` | Axis titles, units, hints — large enough only, never the readout's key number. |
| Amber text (rare) | `#8C5A08` | `var(--accent-ink)` | The *only* amber-family colour allowed as text. |
| Correct / error feedback | `#14713E` on `#E7F6EC` / `#B42318` on `#FEF3F2` | `var(--success)`/`--error` (+ `-bg`) | CHECK feedback banners only, always with ✓/✗ icon + words (§5). |

**Type & line rules:**

- Labels: **Instrument Sans** (the app's body font, `styles.css` `body`). Numbers, coordinates, equations, readouts: **IBM Plex Mono** (`.mono`) — tabular figures so digits don't jitter while dragging.
- Line weights: axes **2px ink**; grid **1px** muted; target/path **3px teal**; student-constructed line **2px ink dashed** (prediction) becoming solid when committed; shape outlines **2px ink**.
- Tick/unit labels inside SVG: minimum **11px effective** at 360px canvas width (design the `viewBox` at a 360px minimum width so labels never shrink below this on mobile). HTML readout/buttons: ≥14px, key readout 16px semibold.
- **Handle size: ≥44×44px touch target** (WCAG target size; the *visible* disc may be 26–30px, the hit area must be 44px). Adjacent targets ≥8px apart.
- **Never encode by colour alone.** Every colour distinction pairs with a second channel: target = teal **+ solid line + text label**; prediction = **dashed** ink + “your prediction” label; handle = amber **+ ink ring + ↔/↕ glyph or word (“drag”)**; correct = green banner **+ ✓ icon + “Correct” word**; shaded fraction part = teal fill **+ hatch/label of the fraction** on the segment. This is the colourblind rule (teal/amber and red/green must remain distinguishable-by-shape-and-label for deuteranopia/protanopia users).

**Min contrast pairs (verify, don't eyeball):** ink-on-paper and ink-on-white (text, ≥4.5:1) ✓; teal-on-white/paper for large/target graphics ≥3:1 and for text only at ≥14px bold or larger ✓ (~6:1); amber `#E8A33D` on paper is ~2.3:1 — **graphics/handle fill only, never text, never the sole indicator**; muted `#5B6561` text only at ≥13px and never for the key readout number. If a proposed pair isn't listed here, it needs designer approval before build.

---

## 3. Interaction pattern (binding for all widgets): PREDICT → EXPLORE → CHECK

Every interactive widget implements the same three phases in the same order. No widget ships EXPLORE-only.

1. **PREDICT — commit before touching.** Canvas shows the initial state, controls disabled. The student answers one prediction (2–4 options, or a numeric entry where natural — widget config choice, shell UI identical). Rationale: a committed guess makes the exploration *test* something; free play without a stake produces dragging without noticing.
2. **EXPLORE — manipulate with live readouts.** The prediction is shown on canvas as a dashed/ghost marker; controls unlock. Every drag/slider/step updates the canvas, the equation/values, **and** the aria-live readout sentence (§5) in the same frame. A Reset control restores `initial` values. No scoring in this phase.
3. **CHECK — one mini-question, instant feedback, retry allowed.** Values shift to a fresh variant (same skill, new numbers); the student answers once; the shell gives instant icon+words feedback with a one-line hint on a miss. Retry re-answers the same variant (no penalty loop, no lockout). `onComplete` fires **once**, only on a correct CHECK (§6). Passing CHECK does not mark the topic mastered — that remains the quiz's job.

**Shared `WidgetShell` anatomy (exact order, top to bottom):**

| Slot | Spec |
|---|---|
| Title | `<h3>`-level, e.g. “Explore: gradient and intercept”. Names the idea, not the widget type. |
| Prompt line | One sentence stating the task for the current phase; text swaps per phase (Predict… / Drag… / Now check…). |
| Canvas area | SVG, fluid width, **~320px tall on desktop, fluid/auto on mobile** (min-height 240px). Paper background (§2), grid/axes per widget type. `role="img"` with a state-describing `aria-label` that updates with values. |
| Controls row | Sliders/steppers/buttons actually driving the canvas — every drag also lives here (§5). Wraps below canvas at 360px; all targets ≥44px. |
| Readout line | One sentence, mono numbers, `aria-live="polite"` (§5). This is the accessibility twin of the canvas — it must carry the same information. |
| Try-it / Check footer | Phase control: *Check prediction* (Predict) → *Reset* (Explore) → answer + *Check* + feedback (Check) → “Done — continue to Steps ↓” + optional *Try again* (new variant). |

Phase state lives in the shell; widgets receive values and emit changes (§6). A widget that needs its own phase logic is a design defect — escalate, don't fork the shell.

---

## 4. Spec cards — the 8 highest-value widgets

**function-grapher (Lena).** The student drags two amber handles (or uses the paired m/c sliders) for `y = mx + c` — and, by configuration, `a/h/k` for quadratics, base `b` for exponentials. The line/parabola/curve, its equation in mono type, intercept/vertex markers, and a live `y` value at the marked `x` all update per frame. *Predict:* “Doubling `m` — what happens to y when x = 4: doubles, increases by 4, or stays?” *Check:* fresh equation `y = 3x − 2`; find y at x = 5. **Aha:** `m` and `c` are not letters to memorise but *actions on the graph* — steepness and height — so equation and picture become the same object read two ways.

**fraction-bars (Marco).** The student changes the partition count on the top bar (drag handle / stepper) and shades parts on both bars; the bottom bar shows the same quantity in eighths/tenths/etc., aligned edge-to-edge. Live readouts give both fractions and the shaded-length comparison. *Predict:* “Which is bigger, 3/4 or 5/8 — commit before you shade.” *Check:* shade 2/3 on a fresh bar and read it in sixths. **Aha:** the denominator is *piece size*, not “a bigger number underneath” — more pieces means each piece is smaller, which is exactly why 3/4 > 5/8 despite 8 > 4.

**coordinate-plane (Kenji).** The student drags points (scatter mode), line endpoints (systems mode), or shape vertices (transformations mode); coordinates, line equations, the intersection point, or transformed vertices update live in mono type. *Predict:* “`y = 2x + 1` and `y = −x + 7` cross at x = 1, 2, or 4?” *Check:* drag the moved line's endpoint, then read the new intersection. **Aha:** a point is a *pair* of numbers and a solution to a system is literally the point the two lines share — algebra and geometry stop being separate subjects.

**pythagoras (Kenji).** The student drags the two leg endpoints of a right triangle (right angle locked, shown with the square marker); squares built on all three sides resize live and their areas label themselves `a²`, `b²`, `c²`. The hypotenuse readout animates area conservation, not just length. *Predict:* “Legs 6 and 8 — is the hypotenuse 14, 10, or 100?” (surfacing the add-the-legs and forget-to-root errors). *Check:* legs 5/12, hypotenuse 13, find the missing leg given hypotenuse 13 and leg 5. **Aha:** the theorem is a statement about *areas* — the two small squares exactly tile the big one — so `c = √(a²+b²)`, never `a+b`.

**percent-bar (Marco).** The student drags the percent handle along a 0–100% bar drawn over a stated amount ($80 sweater, 50 students); the shaded teal segment, the amount it represents, and the remainder all read out live, with the multiplier (`× 0.75`) shown in mono. *Predict:* “25% off $80 — sale price $60, $20, or $100?” *Check:* “30% of 50” on a fresh amount. **Aha:** a percent is an *operator on an amount* — the bar makes “25%” a length of the $80 bar, killing the common error of reporting 25 or 20 as the answer.

**algebra-balance (Lena).** The student adds/removes x-tiles and unit-tiles from either pan (stepper buttons mirrored as tile clicks); tiles may only be added/removed in ways the shell animates identically on both pans when using the “do the same to both sides” controls, and the equation readout rewrites itself under every move (`3x + 5 = 20` → `3x = 15` → `x = 5`). *Predict:* “`x + 7 = 12` — x is 5, 19, or 12?” *Check:* solve `2x + 6 = 14` fresh. **Aha:** solving is *keeping the balance while simplifying* — the equation stays true at every step, which is why undoing operations works.

**spinner (Anita).** The student resizes wheel sectors (drag boundary or ± wedge-count steppers per colour, total locked at the wheel's divisions), then spins — or fast-forwards ×10/×100 trials — while theoretical probability (sector share) and experimental tally (count + percent) update side by side. *Predict:* “With red taking 1/4 of the wheel, in 20 spins red lands closest to 2, 5, or 20 times?” *Check:* resize to a new share, state the theoretical probability as a fraction. **Aha:** probability is a *share of the wheel*, and experimental results converge toward it with trials — the gap between the two columns shrinking is the law of large numbers made visible (and why one spin proves nothing).

**number-line (Marco).** The student drags a marker along the line and drags/steps the zoom window (×10 per step) between integers; tick labels re-render at each zoom in mono, and negatives/rations are placed by position, not by memorised order rules. *Predict:* “Plot order: place −0.5, 7/4, and 1.2 — commit to positions first.” *Check:* place a fresh rational (e.g. 9/4) on a zoomed window. **Aha:** numbers are *positions and distances* — between any two rationals there is always room for another (density), and “bigger” means “further right”, which makes −0.5 > −2 obvious instead of a sign rule.

---

## 5. Accessibility + motion rules (binding)

**Every drag has a keyboard equivalent — no exceptions:**

| Drag affordance | Required equivalent |
|---|---|
| Drag a point/handle on canvas | Focusable handle; ←/→/↑/↓ move by 1 grid step, **Shift** = fine step (0.1 unit or widget's smallest step). `role="slider"` (two sliders if 2-D) with `aria-valuetext` like “x = 3, y = −2”. |
| Slider-driven parameter | Native `<input type="range">` in the controls row, labelled; canvas handle mirrors it. |
| Discrete counts (tiles, wedges, partitions) | −/+ stepper buttons (≥44px) per quantity, with the count in text. |
| Spin / submit-type actions | Real `<button>`s. No click-only canvas handlers anywhere. |

**Focus & live text:**

- Visible focus everywhere: widgets inherit the app `:focus-visible { outline: 2px solid var(--primary) }` (`styles.css`) — never `outline: none` on widget controls; handles get the outline **plus** an expanded ring while focused so the 26–30px visible disc shows a ≥44px focus target.
- The readout line is `aria-live="polite" aria-atomic="true"` and speaks a **sentence**, updated on every value change (throttle drag announcements to animation frames, final value always announced): e.g. “Gradient 3, intercept −2. At x = 4, y = 10.” Numbers-only announcements are a defect.
- Canvas SVG: `role="img"` + `aria-label` describing current state (“Right triangle, legs 6 and 8, hypotenuse 10”); decorative grid is `aria-hidden`. Handles are the interactive elements, not the SVG background.

**Motion:**

- `prefers-reduced-motion: reduce` disables all widget transitions/animations (instant value changes; spinner jump-cuts to its tally). Follow the existing Lesson precedent (`matchMedia("(prefers-reduced-motion: reduce)")` in `Lesson.tsx`). Live drag updates are already instantaneous — do not add easing/tweens to value changes at all; the only permitted animation is the spinner's rotation and tile additions, both killed by the media query.
- No auto-playing motion, no hover-triggered changes.

**Mobile (360px is the support floor):**

- Canvas fluid (100% width, SVG scales from the 360px-minimum `viewBox`, §2); controls row wraps below the canvas; ≥44px targets with ≥8px gaps; page must not scroll horizontally.
- **No hover-only affordances:** every label, value, and affordance visible without hover/touch-and-hold. Tooltips may exist only as decoration over already-visible text.

**Contrast:** obey §2 pairs. In particular amber is never text, the key readout number is always ink-on-paper at ≥16px, and CHECK feedback never relies on colour alone (icon + word + banner).

---

## 6. Build waves + shared props contract

### Ownership by widget type

| Engineer | Owns (widget types) | Topics covered |
|---|---|---|
| **Marco — numbers** | `number-line`, `fraction-bars`, `percent-bar`, `place-value`, `integer-chips` (`clock/elapsed` reserved, unbuilt) | 2 + 2 + 6 + 2 + 1 = 13 |
| **Kenji — geometry** | `coordinate-plane`, `pythagoras`, `angle-builder`, `triangle-lab`, `circle-measure` (ext.) | 7 + 1 + 2 + 6 + 2 = 18 |
| **Lena — functions** | `function-grapher`, `algebra-balance`, `rate-secant`, `vector-arrow` (ext.; Kenji reviews geometry readouts) | 14 + 3 + 4 + 2 = 23 |
| **Anita — data** | `spinner`, `bar-chart-builder`, `box-plot` (reviews Kenji's `coordinate-plane` scatter mode) | 3 + 8 + 2 = 13 |

Total 67. The shell (§3) and the a11y primitives (§5) are built **once, first**: Lena builds `WidgetShell`, Anita reviews its readout/focus behaviour; all other widgets consume them and may not fork phase logic.

### Waves

- **Wave 0 — Shell:** `WidgetShell` (Predict→Explore→Check state machine, §3 anatomy), token/print styles (§2), focus + aria-live primitives (§5), props contract (below). Nothing else starts until the shell is accepted.
- **Wave 1 — the 8 spec-card widgets (§4):** `function-grapher` (Lena), `fraction-bars` + `percent-bar` + `number-line` (Marco), `coordinate-plane` + `pythagoras` (Kenji), `algebra-balance` (Lena), `spinner` (Anita). 38 of the 67 catalog assignments belong to these widget types (including their static-delivery rows, §1), and they prove every shell path.
- **Wave 2 — the rest of Interactive:** `place-value`, `integer-chips` (Marco, thin variants on Wave-1 primitives); `angle-builder`, `triangle-lab`, `circle-measure` (Kenji); `rate-secant`, `vector-arrow` (Lena); `bar-chart-builder`, `box-plot` (Anita).
- **Static diagrams (content work, not widget waves):** the 9 Static + 3 Partial topics (§1) get labelled static diagrams built from the nearest widget's rendering with controls removed. `clock/elapsed` is not built in any wave.

### Shared props contract (minimal — propose, then freeze in Wave 0)

```ts
import type { ReactNode } from "react";

/** Every widget receives exactly this shell-level contract.
 *  Widget-specific starting values live on the widget's own typed props
 *  (e.g. FunctionGrapherProps extends WidgetShellProps with `initial: { family, m, c, … }`)
 *  — never inferred from topicId, never from globals. */
export interface WidgetShellProps {
  /** Analytics/context only. Widgets must not branch curriculum logic on it. */
  topicId?: string;
  /** Fires exactly once, only after a correct CHECK (§3). Optional; idempotent-safe to omit. */
  onComplete?: () => void;
  title: string;        // shell title slot
  prompt: string;       // phase prompt line (shell may append phase verb)
  children: ReactNode;  // canvas + controls, rendered inside the shell anatomy
}
```

Rules: (1) `initial` values are explicit, typed per widget, and required where the widget needs a starting state — the shell's Reset restores them; (2) `onComplete` is optional and fires once on correct CHECK — never on Predict, never on Explore, never repeatedly on retry-after-pass; (3) `topicId` is optional pass-through for logging/attribution only; (4) no widget reads the store, the router, or `topic.practice` directly — Lesson/the integrator wires `topicId` + `onComplete` when mounting (§3 placement). Anything beyond this contract (streaks, mastery writes, persistence) is out of scope for the widget waves and needs a separate contract amendment.
