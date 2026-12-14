# Studium — EVERY-QUESTION program (Lead Manager: CEO orchestrator)

**Program goal:** interactive, visual learning for **every** mathematics question,
with a truly **personalised** study plan/course per student — built by a hired
subagent team ("employees"), CEO-integrated per wave.

Baseline (verified by CEO before hiring): 67 math topics · 58 wired to 18
interactive widgets in Lesson · 9 Static topics with NO Explore section
(`VISUAL-MATH.md` §1/§211-215 specified static diagrams; never built) · Quiz is
text-only (`features/Quiz.tsx`) · Planner ignores goal/confidence/days-per-week
(`lib/plan.ts` legacy rhythm) · 370 tests green, tsc clean baseline expected.

## Pinned contracts (no reinterpretation — deviations need CEO sign-off)

### C1. Question visuals (Aria Novak)
- NEW `src/lib/question-visual.ts`:
  `resolveQuestionVisual(q: Pick<Question,"topicId">): WidgetKey | null`
  = `widgetForTopic(q.topicId)` (import from `./widget-map`). No data authoring:
  every math question inherits its topic's visual automatically.
- NEW `src/features/QuestionVisual.tsx`: props
  `{ question: Question; topicId?: string }`. Renders the topic widget (switch
  mirroring `Lesson.tsx` `ExploreWidget`, incl. the 5 static keys in C2) inside a
  collapsible "Visualize first" panel, keyed by `question.id` so state resets per
  question. Widget `onComplete` shows a local "explored ✓" badge only — it must
  NOT answer the question, affect scoring, XP, or latency. Non-math / unknown
  topic → render null.
- `Quiz.tsx`: render `<QuestionVisual>` above the options/numeric input while
  playing (before answering). **`Placement.tsx` is NOT touched** — diagnostics
  stay uncontaminated.
