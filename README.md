# Studium — Study calmly. Remember deeply.

**Not an answer machine. A tutor that makes you do the thinking — and proves it worked.**

Studium is an AI study app for students in Ontario grades 7–12. In ten focused minutes a day it turns a
topic you don't get into a topic you can prove you understand: learn it Socratically with the AI
tutor, prove it in a mastery-check quiz, then lock it in with SM-2 spaced-repetition flashcards.

**Library: 215 topics · 717 quiz questions · 430 seed flashcards** (5 questions for each of the 36 original mathematics topics, 3 for every other topic — including the 31 new pathway topics — plus 2 cards per topic).

## Run it (30 seconds, no keys, no internet needed)

```bash
npm install
npm run dev        # open the printed URL
```

Or production:

```bash
npm run build      # typecheck + vite build → dist/
npm run preview
npm test           # vitest: SM-2, safe math parser, tutor engine, dates
```

Deploy on Cloudflare Pages (security headers + SPA fallback in `public/_headers` / `public/_redirects`; see `../SECURITY.md`). Zero environment variables required —
optionally set `VITE_GOOGLE_CLIENT_ID` to turn on real **Sign in with Google** (see `AUTH.md`).

**Works offline (PWA):** Studium is installable and, after its first visit, works fully offline —
lessons, quizzes and flashcards all run locally with no account and no key. The service worker
only registers on production builds (not `npm run dev`); the first visit needs network once, and
optional BYOK AI always needs network. Details and how to verify: `OFFLINE.md`.

## The daily loop

1. **Continue** — the dashboard computes one "next best step" (due cards, or your weakest subject).
2. **Learn** — the tutor teaches with a hint ladder, worked-example fading, and misconception diagnosis. It never hands over the final answer first.
3. **Practice** — quizzes with plausible distractors; every answer explains the *why*.
4. **Mastery check** — fresh questions, no hints. 80%+ across 3+ questions marks a topic *Exam-ready*.
5. **Review** — due flashcards resurface right before you'd forget them (real SM-2).

## Features

- **AI Tutor (offline-first)** — a built-in knowledge engine over the full 215-topic library across
  Mathematics, Science, English, History, Geography, and Computer Science & AI. It explains
  step-by-step, solves arithmetic and linear equations with a safe hand-written parser (no `eval`),
  summarizes pasted text extractively, quizzes you from your due cards, and grades free-text answers.
  When it doesn't know something offline, it says so and suggests the closest topics — it never invents facts.
- **Bring your own key** — Settings → AI tutor engine: paste any OpenAI-compatible endpoint + model + key
  to swap in a frontier LLM with the same Socratic system prompt. The key is stored only in your browser,
  excluded from backups, and any failure (bad key, timeout, offline) falls back to the offline tutor automatically.
- **Flashcards** — exact SM-2 algorithm (Again/Hard/Good/Easy → 1d → 6d → 15d → 38d…), flip animation,
  keyboard grades 1–4, add your own cards. 430 seed cards ship built in (2 per topic).
- **Quiz** — 717 curriculum questions (MCQ + numeric), instant explanations, per-topic accuracy feeds mastery.
- **Practice that shows its working** — numbers questions get a compact figure drawn
  from the question itself (the actual line, the two marked points, the parabola,
  the percent/fraction bar; annotation appears only after you answer), a two-step
  hint ladder that never gives the answer, keyboard answering (A–D / 1–4, arrows)
  and a big numeric keypad, a wrong-answer "Revisit the big visual" replay, and a
  results review with a one-tap "Practice {weakest topic} again" (`lib/practice.ts`,
  `features/QuestionFigure.tsx`).
- **Ontario Syllabus (Grades 7–12)** — core topics mapped by grade → course (231 topics; some senior strands are introductory, see `SYLLABUS.md`)
  (MTH1W, SNC1W, ENG1W, CHC1W, CGC1W, MPM2D, ICS2O, MCR3U, SPH3U, SCH4U, ICS4U…), plus Grade 11–12
  pathway electives (BIO3U, SCH3U, MDM4U, MCV4U) → unit → topic, with paraphrased curriculum
  expectations and prerequisites per topic. See `SYLLABUS.md`.
- **Study Planner (personal)** — pick your Ontario grade, exact courses (e.g. MPM2D), study goal
  (catch up / keep up / exam prep / get ahead / prerequisite), days per week, minutes/day, target
  date, per-subject confidence, and what feels hard. A live preview shows the first 7 study days
  and *why* the plan is shaped that way (weak topics pulled earlier, fragile topics re-taught,
  mastered topics skipped, exam-prep taper + mock test the day before the target) before you
  generate it (`lib/personal-plan.ts`; see `EVERY-QUESTION.md` C3–C4).
- **Learning Path** — a Duolingo-style winding trail through your grade: colour-coded unit banners
  (one per Ontario course), stamped/checkpoint nodes that unlock in prerequisite order as you earn
  80%+ on topic quizzes, a pulsing START node, unit trophy mixed quizzes, daily quests with a +50 XP
  bonus, XP leagues (Bronze → Diamond) and the streak flame.
- **Math Path (Grades 7–12 mathematics routes)** — sidebar Σ view: the shared Grade 7–9
  foundation splits into university vs applied/college/workplace routes across 15 Ontario
  courses (Grade 7, Grade 8, MTH1W, MPM2D, MFM2P, MCR3U, MCF3M, MBF3C, MEL3E, MHF4U, MCV4U,
  MCT4C, MAP4C, MEL4E, MDM4U), with per-course progress, tap a course to expand its topics and
  tap a topic into its lesson, plus a "Your next step" card. New strands include Financial
  Literacy and Coding (Grades 7–9) and Modelling capstones.
