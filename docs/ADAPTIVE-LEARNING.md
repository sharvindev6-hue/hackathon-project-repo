# Studium adaptive learning — the per-student learning background

Studium no longer serves every student the same questions at the same level.
Each student's answers build a **learner model** ("learning background") in
`src/lib/learner-model.ts`, and that model drives quizzes, recommendations,
study-plan reviews, and the Progress view. This doc is the spec: the math,
the constants, how each surface consumes it, and the honest limitations.

Companion docs: `MATH-ASSESSMENT.md` (what counts as evidence),
`MATH-PATHWAY.md` (topic prerequisites), `CANADA-MATH-LESSON-PLANS.md`
(the K–12 lesson catalogue the topics come from).

## 1. What is stored (per topic)

One `TopicSkillState` per attempted topic (`LearnerModelState.skills`):

| field | meaning |
|---|---|
| `theta` | ability on a logit scale; 0 = even odds on a difficulty-2 item |
| `evidence` | discounted count of observations (drives confidence) |
| `seen`, `correct` | raw counts |
| `streakCorrect`, `streakWrong` | trailing run lengths |
| `byDifficulty` | seen/correct per difficulty 1–3 |
| `lastQuestionId`, `lastSeenAt` | recency bookkeeping |
| `latencyEmaMs` | response-time EMA (α = 0.3) — fluency signal only, **never** feeds mastery |

Plus `totalAttempts` and `updatedAt` at the model level. Persisted per user
in the store (`learnerModel` in `src/store.ts`); survives export/import and
sign-in/sign-out like the rest of the profile.

## 2. The update (Elo/Rasch-style, difficulty-aware)

For an answered question of difficulty `d` (logit `DIFFICULTY_LOGIT =
{d1: −0.9, d2: 0, d3: +0.9}`):

```
expected = sigmoid(theta − DIFFICULTY_LOGIT[d])
K        = max(0.15, 1.5 / (1 + evidence/6))
theta   += clamp(K × (outcome − expected), ±0.9)     # theta clamped to ±4
evidence += 1
```

Consequences a student can reason about:

- A correct answer on a **hard** item raises ability more than one on an easy item.
- A slip on an easy item costs more than a miss on a hard item.
- Early answers move the estimate fast (K ≈ 1.5); later answers refine it (K → 0.15 floor).
- One lucky guess cannot fake mastery (see §3).

Constants: `THETA_MAX = 4`, `MAX_DELTA = 0.9`, `TARGET_SUCCESS = 0.7`.

## 3. Probability, confidence, mastery levels

- Probability of success on a medium item: `p = sigmoid(theta)`.
- Confidence: `1 − exp(−evidence/4)` (0 unseen → ~0.95 after a dozen answers).
- Mastery level (`MASTERY_LABEL`): `not-started → emerging → developing →
  secure → mastered`, where **mastered** requires all of: `p ≥ 0.80`,
  `evidence ≥ 3.5`, `seen ≥ 4`, and at least one correct medium/hard answer.

## 4. Forgetting

Ability decays toward the prior (θ = 0) with a **45-day half-life** from the
topic's last attempt; evidence decays with a **120-day half-life**. Decay is
applied lazily on read and at update (`effectiveSkill`), so a topic mastered
in September is honestly "due for review" in December — and must re-prove
itself rather than coasting on stale θ.

Review intervals (`reviewIntervalDays`, from decayed p): wrong-streak ≥ 2 or
p < 0.4 → **1 day**; p < 0.65 → **3 days**; p < 0.85 → **10 days**;
otherwise **21 days**. Null when never attempted.

## 5. Choosing the next question (`selectNextQuestion`)

Quiz sessions are now **sequential**: after every answer, the working model
is updated and the next question is picked from it — no pre-shuffled set.
The pool still respects the student's setup courses
(`questionPoolForProfile`); adaptivity happens *within* the pool.