- Static component imports (Ben's file, pinned names):
  `CodeTraceDiagram, ModellingCycleDiagram, OrthographicViewsDiagram,
  DerivativeTreeDiagram, SamplingDiagram` from `./widgets/StaticDiagrams`,
  each `({ onComplete, topicId }: { onComplete?: () => void; topicId?: string })`.
- Tests `src/lib/question-visual.test.ts`: resolver returns the widget-map key
  for math topics, null for non-math/unknown; EVERY question in `QUESTIONS`
  whose topic is mathematics resolves non-null after Ben lands (assert against
  `WIDGET_TOPICS` keys ∪ static-9).

### C2. The missing 9 visuals (Ben Osei) — honest visuals, not fake drag
New `WidgetKey`s (extend union in `widget-map.ts`):
`static-code-trace` · `static-modelling-cycle` · `static-views` ·
`static-derivative-tree` · `static-sampling`
Topic assignments:
- `static-code-trace`: `g7-math-coding-patterns`, `g8-math-coding-data`,
  `g9-math-coding-algebra` — code → step-through trace table → output (stepper).
- `static-modelling-cycle`: `g7-math-modelling-cycle`, `g9-math-modelling-cycle`,
  `mdm4u-culminating-investigation` — clickable Ask→Collect→Model→Critique/report
  cycle with limits/critique callouts.
- `static-views`: `g8-math-views-tessellations-scale` — top/front/side
  orthographic views on a shared grid; selecting a view highlights its outlines.
- `static-derivative-tree`: `mcv4u-derivative-rules` — rule selector
  (power/sum/product/quotient/chain) showing a worked differentiation tree.
- `static-sampling`: `mdm4u-data-collection` — sampling-design choices diagram
  (random vs convenience vs stratified; bias callouts). NO chart-builder drag.
NEW `src/features/widgets/StaticDiagrams.tsx` exporting the 5 pinned components
(C1) + `src/features/widgets/static-diagrams.css`. Update `widget-map.ts`
(58 → 67 topics), `widget-map.test.ts` (static-null assertions become mapped;
counts 67), and `Lesson.tsx` ExploreWidget switch ONLY (new cases + imports).
Pedagogy binding (`VISUAL-MATH.md` §211-215) stays: steppers/selectors, no
dragging a graph where syntax/process/judgment is the objective.
All visuals keyboard-operable, `prefers-reduced-motion` respected, ≥44px targets,
aria labels on interactive controls, SVG `role="img"` + `<title>` where static.

### C3. Personal plan engine (Cleo Martins) — pure lib, NEW files only
NEW `src/lib/personal-plan.ts` (+ `personal-plan.test.ts`). Do NOT modify
`plan.ts` (legacy `buildStudyPlan` + its tests must stay green untouched).
```ts
export interface PersonalPlanInput {
  topics: Topic[];                 // caller-filtered, syllabus/prereq order
  profile: Profile;                // goal, confidence, studyDaysPerWeek,
                                   // targetDate, weakTopics, helpStyle…
  mastery?: ReadonlyMap<string, { probability: number }>;
  startDate?: string;
  makeId?: () => string;
}
export interface PersonalPlan { blocks: PlanBlock[]; notes: string[]; }
export function buildPersonalPlan(input: PersonalPlanInput): PersonalPlan
```
Binding rules (each needs a test):
1. **Study days:** `profile.studyDaysPerWeek` (default 6, clamp 1–7) study days
   per week, evenly spread from `startDate`; non-study days get NO blocks —
   except mock-eve/exam-day when a future `targetDate` is set. Sunday is only
   off when the spread says so (legacy Sunday-light is superseded here).
2. **Horizon:** future `targetDate` → days until it (cap 180); else 28 days.
   Exam day = one 10-min `test` skim; day before (≥3-day plans) = mock `test`.
3. **Daily budget:** per study-day sum ≤ `dailyGoalMinutes` and (topics
   remaining) ≥ 60% of it; every ordinary study day has ≥1 block.
4. **Goal ordering** (`profile.goal`, default `keep-up`):
   - `catch-up`: weakest (low mastery p, then low subject confidence) first
     among prereq-ready topics; fragile topics (p<0.4) get a `learn` re-teach
     block before their practice block.
   - `exam-prep`: coverage ordered weakest-first; final 2 study days before
     mock-eve are review/test only (taper).
   - `get-ahead`: unattempted topics first (syllabus order), attempted later.
   - `prerequisite`: strict prereq-depth order (depth = longest prereq chain
     within the given topic set).
   - `keep-up`: given syllabus order unchanged.
   Prereq constraint always: a topic's `learn` never precedes its in-set
   prereqs' `learn` (stable topo-respecting reorder only).
5. **Confidence:** subject confidence 1 → its learn blocks are titled
   `Learn + Explore — …` and guaranteed a practice block next study day;
   confidence 3 AND mastery p≥0.8 → no `learn`, practice/test only.
6. **weakTopics:** case-insensitive phrase match vs title/blurb/keywords/units
   pulls matched topics earlier (subject to prereq rule) + a note naming them.
7. **Mastered skip:** mastery p≥0.8 topics leave the learn queue (reviews via
   rotation/practice only), matching `plan.ts` behaviour.
8. **notes[]:** deterministic human strings, one per rule actually applied
   (goal, days/week, weak-topic matches, confidence splits, taper). Empty plan
   (no topics) → `{ blocks: [], notes: [..saying why..] }`, never throws.

### C4. Planner UI + course builder (Dario Fontana)
- `Planner.tsx` becomes course-first & personal: exact-course multi-select for
  the chosen grade (`coursesForGrade` from `lib/personalization`), goal select
  (`STUDY_GOALS`), study-days/week (1–7), minutes/day, target date, per-subject
  confidence (1/2/3 segmented), "what feels hard" text — all initialised from
  the profile. Live preview before Generate: topic count, study-day count,
  first-week day list, and `buildPersonalPlan(...).notes`.
- Generate calls `buildPersonalPlan(...)` then persists via a NEW store action
  `setPlanBlocks(blocks: PlanBlock[])` — Dario adds ONLY that additive action
  (+ its type) to `store.ts`. No other store changes.
- Keep legacy behaviour reachable: if no courses selected, fall back to
  subjects (`focusedTopicsForProfile` semantics). Existing delete/toggle/day
  rendering stays. NEW `src/features/planner-personal.css` for new controls
  (imported by Planner); reuse existing classes where possible.
- `personalization.ts`: additive exports only, if needed.

## File ownership (single-area; violations = rejected at integration)

| Employee | Owns (only these) |
|---|---|
| Aria Novak — Visual Question Engineer | `src/lib/question-visual.ts`(+test), `src/features/QuestionVisual.tsx`, `src/features/question-visual.css`, `src/features/Quiz.tsx` |
| Ben Osei — Static Visuals Engineer | `src/features/widgets/StaticDiagrams.tsx`, `src/features/widgets/static-diagrams.css`, `src/lib/widget-map.ts`, `src/lib/widget-map.test.ts`, `src/features/Lesson.tsx` |
| Cleo Martins — Personal Plan Engineer | `src/lib/personal-plan.ts`, `src/lib/personal-plan.test.ts` |
| Dario Fontana — Planner/Course UX Engineer | `src/features/Planner.tsx`, `src/features/planner-personal.css`, `src/store.ts` (additive action only), `src/lib/personalization.ts` (additive only) |
| CEO (me) | this doc, `TEAM.md`, integration, counts/docs, final QA |

Wave 2 (after CEO integration): QA hire — coverage gate test (every math
question → visual; every math topic → Explore), a11y pass, browser QA.

## Ship gate (CEO, per wave)
`npm test` green · `npx tsc -b --noEmit` (via `npm run build`) clean ·
production build · live browser QA (quiz visual renders + doesn't answer;
a static topic lesson shows its diagram; planner generates a personal plan
respecting days/week in preview). Nothing ships broken.
