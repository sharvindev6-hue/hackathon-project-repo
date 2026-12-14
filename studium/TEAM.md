# Studium — Team & Org Chart

CEO: the orchestrator (this agent). Employees are subagent specialists with
**single-area file ownership** — nobody edits another's files. The CEO
integrates, runs tests/typecheck/browser QA, and ships. Max 2 employees run
per wave (platform concurrency cap); waves roll as assignments land.

## Roster

| Employee | Role | Owns | Status |
|---|---|---|---|
| **Maya Chen** | Curriculum Lead | `src/data/ontario-*.ts`, syllabus quality | Wave 1 DONE + integrated (184 topics live) |
| **Omar Haddad** | Systems Engineer | PWA/offline, build, store hardening | Wave 1 DONE + verified live (SW controlling prod preview) |
| **Sofia Rahman** | Product Designer | Path/Lesson/Dashboard UX polish, `styles.css` additions | Wave 2 DONE + browser-verified (chip nav, node labels, quest bars) |
| **Priya Nair** | QA & Accessibility | `*.test.ts` suites, a11y fixes (Quiz/Cards) | Wave 2 DONE: a11y pass + 21 regression tests (101 total) |
| **Leo Martins** | Learning Scientist | Pedagogy audit: distractors, worked examples, placement validity | Wave 2 DONE: 25 questions fixed; placement flaws found (see below) |
| **Elena Petrova** | Growth & GTM | README, SUBMISSION, demo script, SyLLABUS docs | Wave 2 RUNNING |
| **Andre Boateng** | Frontend Engineer | Placement v2, learning-loop features | Wave 3 DONE: Placement v2 browser-verified (weighted %, no mid-test reveal) |

## Wave 1 assignments (complete)

1. **Maya** — new `src/data/ontario-pathways.ts`: 16 elective topics
   (BIO3U, SCH3U, MDM4U, MCV4U), 3 questions + 2 cards each, prereqs chained
   to the existing catalogue. CEO integrates into `curriculum.ts`.
2. **Omar** — PWA: `public/manifest.webmanifest`, `public/sw.js`
   (cache-first shell, stale-while-revalidate assets, prod-only registration),
   `public/icons/icon.svg`, `OFFLINE.md`. Goal: installable, fully offline after first visit.

## Waves 2-3 (complete)

All waves integrated and verified by CEO: 116 tests, tsc clean, prod build, browser QA (Pathway syllabus, PWA SW, Placement v2 results + first-lesson handoff).

- **Sofia** — DONE: Path node labels/rings, Lesson sticky chip nav + lead text, Dashboard rec hierarchy + quest/syllabus progress bars. CEO browser-verified.
- **Priya** — DONE: keyboard/focus/screen-reader pass over Quiz/Flashcards/Placement; store sanitize regression tests.
- **Leo** — DONE: audited 480 owned questions; fixed worst 25 (14 joke distractors, 11 length cues) + explanations. Placement review found sampling is broken (both items per subject come from the SAME first topic; solution shown before Q2 teaches it). Residual: 61 length-cued MCQs for a future wave.
- **Andre** — DONE: Placement v2 — distinct sampled topics per subject spread across units, randomise within difficulty band, no explanation/solution reveal until results, difficulty-aware scoring, weakest-subject tie fix.
- **Elena** — DONE: final SUBMISSION/README refresh with counts; 90-second demo script; judge checklist against Ryze criteria (Innovation 20 / Impact 25 / Technical 25 / Design 15 / Presentation 15).

- **Leo (round 2)** — DONE: 25 more fixed; residual ≥3× length-cues 61 → 36 (round 3 candidate noted).

MATH PATHWAY PROGRAM COMPLETE — all 10 employees delivered, CEO-integrated and browser-verified.

Authors' round 2 (June/Felix Target-A expansion): DONE — original 36 math topics at 5Q (2/2/1), bank 645 -> 717 questions; Morgan numeric-exception pin emptied by CEO.

## Operating rules

- One owner per file area; the CEO is the only integrator.
- Every assignment ends with evidence: tests, typecheck, or browser verification.
- Nothing ships broken: `npm test` (80+ passing), `tsc --noEmit`, production build, live preview check.

---

# MATH PATHWAY PROGRAM — 10-employee build (Canadian/Ontario mathematics)

Goal: turn the current 32 math topics into a complete, prereq-chained
Grades 7-12 mathematics learning pathway (all strands, all course routes),
researched from the Ontario curriculum, authored, assessed, and shipped.