1. **Topic priority** (`topicPriority`):
   `max(0.08, 1 − p) + 0.35 × (1 − confidence)`, plus `+0.2` when weakness is
   *demonstrated* (seen with p < 0.5 — known trouble spots outrank pure
   exploration), `× 0.35` when a prerequisite is unmet, `× 0.55` for the
   just-served topic (session spread), `+0.25` when a once-secure topic has
   decayed (due-for-review refresher). Unseen topics score at p = 0.5,
   confidence 0 → exploration happens, but not ahead of proven weakness.
2. **Difficulty at the edge** (`targetDifficulty`): aim at ~70% success —
   ideal logit `θ − logit(0.7)` mapped to the nearest of 1/2/3. Unseen
   topics open at difficulty 2 (maximum diagnostic information, like the
   Placement Check). Two trailing errors ease one band down; three trailing
   correct stretch one band up.
3. **Exact question**: within the chosen topic and difficulty tier —
   unseen questions first, then least-recently-seen, rng breaks ties.
   Already-served questions are excluded while alternatives exist.

A test proves the point: two simulated students with opposite histories on
the same pool are served different topics at different difficulties
("two simulated students diverge", `learner-model.test.ts`).

## 6. Priors: placement and migration

- **Placement Check** (`store.setPlacement`): per-subject accuracies seed
  weak priors (`seedTopicPrior`, θ ≈ 0.7 × logit(acc), evidence 0.75) for
  topics the student has **never attempted**. Real answers always override.
- **Migration**: if a persisted model is absent or corrupt, the sanitizer
  rebuilds it deterministically by replaying the attempt history in
  chronological order (`buildLearnerModel`). Legacy attempts without a
  difficulty snapshot fall back to the question bank, then difficulty 2.
  New attempts snapshot `difficulty` and `latencyMs` onto the attempt record
  (`QuizAttempt.difficulty/latencyMs`, optional) so replay stays exact.
- **Corrupt-state fallback**: any invalid model → rebuild from attempts,
  never a crash, never an empty profile for an active student.

## 7. Who consumes the model

| surface | file | behaviour |
|---|---|---|
| Quiz | `features/Quiz.tsx` | sequential adaptive selection (above); difficulty shown as Foundations/Core/Stretch; latency recorded per answer |
| Dashboard recommendations | `lib/insights.ts` | prerequisite-ready weak topics first; unmet prereqs shown as "build this first"; decayed due-for-review topics surface |
| Study planner | `lib/plan.ts` (+ `Planner.tsx`, onboarding) | mastered topics (p ≥ 0.8) leave the learn queue; review offsets adapt: fragile [1, 3, 7], developing [3, 7, 14], secure/mastered [7, 14, 30] days; weakest-first rotation. Without a model: legacy [3, 7, 14] for everyone |
| Progress | `features/ProgressView.tsx` | "Your learning profile" card: overall readiness, mastered/secure counts, due-for-review count, weakest topics with level labels |

Optional inputs everywhere: omitting the model reproduces the previous
fixed behaviour exactly (existing tests unchanged). The legacy SM-2
flashcard scheduler (`lib/sm2.ts`) and the raw-accuracy "exam-ready" flag
are unchanged and coexist with the model.

## 8. Limitations (known, deliberate)

- **Small-data model.** ELO-style θ is a heuristic, not fitted IRT: no
  population calibration, no per-item parameters beyond the 1/2/3 bands.
  Estimates are rough for the first few answers per topic — which is why
  confidence gates mastery claims.
- **Latency is recorded, not yet acted on.** `latencyEmaMs` exists for a
  future fluency adjustment; today it never affects selection or mastery.
- **Forgetting constants are judgment calls** (45d/120d half-lives), chosen
  to be explainable; there is no per-student fitting.
- **Difficulty bands are coarse** (three levels). Finer bands would need
  item-level calibration data Studium does not have yet.
