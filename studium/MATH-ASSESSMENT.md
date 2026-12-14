# MATH-ASSESSMENT.md — Mathematics Question Bank Audit & Expansion Spec

**Author:** Karim Saleh, Assessment Designer (employee #4, Studium Math Pathway Program)
**Date:** 13 December 2026
**Status:** Audit + buildable spec only. No code or data files were edited for this document.

> **Update (fixes applied):** the bank has since grown to 74 mathematics topics and 861 questions bank-wide, with grading, mastery and placement rules revised per this audit's findings. Tables below describe the original 2026-12-13 snapshot (36 topics / 108 questions) and are historical.
**Scope:** Every mathematics question in the Studium bank — `src/data/curriculum.ts` (legacy starter
topics/questions), `src/data/ontario-junior.ts`, `src/data/ontario-senior.ts`, and
`src/data/ontario-pathways.ts` (MDM4U / MCV4U) — against the tracker types in `src/types.ts`,
placement sampling in `src/lib/placement.ts` + `src/features/Placement.tsx`, and mastery rules in
`src/lib/insights.ts` / `src/lib/stats.ts` / `src/features/Quiz.tsx`.

---

## 1. Executive summary

| Headline number | Value |
|---|---|
| Mathematics topics in bank | **36** |
| Mathematics questions in bank | **108** (exactly 3 per topic, every topic) |
| By file | curriculum.ts (legacy) 12 · ontario-junior.ts 36 · ontario-senior.ts 36 · ontario-pathways.ts 24 |
| MCQ / numeric (bank-wide) | 54 / 54 |
| Difficulty 1 / 2 / 3 (bank-wide) | 36 / 36 / 36 |
| Topics with only MCQ or only numeric items | 3 of 36 (see §3.2) |
| Scenario / word-problem items (manual coding, §3.3) | 19 of 108 (18%) |
| Multi-step modelling calculations (§3.3) | 8 of 108 (7%) |
| Incorrect keyed answers found on manual re-derivation | **0** |
| Confirmed multi-correct MCQs | **0** (two wording near-misses, §5) |

**The one-sentence verdict:** the bank is structurally sound and answer-clean, but it is a
*slot-filled* bank — every topic has exactly one item labelled difficulty 1, 2 and 3 in id order,
which satisfies placement sampling mechanically while (a) making topic mastery all-or-nothing,
(b) leaving difficulty labels uncalibrated (several "d3" items are recall easier than their "d2"
partner), and (c) starving exactly the item types the pathway outcomes promise: multi-step word
problems, error-spotting, estimation, graph/table reading, and applied problem-solving in
Grades 9–12 exam topics.

**Spec in one line:** raise every existing topic from 3 to **5 questions (2 d1 / 2 d2 / 1 d3;
minimum 2 MCQ + 2 numeric per topic)** — 108 → **180** questions — then add the missing
Financial Literacy topics and the already-routed applied/college course nodes (MFM2D, MBF3C,
MCF3M, MAP4C, MEL4E) at 5 per topic — **295** questions across 59 topics at full pathway
(§6). Section 6.1 shows why 4 per topic is a false economy: with the app's own ≥80% mastery
rule, only a pool of 5 lets a student miss one item on a first pass and still prove mastery.

---

## 2. Method and reproducibility

1. Parsed all four data files with a scripted inventory (topic id/title/grade/course/unit;
   question id/topic/type/difficulty/prompt/options/answer). Legacy starter topics in
   `curriculum.ts` carry no `grade/course/unit` fields in the topic objects themselves; grades
   come from `LEGACY_GRADE_META` in the same file (fractions → G7; algebra-foundations,
   linear-functions, geometry-pythagoras → G8), which is how the app assembles `TOPICS`.
2. Cross-checked parsed counts against independent `grep` counts of
   `id: "q-…", subjectId: "mathematics"` per file: **12 / 36 / 36 / 24 — exact match, no misses.**
3. Recomputed every table in this document from that inventory (per grade, per course, per topic,
   type × difficulty, option counts, answer-in-options, duplicate options, id-suffix vs difficulty).
4. Manually coded every prompt as symbolic / applied-formula / scenario word problem, and manually
   re-derived every keyed answer. Coding lists are in Appendix B so the counts can be challenged
   and re-run item by item.
5. Read the consuming code before judging items: `Question`/`Topic` in `src/types.ts`,
   `samplePlacementTopics` / `pickQuestionAtDifficulty` / weighted scoring in `src/lib/placement.ts`,
   the placement UI flow in `src/features/Placement.tsx`, numeric tolerance in
   `src/features/Quiz.tsx`, `masteryScore` in `src/lib/insights.ts`, `computeMasteredTopics` in
   `src/lib/stats.ts`, and the routed course nodes in `src/features/MathPathway.tsx`.

### 2.1 Data model that constrains every item (src/types.ts)

`Question` has exactly: `id`, `subjectId`, `topicId`, `type: "mcq" | "numeric"`, `prompt`,
`options?` (MCQ only), `answer`, `explanation`, `difficulty: 1 | 2 | 3`. There is **no** field for
images, tables, tolerance, accepted-answer variants, or per-item calculator policy. Two grading
consequences follow (see §3.6): numeric answers must be plain parseable numbers, and anything
needing a graph/diagram must be encoded as text inside `prompt`/`options` strings.

`Topic` optionally carries `grade` (7–12), `course`, `unit`, `outcomes[]`, `prereq[]` — the
alignment audit in §3.4 compares items against each topic's own `outcomes[]` as written in the data.

---

## 3. Inventory and coverage analysis

### 3.1 Per-grade current state (verified counts)

| Grade | Topics | Questions | MCQ | Numeric | d1 | d2 | d3 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 7 | 5 | 15 | 9 | 6 | 5 | 5 | 5 |
| 8 | 7 | 21 | 12 | 9 | 7 | 7 | 7 |
| 9 | 4 | 12 | 9 | 3 | 4 | 4 | 4 |
| 10 | 4 | 12 | 5 | 7 | 4 | 4 | 4 |
| 11 | 4 | 12 | 4 | 8 | 4 | 4 | 4 |
| 12 | 12 | 36 | 15 | 21 | 12 | 12 | 12 |
| **Total** | **36** | **108** | **54** | **54** | **36** | **36** | **36** |

| Course (as written in Topic.course) | Grade | Topics | Questions | MCQ | Numeric |
|---|---:|---:|---:|---:|---:|
| Grade 7 Mathematics (Ontario) — incl. 1 legacy starter topic | 7 | 5 | 15 | 9 | 6 |
| Grade 8 Mathematics (Ontario) — incl. 3 legacy starter topics | 8 | 7 | 21 | 12 | 9 |
| MTH1W — Grade 9 Mathematics (De-streamed) | 9 | 4 | 12 | 9 | 3 |
| MPM2D — Principles of Mathematics Grade 10 (Academic) | 10 | 4 | 12 | 5 | 7 |
| MCR3U — Functions Grade 11 (University Preparation) | 11 | 4 | 12 | 4 | 8 |
| MHF4U — Advanced Functions Grade 12 (University Preparation) | 12 | 4 | 12 | 4 | 8 |
| MDM4U — Mathematics of Data Management Grade 12 | 12 | 4 | 12 | 7 | 5 |
| MCV4U — Calculus & Vectors Grade 12 | 12 | 4 | 12 | 4 | 8 |

Every topic has exactly 3 questions (Appendix A). No topic is below 3 — the "<3 questions" risk
in the brief does not exist today; the risk is that 3 is *exactly* the mastery floor with zero
parallel forms (§4.3, §6.1).

### 3.2 Type and difficulty monocultures

Bank-wide balance (54/54, 36/36/36) hides three local monocultures:

- **Three single-type topics (3 of 36):**
  `q-g8-math-data-probability-*` (3 MCQ, 0 numeric — probability never computed, only recognised),
  `q-g9-math-algebraic-manipulation-*` (3 MCQ, 0 numeric — expanding/factoring assessed only by
  recognition, never production), and `q-g11-math-discrete-finance-*` (0 MCQ, 3 numeric — the only
  topic with no conceptual/recognition item).
- **Per-grade skew:** G9 is 75% MCQ (9/12; d2 is 4 MCQ / 0 numeric); G11 is 67% numeric (8/12);
  G12 d3 items are 10 numeric / 2 MCQ. A student weak specifically at *producing* algebra gets no
  signal in G9, and a student weak at *recognising* concepts gets little signal in G11.
- **Difficulty is assigned by slot, not by demand (the bank's central structural finding):**
  for **108 of 108 questions**, `difficulty` equals the numeric suffix of the id (`…-1` = d1,
  `…-2` = d2, `…-3` = d3), and every topic has exactly one item per band. Placement's
  difficulty-weighted scoring (`weightForDifficulty` = 1/2/3 in `placement.ts`) therefore assumes
  an ordering the authoring process never actually calibrated. §5 lists the clearest inversions
  (e.g. in `g12-math-trig-equations`, the d2 item asks for both solutions of sin x = 0.5 on
  [0, π) while the d3 item is recall of sin(π/6) = 0.5).

### 3.3 Numeric-vs-conceptual balance: word problems and multi-step items

Manual coding (criteria and full ID list in Appendix B):

- **19 of 108 items (18%) are scenario word problems** — an actor, object, survey, or process with
  quantities to interpret (taxi fare, cafeteria survey, ladder, soccer/basketball enrolment,
  stratified sample, east/north forces, …). By grade: G7 3/15, G8 3/21, G9 3/12, G10 2/12,
  **G11 1/12**, G12 7/36 — and within G12 all 7 sit in MDM4U/MCV4U; **MHF4U has 0 scenario items
  in 12**. The remaining 89 items are decontextualized symbolic exercises or single-formula
  geometry with dimensions but no scenario.
- **Only 8 items (7%) are multi-step modelling calculations** — translate from a scenario, execute
  ≥2 operations, and make a rounding/unit/percent decision (ratio share, both ladder items, the
  tangent-from-P Pythagoras recognition, compound interest, stratified-sample count, the
  conditional-percent item `q-mdm4u-probability-2`, east/north resultant). The conditional-percent
  item is the strongest word problem in the bank precisely because the denominator choice
  (18 soccer players, not 30 students) is the assessed decision.
- **Zero items** ask the student to spot an error, choose the correct reasoning step, estimate,
  or judge reasonableness (prompt search: mistake/error/incorrect/wrong/estimate/approximately/
  reasonable — 0 hits; "nearest" appears only as a rounding instruction in 4 trig/percent items
  and in the closest-to-zero concept item).
- **Zero items present data to read.** No prompt contains a table, a plotted graph, or a set of
  paired values to interpret; the one "graph" item (`q-g8-math-data-probability-3`) *describes* a
  misleading axis in words instead of showing bars. Graph/table/diagram outcomes (§3.4) are
  therefore assessed only through equations and coordinates stated in text. This is partly a
  data-model limit (§2.1), and the expansion spec (§6.8) works within it.

### 3.4 Alignment to each topic's own stated outcomes

The data files already promise more than 3 items per topic can cover. Verified zero-item outcomes
examples (topic `outcomes[]` wording paraphrased; full outcome lists are in the data files):

| Topic | Outcome with **no** assessing item | What the 3 items actually assess |
|---|---|---|
| g7-math-data-probability | Read/construct graphs; mode as a centre | Mean (numeric), marble probability, median of 5 values — mode never appears |
| g7-math-geometry-measurement | Area of parallelograms; construct/measure angles | Triangle angles, triangle area, supplementary angles |
| g8-math-geometry-measurement | Surface area of prisms/cylinders | Circumference, prism volume, circle area |
| g9-math-algebraic-manipulation | Use manipulation to solve equations / model situations | Expand, factor, expand binomials (all MCQ recognition) |
| g9-math-geometry-measurement | Similarity to find unknown lengths | Pythagoras, sin definition, ladder length |
| g10-math-linear-systems | Midpoint/slope; equation of a line; parallel/perpendicular | x-coordinate of intersection, elimination definition, distance |
| g10-math-quadratic-relations | Vertex/axis; **applied maximum/minimum problems** | y-intercept, opening direction, smaller zero |
| g11-math-trig-identities | Sine/cosine law on general triangles, ambiguous case; elevation/bearings/areas | Pythagorean identity recall, "when is sine law useful", cosine law at 90° (= Pythagoras) |
| g11-math-exponential-log | **Model growth/decay**; solve exponential/logarithmic equations | log₁₀1000, bare 100(1.05)², product law recall |
| g12-math-exponential-log-trig | Model periodic phenomena; solve exp/log/trig equations | Radians conversion, sin(π/2), amplitude — **zero exponential or logarithmic items in a topic with both words in its title** |
| g12-math-trig-equations | Prove identities; applied periodic problems | cos 0, one interval solution set, sin(π/6) — only 1 of 3 items solves an equation |
| g12-math-polynomial-rational | Solve polynomial/rational equations and inequalities; end behaviour | Degree, vertical asymptote, degree again |
| mdm4u-distributions | Cautious inference from sample statistics (topic title includes "Statistical Inference") | 68% rule, z-score, binomial expectation |
| mcv4u-applications | Intervals of increase/decrease, classify extrema, optimisation **in context** | Concavity recall, x-coordinate of max, tangent slope at a point |
| mcv4u-vectors | Vector equations of lines in 2D/3D; direction angle | Magnitude, parallel recognition, dot product |

Pattern: at 3 items per topic, authors cover the *definitional* outcome and two computational
neighbours, and the *applied/interpretive* outcome — usually the third outcome in each topic's
list — is systematically the one dropped. That is an authoring-allocation problem a 5-item pool
fixes directly (§6.4 assigns each new slot to an uncovered outcome).

### 3.5 Missing strands and courses

- **Financial Literacy, Grades 7–8: 0 topics, 0 questions.** Ontario's Grades 1–8 mathematics
  strands include financial literacy (money amounts, making purchases, budgeting-level contexts);
  the bank's G7 units are Number Sense (2 topics incl. legacy), Algebra, Geometry & Measurement,
  Data — and G8 is worse, with Algebra at 3 of 7 topics (legacy duplication, §3.5 last bullet)
  and still no finance. Only 2 prompts in the whole bank contain a dollar amount
  (`q-g7-math-algebra-patterns-3` taxi, `q-g11-math-discrete-finance-3` compound interest), and
  only 1 asks for an amount "in dollars". No tax, discount+tax, budgeting, or unit-price item
  exists anywhere.
- **Applied/college/workplace course nodes are routed but empty.** `MathPathway.tsx` already
  defines nodes MFM2D (G10), MBF3C and MCF3M (G11), MAP4C and MEL4E (G12) rendering as muted
  "coming in the full pathway" nodes because `TOPICS` has no topics whose `course` starts with
  those codes. Until topics exist for them, a Grade 10–12 student on an applied pathway gets a
  placement and lesson path built entirely from university-track topics (§4.4).
- **Legacy starter overlap (G7–G8).** The 4 legacy topics duplicate junior constructs:
  legacy fractions vs `g7-math-rational-numbers`; legacy algebra-foundations + linear-functions
  vs `g8-math-linear-relations` + `g7-math-algebra-patterns`; legacy geometry-pythagoras vs
  `g7/g8-math-geometry-measurement` and `g9-math-geometry-measurement` — including one
  **identical-numbers duplicate**: `q-math-geometry-pythagoras-2` and
  `q-g9-math-geometry-measurement-1` both ask for the hypotenuse of legs 6 and 8 (answer 10) at
  G8 and G9. Spaced repetition across grades is defensible; identical numbers that a student can
  answer from memory a year later is not. Legacy topics also inflate G8 Algebra to 43% of that
  grade's bank (9 of 21 questions).
- **G12 is three courses under one subjectId.** MHF4U + MDM4U + MCV4U topics all carry
  `subjectId: "mathematics"` and `grade: 12`. That is correct for the library, but placement
  groups by subjectId only (§4.4).

### 3.6 Calculator-free feasibility and numeric-grading compatibility

Positive finding first: **every numeric answer in the bank is a plain integer or decimal**
(verified by regex over all 54 numeric answers; e.g. 2.3, 50.24, 110.25, 0.5) — fractions,
symbols and units never appear as numeric keys. That is exactly what the graders require:
`Quiz.tsx` parses `Number(answer)` with tolerance `max(0.01, 0.1% of expected)`, and
`Placement.tsx` parses with an absolute tolerance under 0.01. Fraction/probability results are
correctly routed to MCQ instead (e.g. 3/8). Numbers were clearly chosen for clean hand
arithmetic (3-4-5, 6-8-10, 5-12-13 triples; 100(1.05)²; 50 × 0.2). This discipline must be
preserved in expansion (§6.8) — a future numeric item keyed "3/8" would be unanswerable
(`Number("3/8")` is NaN in both graders).

Calculator pressure is concentrated in trigonometry, in a UI that provides no calculator:

| Item | What it demands | Mitigation in stem |
|---|---|---|
| q-g9-math-geometry-measurement-3 | sin 60° ≈ 0.866 to get 13.9 m | None — options are decimals |
| q-g10-math-trigonometry-2 | sin 60° then round 8.66 → 9 | "nearest whole number" (rounding forgives) |
| q-g10-math-trigonometry-3 | arctan(3/4) → 37° | "nearest whole number" only |
| q-g8-math-geometry-measurement-3 | 3.14 × 16 = 50.24 | π ≈ 3.14 given in stem — the model to copy |

Because placement samples *any* topic's items, every bank item is placement-eligible; §6.8
therefore sets a calculator-free rule for all new items (special values, triples, stem-supplied
approximations, or spaced MCQ options).

Grading-tolerance inconsistency worth knowing: Quiz allows 0.1% relative tolerance, Placement
allows under 0.01 absolute. For `q-g8-math-geometry-measurement-3` (key 50.24), a student using
π = 3.1416 gets 50.27 — *right* in Quiz, *wrong* in Placement — despite following the stem's
π ≈ 3.14 instruction being the only thing that saves them. The `Question` type has no tolerance
field, so expansion items must either instruct exact rounding in the stem (current trig items do)
or be MCQ with spaced options. Estimation items in particular **cannot** be numeric under the
current type (§6.7, Archetype 3).

### 3.7 Canadian context and spelling

Spelling is consistently Canadian (centre, metre(s), kilometre; zero US-variant hits for
center/meter/kilometer). Context is not: **0 prompts** mention a Canadian place, organisation,
transit system, tax, or person; amounts are generic. Metric units appear only as bare dimensions.
This is a missed authenticity opportunity rather than an error — §6.7 archetypes use given-in-stem
Canadian contexts (fare, plan, tax rate stated in the prompt) so no outside civic knowledge is
ever required to answer.

### 3.8 Structural QA that already passes (keep these invariants)

Verified over all 108 math items: every MCQ has exactly 4 options; the keyed answer appears
(option string equality) in every option list; no duplicate options within an item; all question
ids unique (`ontario.test.ts` also asserts topic/question id uniqueness and prereq resolution for
the whole library). Three senior/pathway explanations (q-g11-math-trig-identities-2,
q-g12-math-rates-change-2, q-mdm4u-probability-3) set a higher standard — they explain *why each
tempting distractor tempts* — but only 3 of 108 explanations exceed 200 characters; the standard
should be generalised in expansion (§6.8), since Quiz shows explanations after answering.

---

## 4. Placement alignment

### 4.1 How placement actually consumes the math bank

From `placement.ts` + `Placement.tsx` (read, not paraphrased from docs):

- Per subject, `samplePlacementTopics` picks **2 distinct topics**, preferring different `unit`
  strings (round-robin across shuffled units), then randomises order.
- Item A (per subject) targets **difficulty 2** in the first sampled topic;
  Item B targets **difficulty 3 if A was correct, difficulty 1 if A was wrong**, in the *other*
  sampled topic (`adaptiveDifficultyForSecondItem`, `resolveSecondItem`).
- `pickQuestionAtDifficulty` falls back to the *nearest available* difficulty if the exact band
  is missing — the item records its **actual** difficulty for scoring, so fallback silently
  changes the weights a student can earn.
- Scoring weights are the difficulty numbers themselves (1/2/3); readiness bands are ≥0.80
  "Ready to stretch", ≥0.40 "On track", below "Start with foundations".
- `placement.test.ts` asserts, with a seeded RNG, that a valid 12-item plan can be built for
  every grade 7–12 from the real bank with Item A exactly d2 and the correct-path Item B exactly
  d3. That test passes *structurally* because every topic currently has one item per band.

### 4.2 Does the bank support the 2-items-per-subject adaptive design at every grade?

**Functionally yes at every grade; substantively fragile at every grade.**

- **Availability: perfect.** All 36 topics contain d1, d2 and d3 items, so `pickQuestionAtDifficulty`
  never needs its fallback for math, in any grade — including G7–G9, where the brief asked
  specifically about d3 availability. There is no grade where a d3 item is missing.
- **Depth: 1 per band per topic is the fragility.** Item A's pool in a topic is a single d2 item;
  Item B's adaptive pool is a single d1 or d3 item. On retake, if the same topic is resampled
  (likely in small banks: G9/G10/G11 math have only 4 topics each, so 2 of 4 are drawn every
  retake), the student faces the *identical* items. Two items per subject cannot carry a
  diagnostic if both are memorisable in one sitting.
- **Calibration: the weights assume slot-3 > slot-2 > slot-1 difficulty.** §3.2/§5 show inversions
  in both directions at G7 (median-of-5 labelled d3), G8 (closest-to-zero labelled d3), G11
  (cosine law at 90° labelled d3) and G12 (unit-circle recall labelled d3 against a genuine
  two-solution equation at d2). Because Item B is drawn from a *different* topic than Item A,
  cross-topic incomparability is baked in: a "d3 correct" on an easy-labelled topic outweighs a
  correct d2 on a genuinely harder topic.
- **Score attainability (math subject, 2 items):** possible weighted accuracies are 0, 1/3 ≈ 33%
  (only the easy-path Item B correct), 40% (only Item A correct, adaptive Item B missed) and
  100% (both correct on the hard path). Note 40% sits exactly on the "On track" threshold, and
  "Ready to stretch" (≥80%) is reachable *only* by answering both items correctly — including a
  possibly trivial slot-3 item. The bank cannot fix the 2-item design, but mislabelled d3 items
  directly decide which side of the 80% band a borderline student lands on. Difficulty honesty
  in expansion (§6.2 rubric) is therefore a placement-validity requirement, not cosmetics.

### 4.3 Mastery mechanics make 3-per-topic all-or-nothing

- `computeMasteredTopics` (`stats.ts`): a topic is mastered at **≥3 attempts and ≥80% correct**.
- `masteryScore` (`insights.ts`): with **<3 attempts the score caps at 69** regardless of accuracy.
- Quiz topic sessions draw `min(pool, 8)` shuffled items (`SESSION_LENGTH = 8` in `Quiz.tsx`), so
  a topic quiz today *is* the topic's entire 3-item pool, every time.

Consequences on a first pass through a topic's unique items:

| Unique items per topic | Scores possible | ≥80% (mastery) requires |
|---:|---|---|
| 3 (current) | 0%, 33%, 67%, 100% | **3/3 — perfect, no errors allowed** |
| 4 | 0%, 25%, 50%, 75%, 100% | **4/4 — still perfect** |
| **5 (proposed)** | 0%, 20%, 40%, 60%, **80%**, 100% | **4/5 — one error allowed** |
| 6 | …, 67%, 83%, 100% | 5/6 — one error allowed |

Raising 3 → 4 changes nothing about the one-error rule; raising to **5 is the minimum pool at
which the app's own mastery threshold is attainable with a single mistake**, and it also gives
placement two items per band for Item A (d2) and Item B's easy branch (d1). This is the
mechanical justification for the §6 target. (Attempts accumulate across retakes, so mastery is not
*unreachable* today — but after the first pass every further attempt is a repeat of a memorised
item, which inflates the very signal mastery is supposed to certify.)

### 4.4 Course-blind sampling at Grades 11–12

`Placement.tsx` builds its topic list as `topicsForGrade(grade, ["mathematics"])` — all courses
in that grade pooled. At G12 that pools MHF4U + MDM4U + MCV4U (12 topics); the unit-spread
sampler will happily pair, say, a data-collection topic with a vectors topic for a student whose
path is MHF4U-only, and report a single "mathematics" readiness. Acceptable as a coarse
subject-level check today; **it gets worse, not better, if Phase-2 courses are added without
course scoping** (G12 would pool 5 courses). The assessment spec therefore carries one dependency
for the implementer (§6.9): placement topic sampling should be scoped by course node (the
`MathPathway.tsx` route structure already defines the course groupings) before or alongside bank
expansion. This document changes no code; it flags the requirement so the expanded bank is not
sampled across courses it was never meant to mix.

---

## 5. Flagged existing items

Severity key: **Fix** = rewrite/relabel before expansion builds on it · **Watch** = acceptable now,
apply the stated rule to its expansion siblings · **Info** = verified non-issue worth recording.
No item has a wrong keyed answer; no MCQ is confirmed multi-correct. Item ids are exact.

### 5.1 Wording / cueing (Fix or Watch)

| Item id | Issue | Action |
|---|---|---|
| q-g12-math-polynomial-rational-3 | Stem reads "Root multiplicity: (x−2)³(x+1) expanded degree? Give degree." — mentions multiplicity and "expanded" but asks only for degree (key 4 is correct). Garbled stem. | Fix stem to ask one thing ("What is the degree of (x−2)³(x+1)?") |
| q-g8-math-data-probability-3 | "A graph bar chart doubles the height jump by starting the axis at 90 instead of 0." No bar values are given; "doubles the height jump" is undefined. Concept (truncated axis) is right, scenario is not shown. | Fix: give two bar values in text, then ask what the axis does to the comparison |
| q-g12-math-rates-change-3 | Stem contains "(use 2x)" — the method is given away in the prompt, deflating the d3 label to substitution. | Fix: remove scaffold from stem; keep in explanation |
| q-g9-math-data-1 | Distractors are implausible ("Stop forever without checking", "Collect unrelated data only"); correct option wins by elimination/test-wiseness, not modelling knowledge. "Next step is usually…" is also vague. | Fix distractors to plausible modelling steps (e.g. compare prediction to new data but ignore mismatch) |
| q-mdm4u-data-analysis-3 | Stem asks "which **centre** is most resistant?" but options include Range and Standard deviation (spread measures, not centres). Key (Median) is correct. | Watch: align stem noun with option category in new items |
| q-g9-math-data-2, q-g11-math-trig-identities-2, q-g12-math-rates-change-2 | Correct option is uniquely the longest/most qualified in 12 of 54 MCQs bank-wide (22%); concentrated in conceptual items where correct options carry hedges. | Watch: balance option length in new items; explanation quality in these three is otherwise exemplary |
| q-g7-math-rational-numbers-1 | d1 item discriminates 0.7 vs 2/3 (≈0.667) vs 65% — fine mathematically, generous as "difficulty 1". | Watch: treat close-value comparison as d2 in future items |

### 5.2 Difficulty mislabels and inversions (Fix — recalibrate or rewrite)

| Item id | Labelled | Reality |
|---|---|---|
| q-g12-math-trig-equations-3 | d3 | Recall sin(π/6) = 0.5 — easier than its own topic's d2 (two interval solutions). Inverted pair. |
| q-g12-math-exponential-log-trig-3 | d3 | Read amplitude coefficient (5 sin 2x → 5). Same demand as its d2 (sin π/2). Flat, not harder. |
| q-g7-math-data-probability-3 | d3 | Median of 5 numbers = sort-and-pick-middle; a d1/d2 procedure. |
| q-g8-math-integer-number-sense-3 | d3 | "Closest to zero" among −1, −5, 3, −9 = smallest absolute value; trivial beside its d2 sign-rule item. |
| q-g11-math-trig-identities-3 | d3 | Cosine law with included angle 90° degenerates to a 3-4-5 Pythagoras item already mastered in G8/G9. Right content, wrong grade-band claim. |
| q-g10-math-linear-systems-1 | d1 | Solving a 2×2 system by equating expressions is a two-step procedure; d1 understates it and breaks the easy Item-B branch if this topic is topicB. |
| q-g10-math-linear-systems-3 | d3 (in *systems* topic) | Distance formula item — analytic-geometry outcome, and another 3-4-5. Topic placement, not maths, is the issue. |
| q-g12-math-polynomial-rational-1 / -3 | d1 / d3 | Both are "state the degree" (highest exponent; sum of factor exponents). The topic's d3 does not exceed its d1 in demand. |

Root cause is §3.2: difficulty was assigned by id suffix. Recalibration rule for expansion is in
§6.2; these eight are the priority relabel/rewrite list because placement weights consume the
labels directly.

### 5.3 Calculator-dependent numeric items (Watch — apply §6.8 rule to siblings)

q-g9-math-geometry-measurement-3 (sin 60° not supplied), q-g10-math-trigonometry-2 (sin 60°),
q-g10-math-trigonometry-3 (arctan 3/4). All three are rescuable by the existing precedent in
q-g8-math-geometry-measurement-3 ("Using π ≈ 3.14…"): supply the needed value in the stem or
convert to spaced-option MCQ. In placement there is no calculator and tolerance is under 0.01,
softened only by their "nearest whole number" instructions.

### 5.4 Duplicates and same-grade repeats (Fix numbers, keep constructs)

| Pair | Issue |
|---|---|
| q-math-geometry-pythagoras-2 (G8 legacy) ↔ q-g9-math-geometry-measurement-1 (G9) | Identical prompt numbers (legs 6, 8 → 10). Change one set of numbers. |
| q-g12-math-rates-change-1 ↔ q-mcv4u-rates-3 | Same grade, same skill, same numbers: average rate 1→9 over x = 1→3 vs average rate of x² on [1, 3] (both key 4). A student in both MHF4U and MCV4U meets it twice. Vary one. |
| q-g12-math-exponential-log-trig-2/-3 ↔ q-g12-math-trig-equations-1/-3 | Unit-circle recall (sin π/2, cos 0, sin π/6) fills 4 of the 6 items across two G12 topics whose titles promise equations and modelling. Replace with equation-solving/modelling items (Archetypes 7–9). |

### 5.5 Verified non-issues (recorded so expansion does not "fix" them)

- No mathematically multi-correct MCQ found: every distractor set was checked option by option
  (including near-misses q-g9-math-algebraic-manipulation-2 factoring options and
  q-g11-math-trig-identities-2 sine-law conditions — in each case exactly one option is correct).
- No numeric answer requires fraction/symbol parsing; no MCQ lacks its key in options; no
  duplicate options; Canadian spelling consistent (§3.7).
- q-mdm4u-probability-2 (key 67, "nearest whole percent") is defensible *because* the stem
  instructs rounding — recorded as the template for rounding items, with the §3.6 tolerance
  caveat for placement.

---

## 6. Expansion spec (buildable)

### 6.1 Target pool size per topic: 5 (not 3, not 4)

- **Keep 3? No.** Mastery at ≥80% then requires a perfect first pass (3/3), every retake is a
  memorised repeat, and placement has exactly one item in every adaptive branch (§4.3).
- **Raise to 4? No — false economy.** 3/4 = 75% still fails the ≥80% mastery rule; a student
  must still be perfect on first pass. Four items buys one extra parallel form and nothing else
  mechanically.
- **Raise to 5 — yes, the normative target for every topic.** 4/5 = 80% meets
  `computeMasteredTopics` with one error allowed; `masteryScore`'s <3-attempt cap at 69 is
  cleared inside a single topic quiz; placement Item A (d2) and easy-branch Item B (d1) each gain
  a second parallel item per topic.
- **Exam uplift to 6 (optional stretch, §6.5):** for the 16 Exam-level topics (all G11–MCR3U and
  G12 MHF4U/MDM4U/MCV4U topics, `level: "Exam"`), add one further d3 application item so the
  hard adaptive branch also has depth 2. Adopt only if authoring capacity allows; Target A below
  is complete and self-consistent without it.

### 6.2 Difficulty mix target: 40 / 40 / 20, assigned by rubric — never by slot

Per 5-item topic: **d1 ×2, d2 ×2, d3 ×1**. Bank-wide and per-grade this yields exactly
40% / 40% / 20% at Target A (table in §6.4). Definitions (author against these, then label):

- **d1 — single-step recall/procedure:** one familiar operation or definition, numbers chosen for
  hand calculation (e.g. evaluate f(5), state the ratio, one-step equation).
- **d2 — two-step or familiar application:** two operations, a procedure plus one interpretation
  (substitute-then-solve, choose the correct formula then compute, read a value from a text table).
- **d3 — multi-step modelling/transfer:** scenario translation, ≥2 decisions (operation choice +
  rounding/unit/percent), error-spotting, or a second representation change (words → equation →
  value). Length of computation alone never qualifies an item as d3.

Ids continue sequentially per topic (`…-4`, `…-5`, …) **regardless of difficulty** — the current
suffix-equals-difficulty coincidence (108/108) must not be extended. No application code parses
the suffix (verified by search of `src/`), so sequential ids are safe.

### 6.3 Type balance rule per topic

Every topic: **at least 2 MCQ and at least 2 numeric**; the 5th item's type follows the strand —
computation-heavy strands (Number, Algebra manipulation, Functions, Rates, Vectors) lean numeric;
interpretation-heavy strands (Data, Probability reasoning, Geometry properties, Identities) lean
MCQ. No topic may be single-type after expansion (fixes the three monocultures in §3.2).
Fraction/probability results that are not plain decimals are authored as MCQ (current bank
discipline, §3.6).

### 6.4 Per-grade expansion table — Target A (existing 36 topics, 3 → 5 each)

Counts are cumulative bank totals per grade. "+Δ" is items to author.

| Grade | Topics | Questions now → **target A** (+Δ) | MCQ now → target | Numeric now → target | d1 now → target | d2 now → target | d3 now → target |
|---|---:|---:|---:|---:|---:|---:|---:|
| 7 | 5 | 15 → **25** (+10) | 9 → 12 | 6 → 13 | 5 → 10 | 5 → 10 | 5 → 5 |
| 8 | 7 | 21 → **35** (+14) | 12 → 16 | 9 → 19 | 7 → 14 | 7 → 14 | 7 → 7 |
| 9 | 4 | 12 → **20** (+8) | 9 → 10 | 3 → 10 | 4 → 8 | 4 → 8 | 4 → 4 |
| 10 | 4 | 12 → **20** (+8) | 5 → 9 | 7 → 11 | 4 → 8 | 4 → 8 | 4 → 4 |
| 11 | 4 | 12 → **20** (+8) | 4 → 9 | 8 → 11 | 4 → 8 | 4 → 8 | 4 → 4 |
| 12 | 12 | 36 → **60** (+24) | 15 → 29 | 21 → 31 | 12 → 24 | 12 → 24 | 12 → 12 |
| **Total** | **36** | **108 → 180 (+72)** | **54 → 85** | **54 → 95** | **36 → 72** | **36 → 72** | **36 → 36** |

Reading the table: the two new slots per topic are one additional d1 (parallel form) and one
additional d2 (application/interpretation — the slot that currently does not exist and that
carries the uncovered outcomes in §3.4). The existing d3 slot is *retained but recalibrated*
against the §6.2 rubric (priority rewrites in §5.2). Type targets implement §6.3 per grade:
numeric-lean extras in G7–G8 Number/Algebra and G10–G12 computation courses; MCQ-lean extras in
Data/Probability strands; G12's 29/31 split reflects MDM4U leaning MCQ against MHF4U/MCV4U
leaning numeric. Bank-wide 85 MCQ / 95 numeric (47%/53%) is intentional — production items are
the scarcer skill signal today (G9 algebra is the extreme case).

Per-topic authoring allocation (2 new items each) — assign explicitly so expansion closes
§3.4 gaps instead of adding more of the same:

| New slot | Difficulty | Required character | Gap it closes |
|---|---|---|---|
| +1 | d1 | Parallel form of an existing d1/d2 skill with fresh numbers (placement depth) | Retake memorisation (§4.2) |
| +1 | d2 | **Applied/interpretive item mapped to an uncovered outcome** in that topic's `outcomes[]`: scenario word problem, text-table reading, or—where the strand allows—error-spotting MCQ | §3.3 word-problem scarcity; §3.4 zero-item outcomes |

Plus, bank-wide quotas inside those 72 new items: ≥1 scenario word problem per topic (36),
≥12 error-spotting MCQs across G8–G12 algebra/functions/topics (§6.7 A2), ≥10 estimation/
reasonableness MCQs in G7–G9 (§6.7 A3), and a Canadian-context money item in every grade
(§6.7 A1 family).

### 6.5 Exam uplift — Target B (optional stretch, +16 items)

For the 16 `level: "Exam"` topics (G11 MCR3U ×4; G12 MHF4U ×4, MDM4U ×4, MCV4U ×4), add one
further **d3 multi-step application** item (Archetype 7/8/9/10 pattern as strand-appropriate):
6 per topic, difficulty profile 2/2/2 for those topics. If adopted: G11 20 → 24 questions
(d3 4 → 8), G12 60 → 72 (d3 12 → 24); Target A remains the committed baseline and its clean
40/40/20 claim applies to Target A only — Target B deliberately enriches d3 where placement's
hard branch and exam readiness need depth. Do not adopt Target B by relabelling existing items.

### 6.6 Phase 2 — new topics to complete the pathway (+115 items, 23 topics)

Target A expands questions inside existing topics. Completing the *pathway* also needs topics
where none exist. All new topics follow the same rule (5 questions: 2/2/1, min 2 MCQ + 2 numeric,
type lean numeric for applied money/measurement as tabled). Course codes below are exactly the
nodes already routed in `MathPathway.tsx`; new topics light those nodes up automatically because
`courseMatches` matches `topic.course` code prefixes — **author `course` strings beginning
"MFM2D - ", "MBF3C - ", etc.** (the node silently stays "coming" otherwise). Suggested titles are
indicative: the implementer maps each topic to current Ontario expectations and writes
`outcomes[]` accordingly; counts do not depend on the titles.

| Addition | Grade | New topics (indicative titles) | Questions (MCQ/num) | Difficulty (d1/d2/d3) |
|---|---|---|---|---|
| Financial Literacy topic | 7 | Money, Purchases & Simple Budgets | 5 (2/3) | 2/2/1 |
| Financial Literacy topic | 8 | Money Management & Percent Applications | 5 (2/3) | 2/2/1 |
| Personal-finance topic in MTH1W | 9 | Financial Literacy: Rates, Fees & Consumer Maths | 5 (2/3) | 2/2/1 |
| MFM2D (applied G10) | 10 | Measurement & Trigonometry · Quadratic Relations in Context · Linear Systems & Modelling · Data & Personal Finance | 20 (8/12) | 8/8/4 |
| MBF3C (college/work G11) | 11 | Geometry & Trigonometry · Exponential Growth · Data Management · Personal Finance | 20 (8/12) | 8/8/4 |
| MCF3M (G11 college/university) | 11 | Quadratic & Exponential Functions · Trigonometric Functions · Personal Finance & Annuities · Problem-Solving Models | 20 (8/12) | 8/8/4 |
| MAP4C (college G12) | 12 | Statistics for Decision-Making · Geometry & Trigonometry · Exponential Growth & Finance · Modelling Problems | 20 (8/12) | 8/8/4 |
| MEL4E (workplace G12) | 12 | Money & Workplace Calculations · Measurement & Estimation on the Job · Data, Diagrams & Schedules · Everyday Problem-Solving | 20 (8/12) | 8/8/4 |
| **Phase 2 total** | | **23 topics** | **115 (46/69)** | **46/46/23** |

Notes: (i) `MathPathway.tsx` labels MCF3M with fallback name "Financial Mathematics" — when
authoring MCF3M topics, the displayed course name comes from your `course` string, so use the
current Ontario course title there and confirm the label at build time. Course-code discrepancy
to reconcile at build time: the routed node in current `MathPathway.tsx` is coded MFM2D, while
the pathway research blueprint (MATH-RESEARCH.md via MATH-PATHWAY.md) corrects Grade 10 Applied
to **MFM2P** and flags missing MEL3E/MCT4C nodes. This spec's table follows the codes as routed
in today's code so topics would light up current nodes; if the corrected codes are adopted,
update the node specs and the `course` strings together — never one without the other, or
`courseMatches` will silently miss. (ii) MEL3E (G11
workplace) is not a routed node; this spec adds only routed nodes — adding MEL3E is a pathway
decision for the product owner, not an assessment assumption. (iii) Each new Topic also needs the
existing non-question fields (`blurb`, `definition`, `eli5`, `steps`, `example`, 2 seed cards,
prereqs) — question authoring alone does not create a topic.

**Full-pathway end state (Target A + Phase 2): 59 topics, 295 questions**
(131 MCQ / 164 numeric; 118 d1 / 118 d2 / 59 d3 = 40/40/20), by grade:
G7 30 · G8 40 · G9 25 · G10 40 · G11 60 · G12 100. With Target B: 311 questions.

### 6.7 Ten archetypes for the new items (stem pattern + why)

All archetypes are buildable under the current `Question` type (§6.8). "Stem pattern" gives the
template with sample numbers in brackets; distractors must be documented misconceptions.

| # | Archetype (grades/topics) | Stem pattern | Type / diff | Gap filled |
|---|---|---|---|---|
| A1 | Two-step money / percent word problem (G7–G9 finance + Number; applied courses) | "A jacket costs [80] dollars. It is discounted by [20]%, then a [13]% tax applies to the sale price. What is the total, in dollars, to the nearest cent?" Numeric key 76.80-style plain decimal; numbers hand-doable. | numeric / d3 | Financial-literacy strand is empty (§3.5); percent items today are one-step ("25% of 80"). Tax rate is *given in stem* — no civics knowledge assumed. Novice trap: applying tax before discount. |
| A2 | Error-spotting algebra (G8 linear relations, G9 algebraic manipulation, G10 systems) | "A student solves [2(x+3) = 14] as shown: Step 1 … Step 2 [2x+3 = 14] … Which step first contains an error?" Options are the steps; key is the faulty expansion step. | mcq / d2–d3 | Zero error items in bank (§3.3). Converts G9's all-recognition strand into diagnostic evidence about the exact misconception (distributing to one term). |
| A3 | Estimation / reasonableness (G7 rational, G8 number, G9 number sense) | "Which is closest to [49 × 21]?" Options spaced ≈4× apart ([100], [500], [1000], [2500]-family). Must be MCQ: numeric grading has no range tolerance (§3.6). | mcq / d1–d2 | Zero estimation items; bank currently rewards exact computation only. Benchmark-fluency outcome ("judge reasonableness") sits unassessed in G7/G9 outcomes. |
| A4 | Text-table pattern & rate (G7 algebra patterns, G8 linear relations, G9 data modelling) | "A pattern gives: when n = 1, value 5; n = 2, value 9; n = 3, value 13. What is the value when n = [10]?" (comma-list encoding — no table widget needed.) Variant: ask the rate of change per step. | numeric / d2 | Tables/graphs outcomes (§3.4) with zero items; works within text-only prompts. |
| A5 | Surface area with unit conversion (G8 geometry; MFM2D/MBF3C measurement) | "A closed cylinder has radius [3] cm and height [10] cm. Using π ≈ 3.14, find its surface area in square centimetres. Give the number only." (2πr² + 2πrh; stem supplies π — the q-g8-…-3 precedent.) | numeric / d3 | Surface-area outcome has 0 items (§3.4); two-formula-plus-π multi-step the strand currently lacks. Answers must stay plain decimals. |
| A6 | Similarity / proportion in context (G9 geometry, G10 analytic) | "A [1.8] m signpost casts a [2.4] m shadow. At the same time a tree casts a [12] m shadow. How tall is the tree, in metres?" | numeric / d2 | Similarity outcome zero items (§3.4). One proportion step, scenario translation is the assessed skill; hand-doable numbers. |
| A7 | Quadratic vertex / maximum in context (G10 quadratic relations; MBF3C/MAP4C modelling) | "Revenue from selling x items is R(x) = [−2x² + 80x] dollars. How many items maximise revenue?" Key = vertex x [20]; companion variant asks the maximum value. | numeric / d3 | "Applied maximum/minimum" outcome zero items (§3.4); vertex formula with clean numbers, calculator-free. |
| A8 | Genuine sine-law calculation (G11 trig; MBF3C/MAP4C trig) | "In triangle ABC, angle A = [40°], side a = [12] cm, side b = [9] cm. To the nearest degree, angle B is about…" as MCQ with options built from the four classic wrong ratios; or supply needed sine values in stem for a numeric nearest-degree variant. | mcq / d2–d3 | Sine law today assessed only as "when is it useful" (§3.4). Spaced MCQ options keep it placement-fair without a calculator (§3.6 rule). |
| A9 | Exponential decay/growth modelling (G11 exp-log; MBF3C/MAP4C/MEL4E finance) | "A car bought for [24,000] dollars loses [10]% of its value each year. What is it worth after [3] years, to the nearest dollar?" (24000 × 0.9³; repeated-multiplication feasible, rounding instructed.) | numeric / d3 | "Model growth and decay" outcome zero contextual items — the current item is the bare expression 100(1.05)². Canadian consumer context; percent-decay is the transfer step. |
| A10 | Two-variable data inference from values in text (G9 data; MDM4U data analysis/distributions) | Gives 5–6 (x, y) pairs as comma list, then: "Which statement is best supported?" Options contrast correlation direction, causation claim, and extrapolation beyond the data range. Companion MDM variant: conditional probability without replacement ("2 red drawn in succession, both red?") as MCQ with tree-error distractors. | mcq / d3 | Correlation-vs-causation and cautious-inference outcomes zero items (§3.4); extends the bank's best item type (q-mdm4u-probability-2) to dependent events and inference. |

### 6.8 Authoring rules for every new item (acceptance checklist)

1. **Schema-safe keys.** Numeric `answer` must match a plain decimal/integer pattern
   (`^-?\d+(\.\d+)?$`, commas acceptable only if the grader strips them — prefer no commas) so
   `Number(answer)` is finite in both Quiz and Placement. Never key fractions, symbols, or units
   numerically — use MCQ. MCQ `options` must contain exactly 4 unique strings including the exact
   `answer` string (Placement compares by string equality; Quiz appends the answer only as a
   fallback, Placement does not).
2. **Calculator-free.** All arithmetic hand-doable: integer triples/special values, or the needed
   approximation printed in the stem ("Using π ≈ 3.14…", "sin 60° ≈ 0.87"), or spaced MCQ options.
   No arctan/log-solve numerics without supplied values. Placement has no calculator.
3. **Rounding discipline.** If the exact value is not the key, the stem must instruct the rounding
   ("to the nearest whole number/percent/dollar", "Give the number only") — placement tolerance
   is under 0.01 absolute (§3.6).
4. **Difficulty by rubric (§6.2), recorded at authoring time** — not by id suffix, not by position.
   After authoring, verify each topic has 2/2/1 (Target A) and that no d3 is easier than its
   topic's d2 under the rubric (the §5.2 inversions are the anti-pattern).
5. **Outcome mapping.** Each new item names the `outcomes[]` entry it assesses; across a topic's
   5 items every outcome gets ≥1 item, with the applied/interpretive outcome guaranteed one
   (closes §3.4 systematically rather than anecdotally).
6. **Explanations that teach the distractor.** Follow the three exemplar items (§3.8): state the
   worked solution *and* why the most tempting wrong path fails. Target roughly 1–3 sentences;
   Quiz displays it after answering.
7. **Distractor quality.** Every MCQ distractor encodes a documented misconception (sign error,
   inverted ratio, wrong denominator, premature rounding, adding instead of multiplying
   probabilities…). No joke/implausible options (anti-pattern: q-g9-math-data-1). Balance option
   lengths so the key is not uniquely longest.
8. **Canadian context, knowledge-free stems.** Dollars, kilometres/metres, and given rates/fares
   stated inside the stem; Canadian spelling (centre/metre/kilometre). Contexts may be local
   (transit fare given, equipment hire, team travel) but the answer must never depend on
   remembering a real-world price, rate, or place.
9. **Text-only visuals.** Graphs/tables/diagrams are encoded as labelled comma-lists in the prompt
   ("when x = 0, y = 5; when x = 1, y = 7; …") — do not rely on newline alignment, which HTML
   rendering collapses. If the implementer later adds a visual/tolerance field to `Question`,
   Archetypes A4/A10 upgrade to real displays without changing stems' maths.
10. **Numbers fresh, skills spiralled.** Reuse constructs across grades deliberately (Pythagoras
    G8 → G9 → G10 distance) but never reuse identical numbers a student has already answered
    (§5.4). Check new items against Appendix B duplicates before committing.

### 6.9 Mechanical updates the implementer must make (not done by this spec)

- `src/data/ontario.test.ts` asserts **exactly 3 questions per authored entry**
  (`expect(e.questions, e.topic.id).toHaveLength(3)`, line 60) and entry counts 72+72+16.
  Target A breaks that assertion by design: update to the new invariant (5 per authored topic;
  6 only for Exam-uplift topics if Target B is adopted) in the same change that adds items.
  (`lib.test.ts` asserts *at least* 3 per topic and will keep passing.)
- **Conflicting peer spec to reconcile (explicit flag):** the pathway build contract
  (Aisha Bello, MATH-PATHWAY.md §3) specs the 31 *new* topics at exactly 3 questions/topic
  (d1/d2/d3, ids `q-{topicId}-1/2/3`, at least 1 numeric), matching the current test invariant,
  for authors June Park (G7-9) and Felix Moreau (G10-12). This assessment spec proposes 5/topic
  (§6.1 mechanics: at 3/topic mastery needs a perfect 3/3 first pass; at 4/topic still 4/4).
  **The CEO must pick one number before authors start** — the two specs cannot both be followed
  for new topics. If 3/topic stands for Phase 2, Target A's 5/topic for existing topics still
  applies in this spec and the test update above is scoped accordingly.
- `placement.test.ts`'s real-bank plan test (exact d2 Item A, exact d3 hard-path Item B for every
  grade) should keep passing at 2/2/1 — extend it to assert exact-band availability for **every**
  topic, not only the seeded sample, so future topics cannot silently force fallback difficulty.
- **Course-scoped placement sampling** (§4.4): scope `buildPlacementPlan` inputs by course node
  for Grades 10–12 before Phase-2 topics land, or G11/G12 placement will sample across courses.
- New applied-course topics must use `course` strings starting with the routed codes
  (`MFM2D - …`, `MBF3C - …`, `MCF3M - …`, `MAP4C - …`, `MEL4E - …`) or `MathPathway.tsx` nodes
  will not pick them up (§6.6).
- No code parses the question-id suffix; sequential ids (§6.2) need no code change. Quiz topic
  sessions (`SESSION_LENGTH = 8`) will draw 5 of 5 for a topic quiz at Target A — intended.

### 6.10 Verification protocol for the expansion build

Re-run the §2 inventory after authoring and require: (1) per-grade/topic/type/difficulty counts
match §6.4 (and §6.6 per phase); (2) per topic ≥1 item per difficulty band (Target A: exactly
2/2/1), ≥2 MCQ and ≥2 numeric, ≤1 scenario item counted missing per topic vs quota in §6.4;
(3) all MCQ: 4 unique options, key ∈ options; all numeric keys match the plain-decimal pattern;
(4) suffix-vs-difficulty correlation broken (ids sequential, difficulties rubric-assigned);
(5) seeded placement simulation per grade: Item A exact d2 and Item B exact d1/d3 exist for every
topic; (6) mastery attainability spot-check: 4/5 on a fresh topic quiz registers the topic in
`computeMasteredTopics`; (7) manual answer re-derivation of every new item by a second reader
(the standard this audit applied to the current 108, which scored zero wrong keys).

---

## 7. Risks and open decisions

1. **Course-scoped placement (§4.4)** — product/engineering decision; assessment recommends
   scoping before Phase 2. Without it, expansion dilutes G12 placement validity.
2. **Tolerance/visual fields in `Question`** — estimation and graph-reading items are fully
   specifiable today as spaced MCQ / text-lists (§6.7), but a future `tolerance` or display field
   would let numeric estimation and true graph items exist. Out of scope for a data-only expansion;
   flagged so the type is not treated as frozen by accident.
3. **Legacy topic fate (§3.5)** — keep legacy topics as deliberate spiral reinforcement (fix only
   the identical-numbers duplicate, §5.4) or merge them into junior topics and give the freed
   G7/G8 slots to Financial Literacy? Assessment recommendation: keep, fix numbers, add finance
   topics alongside; merging is a curriculum-structure decision that affects prereqs and lessons,
   not just questions.
4. **MCF3M display name (§6.6 note i)** — confirm current Ontario course title when authoring
   `course` strings; the routed fallback label in `MathPathway.tsx` should not be copied blindly
   into data.
5. **Authoring capacity** — Target A is +72 items; Phase 2 is +115 items *plus* 23 new topics'
   lesson/card content. Sequencing recommendation: Target A G9–G10 first (placement validity and
   the all-MCQ G9 algebra strand), then G11–G12 exam topics + Target B, then Phase 2 courses in
   routed order (MFM2D → MBF3C/MAP4C → MCF3M/MEL4E), finance topics alongside G7–G8.

---

## Appendix A — Per-topic inventory (36 topics, 108 questions)

Pattern for every topic: 3 questions, one per difficulty band, difficulty = id suffix (§3.2).
Course codes shortened; "MCQ/Num" is the current split.

| Topic id | G | Course | Unit | MCQ/Num | d1/d2/d3 |
|---|---|---|---|---|---|
| math-fractions-ratios-percentages (legacy) | 7 | Grade 7 Math | Number Sense | 1/2 | 1/1/1 |
| g7-math-rational-numbers | 7 | Grade 7 Math | Number Sense | 2/1 | 1/1/1 |
| g7-math-algebra-patterns | 7 | Grade 7 Math | Algebra | 2/1 | 1/1/1 |
| g7-math-geometry-measurement | 7 | Grade 7 Math | Geometry & Measurement | 2/1 | 1/1/1 |
| g7-math-data-probability | 7 | Grade 7 Math | Data | 2/1 | 1/1/1 |
| math-algebra-foundations (legacy) | 8 | Grade 8 Math | Algebra | 1/2 | 1/1/1 |
| math-linear-functions-graphs (legacy) | 8 | Grade 8 Math | Algebra | 1/2 | 1/1/1 |
| math-geometry-pythagoras (legacy) | 8 | Grade 8 Math | Geometry & Measurement | 1/2 | 1/1/1 |
| g8-math-integer-number-sense | 8 | Grade 8 Math | Number Sense | 2/1 | 1/1/1 |
| g8-math-linear-relations | 8 | Grade 8 Math | Algebra | 2/1 | 1/1/1 |
| g8-math-geometry-measurement | 8 | Grade 8 Math | Geometry & Measurement | 2/1 | 1/1/1 |
| g8-math-data-probability | 8 | Grade 8 Math | Data | 3/0 | 1/1/1 |
| g9-math-number-sense | 9 | MTH1W | Number Sense & Algebra | 2/1 | 1/1/1 |
| g9-math-algebraic-manipulation | 9 | MTH1W | Number Sense & Algebra | 3/0 | 1/1/1 |
| g9-math-geometry-measurement | 9 | MTH1W | Geometry & Measurement | 2/1 | 1/1/1 |
| g9-math-data | 9 | MTH1W | Data | 2/1 | 1/1/1 |
| g10-math-linear-systems | 10 | MPM2D | Linear Systems | 1/2 | 1/1/1 |
| g10-math-trigonometry | 10 | MPM2D | Trigonometry | 1/2 | 1/1/1 |
| g10-math-quadratic-relations | 10 | MPM2D | Quadratic Relations | 1/2 | 1/1/1 |
| g10-math-geometric-properties | 10 | MPM2D | Analytic Geometry & Geometry | 2/1 | 1/1/1 |
| g11-math-functions | 11 | MCR3U | Functions | 1/2 | 1/1/1 |
| g11-math-trig-identities | 11 | MCR3U | Trigonometry | 2/1 | 1/1/1 |
| g11-math-exponential-log | 11 | MCR3U | Exponential & Logarithmic Functions | 1/2 | 1/1/1 |
| g11-math-discrete-finance | 11 | MCR3U | Discrete Mathematics | 0/3 | 1/1/1 |
| g12-math-polynomial-rational | 12 | MHF4U | Polynomial & Rational Functions | 1/2 | 1/1/1 |
| g12-math-exponential-log-trig | 12 | MHF4U | Exponential, Logarithmic & Trigonometric Functions | 1/2 | 1/1/1 |
| g12-math-trig-equations | 12 | MHF4U | Trigonometry | 1/2 | 1/1/1 |
| g12-math-rates-change | 12 | MHF4U | Rates of Change | 1/2 | 1/1/1 |
| mdm4u-data-collection | 12 | MDM4U | Data Collection | 2/1 | 1/1/1 |
| mdm4u-probability | 12 | MDM4U | Probability | 2/1 | 1/1/1 |
| mdm4u-distributions | 12 | MDM4U | Probability Distributions | 1/2 | 1/1/1 |
| mdm4u-data-analysis | 12 | MDM4U | Data Analysis | 2/1 | 1/1/1 |
| mcv4u-rates | 12 | MCV4U | Rates of Change | 1/2 | 1/1/1 |
| mcv4u-applications | 12 | MCV4U | Rates of Change | 1/2 | 1/1/1 |
| mcv4u-vectors | 12 | MCV4U | Geometry & Algebra of Vectors | 1/2 | 1/1/1 |
| mcv4u-vector-applications | 12 | MCV4U | Geometry & Algebra of Vectors | 1/2 | 1/1/1 |

## Appendix B — Manual coding lists (§3.3)

**Scenario/word-problem items (19)** — prompt embeds an actor/object/process/survey with
quantities to interpret: q-math-fractions-ratios-percentages-3, q-g7-math-algebra-patterns-3,
q-g7-math-data-probability-2, q-g8-math-data-probability-1, q-g8-math-data-probability-2,
q-g8-math-data-probability-3, q-g9-math-geometry-measurement-3, q-g9-math-data-2,
q-g9-math-data-3, q-g10-math-trigonometry-2, q-g10-math-geometric-properties-3,
q-g11-math-discrete-finance-3, q-mdm4u-data-collection-2, q-mdm4u-data-collection-3,
q-mdm4u-probability-1, q-mdm4u-probability-2, q-mdm4u-distributions-2,
q-mcv4u-vector-applications-1, q-mcv4u-vector-applications-3.
All other 89 items are symbolic exercises or single-formula geometry with dimensions and no scenario.

**Multi-step modelling calculations (8)** — subset of the above requiring scenario translation,
≥2 operations, and a rounding/unit/percent decision: q-math-fractions-ratios-percentages-3,
q-g9-math-geometry-measurement-3, q-g10-math-trigonometry-2, q-g10-math-geometric-properties-3,
q-g11-math-discrete-finance-3, q-mdm4u-data-collection-3, q-mdm4u-probability-2,
q-mcv4u-vector-applications-3.

## Appendix C — Sources checked

Data: `src/data/curriculum.ts` (incl. `LEGACY_GRADE_META`), `ontario-junior.ts`,
`ontario-senior.ts`, `ontario-pathways.ts`. Types/consumers: `src/types.ts`,
`src/lib/placement.ts`, `src/lib/placement.test.ts`, `src/features/Placement.tsx`,
`src/features/Quiz.tsx`, `src/lib/insights.ts`, `src/lib/stats.ts`, `src/features/MathPathway.tsx`,
`src/data/ontario.test.ts`, `src/lib/lib.test.ts` (invariant assertions cited in §6.9).
All counts in §1/§3/§6.4 were recomputed from the parsed inventory and cross-checked against
per-file grep counts (12/36/36/24) before writing.
