# Studium — Canada Mathematics Lesson Plans (K–12, all jurisdictions)

**Date:** 13 Dec 2026 · **Companion:** `CANADA-MATH-RESEARCH.md` (jurisdictions, course catalogue,
sources, confidence tags) · `src/data/canada-math.ts` (former machine-readable registry, generated from; removed from the shipped app — recoverable from git history)
this file — do not hand-edit counts there without regenerating).

**What this file is.** A complete, buildable lesson-plan set for **every named mathematics course
in Canada**. It is organised the way the product must be built:

- **Part A — Canonical K–9 lesson plans** (one per grade, shared by all jurisdictions; strand-name
  variants noted per grade).
- **Part B — Canonical senior lesson plans** (six pathway families: common Grade 10, Pre-Calculus,
  Calculus & Vectors, Foundations, Workplace/Apprenticeship, Data Management, Geometry enrichment).
- **Part C — Lesson plan for every course**: one row per named course in every jurisdiction
  (ON, QC, BC, AB, SK, MB, NS, NB, PEI, NL, YT, NT, NU) giving its ordered canonical lesson
  sequence, local assessment, and credit/prerequisite notes. A student's plan for that course
  *is* that row, expanded by Parts A–B.

**Paraphrase rule:** outcomes are paraphrased in Studium's own words — never ministry text.
Difficulty arc inside every lesson: **K**nowledge → **A**pplication → **T**hinking (EQAO tagging).

---

## Lesson-plan template (every lesson below instantiates all of it)

Every canonical lesson is a 15–25 minute study-product session (not class time) with the same
anatomy, bound to the existing `WidgetShell` contract (`VISUAL-MATH.md` §3):

| Block | Spec |
|---|---|
| **Goal** | One assessable "by the end, you can…" sentence, tagged with its strand + mathematical process (Problem Solving / Reasoning / Representing / Communicating / Connecting / Mental Math & Estimation / Technology & Visualization) |
| **Predict** | One committed prediction (options or numeric) *before* controls unlock — surfaces the named misconception |
| **Explore** | Student manipulates the named visual widget; live mono readouts + aria-live sentence update in the same frame; Reset restores the starting state |
| **Worked example** | One concrete, named example done end-to-end in the lesson `steps` (4 imperative steps, matching Studium topic format) |
| **Check** | One fresh-variant mini-question, instant icon+words feedback, retry allowed; `onComplete` fires once on success |
| **Misconception watch** | The single named error this lesson is designed to catch (also the source of the quiz distractors in the question bank) |
| **Practice ladder** | 5 questions: 2×K, 2×A, 1×T (§ MATH-ASSESSMENT spec: ≥2 MCQ + ≥2 numeric, ≥1 scenario, ≥1 error-spotting/estimation item where the strand allows) |
| **Exit evidence** | 3-item exit ticket (1 recall, 1 application in a *novel* context, 1 "explain why" in one sentence) — exit ticket, not the widget, feeds placement/mastery |
| **Access** | Every drag has a keyboard equivalent (sliders/steppers/buttons); readout is a spoken sentence; colour never alone (label + shape + words); `prefers-reduced-motion` respected; FR vocabulary line where a jurisdiction teaches in French |

**Widget vocabulary** (existing Studium widgets; `+new:` = specified in VISUAL-MATH waves, not yet
built): `number-line` · `integer-chips` · `fraction-bars` · `percent-bar` · `place-value` ·
`coordinate-plane` · `pythagoras` · `triangle-lab` · `circle-measure` · `linear-explorer` ·
`function-grapher` · `algebra-balance` · `rate-secant` · `spinner` · `bar-chart-builder` ·
`box-plot` · `+clock` · `+pattern-grower` · `+pattern-blocks` · `+ten-frame` · `+shape-sorter` ·
`+angle-builder` · `+nets-3d` · `+scatter-builder` · `+vector-arrow` · `+unit-circle` ·
`slope-slider` (in `linear-explorer`) · `+finance-graph` (growth/decay curves) · `+conic-grapher`.

---

# Part A — Canonical K–9 lesson plans (shared spine)

Local strand names: **WNCP/Atlantic** = Number · Patterns & Relations · Shape & Space ·
Statistics & Probability. **Ontario** = Number · Algebra · Data · Spatial Sense · Financial
Literacy (+ Coding). **BC** = Number · Patterning · Geometry & Measurement · Data & Probability
(+ Financial Literacy / Computational Fluency threads). **Québec primaire** = Arithmetic ·
Geometry · Measurement · Statistics & Probability · Algebra (by cycle). Content below is the
intersection — each jurisdiction's program of studies selects/orders within it.

## Kindergarten — first numbers, first patterns (`gK-01…08`)

| ID | Lesson (goal) | Visual / Predict→Explore→Check | Misconception watch · Exit evidence |
|---|---|---|---|
| `gk-01` | **Count & subitize to 10** — count objects 1-to-1, recognize finger/dice patterns to 6 without counting | `+ten-frame` — Predict: "how many dots?" before counting by touch; Check: new dice pattern | Counting the *last* number as total vs one-to-one drift → exit: count 9 scattered counters, say total |
| `gk-02` | **More, fewer, same** — compare two sets to 10 with vocabulary (more/fewer/equal) | `+ten-frame` two frames — Predict which frame has more; Explore: pair dots 1-to-1 | *Longer row = more* (length over cardinality) → exit: compare 6 spread vs 7 clustered, justify by pairing |
| `gk-03` | **Make 10** — compose/decompose numbers to 10 into 5s and 1s ("7 is 5 and 2") | `+ten-frame` (built) — Predict: "show 8 with one full row" | Parts-and-whole as counting-on only → exit: "make 9 two ways" |
| `gk-04` | **Repeat & grow patterns** — identify core of repeating pattern; extend AB/ABC and +1/+2 growing patterns | `+pattern-blocks` — Predict: next tile colour/shape; Explore: build core yourself | Naming the *last* tile instead of the repeating unit → exit: build ABCABC…, say the core |
| `gk-05` | **Shapes all around** — name circles/triangles/squares/rectangles; sort by sides/curves | `+shape-sorter` — Predict: "is this a triangle?" for near-miss shapes | *A rotated square is a diamond (different shape)* → exit: sort rotated squares with squares, explain |
| `gk-06` | **3-D solids in the room** — name cube/cylinder/cone/sphere; match faces | Static diagrams + `+nets-3d` preview — Predict which solid rolls | Calling every solid a "box" → exit: match solid to its curved/flat faces |
| `gk-07` | **Measure by comparing** — longer/shorter/heavier; iterate hand-span/paperclip units, earliest unit idea | `+shape-sorter` length bench (specified) — Predict which ribbon is longer (aligned?) | Starting measurement at 1 instead of 0 (unit-iteration seed) → exit: measure a desk in paperclips |
| `gk-08` | **Data & chance language** — read a pictograph; use likely/unlikely/certain | `bar-chart-builder` (pictograph mode, specified) — Predict likely colour of next draw | *Likely = certain* → exit: read pictograph, answer "which is fair to say?" |

## Grade 1 — tens, facts to 20, first coding-free algebra (`g1-01…10`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g1-01` | **Numbers to 100, tens & ones** — count, read, write, order to 100; place value with blocks | `place-value` (built) — Predict the number shown before digits reveal | Digit-name confusion (14 = "1 and 4") → exit: build 37, read it, order 19/91 |
| `g1-02` | **Skip counting** — 2s/5s/10s on a hundred chart; backward from 20 | `number-line` (built, jumps) — Predict landing numbers | Counting by 1s inside skip patterns → exit: count back 20→12 by 2s |
| `g1-03` | **Add/subtract to 20 with strategies** — doubles, make-10, count on/back | `+ten-frame` — Predict sum before filling | Column algorithm on facts → exit: 8+6 two ways (make 10; doubles±) |
| `g1-04` | **Add/subtract to 100** — regrouping with blocks, then open number line | `place-value` + `number-line` — Predict "more or less than 60?" | Regroup as "borrow from the tens" magic → exit: 47+28 with blocks drawing |
| `g1-05` | **Money & equality** — coin values to $1 (ON/BC/QC toile), same value different coins; "=" means same value | `percent-bar` proto (whole-bar, specified variant) — Predict equal-value piles | *Bigger coin physically = worth more* → exit: make 35¢ two ways |
| `g1-06` | **Pattern rules in words** — increasing/decreasing patterns, describe the rule (+3, −2) orally and in a table | `+pattern-grower` — Predict step 5 before building | Describing only the shapes, not the numeric rule → exit: "rule?" for 3,6,9… |
| `g1-07` | **Shapes: sides, vertices, symmetry** — classify 2-D/3-D; lines of symmetry by folding | `triangle-lab` (built, kid mode) — Predict symmetry of near-miss shapes | *All rectangles have 4 equal sides* → exit: fold-test a shape, name its vertices |
| `g1-08` | **Measure in centimetres** — iterate a cm ruler from 0; estimate then measure | Static ruler widget (specified `+ruler`) — Predict length before measuring | Reading the *endpoint number* when object starts at 1 → exit: measure starting at 0 and at 3, reconcile |
| `g1-09` | **Time to the hour & half-hour** | `+clock` (specified) — Predict time shown | Hour/minute hand swap → exit: set clock to 2:30 |
| `g1-10` | **Graphs that tell a story** — pictographs/bar graphs to 20; chance experiments with tallies | `bar-chart-builder` — Predict next-draw outcome language | Reading bar *lengths* not values → exit: build a class-pets graph, ask a question it answers |