- **Visual for every question** — all 67 mathematics topics have an interactive Explore widget
  in their lesson (18 drag/slider widgets + 5 honest static diagrams — code traces, modelling
  cycle, orthographic views, derivative trees, sampling design), and every mathematics quiz
  question carries a collapsible "Visualize first" aid above its options (`lib/question-visual.ts`,
  coverage-gated by `visual-coverage.test.ts`) — plus, in Quiz, a question-linked figure
  beside the prompt (Practice v2 above). Placement stays visual-free so diagnostics stay clean.
- **Lesson-first flow** — every topic opens as a lesson (idea → worked example → steps → try-it
  prompt) before any questions; **Placement Check** is a 12-question adaptive diagnostic that
  estimates readiness per subject and picks your first lesson. Mastery scores (0–100), trouble
  spots, recommended next skills, and awards live in Progress.
- **Focus Timer** — timestamp-based Pomodoro (15/25/50), drift-proof even when the tab is backgrounded.
- **Progress** — streaks without guilt mechanics, subject mastery bars, 12-week activity heatmap, KPIs.
- **Per-user accounts + setup** — Google sign-in (or guest/demo) gives every student their own workspace. A short questionnaire (province → grade → subjects → exact Canadian courses like Grade 10 **MPM2D** → goal, target date, confidence, routine) scopes the plan, flashcards and dashboard to only their courses. See `AUTH.md`.
- **Your data** — everything is local-first (versioned localStorage with corrupt-data recovery), namespaced per account (`studium.store.v1.u.<id>`); old installs migrate to the guest workspace untouched.
  Export/import JSON backups from Settings. The API key is never in an export.

## Design

Warm-paper scholarly editorial system: Fraunces + Instrument Sans + IBM Plex Mono, deep teal
`#0E6B5E` on `#FBFAF7`, amber highlighter accents, hairline rules instead of nested cards.
Motion is transform/opacity only with `prefers-reduced-motion` support; every target ≥44px;
fully keyboard operable; responsive from mobile bottom-nav to desktop sidebar.

## Architecture

```
src/
  types.ts            shared domain models (cards, questions, topics, plan, progress…)
  store.ts            Zustand store: versioned persistence, corrupt-data backup + reseed,
                      BYOK key isolated in its own storage key, plan generator
  lib/
    dates.ts          local calendar-day math (DST-safe), no ms arithmetic
    sm2.ts            exact SM-2 spaced repetition + interval previews
    mathEval.ts       tokenizer → recursive-descent parser → evaluator + step trace
    tutor.ts          intent classification, KB lookup, Socratic templates, summarizer, answer grading
    stats.ts          streak derivation, subject stats, mastery, heatmap
    plan.ts           syllabus study-plan engine (prereq order, +3/+7/+14 reviews, mock test)
  data/curriculum.ts  6 subjects · 215 topics (24 starter mapped + 191 syllabus entries: 72 junior + 72 senior + 16 pathway electives + 31 mathematics-pathway topics)
  data/ontario-junior.ts / ontario-senior.ts  authored syllabus entries (2 cards each; 3 questions — 5 for original mathematics topics)
  data/math-junior.ts / math-senior.ts  Grades 7–9 / 10–12 mathematics pathway topics (31 topics; 3 questions + 2 cards each — Financial Literacy, Coding, Modelling)
  features/           Dashboard, Tutor, Flashcards, Quiz, Planner, Syllabus, MathPathway, FocusTimer, Progress, Settings
  components/icons.tsx inline SVG icon set (no icon dependency)
```

Pure logic (`lib/`) has unit tests and zero React imports. UI text from the tutor/LLM is always
rendered as plain text — never `dangerouslySetInnerHTML`.

Mathematics pathway design docs: `MATH-RESEARCH.md` (Ontario structure + 38-topic blueprint), `MATH-PATHWAY.md` (§1 topic registry, §2 prerequisite graph / course routes), and `MATH-ASSESSMENT.md` (question-bank audit + difficulty-recalibration spec). Canada-wide (all 13 jurisdictions, K–12): `CANADA-MATH-RESEARCH.md` (course catalogue + sources) and `CANADA-MATH-LESSON-PLANS.md` (272 canonical lesson outlines — index rows naming topic, grade band and strand, plus a lesson sequence for every named course; full taught content lives in the Ontario topic library), mirrored as a standalone registry in `src/data/canada-math.ts`.

**Adaptive learning background:** every answer updates a per-topic learner model (`src/lib/learner-model.ts` — difficulty-aware Elo-style ability, evidence confidence, forgetting, prerequisites), so quizzes pick the next topic/difficulty for *that* student, plan reviews space to their retention, and Progress shows their learning profile. Spec: `ADAPTIVE-LEARNING.md`.

## Hackathon submission

Devpost-ready copy lives in `SUBMISSION.md`; the 90-second demo script (timed, with fallbacks)
is `DEMO.md`; the Ryze-criteria judge checklist is `JUDGES.md`.

## Privacy story

No accounts, no server, no analytics. Your cards, plans, streaks, and chat live only in your
browser's local storage. The one thing that ever leaves the device is a chat request to the AI
provider *you* configured with *your* key.

Built in 24 hours for a hackathon. See `PLAN.md` for the product strategy, pedagogy rules, and QA gate.