| # | Employee | Role | Assignment | Status |
|---|---|---|---|---|
| 1 | **Dr. Nadia Rahman** | Curriculum Research Lead | Deep research: Ontario math strands/courses/routes; gap analysis vs current catalogue → `MATH-RESEARCH.md` | Wave A DONE: 36-topic inventory, 31-topic blueprint (→67) |
| 2 | **Tomasz Nowak** | Frontend Engineer | Math route-map view (course routes G7→G12, per-course progress, tap-to-lesson) | Wave A DONE + browser-verified |
| 3 | **Aisha Bello** | Pathway Architect | Full math pathway blueprint: new-topic list, order, prereq graph → `MATH-PATHWAY.md` | Wave B DONE: 31-topic registry frozen, acyclic, zero collisions |
| 4 | **Karim Saleh** | Assessment Designer | Math question audit (difficulty/numeric spread) + expansion spec → `MATH-ASSESSMENT.md` | Wave B DONE: 108Q audit clean keys; CEO DECISION: 3Q/topic stands Wave C; Karim Target-A (+72Q to 5/topic, difficulty recalibration) scheduled as authors' round 2 |
| 5 | **June Park** | Junior Math Author | Author new G7-9 math topics (`src/data/math-junior.ts`) | Wave C DONE: 16 topics integrated |
| 6 | **Felix Moreau** | Senior Math Author | Author new G10-12 math topics (`src/data/math-senior.ts`) | Wave C DONE: 15 topics integrated |
| 7 | **Sara Lindqvist** | Pedagogy Editor | Worked-example/distractor pass over all math entries | Wave D DONE: 8 recalibrations, 2 duplicates rewritten, 3 stem fixes, 6 polish fixes |
| 8 | **Dev Patel** | Path Systems Engineer | Path graph integration: unlock/order/checkpoints for expanded math graph + tests | Wave D DONE: 0 stuck topics; orderPathTopics wired into Path.tsx |
| 9 | **Morgan Reid** | QA Engineer | Math graph integrity tests (cycles, prereq resolution, coverage) + QA sweep | Wave E DONE: 13 tests, 67 math topics verified; 2-topic numeric exception pinned (fixed by June round 2) |
| 10 | **Clara Dubois** | Docs & GTM | Update SYLLABUS/README math counts, math demo segment | Wave F DONE: demo Math-Path beat, judges evidence, README Math Path bullet |

Wave A findings (Nadia): 36 math topics today (G12=12 skew); Financial Literacy + Coding strands entirely missing G7-9; Applied route (MFM2P/MCF3M/MBF3C) = 0 topics; course-code correction MFM2P (not MFM2D) — CEO to patch MathPathway route codes after authors land.

Waves run 2 employees at a time (platform cap). CEO integrates every wave:
assembly, counts, tests, browser QA. Dependencies: Aisha after Nadia;
authors after Aisha's blueprint; Sara/Dev after authors land.

---

# VISUAL MATH PROGRAM — interactive learning engineering team

Goal: turn math lessons into interactive visual experiences — students drag,
slide, predict and check, instead of only reading. Every one of the 67 math
topics gets a matched interactive widget inside its lesson.

| # | Employee | Role | Assignment | Status |
|---|---|---|---|---|
| 1 | **Ines Duarte** | Visualisation Designer | Widget catalog: map all 67 math topics → interactions; visual semantics spec → `VISUAL-MATH.md` | Wave A DONE: 55 interactive / 9 static / 3 partial |
| 2 | **Ravi Sharma** | Interactive Learning Engineer | Widget kit primitives (SVG canvas, sliders, draggable points, predict→check shell) + exemplar Linear Explorer | Wave A RUNNING |
| 3 | **Marco Ruiz** | Numbers Engineer | Number line, fraction bars, percent bar, place-value widgets | Wave B DONE: 5 widgets + 22 tests (shell-grading limits documented) |
| 4 | **Kenji Watanabe** | Geometry Engineer | Coordinate plane, Pythagoras, angle/triangle widgets | Wave B |
| 5 | **Lena Fischer** | Functions Engineer | Function grapher (a/b/c sliders), algebra balance, rate-of-change secant | Wave C DONE: 3 widgets + 17 tests (235 total) |
| 6 | **Anita Desai** | Data Engineer | Spinner/sampling, bar-chart builder, box-plot widgets | Wave C DONE: 3 widgets + 20 tests; CEO appended to MathLab (Data category, 16 widgets total) |
| 7 | **Jonas Weber** | Integration Engineer | Wire widgets into Lesson view per topic; step-through predict/explore/check flow | Wave D DONE: 58 topics mapped (18 widgets after Mateo), discovery-first Explore section in Lesson, shell tolerance, 263 tests |
| 8 | **Hana Kim** | Accessibility Engineer | Keyboard/touch/screen-reader pass on all widgets; reduced-motion | Wave D DONE: per-widget fixes (ariaValueText, stepper labels, role=img canvases, ariaValueNow defect), shell focus-loss reported→CEO fixed |
| 9 | **Mateo Alvarez** | Geometry Engineer II | AngleBuilder + VectorArrow (last 2 catalogued widgets, unbuilt) | Wave D DONE: 2 widgets + 30 tests; CEO wired into widget-map/Lesson/MathLab (58 topics, 18 widgets) |
| 10 | **Victor Petrov** | QA Engineer | Widget logic tests + browser QA sweep | Wave E DONE: ~190 interactions, 0 console errors, A/B/C/E PASS, 7 defects filed (mobile legibility major-mitigated) |