## Grade 2 — hundreds, arrays, halves, elapsed-time ideas (`g2-01…10`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g2-01` | **Numbers to 1 000** — place value (hundreds), order, round to nearest 10/100 | `place-value` — Predict rounded value | Rounding 47→50 vs 400→"5" place slip → exit: round 468, 450 explain |
| `g2-02` | **Odd/even & skip patterns** — parity by pairing; skip 3/4/5/10/25/100 | `number-line` jumps — Predict next landing | *Odd = "not skip-countable"* → exit: is 34 odd? prove by pairing |
| `g2-03` | **Two-digit add/subtract fluently** — trade, then mental strategies (compensation) | `place-value` swaps — Predict sum's tens digit | Forgetting the traded ten → exit: 65−28 two ways |
| `g2-04` | **Equal groups & arrays** — multiplication as rows×columns; repeated addition language | `fraction-bars` rotated (grid mode, specified) — Predict total in a 4×5 array | Counting every unit instead of grouping → exit: 3×6 as array + skip count |
| `g2-05` | **Fractions of a whole** — halves/quarters/thirds as fair shares; unequal parts ≠ fractions | `fraction-bars` (built) — Predict "is ½ of this = ½ of that?" | *"I cut it in 2, so ½" (unequal pieces)* → exit: shade ¼ two different wholes, explain |
| `g2-06` | **Patterns: rules, tables, charts** — two-attribute patterns; input/output tables | `+pattern-grower` — Predict step 8 | Rule stated for one step only → exit: complete a −4 table |
| `g2-07` | **3-D objects, nets, views** — match nets to solids; front/top/side views (money for G8) | `+nets-3d` — Predict net of a cube open | Net overlap blindness → exit: fold-or-not for 3 nets |
| `g2-08` | **Perimeter idea & standard units** — perimeter by walking the edge; mm/cm/m; estimates | `circle-measure` proto / static edge-tracer (specified) — Predict longer perimeter | Perimeter = area confusion (seed) → exit: perimeter of an L-shape (edge walk) |
| `g2-09` | **Bar graphs at scale** — scales >1; double bar graphs | `bar-chart-builder` — Predict value at scale marks | Reading every tick as 1 → exit: "how many more?" from a scaled graph |
| `g2-10` | **Probability experiments** — 2 outcomes, tally over trials; fair/unfair spinners | `spinner` (built) — Predict fair? then spin 20× | *"It landed heads, so next is tails"* (gambler's seed) → exit: design a fair 2-colour spinner |

## Grade 3 — facts & fluency, unit fractions, area by arrays (`g3-01…12`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g3-01` | **Place value to 10 000** — decompose, compare, round to nearest 10/100/1 000 | `place-value` — Predict "closer to 400 or 500?" | Rounding halfway cases → exit: round 4 500 to nearest 1 000, defend |
| `g3-02` | **Multiply/divide facts & strategies** — ×/÷ families, distributive splits (6×7 = 5×7+7) | `+array-grid` (= fraction-bars grid mode) — Predict products on a split array | Fact families as separate memorization → exit: use 6×7 to get 42÷6 |
| `g3-03` | **Multi-digit × 1-digit; ÷ with remainders** — area model; remainder meaning in context | `+array-grid` — Predict quotient size before computing | Remainder dropped when context needs it ("2.33 buses") → exit: vans needed for 40 kids / 7 |
| `g3-04` | **Unit fractions on the number line** — ⅓, ¼… as distances; fraction >1 | `number-line` + `fraction-bars` — Predict where 5/4 lives | Denominator = "how many shaded" inversion → exit: place 7/4, justify |
| `g3-05` | **Pattern rules as expressions** — step number → value; first charts of two quantities | `+pattern-grower` — Predict step 12 before building | Additive vs multiplicative pattern confusion → exit: rule for 2,5,8… and for 2,6,18… |
| `g3-06` | **Angles & lines** — right/acute/obtuse; parallel/perpendicular/intersecting in the world | `triangle-lab` angle mode / `+angle-builder` — Predict angle class | Angle = *length of sides* (arm-length myth) → exit: bigger angle, same arms? |
| `g3-07` | **Perimeter & area (arrays)** — area by counting squares → length×width; cm² units | `pythagoras` proto squares / grid (specified `+area-grid`) — Predict which rectangle has more area | Area by perimeter formula swap → exit: 4×6 area + perimeter both |
| `g3-08` | **Time: minutes, elapsed time** — 60-min hops on a clock/number line | `+clock` + `number-line` — Predict end time | Counting inclusively (off-by-one) → exit: starts 2:15, 40 min later? |
| `g3-09` | **Mass/capacity** — gram/kilogram, mL/L; estimate-then-measure | `balance-scale` (specified) — Predict heavier | Unit-size blindness (g vs kg) → exit: reasonable mass for a coin/apple/backpack |
| `g3-10` | **Data: bar & line graphs at scale** — choose scale, read trends | `bar-chart-builder` — Predict tomorrow's trend point | Axis-scale skipping → exit: redraw a deceptive graph honestly |
| `g3-11` | **Chance: certain/probable/impossible** — experiment vs prediction language | `spinner` — Predict ordering of likelihoods | *Probable every time* → exit: 10 pulls from 9 red/1 blue — report honestly |
| `g3-12` | **Modelling mini-cycle (QC/ON style)** — ask a question → collect → graph → answer with a limit | `bar-chart-builder` + plan sheet — Predict what data would change your mind | Answering the question you *wished* you asked → exit: one-sentence claim + caveat |

## Grade 4 — decimals, division, equivalence, first statistics (`g4-01…12`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g4-01` | **Decimals to hundredths** — tenths/hundredths on lines & grids; money bridge | `number-line` zoom + `fraction-bars` — Predict order of 0.7 vs 0.69 | *"0.69 > 0.7 because 69 > 7"* (whole-number thinking) → exit: order decimals, prove on line |
| `g4-02` | **Add/subtract decimals & money** — align by place, estimate first | `place-value` decimal mode (specified) — Predict sum size | Misaligning decimal points → exit: 3.45+2.7 with estimate |
| `g4-03` | **3-digit × 1-digit; division with remainders as fractions** | `+array-grid` — Predict quotient | Remainder as "r" with no unit → exit: remainder as fraction of the divisor |
| `g4-04` | **Fraction equivalence & comparison** — same length, new name (½=2/4=3/6) | `fraction-bars` (built) — Predict which bar is longer before aligning | *Bigger denominator = bigger fraction* → exit: compare 3/4 vs 5/8 by bars |
| `g4-05` | **Patterns: tables, charts, first graphs** — two-column rules, graphing step→value | `+pattern-grower` + `coordinate-plane` — Predict step 10 value | Rules in words only, no table link → exit: table→graph a +4 pattern |
| `g4-06` | **Angles & symmetry deepened** — polygon classes, lines of symmetry, classifications | `triangle-lab` — Predict symmetry count | *Square is not a rectangle* (hierarchy) → exit: classify a square two true ways |
| `g4-07` | **Area & perimeter of rectangles/composties** — grid to formula; missing side from area | `+area-grid` — Predict missing side from area 24, side 6 | Area units = length units → exit: label units on both answers |
| `g4-08` | **Elapsed time & schedules** | `+clock` — Predict durations on a timetable | Hour-boundary errors → exit: bus timetable difference |
| `g4-09` | **Line graphs & averages as fair share** — trend reading; total÷count intro | `bar-chart-builder` line mode + `percent-bar` proto — Predict missing value given mean | Mean = "middle value" → exit: find missing score given mean of 5 |
| `g4-10` | **Probability: theoretical vs experimental** — sample spaces with lists | `spinner` + tally table — Predict % after 100 spins | Small-sample certainty → exit: why 10 spins can mislead |
| `g4-11` | **Transformations intro** — slides/flips/turns on a grid, tracing paper logic | `coordinate-plane` transform mode (specified) — Predict image corner | Flip ≠ slide confusion → exit: translate (3,2)→(+2,−1) |
| `g4-12` | **Financial numeracy (ON/BC)** — money decimals, simple budgets, value-for-money comparisons | `percent-bar` — Predict better buy | Price-only comparison → exit: unit price of two pack sizes |

## Grade 5 — unlike denominators, coordinates, volume, centre & spread (`g5-01…12`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g5-01` | **Place value to millions & thousandths** — read/write/compare decimal thousands | `place-value` + `number-line` zoom — Predict between which integers | Decimal thousandths place-value gaps → exit: 0.475 rounded each way |
| `g5-02` | **Multiply/divide decimals** — ×10/×100/÷10 patterns; decimal × decimal as area | `+area-grid` decimal zoom — Predict product digits | *"Multiplication always makes bigger"* → exit: 4×0.25 meaning |
| `g5-03` | **Add/subtract fractions (unlike denominators)** — common units first | `fraction-bars` re-cut (built) — Predict sum vs 1 | Adding numerators *and* denominators → exit: ⅓+¼ with bars |
| `g5-04` | **Mixed numbers & improper fractions** — conversions both ways on the line | `number-line` + bars — Predict 7/4 as mixed | Mixed-number multiplication termwise → exit: 2½×3 as repeated addition |
| `g5-05` | **Integers in context** — temperature/elevation/debt; number-line integers | `integer-chips` (built) + `number-line` — Predict warmer/cooler | *−8 is "more" than −2 because 8>2* → exit: order winter temps |
| `g5-06` | **Expressions & one-step equations** — evaluate, then undo with balance | `algebra-balance` (built) — Predict x before playing | Letter = object ("3a = 3 apples") → exit: solve x−4=9 on balance |
| `g5-07` | **Coordinate plane (first quadrant)** — plot/read (x,y), lines from data | `coordinate-plane` (built) — Predict point for (4,3) | x/y swapped → exit: plot a treasure map route |
| `g5-08` | **Area of triangles/parallelograms; volume of prisms** — half-a-rectangle; layers × cubes | `pythagoras`/grid proto + `+nets-3d` — Predict volume of 3×4×5 | Volume = area×side confusion → exit: volume of a prism from layers |
| `g5-09` | **Transformations & angle sums** — reflect/rotate on grid; triangle angle sum by tearing/180° | `coordinate-plane` transform mode — Predict new vertex | Rotation centre ignored → exit: rotate a triangle 90° about a corner |
| `g5-10` | **Data: mean/median/mode & range** — centre choices, outlier effect first sight | `box-plot` proto (dot plots, specified) + `bar-chart-builder` — Predict which centre the outlier pulls | Mean/median interchangeable → exit: salaries data — which centre lies? |
| `g5-11` | **Probability: trees & two events** — tree diagrams for two-stage experiments | `spinner` dual mode + tree canvas (specified) — Predict P(same colour twice) | Adding instead of multiplying stage probabilities → exit: tree for coin+spinner |
| `g5-12` | **Financial & estimation fluency (ON/BC)** — budgeting with decimals, estimating sums/products | `percent-bar` — Predict total bill with tax/tip sanity | No reasonableness check → exit: estimate-then-compute restaurant bill |

## Grade 6 — ratios, negative ops, linear patterns, circles (`g6-01…14`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g6-01` | **Factors, multiples, prime/composite; GCF/LCM** — factor trees, Venn for LCM/GCF | `+factor-venn` (specified) — Predict shared factors | Prime = odd confusion → exit: GCF/LCM of 12 & 18 with reasons |
| `g6-02` | **Integer operations** — add/subtract fluently; ×/÷ sign patterns as pattern growth | `integer-chips` + `number-line` — Predict sign of (−3)×(−4) before pattern | *Negative × negative = negative* (additive stencil) → exit: pattern 3,−3,−6… predict next |
| `g6-03` | **Fractions ×/÷ fractions** — multiply as of-area; divide: "how many ⅔ in 2?" | `fraction-bars` area mode — Predict 2÷⅔ size | Invert-and-multiply as magic → exit: draw 5÷½ and ¾÷⅜ meaning |
| `g6-04` | **Percent & ratio as operators** — % of a quantity, complementary % | `percent-bar` (built) — Predict 25% of 80 before drag | Answering "25" for 25% off $80 → exit: sale price two ways |
| `g6-05` | **Ratios, rates, unit rates** — tables of equivalent ratios; price/unit reasoning | `percent-bar` ratio mode (specified) — Predict missing term | Additive thinking in ratios (3:4 → 6:7) → exit: scale a recipe ×1.5 |
| `g6-06` | **Linear patterns: tables→graphs→rules** — constant change = straight line | `linear-explorer` (built) / `+pattern-grower` — Predict 20th term | Pattern *extension* without rule → exit: nth-term rule from table |
| `g6-07` | **Expressions & equations (1-step, rational coefficients)** — evaluate, solve, verify | `algebra-balance` — Predict solution | Transposing without flipping sign → exit: solve ⅔x=8 on balance |
| `g6-08` | **Geometry: angles, polygons, constructions** — supplementary/complementary, polygon angle sums | `+angle-builder` + `triangle-lab` — Predict 4th angle of quadrilateral | Sum formula as memorized (−360) → exit: derive pentagon sum |
| `g6-09` | **Transformations: congruence & similarity** — dilations on grid, scale factor | `coordinate-plane` transform mode — Predict image of a vertex | Dilating from wrong centre → exit: scale ×2 from origin, list vertices |
| `g6-10` | **Area, surface area, volume** — composite area; SA via nets; prism volume | `+nets-3d` + grid — Predict which net folds | Missing faces in SA → exit: SA of open box from net |
| `g6-11` | **Circles: circumference & area** — π as ratio, string-around measurement | `circle-measure` (built) — Predict C when d doubles | C=πd² swap → exit: fence around vs sod cover |
| `g6-12` | **Data: scatter-plot intro & spread** — two quantities, positive/negative/none trend language | `+scatter-builder` — Predict trend of height vs climb | Correlation = causation (seed) → exit: shoe size vs reading — verdict sentence |
| `g6-13` | **Probability two events & fairness** — sample spaces, fairness as equal expected wins | `spinner` dual — Predict fair game verdict | *Events listed = equally likely* → exit: redesign an unfair spinner |
| `g6-14` | **Modelling & financial synthesis** — plan→data→model→report; simple interest growth (ON G8 leads) | `finance-graph` — Predict balance after 5 yrs simple interest | One-model-fits-all → exit: simple-interest plan with stated limit |

## Grade 7 — rationals, proportionality, similarity, coding enters (`g7-01…16`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g7-01` | **Rational numbers: order & equivalence** — fractions/decimals/percents on one line; terminating vs repeating | `number-line` + `percent-bar` — Predict order of ⅞, 0.86, 87% | Percent as whole-number (87% < 0.86) → exit: order 3 forms with proof |
| `g7-02` | **Add/subtract rationals** — integer ops extended; distance vs position | `integer-chips` + `number-line` — Predict result sign/size | *−a−b* sign slips → exit: temp drop problem both ways |
| `g7-03` | **Multiply/divide rationals** — operations as scaling | `fraction-bars` area — Predict product > or < factors | Always-bigger stencil → exit: ¾×⅔ meaning + value |
| `g7-04` | **Proportional reasoning I** — unit rates, scale factor as ratio, percent increase/decrease intro | `percent-bar` — Predict unit price winner | Additive scaling (see g6-05) in percent dress → exit: which phone plan, unit-rate proof |
| `g7-05` | **Linear patterns → algebraic expressions** — pattern rule with n; simplify (like terms, distribution intro) | `+pattern-grower` + `algebra-balance` — Predict term 20 from rule | Substituting wrong n (term #0 trap) → exit: rule + 15th term + inverse ("which term is 47?") |
| `g7-06` | **Solve equations & inequalities** — multi-term, fractions; solution as balance point / ray | `algebra-balance` — Predict solution interval direction | Flipping inequality without reason seen → exit: solve −2x>6, check by substitution |
| `g7-07` | **Coding I: events, sequential & concurrent** — event→action mapping, loops (ON C1/BC explicit) | `+code-blocks` (specified, block canvas) — Predict output of loop | Loop-count off-by-one → exit: program a 4-step square, count loop turns |
| `g7-08` | **Transformations & similarity** — dilations, scale drawings, enlargement/reduction effects | `coordinate-plane` + `triangle-lab` scale mode — Predict image size at ×0.5 | Centre-of-dilation confusion → exit: scale-draw a room plan |
| `g7-09` | **Angles: parallel lines & polygons** — corresponding/alternate/inside; angle sums | `triangle-lab` — Predict missing angle from parallel pair | "Looks equal" instead of theorem → exit: two-step parallel-lines angle chase |
| `g7-10` | **Circles: area, circumference, sectors** | `circle-measure` — Predict area quadrupling when d doubles | Radius/diameter slips → exit: sector area of a pie chart wedge |
| `g7-11` | **Surface area & volume (prisms/cylinders)** — nets→SA; layers→volume | `+nets-3d` — Predict SA of open cylinder | Double-counting lids → exit: label-and-box SA problem |
| `g7-12` | **Data: circle graphs & honest graphs** — percents from data; misleading-axis critique | `bar-chart-builder` — Predict honest redraw effect | Truncated axis accepted → exit: fix a misleading ad graph, state the trick |
| `g7-13` | **Probability: independent events** — theoretical vs experimental, sample-space size | `spinner` ×2 — Predict P(both heads) by tree | Adding probabilities of independent events → exit: tree for two spins |
| `g7-14` | **Financial literacy: budgets & simple growth** — income/expense, simple interest, saving goals | `finance-graph` — Predict balance in 3 yrs | Interest on total-after-interest (compound seed) → exit: budget with % allocations |
| `g7-15` | **Estimation & reasonableness** — approximate products, judge answers (the item type EQAO/BC numeracy reward) | `number-line` — Predict plausible answer band | Exact-keyboard answer with no sanity check → exit: is 48×52≈240 plausible? defend |
| `g7-16` | **Modelling cycle (full)** — formulate→compute→interpret→critique, with a graph/table that carries the argument | `linear-explorer` + plan sheet — Predict which model type data suggests | Model chosen before data look → exit: 1-page modelled claim + limitation |

## Grade 8 — reals, shrinking patterns, Pythagoras, two-variable data (`g8-01…16`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g8-01` | **Real numbers & square roots** — irrationals on the line, perfect-square estimation | `number-line` zoom — Predict √50 between which integers | √a+b = √a+√b → exit: approximate √20, √200 with verification |
| `g8-02` | **Scientific notation** — ×10ⁿ shifts, add/subtract same-power, real-scale magnitudes | `place-value` mega-mode (specified) — Predict digit count | Exponent = zeros added wrongly → exit: distance light/year in SN |
| `g8-03` | **Polynomials (integer coefficients)** — model, expand, collect like terms with tiles | `algebra-balance` tiles mode (specified) — Predict area model of (x+3)(x+2) | Sign errors on subtraction of binomials → exit: expand & verify numerically |
| `g8-04` | **Linear relations: growing AND shrinking** — initial value, rate (negative), tables↔graphs↔equations | `linear-explorer` — Predict when value hits 0 | Slope = rise only (run forgotten) → exit: draining-tank graph→equation→interpretation |
| `g8-05` | **Equations & inequalities fluent** — rational coefficients, identities/no-solutions | `algebra-balance` — Predict "always/sometimes/never true" | Identity mistaken for error → exit: classify 3 equations, justify one |
| `g8-06` | **Coding II: variables & data** — variables store/retrieve, code reads a dataset for a question (ON C2 preview) | `+code-blocks` data mode — Predict output given dataset | Hard-coded answers instead of variables → exit: code a "mean of list" with a variable |
| `g8-07` | **Pythagoras: model & solve** — verify squares, find missing side/leg, triples | `pythagoras` (built) — Predict hypotenuse bucket | a²+b²=c² applied to non-right → exit: is 5-12-14 right? prove |
| `g8-08` | **Views, tessellations & scale models** — top/front/side, congruent tilings, scale-model math | `+nets-3d` views — Predict top view | Mirror-image views → exit: draw 3 views of an L-solid |
| `g8-09` | **Composite measurement** — composite area/SA/volume strategies (split, subtract) | `+area-grid`/`+nets-3d` — Predict strategy before computing | Double-counted shared edges → exit: composite prism SA with plan |
| `g8-10` | **Metric prefixes & conversions** — mega→pico ladder, km/h↔m/s feel | `number-line` — Predict 3.2 km in m | ×1000 reflex for every step → exit: convert with unit ladder |
| `g8-11` | **Two-variable data: scatter & correlation** — positive/negative/none, strength language | `+scatter-builder` — Predict trend before plotting points | Correlation≠causation (see g6-12, now assessable) → exit: ice-cream/drowning claim verdict |
| `g8-12` | **Outliers & shape of distributions** — centre/spread robust choices | `box-plot` proto/dot — Predict mean shift removing outlier | Mean reported blindly → exit: choose centre for house prices, defend |
| `g8-13` | **Probability: dependent events, Venn & trees** — without-replacement changes odds | `spinner` bag mode (specified) + tree canvas — Predict P(2 reds no replace) | Independence assumed → exit: marbles problem tree vs formula |
| `g8-14` | **Financial: compound interest & credit** — growth factor, credit-card minimum-trap, currency exchange | `finance-graph` — Predict 10-yr difference simple vs compound | Linear growth assumption → exit: exchange-rate + fee comparison |
| `g8-15` | **Similarity & dimension effects** — scale² area, scale³ volume (seed of G9) | `triangle-lab` scale — Predict area at ×3 | Linear scaling of area → exit: photo enlargement paper cost |
| `g8-16` | **Modelling synthesis (G8)** — two-variable model + financial constraint in one investigation | `linear-explorer` + `finance-graph` — Predict feasible region vertex | Optimizing without constraints → exit: feasible phone-plan claim with limits stated |

## Grade 9 — powers, systems preview, non-linear relations, modelling (& Ontario MTH1W) (`g9-01…18`)

> Ontario MTH1W is the most-prescribed Grade 9 course in Canada; its strand map (A SEL · B Number ·
> C Algebra & Coding · D Data · E Spatial Sense · F Financial Literacy) is already authored in
> Studium (`MATH-RESEARCH.md` §1.2). The rows below are the pan-Canadian Grade 9 — same content,
> with **ON-specific notes** flagged where MTH1W exceeds or reorders the WNCP spine.

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `g9-01` | **Powers & exponent laws** — zero/negative exponents as patterns; multiply/divide laws | `number-line`/`place-value` — Predict 2⁻³ value from pattern | x⁰=0 myth → exit: pattern-justify 5⁰, 5⁻² |
| `g9-02` | **Scientific notation & rational ops** — SN arithmetic, mixed-number fluency | `place-value` mega — Predict SN product size | Exponent-add reflex on addition → exit: SN add/subtract correct-power |
| `g9-03` | **Number sets, density & ratios** — between any two rationals another; percent/rate fluency (ON B) | `number-line` zoom — Predict a rational between ½ and ⅔ | "No number between consecutive integers" overgeneralized → exit: find one, prove |
| `g9-04` | **Polynomial equivalence** — expand/collect/factor common factor; verify by substitution | `algebra-balance` tiles — Predict area-model product | Sign/distribution slips → exit: expand−verify with numbers |
| `g9-05` | **Solve equations fluently (rational coefficients)** — fractions, brackets, check by substitution | `algebra-balance` — Predict solution sign | Cancelling across "=" → exit: solve-check ¾x−2=7 |
| `g9-06` | **Linear relations: triangulate** — table↔graph↔equation, slope & intercepts in context (ON C3) | `linear-explorer` — Predict intercept from table alone | Slope formula-blind → exit: phone-plan equation from graph |
| `g9-07` | **Transformations of linear functions** — y=mx+b sliders (transformations seed of senior PC) | `function-grapher` — Predict effect of b=+3 | Steepness vs intercept swap → exit: match 4 graphs to equations |
| `g9-08` | **Non-linear relations** — quadratics/exponentials as graphs; discrete vs continuous | `function-grapher` — Predict linear or curved? | Curve = "wrong line" → exit: classify 4 relations with reasons |
| `g9-09` | **Inequalities & feasible regions (intro)** — solution sets on line; systems preview by graphing | `linear-explorer` shading (specified) — Predict test-point verdict | Shading wrong side → exit: test-point method on 2 inequalities |

| `g9-10` | **Coding with variables (ON C2)** — variables, conditionals mini, code a data question | `+code-blocks` data mode — Predict conditional output | Variable-as-label → exit: code a grade-boundary classifier |
| `g9-11` | **Data: quartiles & box plots** — five-number summary, spread comparison | `box-plot` — Predict IQR change adding max | Box = min-to-max blindness → exit: compare two box plots |
| `g9-12` | **Scatter, line of best fit & regression (tech)** — trend line; interpolate/extrapolate limits | `+scatter-builder` fit mode — Predict r-sign before fitting | Extrapolation as fact → exit: fit, predict, state range of trust |
| `g9-13` | **Geometry: Pythagoras composites & similarity** — multi-step missing lengths, indirect measurement | `pythagoras` + `triangle-lab` — Predict composite path length | Mixing similarity ratio with length → exit: tree height by shadow |
| `g9-14` | **3-D measurement relationships** — prism↔pyramid (⅓), cylinder↔cone; dimension effects | `+nets-3d` + `circle-measure` — Predict volume ratio wax-pour | Same-base blindness → exit: cone vs cylinder capacity claim |
| `g9-15` | **Financial: appreciation, depreciation, interest** — borrowing cost, budgets (ON F) | `finance-graph` — Predict depreciation curve shape | Straight-line default → exit: car-loan total-cost comparison |
| `g9-16` | **Modelling cycle (assessed)** — authentic question, code/data tools, report with limitations (ON D2) | Plan sheet + `box-plot`/`+scatter-builder` — Predict which graph carries claim | Cherry-picked graph → exit: modelled report + critique checklist |
| `g9-17` | **Number fluency sprint (exam mode)** — non-calculator rational/exponent fluency under time (AB PAT Part A / EQAO style) | `quiz-timer` (specified) — Predict your accuracy band | Calculator dependence → exit: 10-item fluency set, self-scored |
| `g9-18` | **Grade 10 readiness bridge** — functions language, factoring preview, trig preview (per-jurisdiction fork) | `function-grapher` + `triangle-lab` — Predict sin 30° from triangle | Fork anxiety → exit: self-assessment mapping to local Grade 10 course |

---
# Part B — Canonical senior lesson plans (Grades 10–12 pathway families)

Each family below is a complete course-length plan. Part C assigns slices of these families to
every named provincial course (e.g. AB Mathematics 30-1 = `pc-01…pc-28` with AB exam tags).
Ontario senior courses reuse these lessons under their destination codes (crosswalk in Part C) —
the existing 67 Ontario topics remain the authored Ontario instantiation.

## B1. Common Grade 10 — Foundations & Pre-Calculus 10 / Mathematics 10C (`c10-01…18`)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `c10-01` | **Exponent laws with integral bases** — product/quotient/power laws, rational exponents preview | `number-line` powers — Predict 3²·3³ total | Adding bases instead of exponents → exit: simplify − verify numerically |
| `c10-02` | **Radicals: simplify & operations** — mixed/entire radicals, rationalizing intro | `pythagoras` squares — Predict √50 simplified form | √a+√b=√(a+b) → exit: simplify 2√12+√27 with proof |
| `c10-03` | **Polynomial factoring fluency** — common factor, trinomials, difference of squares | `algebra-balance` tiles — Predict factor pairs from area | Sign-pair guessing → exit: factor x²−5x+6 by area model |
| `c10-04` | **Relations vs functions** — domain/range, function notation, vertical-line test | `function-grapher` — Predict function or not from graph | Notation f(x) read as f×x → exit: evaluate f(3) three ways |
| `c10-05` | **Linear functions & slope-point form** — slope, equation from point+graph | `linear-explorer` — Predict slope from two points | Slope sign from direction → exit: equation from context (ramp grade) |
| `c10-06` | **Systems of linear equations** — graph/table/algebraic elimination & substitution | `linear-explorer` dual — Predict intersection before solving | One solution assumed always → exit: classify 3 systems by graph |
| `c10-07` | **Analytic geometry** — midpoint, distance, slope conditions (parallel/perpendicular) | `coordinate-plane` — Predict midpoint quadrant | Distance as Δx only → exit: verify right triangle by coordinates |
| `c10-08` | **Circles: equation & properties** — centre/radius from equation, chord theorems intro | `circle-measure` + `coordinate-plane` — Predict radius from (x−2)²+(y+3)²=25 | Radius² read as radius → exit: complete-the-square to centre form |
| `c10-09` | **Quadratic functions: vertex form & formula** — roots, axis, vertex, graphing | `function-grapher` parabola — Predict vertex from form | Vertex-as-root swap → exit: max height of projectile from graph |
| `c10-10` | **Solving quadratics** — factoring, formula, discriminant meaning | `function-grapher` zeros — Predict #roots from discriminant | ± root dropped → exit: solve, verify both by substitution |
| `c10-11` | **Right-triangle trigonometry** — SOH CAH TOA, angles of elevation/depression | `triangle-lab` — Predict angle from ratio | Ratio inverted per angle → exit: elevation problem fully solved |
| `c10-12` | **Sine & cosine laws (acute contexts)** — when Pythagoras fails | `triangle-lab` oblique mode (specified) — Predict solvable givens | SSA ambiguity missed → exit: two-triangle ambiguity case |
| `c10-13` | **Permutations & combinations intro** — counting principle, factorial, nPr vs nCr choice | `+counting-tree` (specified) — Predict #routes before tree | Order-sensitivity blindness → exit: choose & justify P or C |
| `c10-14` | **Probability of mutually exclusive / independent events** — axioms, complements | `spinner` dual — Predict complement shortcut | Adding overlapping events → exit: P(A or B) with overlap correction |
| `c10-15` | **Finance: simple & compound growth** — growth factor (1+r)ⁿ, depreciation | `finance-graph` — Predict doubling time | Percent-as-decimal slips → exit: compare two investments |
| `c10-16` | **Slope of a line as rate (pre-calculus bridge)** — average rate on tables/graphs | `rate-secant` (built) — Predict secant slope ordering | Rate without units → exit: interpret slope units in context |
| `c10-17` | **Function transformations (linear/quadratic)** — shifts/stretches vocabulary | `function-grapher` — Predict graph of y=f(x−2)+3 | Inside/outside sign flip → exit: transform & justify each change |
| `c10-18` | **Common-course synthesis & stream choice** — pathway self-placement with evidence (all jurisdictions fork here) | `quiz-timer` (specified) — Predict which stream's exit ticket you pass | Choice by peer pressure → exit: placement set + written stream rationale |


## B2. Pre-Calculus stream, Grades 11–12 (`pc-01…30`) — BC Pre-Calculus 11/12 · AB 20-1/30-1 · SK Pre-Calculus 20/30 · MB Pre-Calculus 30S/40S · NS Pre-Calculus 11/12 · NB Pre-Calculus 110/120 · PEI Pre-Calculus 11/12 · NL Advanced 2200/3200 · ON MCR3U+MHF4U

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `pc-01` | **Function transformations systematic** — all parent families, inverse images | `function-grapher` — Predict transformed vertex/asymptote | Stretch vs shift order → exit: transform log graph, list changes |
| `pc-02` | **Function operations & composition** — sum/product/quotient domains; (f∘g)(x) | `function-grapher` dual — Predict (f∘g)(2) | Composition order reversal → exit: compose two functions numerically |
| `pc-03` | **Inverses: graphs & equations** — reflect y=x, domain/range swap, restriction | `function-grapher` — Predict inverse graph | Inverse-as-reciprocal (f⁻¹=1/f) → exit: graph inverse, verify points |
| `pc-04` | **Polynomial functions: leading behaviour** — degree/sign, end behaviour, turning points | `function-grapher` — Predict end behaviour from degree+sign | Degree=roots assumption → exit: sketch from equation only |
| `pc-05` | **Factor/remainder theorems & graphing** — zeros, multiplicity, sign chart | `function-grapher` zeros — Predict multiplicity from touch/bounce | Repeated root drawn as cross → exit: graph cubic with double root |
| `pc-06` | **Rational functions** — asymptotes (vertical/horizontal/oblique), holes | `function-grapher` — Predict asymptote from factored form | Hole vs asymptote confusion → exit: analyse (x²−4)/(x−2) fully |
| `pc-07` | **Radical & reciprocal parents** | `function-grapher` — Predict domain change under shift | Domain carried unchanged → exit: domain/range of shifted radical |
| `pc-08` | **Exponential laws & rational exponents** — bases, growth/decay form a·bˣ | `finance-graph`/`function-grapher` — Predict doubling from b | bˣ coefficient confusion → exit: model bacteria growth, halving time |
| `pc-09` | **Logarithms: meaning & laws** — log as exponent, product/quotient/power laws | `function-grapher` log — Predict log value from exponent | log(ab)=log a·log b → exit: condense with verification |
| `pc-10` | **Exponential & logarithmic equations** — same-base, change-of-base, base e, extraneous | `finance-graph` — Predict solution size | Extraneous roots kept → exit: solve log equation + check |
| `pc-11` | **Applications: finance & decay modelling** — compound, continuous e, half-life | `finance-graph` — Predict which model fits data shape | Linear fit to exponential data → exit: fit, predict, critique |
| `pc-12` | **Arithmetic sequences & series** — d, aₙ, Sₙ, sigma notation | `+pattern-grower` numeric mode — Predict S₂₀ | Term-vs-sum swap → exit: aₙ and Sₙ both from data |
| `pc-13` | **Geometric sequences & series** — r, infinite sums (abs(r) less than 1), repeating decimals | `finance-graph` — Predict infinite sum bound | Infinite assumed convergent → exit: verdict + proof for r=2 sum |
| `pc-14` | **Radians & arc length** — unit circle radian measure | `unit-circle` (specified) — Predict radian measure of 270° | Degrees in radian problems → exit: convert & arc-length solve |
| `pc-15` | **Trig graphs: sin/cos/tan transformations** — amplitude/period/phase, reciprocal graphs | `function-grapher` trig — Predict period change | Period formula 2π/b slips → exit: model tide height |
| `pc-16` | **Trig identities I** — reciprocal, quotient, Pythagorean; verify by LHS→RHS | `unit-circle` — Predict identity from circle | Proving by plugging numbers → exit: verify tan²+1=sec² algebraically |
| `pc-17` | **Compound angle & double-angle identities** | `unit-circle` — Predict sin(A+B) sign by quadrant | Identity invention → exit: derive cos 2θ two ways |
| `pc-18` | **Trig equations** — general solutions in radians, restricted intervals | `function-grapher` — Predict #solutions in [0,2π) | Missing periodic solutions → exit: solve sin x=½ generally |
| `pc-19` | **Sine law & cosine law (oblique, ambiguous case)** | `triangle-lab` — Predict 0/1/2 triangles | SSA blind spot → exit: ambiguous-case full analysis |
| `pc-20` | **Vector & resultant preview (where PC includes it)** — components, bearing applications | `+vector-arrow` — Predict resultant direction | Component sign by bearing → exit: boat-crossing-river solve |
| `pc-21` | **Conic sections as relations (BC PC12 / AB)** — circle/parabola/ellipse/hyperbola equations | `+conic-grapher` — Predict foci from equation | Parabola vertex form slips → exit: classify conic from equation |
| `pc-22` | **Binomial theorem** — (a+b)ⁿ expansion, Pascal connection | `+counting-tree` — Predict middle term | Indexing coefficients → exit: term 4 of (x+2)⁵ |
| `pc-23` | **Rational expressions & equations (senior)** — simplify, solve, non-permissible values | `function-grapher` — Predict hole location | Lost restrictions → exit: solve + state restrictions |
| `pc-24` | **Systems & inequalities (senior)** — linear/non-linear systems, feasible regions | `linear-explorer` shading — Predict feasible vertex | Region shading errors → exit: optimization by vertex evaluation |
| `pc-25` | **Modelling with sinusoidal data** — fit from max/min/period, phase shift decisions | `function-grapher` — Predict fit parameters from data story | Phase direction errors → exit: sunrise-length model |
| `pc-26` | **Limits preview (bridge to calculus)** — approaching values, indeterminate forms | `rate-secant` — Predict limit from secant table | Limit = function value always → exit: limit of removable discontinuity |
| `pc-27` | **Rates of change preview** — average vs instantaneous slope from graphs | `rate-secant` — Predict instantaneous from secants | Average=instantaneous conflation → exit: estimate derivative at a point |
| `pc-28` | **Pre-calculus synthesis exam mode** — mixed functions/trig/exp-log under time (diploma style) | `quiz-timer` (specified) — Predict score band | Topic siloing → exit: 12-item mixed set self-scored |
| `pc-29` | **Calculus-readiness bridge** — derivative-of-power preview, continuity language | `rate-secant` — Predict derivative sign regions | Readiness gaps hidden → exit: readiness checklist (algebra fluency) |
| `pc-30` | **Advanced applications (extension)** — logistic intro, parametric paths, proof-flavoured trig | `function-grapher` — Predict logistic carrying behaviour | Extension as requirement confusion → exit: extension task, labelled optional |


## B3. Calculus & Vectors (`calc-01…24`) — AB Mathematics 31 · BC Calculus 12 · SK Calculus 30 · MB AP Calculus AB (school-offered) · NS Calculus 12 · NB Calculus 120 · NL Calculus 3208 · ON MCV4U (calculus half)

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `calc-01` | **Limits: one-sided & infinity** — numerical/graphical limits, asymptotes as limits | `rate-secant`/`function-grapher` — Predict limit vs value | Limit=value conflation (see pc-26, now formal) → exit: limit at discontinuity |
| `calc-02` | **Limit laws & indeterminate forms** — factoring/rationalizing 0/0 | `function-grapher` zoom — Predict simplified limit | Cancelling without restriction note → exit: evaluate 3 indeterminate limits |
| `calc-03` | **Continuity & IVT** — removable/jump/infinite; intermediate value uses | `function-grapher` — Predict continuous? | Graph-break blindness → exit: classify + IVT root existence |
| `calc-04` | **Derivative as limit** — definition, tangent slope, differentiability | `rate-secant` — Predict derivative from secant trend | Slope-of-chord = tangent claim → exit: derivative by definition, one case |
| `calc-05` | **Power rule & basic derivatives** — constant multiple, sum/difference | `function-grapher` f/f′ dual — Predict f′ sign | Exponent-as-coefficient slips → exit: differentiate + sketch f′ |
| `calc-06` | **Product & quotient rules** — why (fg)′≠f′g′ | `function-grapher` dual — Predict derivative size | Product-rule omission → exit: differentiate safely + check numerically |
| `calc-07` | **Chain rule** — inner/outer identification | `function-grapher` composed — Predict chain factor | Missing inner derivative → exit: chain-rule ladder problems |
| `calc-08` | **Trigonometric derivatives** — sin/cos/tan, radian necessity | `unit-circle`/`function-grapher` — Predict derivative graph | Degree-mode derivatives → exit: differentiate sin(2x) fully |
| `calc-09` | **Exponential/log derivatives** — eˣ, ln x, general bases | `finance-graph` — Predict derivative of aˣ | aˣ′ = xa^(x−1) stencil → exit: log-differentiate y=xˣ (extension where offered) |
| `calc-10` | **Implicit differentiation (where in POS)** — curves not solving for y | `function-grapher` circle — Predict dy/dx at a point | dy/dx treated as fraction to cancel → exit: tangent to circle and folium cases |
| `calc-11` | **Tangents, normals & velocities** — derivative in context, units | `rate-secant` — Predict velocity sign/size | Units dropped → exit: position→velocity interpretation set |
| `calc-12` | **First derivative test & extrema** — critical points, increasing/decreasing | `function-grapher` f/f′/f″ triple (specified) — Predict extremum type by f′ sign | Endpoint extrema forgotten → exit: classify all extrema on interval |
| `calc-13` | **Second derivative & concavity** — inflection, concavity intervals | `triple-graph` (specified) — Predict inflection location | f″=0 ⇒ inflection reflex → exit: concavity analysis with sign chart |
| `calc-14` | **Curve sketching synthesis** — full protocol (domain, intercepts, asymptotes, derivatives) | `function-grapher` — Predict sketch before tools | Checklist skipped → exit: complete sketch protocol, labelled |
| `calc-15` | **Optimization I (geometric)** — constraint equations, closed intervals | `rate-secant` objective graph — Predict optimum location | No constraint equation → exit: fencing/max-area problem end-to-end |
| `calc-16` | **Optimization II (applied)** — rates, costs, populations; second-derivative justification | `finance-graph` — Predict feasible domain | Unrealistic optimum accepted → exit: justified applied optimum |
| `calc-17` | **Related rates (where in POS)** — implicit in time | `circle-measure` growing circle — Predict rate ratio | Forgetting chain factor dt → exit: ladder/conical-tank problem |
| `calc-18` | **Antiderivatives & initial conditions** — +C meaning, motion reverse | `function-grapher` — Predict family sketch | Dropping +C → exit: find antiderivative from initial point |
| `calc-19` | **Definite integrals & area (intro)** — Riemann intuition, FTC statement | `rate-secant` area mode (specified) — Predict signed-area sign | Area vs integral sign confusion → exit: integral over sign-changing interval |
| `calc-20` | **Fundamental theorem fluency** — evaluate with antiderivative; net change | `finance-graph` net-change — Predict total change from rate graph | FTC direction swaps → exit: evaluate 3 integrals |
| `calc-21` | **Vectors: 2-D operations** — addition, scalar, components, magnitude/direction | `+vector-arrow` — Predict resultant | Component subtraction slips → exit: force-balance solve with diagram |
| `calc-22` | **Vectors: 3-D, dot product & angles** — orthogonality tests | `+vector-arrow` 3-D mode (specified) — Predict angle acute/obtuse from dot sign | Dot=0 ⇒ parallel confusion → exit: angle between vectors |
| `calc-23` | **Lines & planes in 3-D** — parametric/vector equations, intersections | `+vector-arrow` plane view — Predict line-plane relation | Scalar vs vector equation mix → exit: line through points, plane intersection |
| `calc-24` | **Calculus & vectors synthesis** — mixed exam-mode set (AP/diploma/MCV style) | `quiz-timer` (specified) — Predict weakest strand | Strand silos → exit: mixed set + error log by strand |

## B4. Foundations stream (`found-01…22`) — AB 20-2/30-2 · BC Foundations 11/12 · SK Foundations 20/30 · MB Applied 30S/40S · NS Mathematics 11/12 · NB Foundations 110/120 · PEI Foundations 11/12 · NL Academic 1201/2201/3201 · ON MCF3M/MBF3C/MAP4C/MCT4C

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `found-01` | **Quadratic modelling: graphs** — vertex form from data tables, max/min meaning | `function-grapher` — Predict vertex height | Vertex coordinates swapped → exit: model revenue vs price |
| `found-02` | **Quadratic solving in context** — factoring/formula/graphical roots; extraneous rejection | `function-grapher` zeros — Predict #valid roots | Negative-time roots kept → exit: projectile landing solve |
| `found-03` | **Exponential modelling** — growth factor from consecutive ratios | `finance-graph` — Predict next value from ratio | Additive growth default → exit: fit decay (radioactive/medication) |
| `found-04` | **Finance: compound interest & annuities** — future value formulas, payments | `finance-graph` — Predict payment size | Rate-per-period slips → exit: loan payment schedule read-off |
| `found-05` | **Finance: mortgages & credit cost** — amortization intuition, total interest | `finance-graph` — Predict total-cost ranking | Monthly-rate-as-annual → exit: compare two mortgage offers |
| `found-06` | **Right-triangle trig applications** — elevation, bearings, indirect measurement | `triangle-lab` — Predict angle of elevation | Calculator degree/radian slips → exit: height-of-building solve |
| `found-07` | **Sine & cosine laws applied** — oblique triangles, ambiguous case awareness | `triangle-lab` oblique — Predict SSA outcomes | SSA single-answer assumption → exit: survey triangulation problem |
| `found-08` | **Combinatorics: permutations** — arrangements, factorial, letters-with-repeats | `+counting-tree` — Predict #codes | Repetition overcount → exit: 4-digit PIN-type problems |
| `found-09` | **Combinations & binomial probability** | `+counting-tree`/`spinner` — Predict combo count | P/C choice by gut → exit: justify choice, compute |
| `found-10` | **Probability: conditional & two-way tables** — P(A given B) from tables | `bar-chart-builder` two-way — Predict conditional from table | Base-rate neglect → exit: medical-test style conditional |
| `found-11` | **Probability distributions: binomial & normal intro** — expected value | `spinner` repeated / normal curve (specified) — Predict mean outcome | Normal assumed for everything → exit: expected-value game verdict |
| `found-12` | **Statistics: one-variable analysis** — centre/spread, z-score meaning | `box-plot` — Predict z of outlier | z as percent → exit: compare two students across classes by z |
| `found-13` | **Statistics: normal distribution problems** — empirical rule, percentiles (tech) | `normal-curve` (specified) — Predict percentile | SD units confusion → exit: % within ±2SD problems |
| `found-14` | **Logical reasoning & optimization (discrete)** — constraints, vertex of feasible region (graphical LP intro) | `linear-explorer` shading — Predict optimal vertex | Corner theorem as magic → exit: diet/production LP graphically |
| `found-15` | **Set theory & logic** — Venn operations, quantifier language | `+venn-canvas` — Predict region count | Complement errors → exit: survey counting with overlaps |
| `found-16` | **Geometry: circles & angles** — inscribed/central theorems, tangents | `circle-measure` — Predict arc measure | Name recall without diagram → exit: inscribed-angle chase |
| `found-17` | **Conic sections as relations (BC F12)** — circle/parabola loci | `+conic-grapher` — Predict locus shape | Locus vs function confusion → exit: dish parabola read-off |
| `found-18` | **Sequences in contexts** — arithmetic payments vs geometric growth | `+pattern-grower` — Predict payment #10 | Sum/term swap → exit: savings-plan total |
| `found-19` | **Functions fluency for foundations** — notation, composed contexts, inverse-as-undo | `function-grapher` — Predict composed value | Composition order → exit: unit-conversion composition |
| `found-20` | **Data mini-investigation** — sample, display, infer cautiously | `box-plot` + `+scatter-builder` — Predict bias direction | Convenience sample as random → exit: fair sample plan |
| `found-21` | **Foundations synthesis (diploma-style)** — finance+trig+stats mixed, calculator exam mode | `quiz-timer` (specified) — Predict section strengths | Formula-sheet dependence → exit: mixed set + formula audit |
| `found-22` | **Post-secondary bridge** — upgrading paths; Foundations→Pre-Calc gaps named honestly | `math-path` (specified) — Predict your gap lessons | "Easier Pre-Calc" myth → exit: gap list with bridge lessons |


## B5. Workplace / Apprenticeship stream (`work-01…22`) — AB 10-3/20-3/30-3 · BC Workplace 10/11 + Apprenticeship 12 · SK WA 10/20/30 · MB Essential 20S/30S/40S · NS at Work/Essentials · NB FW 110/120 · PEI A&W · NL Applied 1202/2202/3202 · QC CST · ON MFM2P/MEL3E/MEL4E

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `work-01` | **Proportional reasoning for work** — unit price, scale, conversions | `percent-bar` — Predict better-buy | Additive ratio scaling → exit: lumber price/unit comparison |
| `work-02` | **Measurement: SI & imperial, precision** — tolerance, significant figures in the shop | `number-line` — Predict acceptable range | Over-precision claims → exit: cut-list tolerance verdict |
| `work-03` | **Percent in pay & pricing** — gross/net, deductions, commissions, tax | `percent-bar` — Predict net pay | Percent of percent added → exit: paycheque breakdown |
| `work-04` | **Personal finance I: budgeting** — fixed/variable, cash-flow plan | `finance-graph` — Predict month-end balance | Budget without totals → exit: balanced monthly budget |
| `work-05` | **Personal finance II: credit & loans** — interest cost, credit cards, vehicle loans | `finance-graph` — Predict total loan cost | Minimum-payment trap blindness → exit: two-loan total-cost compare |
| `work-06` | **Personal finance III: saving & investing basics** — compound growth, inflation feel | `finance-graph` — Predict growth-curve winner | Nominal vs real confusion → exit: savings-goal timeline |
| `work-07` | **Small business basics** — revenue/cost/profit, break-even from tables/graphs | `linear-explorer` — Predict break-even point | Fixed/variable cost swap → exit: break-even solve + read-off |
| `work-08` | **Geometry: angles & Pythagoras on site** — square corners, roof pitches | `pythagoras` + `triangle-lab` — Predict diagonal length | Non-right Pythagoras use → exit: layout a square corner, prove |
| `work-09` | **Right-triangle trigonometry** — sine/cosine/tangent for elevation, ramps | `triangle-lab` — Predict needed angle | Adjacent/opposite swaps → exit: accessibility ramp solve |
| `work-10` | **Sine & cosine laws (Grade 12 workplace)** — oblique site triangles | `triangle-lab` oblique — Predict third side | Ambiguous case missed → exit: two-solution site survey |
| `work-11` | **Area, surface area & volume for work** — prisms/cylinders/cones/spheres, capacity | `+nets-3d` + `circle-measure` — Predict material needed | Missing-face error → exit: tank capacity + surface material |
| `work-12` | **Linear models at work** — rate tables, formula from graph, unit rates with units | `linear-explorer` — Predict cost at usage x | Slope without units → exit: fuel-cost model interpretation |
| `work-13` | **Interpreting quadratics** — vertex as optimum, zeros as break-even times | `function-grapher` — Predict optimum from graph | Solving without interpreting → exit: profit-max price from graph |
| `work-14` | **Statistics literacy I: graphs & centre** — bar/line choice, mean vs median in wages | `bar-chart-builder` — Predict misleading vs honest scale | Truncated axis acceptance → exit: fix a misleading report graph |
| `work-15` | **Statistics literacy II: spread & probability** — range/SD feel, experimental probability for quality | `box-plot` + `spinner` — Predict defect rate estimate | Small-sample certainty → exit: QA sampling verdict with limits |
| `work-16` | **Spatial & logical reasoning** — puzzles, nets, packing, routes | `+nets-3d` — Predict foldable net | Mental-rotation overconfidence → exit: packing-efficiency claim |
| `work-17` | **Data in trades: measurement error** — repeated measures, average as best estimate | `number-line` repeats — Predict best estimate | Single-measure trust → exit: measurement protocol with repeats |
| `work-18` | **Workplace project I: housing costs** — rent vs own, utilities, insurance reading | `finance-graph` + plan sheet — Predict 5-yr cost winner | Ignoring opportunity cost → exit: housing decision memo |
| `work-19` | **Workplace project II: vehicle costs** — purchase, fuel, insurance, depreciation total cost | `finance-graph` — Predict cheapest-per-km pick | Price-only comparison → exit: total-cost-of-ownership table |
| `work-20` | **Workplace project III: business plan numerics** — startup costs, pricing, break-even | `linear-explorer` — Predict break-even volume | Optimistic volume assumption → exit: sensitivity note (±20%) |
| `work-21` | **Workplace synthesis (exam/course mode)** — mixed applied set, calculator allowed, formula fluency | `quiz-timer` (specified) — Predict weakest topic | Topic silos → exit: mixed set + error log |
| `work-22` | **Apprenticeship bridge** — mapping course outcomes to trade entrance requirements | `math-path` (specified) — Predict your province's trade-math gaps | Generic advice → exit: named requirements + assigned bridge lessons |

## B6. Data Management stream (`data-01…16`) — ON MDM4U · BC Statistics 12 · units inside AB 30-2 / MB Applied / NS Math 12 / QC CST statistics strand

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `data-01` | **Sampling designs & bias** — random/stratified/cluster/convenience; response bias | `+sample-builder` (specified) — Predict bias direction | Convenience=random myth → exit: redesign a biased survey |
| `data-02` | **One-variable analysis** — centre/spread/shape, standard deviation by hand & tech | `box-plot` — Predict SD change adding outlier | SD as average deviation-by-feel → exit: full one-var report |
| `data-03` | **Counting: permutations & combinations** — fundamental principle to nPr/nCr | `+counting-tree` — Predict count before tree | Order-sensitivity (see found-08) → exit: mixed P/C set with justifications |
| `data-04` | **Binomial theorem & probability** — (a+b)ⁿ probabilities | `+counting-tree` — Predict P(3 heads in 5) | Binomial-theorem vs distribution conflation → exit: both, labelled |
| `data-05` | **Probability: conditional, Bayes intro** — trees, two-way tables, medical-test logic | `venn-canvas` (specified) — Predict posterior | Base-rate neglect (see found-10) → exit: Bayes with frequencies |
| `data-06` | **Random variables & expectation** — distribution tables, E(X), fairness price | `spinner` repeated — Predict long-run average | Expectation as "most likely" → exit: fair price of a game |
| `data-07` | **Binomial distribution** — parameters n,p; mean np, sd √(npq); normality check | `binomial-hist` (specified) — Predict shape at p=0.1 vs 0.5 | Normal reflex → exit: binomial vs normal verdict |
| `data-08` | **Normal distribution & z-scores** — standardization, percentiles, empirical rule | `normal-curve` (specified) — Predict percentile | z=percent (see found-12) → exit: z-to-percentile both ways |
| `data-09` | **Sampling distributions & CLT intro** — means of means, standard error feel | `sampling-sim` (specified) — Predict spread shrink with n | Sample mean = population mean → exit: confidence language check |
| `data-10` | **Confidence intervals intro (where offered)** — margin of error, poll-reading | `normal-curve` (specified) — Predict interval width change | "95% of data in interval" misread → exit: poll headline verdict |
| `data-11` | **Two-variable: correlation & regression** — r, line of best fit, residuals | `+scatter-builder` fit — Predict r from cloud | Correlation=causation (third sighting, now graded) → exit: residual plot read |
| `data-12` | **Chi-square & categorical intro (extension where offered)** | `venn-canvas` (specified) — Predict expected counts | Observed=expected confusion → exit: goodness verdict |
| `data-13` | **Probability distributions synthesis** — choose binomial/normal/none with reasons | `spinner` (specified) — Predict distribution family | Family by habit → exit: 4-case family-choice set |
| `data-14` | **Investigation design** — question→data→analysis→report (MDM4U culminating spine) | `plan-sheet` (specified) — Predict strongest display | Display chosen before question → exit: investigation proposal |
| `data-15` | **Data ethics & misleading displays** — axis tricks, cherry-picking, survivorship | `bar-chart-builder` critique mode — Predict the trick | Passive reading → exit: annotated critique of a published chart |
| `data-16` | **Data synthesis exam mode** — mixed probability/stats set (MDM/Stats-12 style) | `quiz-timer` (specified) — Predict weakest strand | Siloed skills → exit: mixed set + investigation stretch task |

## B7. Geometry enrichment (`geom-01…12`) — BC Geometry 12 · NL Advanced enrichment · ON MPM2D extension topics in Studium

| ID | Lesson | Visual / Predict→Explore→Check | Watch · Exit |
|---|---|---|---|
| `geom-01` | ** Euclidean proof structure** — givens, diagrams, two-column/flow arguments | `triangle-lab` proof mode (specified) — Predict next justified step | "Looks true" proof → exit: formal proof with reasons cited |
| `geom-02` | **Triangle congruence & similarity proofs** | `triangle-lab` — Predict valid congruence chain | SSA as congruence → exit: proof audit, find the invalid step |
| `geom-03` | **Circle theorems** — inscribed angle, cyclic quadrilaterals, tangent-secant | `circle-measure` — Predict arc from inscribed angle | Theorem-name mixups → exit: multi-theorem angle chase |
| `geom-04` | **Transformations & isometries** — compositions, glide reflections | `coordinate-plane` transforms — Predict composed image | Order-of-composition errors → exit: composition proof sketch |
| `geom-05` | **Constructions** — compass/straightedge logic, locus intersections | `+construction-canvas` (specified) — Predict construction result | Measurement instead of construction → exit: construct perpendicular bisector, justify |
| `geom-06` | **Conic sections geometrically** — foci definitions → equations | `+conic-grapher` — Predict foci from ellipse | Foci/vertices swap → exit: ellipse equipment problem |
| `geom-07` | **Analytic geometry proofs** — coordinates prove properties (mid-segment, orthocentre) | `coordinate-plane` — Predict proof strategy | Coordinate bash without plan → exit: planned analytic proof |
| `geom-08` | **Spherical & non-Euclidean taste (extension)** — great circles, triangle angle sums ≠180° | `globe-canvas` (specified) — Predict flight-path shape | Flat-earth triangle reflex → exit: shortest-path explanation |
| `geom-09` | **Projective/desargues taste (extension)** | `coordinate-plane` (specified) — Predict concurrency | Proof by example → exit: extension reading + verdict |
| `geom-10` | **Geometry synthesis I** — mixed proof set under exam conditions | `quiz-timer` (specified) — Predict hardest theorem | Memorized diagrams → exit: novel-configuration proof |
| `geom-11` | **Geometry synthesis II: constructions + conics** | `construction-canvas` (specified) — Predict locus shape | Siloed topics → exit: locus-construction task |
| `geom-12` | **Geometry capstone** — original problem posed, solved, communicated (BC Geometry 12 spirit) | `plan-sheet` (specified) — Predict solution path | Copied-problem submission → exit: capstone artefact + reflection |


---

# Part C — Lesson plan for every named course in Canada

**How to read a row:** the canonical lesson range *is* the course's lesson plan, expanded in
Parts A–B. Ranges are inclusive (`pc-01…pc-13` = 13 lessons). "Local notes" = assessment,
credit, prerequisite, or code-format facts a picker/exam feature must carry. Course strings are
proposed in the existing Studium convention (`CODE - Name`) so the per-user course picker groups
them automatically. Rows tagged ◐ need a code-level re-check against the current POS before
student-facing display (see RESEARCH §9).

## C0. Kindergarten–Grade 9 (every jurisdiction)

The plan for **Grade N mathematics in every jurisdiction** is the Part A grade plan `gN` (K =
`gk`), with these jurisdiction variants — no separate lesson authoring:

| Grade | Canonical plan | Jurisdiction variants to tag |
|---|---|---|
| K | `gk-01…08` | QC préscolaire feeds Cycle 1; NT/NU multi-grade kindergarten groupings ◐ |
| 1–6 | `g1…g6` | QC = Cycle 1 (G1–2) / Cycle 2 (G3–4) / Cycle 3 (G5–6). ON adds explicit Financial Literacy + Coding threads (already in g5-12, g7-07). BC adds First Peoples principles contexts (YT/NT adaptations) |
| 7 | `g7-01…16` | QC Secondary I; ON Grade 7 (no EQAO at 7) |
| 8 | `g8-01…16` | QC Secondary II; MB/SK checkpoint assessments ◐ |
| 9 | `g9-01…18` | ON = MTH1W (EQAO strand weights in MATH-RESEARCH §3); AB = Mathematics 9 + PAT (g9-17 fluency sprint is the PAT Part A analogue); BC/YT = Mathematics 9; QC students choose CST/TS/SN from Secondary III |

## C1. British Columbia (+ Yukon adoption) — curriculum.gov.bc.ca ●

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | Common course; no provincial exam |
| Foundations of Mathematics and Pre-Calculus 10 | 10 | `c10-01…18` | Common course; feeds F11 or PC11 |
| Workplace Mathematics 10 | 10 | `work-01…06, work-09` | Workplace stream entry |
| Foundations of Mathematics 11 | 11 | `found-01…03, found-06…13` | → Foundations 12 |
| Pre-Calculus 11 | 11 | `pc-01…08, pc-22…23` | → Pre-Calculus 12 |
| Workplace Mathematics 11 | 11 | `work-08…17` | → Apprenticeship 12 |
| Foundations of Mathematics 12 | 12 | `found-04…05, found-10…17, found-21…22` | Conics-as-relations (found-17) is BC-specific here |
| Pre-Calculus 12 | 12 | `pc-09…21, pc-24…30` | → Calculus 12 / university |
| Apprenticeship Mathematics 12 | 12 | `work-10…11, work-18…22` | Trade-entry outcomes |
| Calculus 12 | 12 | `calc-01…20` | Elective; PC12 prerequisite |
| Geometry 12 | 12 | `geom-01…12` | Elective enrichment |
| Statistics 12 | 12 | `data-01…16` | Elective; new-curriculum course |
| History of Mathematics 11 | 11 | extension reading around `geom-08…09` | Enrichment elective — no exam; build as reading+reflection lessons ◐ |
| *(Yukon)* all BC courses above | 9–12 | same ranges | Adopted BC titles; add Yukon First Nations context variants |

## C2. Alberta (+ Nunavut codes; NWT historically) — alberta.ca ●

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | PAT: Part A non-calculator + Part B application |
| Mathematics 10C | 10 | `c10-01…18` | Common; prerequisite for 20-1/20-2 |
| Mathematics 10-3 | 10 | `work-01…09` | Workplace stream |
| Mathematics 20-1 | 11 | `pc-01…13, pc-22…23` | → 30-1 |
| Mathematics 20-2 | 11 | `found-01…13` | → 30-2 (diploma) |
| Mathematics 20-3 | 11 | `work-10…17` | → 30-3 |
| Mathematics 30-1 | 12 | `pc-14…21, pc-24…30` | **Diploma exam 30%** |
| Mathematics 31 (Calculus) | 12 | `calc-01…20` | Concurrent with/after 30-1 |
| Mathematics 30-2 | 12 | `found-14…22` + stats units `data-02, data-08` | **Diploma exam 30%** |
| Mathematics 30-3 | 12 | `work-18…22` + `work-10` | Workplace capstone |
| *(Nunavut)* grades 10–12 | 10–12 | same AB ranges | Alberta codes in transfer guide; IQ-framed contexts |
| *(NWT)* grades 10–12 | 10–12 | AB ranges → migrating to BC ranges ◐ | Transition by division — re-verify yearly |


## C3. Saskatchewan — curriculum.gov.sk.ca ●

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | Continuum outcomes N9.x/PR9.x… |
| Foundations and Pre-Calculus 10 | 10 | `c10-01…18` | Common |
| Workplace and Apprenticeship Mathematics 10 | 10 | `work-01…09` | WA stream |
| Foundations 20 | 11 | `found-01…09` | → Foundations 30 |
| Pre-Calculus 20 | 11 | `pc-01…13, pc-22…23` | → Pre-Calculus 30 |
| Workplace and Apprenticeship 20 | 11 | `work-10…17` | → WA 30 |
| Foundations 30 | 12 | `found-14…22` | University/college non-calc |
| Pre-Calculus 30 | 12 | `pc-14…21, pc-24…30` | → Calculus 30 |
| Workplace and Apprenticeship 30 | 12 | `work-18…22` | Trade/workforce |
| Calculus 30 | 12 | `calc-01…20` | Elective capstone |

## C4. Manitoba — edu.gov.mb.ca ●

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | — |
| Essential Mathematics 20S | 10 | `work-01…09` | **Four senior math credits required to graduate** |
| Introduction to Applied and Pre-Calculus 20S | 10 | `c10-01…18` (applied-leaning order) | Common fork course |
| Essential Mathematics 30S | 11 | `work-10…17` | → Essential 40S |
| Applied Mathematics 30S | 11 | `found-01…13` | → Applied 40S |
| Pre-Calculus Mathematics 30S | 11 | `pc-01…13, pc-22…23` | → Pre-Calculus 40S |
| Essential Mathematics 40S | 12 | `work-18…22` | Terminal workplace |
| Applied Mathematics 40S | 12 | `found-14…22` | Foundations capstone |
| Pre-Calculus Mathematics 40S | 12 | `pc-14…21, pc-24…30` | University-bound |
| AP Calculus AB 42S | 12 | `calc-01…22` | School-offered only ◐ |

## C5. Ontario — full treatment in MATH-RESEARCH.md / MATH-PATHWAY.md ●

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| MTH1W — Grade 9 Mathematics | 9 | `g9-01…18` | De-streamed; EQAO (Algebra 36%) counts in mark |
| MPM2D — Grade 10 Mathematics (Academic) | 10 | `c10-01…12, c10-16…17` + geom intro `geom-01…02` | → university/college |
| MFM2P — Grade 10 Mathematics (Applied) | 10 | `c10-01…07, work-01…06` | → college/workplace |
| MCR3U — Functions | 11 | `pc-01…08, pc-14…18` | → MHF4U |
| MCF3M — Functions and Applications | 11 | `found-01…03, found-06…07, found-19` | → MAP4C / college |
| MBF3C — Foundations for College Mathematics | 11 | `found-04…05, work-03…07` | → MAP4C |
| MEL3E — Mathematics for Everyday Life | 11 | `work-01…08, work-14…16` | → MEL4E |
| MHF4U — Advanced Functions | 12 | `pc-01…13, pc-22…30` | → MCV4U |
| MCV4U — Calculus and Vectors | 12 | `calc-01…24` | University math/physics/engineering |
| MDM4U — Mathematics of Data Management | 12 | `data-01…16` | Standalone data stream (unique in Canada) |
| MCT4C — Mathematics for College Technology | 12 | `found-06…07, found-19, pc-15` | College tech bridge |
| MAP4C — Foundations for College Mathematics | 12 | `work-09…17, found-12…13` | College/apprenticeship |
| MEL4E — Mathematics for Everyday Life | 12 | `work-18…22` | Direct-entry terminal |

## C6. Québec — quebec.ca ● (Cycle 1 = Sec I–II common; Cycle 2 options from Sec III)

Elementary maps to Part A by cycle (C0). Secondary: **CST** (Culture, Société et Technique —
discrete math, finance, statistics, design), **TS** (Technico-Sciences — modelling, optimization,
error analysis), **SN** (Sciences Naturelles — algebra/functions/geometry for CEGEP science).
**No calculus in secondary school.** Unified ministerial exams: Sec IV (all options), Sec V SN/TS ◐.

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathématique, 1er cycle du secondaire (Sec I) | 7 | `g7-01…16` | Common program |
| Mathématique, 2e année du secondaire (Sec II) | 8 | `g8-01…16` | Common program |
| Mathématique CST, 3e secondaire | 9 | `work-01…03, found-08…11, data-01…02` ◐ | Option entry begins Sec III |
| Mathématique TS, 3e secondaire | 9 | `pc-01, pc-04, pc-26…27, found-14` ◐ | Modelling emphasis |
| Mathématique SN, 3e secondaire | 9 | `pc-01…07` ◐ | Functions/algebra emphasis |
| Mathématique CST, 4e secondaire | 10 | `work-04…07, found-04…05` | **Unified exam Sec IV** |
| Mathématique TS, 4e secondaire | 10 | `pc-08…13, found-14` | Unified exam Sec IV |
| Mathématique SN, 4e secondaire | 10 | `pc-08…18` | Unified exam Sec IV |
| Mathématique CST, 5e secondaire | 11 | `work-18…20, data-05…06, data-11` ◐ | Terminal; no unified exam ◐ |
| Mathématique TS, 5e secondaire | 11 | `pc-19…25, data-11` | **Unified exam; CEGEP science prereq** |
| Mathématique SN, 5e secondaire | 11 | `pc-19…30` (no calculus) | **Unified exam; CEGEP science prereq** |


## C7. Nova Scotia — curriculum.novascotia.ca ●

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | WNCP-adopted (2015) |
| Mathematics 10 | 10 | `c10-01…18` | **2 credits (220 h)** |
| Mathematics at Work 10 | 10 | `work-01…09` | Workplace pathway |
| Mathematics Essentials 10 | 10 | `work-01…06` | Essentials pathway |
| Mathematics 11 | 11 | `found-01…13` | Academic pathway |
| Extended Mathematics 11 | 11 | `found-01…09, pc-01…05` ◐ | Enriched academic |
| Pre-Calculus 11 | 11 | `pc-01…13, pc-22…23` | → Pre-Calculus 12 |
| Mathematics at Work 11 | 11 | `work-10…17` | → at Work 12 |
| Mathematics Essentials 11 | 11 | `work-10…16` ◐ | → workplace outcomes |
| Mathematics 12 | 12 | `found-14…22` | Academic capstone |
| Pre-Calculus 12 | 12 | `pc-14…21, pc-24…30` | → Calculus 12 |
| Calculus 12 | 12 | `calc-01…20` | Advanced elective |
| Mathematics at Work 12 | 12 | `work-18…22` | Workplace capstone |

## C8. New Brunswick — curriculum.nbed.ca ◐

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | — |
| Geometry, Measurement and Finance 10 | 10 | `work-01…02, work-08…11, found-04…05` | **Compulsory (4 CrH)** — NB-only split |
| Number, Relations and Functions 10 | 10 | `c10-01…10, c10-16…17` | **Compulsory (4 CrH)** — NB-only split |
| Financial and Workplace Mathematics 110 | 11 | `work-01…17` | → FW 120 |
| Foundations of Mathematics 110 | 11 | `found-01…13` | → Foundations 120 |
| Pre-Calculus 110 | 11 | `pc-01…13, pc-22…23` | → Pre-Calculus 120A/B |
| Financial and Workplace Mathematics 120 | 12 | `work-18…22` | Capstone |
| Foundations of Mathematics 120 | 12 | `found-14…22` | Capstone |
| Pre-Calculus 120A | 12 | `pc-14…21` | Split-course part A ◐ |
| Pre-Calculus 120B | 12 | `pc-24…30` | Split-course part B ◐ |
| Calculus 120 | 12 | `calc-01…20` | Elective |
| NBCC Math 1208 / Dual Credit Skilled Trades Math | 12 | `work-09…11, work-16…17` ◐ | College/trades dual credit |

## C9. Prince Edward Island — princeedwardisland.ca ◐ (WNCP pathways; confirm MAT codes in current POS)

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | — |
| Foundations and Pre-Calculus 10 | 10 | `c10-01…18` | Common |
| Apprenticeship and Workplace Mathematics 10 | 10 | `work-01…09` | WA entry |
| Foundations 11 | 11 | `found-01…13` | → Foundations 12 |
| Pre-Calculus 11 | 11 | `pc-01…13, pc-22…23` | → Pre-Calculus 12 |
| Apprenticeship and Workplace 11 | 11 | `work-10…17` | → A&W 12 |
| Foundations 12 | 12 | `found-14…22` | Capstone |
| Pre-Calculus 12 | 12 | `pc-14…21, pc-24…30` | → calculus/university |
| Apprenticeship and Workplace 12 | 12 | `work-18…22` | Capstone |
| Calculus (where offered) | 12 | `calc-01…20` | Verify current POS offering ◐ |

## C10. Newfoundland and Labrador — gov.nl.ca ● (numeric codes: digit 1/2/3 = grade, last digit = stream)

| Course | Gr | Canonical lessons | Local notes |
|---|---|---|---|
| Mathematics 9 | 9 | `g9-01…18` | — |
| Mathematics 1201 (Academic) | 10 | `c10-01…18` | Academic entry |
| Mathematics 1202 (Applied) | 10 | `work-01…09, c10-11` | Applied entry |
| Advanced Mathematics 2200 | 11 | `pc-01…13, pc-22…23` | Advanced stream |
| Mathematics 2201 (Academic) | 11 | `found-01…13` | → 3201 |
| Mathematics 2202 (Applied) | 11 | `work-10…17` | → 3202 |
| Advanced Mathematics 3200 | 12 | `pc-14…21, pc-24…30` | Concurrent with Calculus 3208 |
| Mathematics 3201 (Academic) | 12 | `found-14…22` | Academic capstone |
| Mathematics 3202 (Applied) | 12 | `work-18…22` | Applied capstone |
| Calculus 3208 | 12 | `calc-01…20` | Concurrent elective with 3200 |


---

## Build order (how a team turns this file into the product)

1. **K–6 authoring wave** — `gk…g6` (66 lessons): ten-frame, pattern-grower, shape-sorter,
   clock, area-grid widgets first; child-safe controls (big targets, audio-read optional).
2. **Grades 7–9 reconciliation** — map `g7…g9` onto the existing 36 junior topics (Ontario
   instantiation) and author only the gaps (coding blocks, scatter-builder, finance-graph).
3. **Senior alias wave** — publish Part C course rows as selectable courses in the per-user
   picker (course-string convention already supported); lessons resolve through the canonical
   ranges — zero duplicated lesson authoring.
4. **Exam-mode wave** — AB diploma/PAT, BC numeracy contexts, ON EQAO weights, QC unified
   exams: item banks tagged by course code + calculator policy + K/A/T, sampled from the same
   canonical lessons (template § Practice ladder).
5. **FR wave** — Québec secondary options + French boards: FR vocabulary line per lesson is
   already in the template; author `data-`* and CST/TS/SN lessons bilingually first.

## New widgets this plan requires (beyond VISUAL-MATH waves)

`+ten-frame` · `+pattern-blocks`/`+pattern-grower` · `+shape-sorter` · `+clock` · `+ruler` ·
`+area-grid` · `+array-grid` · `+factor-venn` · `+code-blocks` · `+scatter-builder` ·
`+finance-graph` · `+unit-circle` · `+vector-arrow` · `+conic-grapher` · `+counting-tree` ·
`+venn-canvas` · `+sample-builder` · `+construction-canvas` · `+nets-3d` (3-D modes).
All must follow the existing VISUAL-MATH contract (Predict→Explore→Check, mono readouts,
keyboard equivalents, reduced-motion).

## Verification performed on this file

Lesson IDs are unique and contiguous per family (`gk, g1…g9, c10, pc, calc, found, work, data,
geom` — 272 canonical lessons, every one referenced by at least one course); every Part C range endpoint exists in Parts A–B. The
machine-readable mirror was `src/data/canada-math.ts` (removed from the shipped app; see git history) with a test asserting exactly those
invariants — regenerate it from this file whenever a lesson is added, never hand-edit counts.

**Remaining honest limits:** ◐ rows in Part C (PEI codes/calculus offering, NB 120A/B split,
QC Sec III entry + Sec V CST weighting, NWT transition, AB K–9 draft) must be re-checked against
the live POS before student-facing publication — see RESEARCH §9. Content progression itself
(K–12 spine + three senior pathways) is verified against the official frameworks listed in
RESEARCH §8.
