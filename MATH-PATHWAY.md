# Studium — Mathematics Pathway: Final Build Specification

**Role:** Aisha Bello, Pathway Architect (Employee #3) · **Date:** 13 December 2026 · **Status:** FINAL — build contract for June Park (#5, Grades 7–9) and Felix Moreau (#6, Grades 10–12). No further interpretation needed or permitted.
**Source:** Dr. Nadia Rahman's `MATH-RESEARCH.md` (§6 blueprint, 31 topics), `src/types.ts`, and the authored-entry format in `src/data/ontario-pathways.ts` / `ontario-junior.ts`. If this document and Nadia's disagree on **ids, course/unit strings, levels, prereqs, or order**, this document wins. If they disagree on **curriculum substance/scope**, Nadia wins — flag it, don't improvise.

**Verification performed (do not redo):** all 31 proposed topic ids and all 93 `q-…` ids grepped against `src/data/curriculum.ts`, `ontario-junior.ts`, `ontario-senior.ts` — **zero collisions**. All 24 distinct existing-topic prereq ids cited by the blueprint verified as real `TOPICS` ids — **all resolve, zero substitutions needed, zero prereq changes** (see §2). `MFM2D` appears nowhere in this contract except as a warning: the correct Grade 10 Applied code is **MFM2P**.

**EQAO standing notes (apply to every topic):** there is **no EQAO math test in Grades 7–8 or 10–12** — never label G7/G8 (or senior) content "EQAO-style"; G7/G8 align to the 2020 curriculum only. The sole EQAO relevance is Grade 9 MTH1W (strands B–F; Algebra 36%, Number 20%, Data 16%, Geometry & Measurement 16%, Financial Literacy 12%) — G9 outcomes/questions may reference MTH1W strands, nothing more.

---

## 1. Topic registry (31) — teaching-sequence order within each grade

Copy `id`, `title`, `grade`, `course` code, `unit`, `level`, `prereq` **verbatim**. `†` in Prereq = a new topic in this registry. Level follows `levelForGrade` in `types.ts` (≤8 Foundation, 9–10 Core, ≥11 Exam) — do not copy the one pre-existing outlier (`g8-math-linear-relations` = Core). Course-column codes expand to the exact `course:` strings in §5 — use those strings, not the codes alone.

### JUNIOR — June Park (#5), G7–9 · 16 topics

| Seq | id | Title | Gr | Course | Unit (`unit:` verbatim) | Level | Prereq (final) |
|---|---|---|---|---|---|---|---|
| 7.1 | `g7-math-ratios-rates-proportional` | Ratios, Rates & Proportional Reasoning | 7 | G7 | Number (Operations) | Foundation | `math-fractions-ratios-percentages` |
| 7.2 | `g7-math-transformations-scale` | Transformations, Similarity & Scale Drawings | 7 | G7 | Spatial Sense | Foundation | `g7-math-geometry-measurement` |
| 7.3 | `g7-math-coding-patterns` | Coding Patterns & Simple Programs | 7 | G7 | Algebra (Coding) | Foundation | `g7-math-algebra-patterns` |
| 7.4 | `g7-math-financial-literacy-goals` | Financial Goals, Value for Money & Budgets | 7 | G7 | Financial Literacy | Foundation | `g7-math-rational-numbers`, `math-fractions-ratios-percentages` |
| 7.5 | `g7-math-modelling-cycle` | Mathematical Modelling: Ask, Collect, Model, Critique | 7 | G7 | Algebra (Modelling) | Foundation | `g7-math-data-probability`, `g7-math-algebra-patterns` |
| 8.1 | `g8-math-scientific-notation-squareroots` | Real Numbers, Scientific Notation & Square Roots | 8 | G8 | Number (Sense) | Foundation | `g8-math-integer-number-sense` |
| 8.2 | `g8-math-views-tessellations-scale` | Views, Tessellations & Scale Models | 8 | G8 | Spatial Sense | Foundation | `g8-math-geometry-measurement` |
| 8.3 | `g8-math-coding-data` | Coding to Analyse Data | 8 | G8 | Algebra (Coding) | Foundation | `g7-math-coding-patterns`†, `g8-math-data-probability` |
| 8.4 | `g8-math-modelling-scatter` | Two-Variable Data & Mathematical Modelling | 8 | G8 | Algebra (Modelling) | Foundation | `g8-math-linear-relations`, `g8-math-data-probability` |
| 8.5 | `g8-math-financial-literacy-interest` | Exchange Rates, Interest & Credit Choices | 8 | G8 | Financial Literacy | Foundation | `g8-math-integer-number-sense`, `math-fractions-ratios-percentages` |
| 9.1 | `g9-math-number-sets-density` | Number Sets, Density & Limits (Intuition) | 9 | MTH1W | Number | Core | `g8-math-scientific-notation-squareroots`† |
| 9.2 | `g9-math-coding-algebra` | Coding Algebra: Variables, Equations & Inequalities | 9 | MTH1W | Algebra (Coding) | Core | `g7-math-coding-patterns`†, `math-algebra-foundations` |
| 9.3 | `g9-math-linear-nonlinear-relations` | Linear & Non-Linear Relations: Graphs, Regions & Transformations | 9 | MTH1W | Algebra | Core | `g8-math-linear-relations`, `math-linear-functions-graphs` |
| 9.4 | `g9-math-data-quartiles-scatter` | Quartiles, Box Plots, Scatter Plots & Regression | 9 | MTH1W | Data | Core | `g9-math-data`, `g8-math-data-probability` |
| 9.5 | `g9-math-financial-literacy-decisions` | Financial Decisions: Interest, Depreciation & Budgets | 9 | MTH1W | Financial Literacy | Core | `g9-math-number-sense` |
| 9.6 | `g9-math-modelling-cycle` | Mathematical Modelling: Question to Model to Report | 9 | MTH1W | Data (Modelling) | Core | `g9-math-data-quartiles-scatter`† |

Sequence rationale (path order, strands still interleave in class): number-strand foundations first in each grade, synthesis topics last — modelling cycles close G7/G9, finance applications close G8. Within-grade † order is load-bearing: 9.4 before 9.6.

### SENIOR — Felix Moreau (#6), G10–12 · 15 topics

| Seq | id | Title | Gr | Course | Unit (`unit:` verbatim) | Level | Prereq (final) |
|---|---|---|---|---|---|---|---|
| 10.1 | `g10-math-circle-equation` | Equations of Circles & Analytic Properties | 10 | MPM2D | Analytic Geometry | Core | `g10-math-linear-systems` |
| 10.2 | `g10-math-quadratic-vertex-formula` | Vertex Form, Completing the Square & Quadratic Formula | 10 | MPM2D | Quadratic Relations | Core | `g10-math-quadratic-relations` |
| 10.3 | `g10-math-sine-cosine-law` | Sine Law & Cosine Law for Acute Triangles | 10 | MPM2D | Trigonometry | Core | `g10-math-trigonometry` |
| 10.4 | `mfm2p-linear-modelling` | Modelling Linear Relations & Systems (Applied) | 10 | MFM2P | Modelling Linear Relations | Core | `g8-math-linear-relations`, `g9-math-number-sense` |
| 10.5 | `mfm2p-measurement-trigonometry` | Measurement & Right-Triangle Trigonometry (Applied) | 10 | MFM2P | Measurement and Trigonometry | Core | `g9-math-geometry-measurement`, `math-geometry-pythagoras` |
| 11.1 | `mcf3m-quadratic-functions` | Quadratic Functions & Applications | 11 | MCF3M | Quadratic Functions | Exam | `g10-math-quadratic-relations` |
| 11.2 | `mcf3m-exponential-functions` | Exponential Functions & Applications | 11 | MCF3M | Exponential Functions | Exam | `mcf3m-quadratic-functions`† |
| 11.3 | `mcf3m-trigonometric-functions` | Trigonometric Functions & Applications | 11 | MCF3M | Trigonometric Functions | Exam | `g10-math-trigonometry` |
| 11.4 | `mbf3c-personal-finance` | Personal Finance: Compound Interest, Saving & Borrowing | 11 | MBF3C | Personal Finance | Exam | `mfm2p-linear-modelling`†, `g9-math-number-sense` |
| 11.5 | `mel3e-work-life-finance` | Earning, Purchasing, Saving & Borrowing (Workplace) | 11 | MEL3E | Earning, Purchasing, Saving & Borrowing | Exam | `g9-math-number-sense` |
| 12.1 | `mcv4u-derivative-rules` | Derivative Rules: Product, Quotient, Chain & Beyond Polynomials | 12 | MCV4U | Derivatives & Applications | Exam | `mcv4u-rates`, `g12-math-exponential-log-trig` |
| 12.2 | `mct4c-exponential-polynomial` | Exponential & Polynomial Functions for Technology | 12 | MCT4C | Exponential & Polynomial Functions | Exam | `mcf3m-exponential-functions`†, `mcf3m-quadratic-functions`† |
| 12.3 | `map4c-finance-models` | Annuities, Mortgages & Mathematical Models | 12 | MAP4C | Personal Finance & Mathematical Models | Exam | `mbf3c-personal-finance`†, `g11-math-discrete-finance` |
| 12.4 | `mel4e-data-finance-measurement` | Reasoning With Data, Personal Finance & Measurement | 12 | MEL4E | Data, Finance & Measurement | Exam | `mel3e-work-life-finance`†, `g9-math-data` |
| 12.5 | `mdm4u-culminating-investigation` | Culminating Data Management Investigation | 12 | MDM4U | Culminating Investigation | Exam | `mdm4u-data-analysis`, `mdm4u-data-collection` |

10.4–10.5 are the **parallel Applied route**, not sequels to 10.1–10.3. Counts: **JUNIOR 16** (G7 5 + G8 5 + G9 6) · **SENIOR 15** (G10 5 + G11 5 + G12 5) · **Total 31**.

---

## 2. Prerequisite graph (text form)

Semantics in this codebase (`src/lib/path.ts`, `orderSyllabusTopics`): `prereq` is an AND list of **skill** prerequisites — in-grade prereqs gate unlocking and ordering; cross-grade prereqs display as "Builds on" and do not gate. There is no OR/alternative-prereq mechanism, so **do not encode OR routes as extra prereqs**.

**Per-grade new-topic chains** (existing spine in brackets):

- **G7:** [fractions → rational-numbers → algebra-patterns / data-probability; geometry-measurement] → 7.1 ratios (on fractions) · 7.2 transformations (on geometry) · 7.3 coding (on patterns) · 7.4 finance-goals (on rational+fractions) → 7.5 modelling (on data+patterns).
- **G8:** [integer-sense, linear-relations, geometry-measurement, data-probability] → 8.1 scientific/roots (on integer-sense) · 8.2 views (on geometry) · 8.3 coding-data (on †7.3, data) · 8.4 modelling-scatter (on linear-relations, data) · 8.5 finance-interest (on integer-sense, fractions).
- **G9 (MTH1W):** [number-sense, algebraic-manipulation, geometry-measurement, data] → 9.1 number-sets (on †8.1) · 9.2 coding-algebra (on †7.3, algebra-foundations) · 9.3 linear/nonlinear (on G8 linear) · 9.4 quartiles/scatter/regression (on data, G8 data) → 9.6 modelling (on †9.4) · 9.5 finance-decisions (on number-sense).
- **G10:** MPM2D depth on existing spine — 10.1 circles (on linear-systems) · 10.2 vertex/formula (on quadratic-relations) · 10.3 sine/cosine law (on trigonometry). MFM2P (parallel): 10.4 linear-modelling (on G8 linear-relations, G9 number-sense) · 10.5 measurement/trig (on G9 geometry, Pythagoras).
- **G11:** MCF3M: 11.1 quadratics (on G10 quadratics) → 11.2 exponentials (on †11.1); 11.3 trig applications (on G10 trig). MBF3C: 11.4 personal-finance (on †10.4, G9 number-sense). MEL3E: 11.5 work-life-finance (on G9 number-sense — diverges after G9, per official MEL3E prerequisite).
- **G12:** 12.1 derivative-rules (on mcv4u-rates, exp-log-trig) · 12.2 MCT4C (on †11.2, †11.1) · 12.3 MAP4C (on †11.4, discrete-finance) · 12.4 MEL4E (on †11.5, G9 data) · 12.5 MDM culminating (on mdm analysis+collection).

**Cross-grade bridges (all 8 † cross-grade edges):** `g7-math-coding-patterns` → `g8-math-coding-data` and → `g9-math-coding-algebra` · `g8-math-scientific-notation-squareroots` → `g9-math-number-sets-density` · `mfm2p-linear-modelling` → `mbf3c-personal-finance` · `mcf3m-quadratic-functions`/`mcf3m-exponential-functions` → `mct4c-exponential-polynomial` · `mbf3c-personal-finance` → `map4c-finance-models` · `mel3e-work-life-finance` → `mel4e-data-finance-measurement`. Same-grade † edges (2): `g9-math-data-quartiles-scatter` → `g9-math-modelling-cycle`; `mcf3m-quadratic-functions` → `mcf3m-exponential-functions`. **All 10 † edges are intra-author** (June's chains stay in June's file; Felix's in Felix's) — no cross-author dependency exists.

**Route chains:**

- **University:** MTH1W (existing 4 + 9.1–9.6) → MPM2D (existing 4 + 10.1–10.3) → MCR3U (existing 4) → MHF4U (existing 4) → MCV4U (existing 4 + 12.1) · MCR3U → MDM4U branch (existing 4 + 12.5).
- **Applied/College/Workplace:** MTH1W → MFM2P (10.4, 10.5; Quadratics strand served by dual-tagged existing `g10-math-quadratic-relations` — **no new topic, do not author one**) → MCF3M junction (11.1→11.2, 11.3; reachable from either G10 route by skill) → MCT4C (12.2; itself a recognised MHF4U feeder — course-level bridge only) · MFM2P → MBF3C (11.4) → MAP4C (12.3) · MTH1W → MEL3E (11.5) → MEL4E (12.4).
- **Explicit non-edges (never draw/author):** no MFM2P→MCR3U edge; no MEL3E→anything except MEL4E; MBF3C feeds only MAP4C.

**Cycle check (performed):** acyclic. Proof sketch: (i) the existing catalogue contains zero references to any proposed id (grep, §header), so no existing topic can point back into a new topic — a cycle containing a new node would need a new→new path returning to it; (ii) the complete new→new subgraph is the 10 † edges above, and every one goes from a strictly earlier grade, or earlier registry sequence within the grade (9.4→9.6; 11.1→11.2), to a later one; (iii) therefore grade+sequence is a valid topological order of the full 31-node graph (47 prereq edges total: 37 to existing topics, 10 new→new). The existing subgraph is unchanged and shipped acyclic.

**Prereq changes from blueprint: NONE.** All 24 distinct existing prereq ids exist; all 8 distinct new prereq targets are in this registry. Three blueprint choices were reviewed and deliberately **kept** (authors: do not "fix" them): (1) `g9-math-coding-algebra` prereqs skip `g8-math-coding-data` — G7 coding branches to G8-data-coding and G9-algebra-coding; (2) `mcf3m-*` prereqs cite MPM2D-coded topics (`g10-math-quadratic-relations`, `g10-math-trigonometry`) — these are skill prereqs (the identical skills are taught on the Applied side via 10.5 and the dual-tagged quadratics topic), not enrolment gates, and AND-semantics would break the MCF3M junction; (3) `map4c-finance-models` cites existing `g11-math-discrete-finance` for annuity/interest skill — a skill bridge, not a route claim.

**Existing-topic decisions for the integrator (NOT #5/#6 authoring — do not edit those topics):** dual-tag `g10-math-quadratic-relations` with an Applied-depth outcomes note (per Nadia §6.2); retag `g10-math-geometric-properties` as MPM2D extension / MCT4C bridge (per Nadia §5). Nadia §5(b)'s suggestion to add a trig prereq to `mcv4u-vectors` is likewise an integrator/CEO decision, out of author scope.

---

## 3. Authoring spec — identical for both authors

Every entry is one `SyllabusEntry` (`src/types.ts`), modelled exactly on the mathematics entries in `ontario-pathways.ts` (e.g. `mdm4u-probability`) and `ontario-junior.ts` (e.g. `g7-math-rational-numbers`). Skeleton:

```ts
import type { SyllabusEntry } from "../types";

export const MATH_JUNIOR_ENTRIES: SyllabusEntry[] = [   // Felix: MATH_SENIOR_ENTRIES
  {
    topic: {
      id: "<registry id>", subjectId: "mathematics", title: "<registry title>", level: "<registry level>",
      blurb: "...", definition: "...", eli5: "...", steps: ["...", "...", "...", "..."],
      example: "...", aliases: ["...", "...", "...", "..."], keywords: ["...", "...", "...", "...", "..."],
      practice: { q: "...", a: "..." },
      grade: <7-12>, course: "<§5 string verbatim>", unit: "<registry unit verbatim>",
      outcomes: ["...", "...", "..."], prereq: ["<registry prereqs verbatim>"],
    },
    questions: [ /* exactly 3 — see below */ ],
    cards: [ /* exactly 2 SeedCardInput */ ],
  },
];
```

**Topic fields (all required):**

| Field | Rule |
|---|---|
| `id`, `title`, `level`, `grade`, `course`, `unit`, `prereq` | Registry/§5 verbatim. `subjectId` is always `"mathematics"`. |
| `blurb` | 1 sentence, ≤25 words: what the learner can now do. |
| `definition` | **2–3 sentences, own words** — never ministry text. The precise adult definition a tutor would use. |
| `eli5` | 2 short plain-language sentences with an everyday analogy (template style). |
| `steps` | **Exactly 4** imperative steps, ordered, each doable as written. |
| `example` | 1 concrete worked instance (real numbers/names) showing the steps applied end-to-end. |
| `aliases` | **≥4** lowercase search phrases (template uses 6; include course-code variants, e.g. `"mfm2p linear modelling help"`). |
| `keywords` | **≥5** short lowercase/hyphenated tags (template uses 8–9). |
| `practice` | One quick check `{q, a}` with a determinate answer. |
| `outcomes` | **Exactly 3**, each a paraphrase of Nadia's expectation notes for that strand (`MATH-RESEARCH.md` §1 tables + §6 "why it matters" scope), verb-led, distinct, assessable. **Never verbatim ministry wording**; never claim EQAO alignment outside MTH1W strands. Secondary-strand content goes here, not into `unit`. |

**Questions — exactly 3 per topic, in this order:**

- Ids `q-{topicId}-1/2/3`; `difficulty` **1, then 2, then 3**; `subjectId`/`topicId` match the topic on every question.
- Arc: Q1 Knowledge (recall/identify), Q2 Application (use in a fresh context), Q3 Thinking (multi-step, trap-sensitive) — per Nadia §3.2 tagging.
- **≥1 `numeric` in every topic** (Nadia §6 convention; calculation topics: make Q2 numeric by default). Numeric prompts must state the expected format/units/rounding ("Give the percent number only.", "…to the nearest whole percent", "in dollars"); `answer` is exactly that format; numeric questions have **no `options`**.
- `mcq`: **exactly 4 unique `options`**; `answer` string-identical to one option (character-for-character incl. units/spacing — CEO checks verbatim); distractors must each encode a named common misconception (sign error, swapped ratio, additive-vs-multiplicative probability, correlation=causation, extraneous root, …), not random wrong values. `explanation` states why the answer is right **and why each distractor tempts** (Q3 explanations in the template do this — match that standard).
- All questions must be solvable from the topic's `definition`+`steps`+`example` alone. No external-context prerequisites.

**Cards — exactly 2 per topic:** `SeedCardInput` `{subjectId:"mathematics", topicId, front, back, hint}` — `hint` is required by the type. Front = direct prompt; back = concise retrievable answer (include the worked numbers from `example` where useful); hint = one-line memory cue. Cards must test retrieval of the topic's core, not duplicate a quiz question verbatim.

**Scope guardrails (don't re-teach what a neighbouring topic owns):**

- `g7-math-ratios-rates-proportional`: proportional vs non-proportional, unit rates only — fraction↔decimal↔percent conversion belongs to legacy fractions + `g7-math-rational-numbers`.
- Modelling chain `g7-math-modelling-cycle` → `g8-math-modelling-scatter` → `g9-math-modelling-cycle`: Ask/Collect/Model/Critique → scatter + correlation language → full question-to-report with limits. Finance chain G7 goals → G8 exchange/interest/credit → G9 depreciation/borrowing-costs → MBF3C compound/investing → MAP4C annuities/mortgages: each step adds, none repeats the previous step's level. Coding chain G7 patterns → G8 data-coding / G9 algebra-coding follows the §2 branch.
- `g9-math-number-sets-density`: subsets/density/limits only — no exponent/scientific-notation drills (owned by `g9-math-number-sense` + `g8-math-scientific-notation-squareroots`). `g9-math-linear-nonlinear-relations`: relations/regions/transforms (EQAO C3/C4) — do not expand `g9-math-algebraic-manipulation`'s binomial work.
- `g10-math-sine-cosine-law`: acute-triangle solving only — identities/proofs stay in `g11-math-trig-identities`. `mcf3m-*`: applied depth throughout; no MCR3U proof/identity depth, no logarithms as core (logs are MHF4U).
- `mct4c-exponential-polynomial`: exponential + polynomial strands only (trig/circle-geometry is Phase 2). `mcv4u-derivative-rules`: supply the product/quotient/chain/exp-log-trig rules `mcv4u-applications` assumes — do not re-teach extrema/optimisation. `mdm4u-culminating-investigation`: end-to-end investigation design→report — do not re-teach distributions/collection (existing MDM4U topics own them).

---

## 4. File plan

| Author | New file (only file you touch) | Export | Contents |
|---|---|---|---|
| June Park (#5) | `src/data/math-junior.ts` | `MATH_JUNIOR_ENTRIES: SyllabusEntry[]` | 16 entries: G7×5, G8×5, G9×6 |
| Felix Moreau (#6) | `src/data/math-senior.ts` | `MATH_SENIOR_ENTRIES: SyllabusEntry[]` | 15 entries: G10×5, G11×5, G12×5 |

- **Order = registry order** (grade ascending, then Seq within grade, with a `// ---------- GRADE n ----------` comment header per grade like the existing files). This puts every † prereq earlier in the same file than its dependent, so each file is coherent standalone at every chunk boundary.
- **Chunking:** author in file order, one grade per chunk/commit (June: G7→G8→G9; Felix: G10→G11→G12). After each chunk the file must still pass §6 typecheck. No cross-author waits exist (all † edges intra-file, §2).
- **Do not edit** `curriculum.ts`, `ontario-junior.ts`, `ontario-senior.ts`, `ontario-pathways.ts`, `types.ts`, tests, or `MathPathway.tsx`. Wiring the new exports into `SYLLABUS_ENTRIES` (`curriculum.ts`), updating `ontario.test.ts` counts (currently 72+72+16=160 and "exactly 4 core per grade×subject" — both **will** change on wiring), and the §5 route-map fixes are integrator/CEO steps after acceptance. A wired-in test-count failure is expected at integration, not an author defect.

---

## 5. Route-map alignment (course strings)

`MathPathway.tsx` (`courseMatches`) lights a node when: G7/G8 — `topic.course` **contains** `"Grade 7 Mathematics"` / `"Grade 8 Mathematics"`; all other courses — `topic.course` **starts with** `"{CODE} -"` (exact code, space-hyphen-space) or equals the bare code. Node display name is derived from your string (text after the first `" - "`), so the middle name below is what learners see. Authors: copy the string **character-for-character** — bare codes, missing `" - "`, or `MFM2D` will silently not light up.

| Course | `course:` string verbatim (all topics in this course) | Used by | Lights up today? |
|---|---|---|---|
| G7 | `Grade 7 Mathematics (Ontario)` | 7.1–7.5 | ✅ |
| G8 | `Grade 8 Mathematics (Ontario)` | 8.1–8.5 | ✅ |
| MTH1W | `MTH1W - Grade 9 Mathematics (De-streamed)` | 9.1–9.6 | ✅ |
| MPM2D | `MPM2D - Principles of Mathematics Grade 10 (Academic)` | 10.1–10.3 | ✅ |
| MFM2P | `MFM2P - Foundations of Mathematics Grade 10 (Applied)` | 10.4–10.5 | ⚠️ No — view spec still says `MFM2D` |
| MCF3M | `MCF3M - Functions & Applications Grade 11 (University/College Preparation)` | 11.1–11.3 | ✅ |
| MBF3C | `MBF3C - Foundations for College Mathematics Grade 11 (College Preparation)` | 11.4 | ✅ |
| MEL3E | `MEL3E - Mathematics for Work & Everyday Life Grade 11 (Workplace Preparation)` | 11.5 | ⚠️ No — no node spec exists |
| MCT4C | `MCT4C - Mathematics for College Technology Grade 12 (College Preparation)` | 12.2 | ⚠️ No — no node spec exists |
| MAP4C | `MAP4C - Foundations for College Mathematics Grade 12 (College Preparation)` | 12.3 | ✅ |
| MEL4E | `MEL4E - Mathematics for Work & Everyday Life Grade 12 (Workplace Preparation)` | 12.4 | ✅ |
| MCV4U | `MCV4U - Calculus & Vectors Grade 12 (University Preparation)` | 12.1 | ✅ |
| MDM4U | `MDM4U - Mathematics of Data Management Grade 12 (University Preparation)` | 12.5 | ✅ |

**Required Tomasz/view fixes (view-only; authors must not work around them, and the CEO must not fail authors for them):** (1) Applied Grade 10 spec code `MFM2D` → `MFM2P`; (2) add a `MEL3E` Grade 11 node spec; (3) add a `MCT4C` Grade 12 node spec. Until fixed, those 4 topics (10.4, 10.5, 11.5, 12.2) exist in the library/syllabus but render no route node. Do **not** use `MFM2D` strings to match the current bug — Nadia's correction stands. (Existing fallback display names in the view for MCF3M/MAP4C/MEL4E are cosmetic and self-correct once topics exist, since the name derives from your course string.)

---

## 6. Acceptance checklist (CEO-enforced — binary, per file)

Author self-checks before handoff; CEO verifies. Any failed item = entry returns to its author; topics merge atomically (topic + 3 questions + 2 cards) or not at all.

**Standalone (author + CEO):**
- [ ] `npx tsc -b` from `studium/` exits clean (noUnusedLocals is on — no unused imports/locals; file compiles before wiring).
- [ ] Exactly 16 (June) / 15 (Felix) entries, in registry order; ids/titles/grades exactly as §1.
- [ ] Ids unique catalogue-wide (grep each topic id and `q-{id}-1/2/3` across `src/data/` — zero hits outside your file).
- [ ] Every `prereq` resolves in existing `TOPICS` ∪ this registry (§1 lists them; none may be invented or dropped).
- [ ] Exactly 3 questions/topic: ids/difficulties per §3, ≥1 numeric, every mcq has exactly 4 options and `answer` **verbatim ∈ options**, numeric answers in the exact format the prompt demands.
- [ ] Exactly 2 cards/topic; `subjectId`/`topicId` match the topic on all questions and cards.
- [ ] Topic completeness per §3: 4 steps, ≥4 aliases, ≥5 keywords, 2–3-sentence own-words definition, exactly 3 paraphrased outcomes, worked `example`, `{q,a}` practice.
- [ ] `course:`/`unit:` strings character-identical to §5/§1 (in particular: `MFM2P`, never `MFM2D`; `"CODE - "` prefix intact).
- [ ] `git status` shows **only** your one new file added — no edits to any existing file, no servers started.
- [ ] No verbatim ministry text anywhere; no "EQAO" claim on any G7/G8/G10–12 topic; scope guardrails (§3) respected (no re-teaching a neighbour's owning topic).

**Post-wiring (integrator/CEO, not authors):** spread `MATH_JUNIOR_ENTRIES`/`MATH_SENIOR_ENTRIES` into `SYLLABUS_ENTRIES`, update `ontario.test.ts` expected counts, apply §5 view fixes, then `npm test` green and all route nodes populated.