Additional hires (user-directed: more hands on look-and-feel):
- **Ava Lindqvist** — Motion & Visual Polish Engineer: `widgets.css` + stepper/chip classes, cross-browser slider styling; kit fixes (DraggablePoint ariaValueText, Shift = FINE step). DONE Wave C; Fix Wave E DONE: QA defects 1/2/3/5 fixed, 4 mitigated (in-card scroll ≤560px), 6 CSS; CEO browser-verified seam wrap (355°+8→3°), pointer-events, mode-toggle preservation, screen-sized hit discs.
- **Lucas Moreau** — Math Lab Engineer: free-explore playground view showcasing all widgets (new MathLab view). DONE: MathLab + IconFlask + nav wired, 13 widgets, tsc clean, 235 tests.

---

# EVERY-QUESTION PROGRAM — personalized plans/courses + visual for every question

Lead Manager: CEO orchestrator. Spec + pinned contracts: `EVERY-QUESTION.md`.
Goal: every mathematics question gets an interactive/visual aid in Quiz (not
just Lesson), the 9 Static topics get honest visuals, and the Planner becomes
a truly personal course builder (goal · exact courses · confidence ·
days/week · weak topics · learner model).

| # | Employee | Role | Owns | Status |
|---|---|---|---|---|
| 1 | **Aria Novak** | Visual Question Engineer | `question-visual.ts`, `QuestionVisual.tsx`, `Quiz.tsx` | Wave 1 DONE + CEO-verified (5 tests; quiz visual browser-verified) |
| 2 | **Ben Osei** | Static Visuals Engineer | `StaticDiagrams.tsx`, `widget-map.ts`, `Lesson.tsx` | Wave 1 DONE + CEO-verified (67 topics; CodeTrace lesson browser-verified) |
| 3 | **Cleo Martins** | Personal Plan Engineer | `personal-plan.ts` (+tests) | Wave 1 DONE (21 tests; 9 interpretations CEO-accepted) |
| 4 | **Dario Fontana** | Planner/Course UX Engineer | `Planner.tsx`, `planner-personal.css`, `store.ts` (additive) | Wave 1 DONE + CEO-verified (preview+generate browser-verified) |
| 5 | **Fatima Noor** | Independent QA Engineer | `visual-qa.test.ts`, review of C1–C4 | Wave 2 DONE: 6 tests green; 0 High / 1 Medium / 5 Low filed — all fixed CEO-side (preview aria-live, dangling aria-controls, dead aria-labels, group labels, error notice role/colour, visual hidden after answering). Suite: 405 tests green, prod build clean. |

**EVERY-QUESTION PROGRAM: SHIPPED (Wave 1 + Wave 2).** 67/67 math topics visual,
every math quiz question visual-backed, personal planner live. CEO browser-verified:
quiz Linear Explorer, Coding Algebra code-trace lesson, planner preview+generate.

---

# PRACTICE v2 — level-up (follow-up brief: "improve the visual and interactive way of practice. level up.")

CEO-implemented directly. Diagnosis of Wave 1 practice: the generic topic widget
(~1100px) pushed options below the fold and was unrelated to the question's
numbers; answers were one-shot text-only with no hints, keyboard entry, or review.

- **Question-linked figures** — NEW `src/lib/practice.ts`: conservative parsers build
  a `FigureSpec` only from numbers already in the prompt (`linear`, `two-points`,
  `parabola`, `percent-of`, `fraction`); annotation/caption reveal only after
  answering, never leaking the answer. NEW `src/features/QuestionFigure.tsx` renders
  compact accessible SVGs beside the prompt in a two-column practice layout.
- **Hint ladder** — 2 steps per topic (key idea, then first step; never the answer
  or explanation), session-local, labelled score-neutral, tracked per result.
- **Interactive answering** — keyboard A–D / 1–4 + arrow-key option focus, numeric
  keypad (44px+), streak flame ≥2, wrong-answer "Revisit the big visual" replay.
- **Review loop** — results screen expands per-question answer/explanation/figure
  and offers "Practice {most-missed topic} again" (verified live).
- Deliberately NOT done: second-chance re-answering (would inflate mastery);
  learning happens via revealed figure + explanation + replay + review.
  Placement diagnostics stay visual-free (contract C1 preserved).
- Evidence: `practice.test.ts` (11 tests) — suite 405 → **416 tests green**,
  tsc clean, prod build clean; browser QA: linear figure + hint + keyboard answer,
  wrong-answer replay, percent figure + keypad typing, fraction bar, results
  review expand + missed-topic CTA restart. Screenshot:
  `browser-screenshot-127-0-0-1-mxmmww9x-adf6e9ce.png`.

Wave 1 runs 4 employees in parallel on disjoint file areas (contracts pinned in
`EVERY-QUESTION.md` C1–C4). CEO integrates: full test suite, tsc, prod build,
browser QA. Salary joke acknowledged: budget approved, ambition capped only by
the ship gate — nothing broken ships.

Pattern (every widget): Predict → Explore (drag/slide) → Check (mini-question
with instant feedback). Brand: Studium calm palette; teal = target/correct,
amber = drag handle/attention, ink = axes/labels. CEO integrates and verifies
per wave: tests, tsc, build, live browser drag/slider QA.
