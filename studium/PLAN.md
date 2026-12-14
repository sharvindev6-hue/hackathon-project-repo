# Studium — Product Plan (24h Hackathon Build)

> **Not an answer machine. A tutor that makes you do the thinking — and proves it worked.**
> Tagline: *Study calmly. Remember deeply.*

## The problem
Students use ChatGPT to get answers (learning nothing) or Quizlet to drill facts they don't
understand. Both fail the exam. Studium closes the loop in one 10-minute daily session:
**learn → guided practice → prove it with a mastery check → spaced repetition locks it in.**

## Audience
Primary: ages 13–18 (grades 8–12), exam-oriented, studying alone on phone/laptop.
Secondary: ages 11–13 foundation mode (simpler language via ELI5 toggle).

## Core loop (the daily 10 minutes)
1. **Continue** — dashboard shows ONE next best step (due cards / weakest topic), no blank page.
2. **Learn (3 min)** — Socratic tutor: worked example → faded example → student produces the step.
3. **Practice (4 min)** — quiz questions with plausible distractors; every answer explains the *why*.
4. **Mastery check (2 min)** — fresh questions, no hints; ≥80% marks the topic "Exam-Ready".
5. **Review & close (1 min)** — due flashcards (SM-2 spaced repetition), streak/goal update, tomorrow's step previewed.

## Feature set (v1, frozen)
| Feature | What ships | Why it matters |
|---|---|---|
| AI Tutor | Offline-first Socratic engine (167-topic KB) + optional BYOK OpenAI-compatible LLM; math step-by-step solver; extractive summarizer; "quiz me" mode with answer grading | Works instantly for judges, never hallucinates (says "I don't know offline" honestly), upgrades to a real LLM with the user's own key |
| Flashcards | SM-2 spaced repetition (exact algorithm), keyboard grades 1–4, add your own cards | Retention engine — the Quizlet killer with pedagogy |
| Quiz | 72+ curriculum questions, MCQ + numeric, instant explanations, per-topic mastery tracking | The "prove it" step |
| Study Planner | Exam-date-driven plan generator → daily learn/practice/review/test blocks | Turns "I should study" into a schedule |
| Focus Timer | Timestamp-based Pomodoro (drift-proof), 15/25/50 presets | Deep-work habit |
| Progress | Streaks (with freeze-friendly logic), mastery bars, 12-week activity heatmap, KPIs | Visible wins, no guilt mechanics, no leaderboards for minors |
| Settings | Profile, ELI5 mode, BYOK AI config (key stays in browser, never exported), data export/import/reset | Privacy story + real-AI upgrade path |

## Curriculum
6 subjects × 4 topics (Mathematics, Science, English, History, Geography, Computer Science & AI),
each topic: definition, ELI5 version, numbered steps, worked example, practice question,
question bank (≥3/topic, distractors from real misconceptions), 2 seed flashcards.

## Pedagogy rules (non-negotiable, baked into tutor templates + system prompt)
1. Never hand over the final answer first — hint ladder: nudge → strategy → worked mini-example.
2. Worked example → faded example → solo problem.
3. Name the misconception, explain *why*, praise the specific reasoning step.
4. Every topic ends with a no-hints mastery check.
5. Offline mode never invents facts — honest miss + closest suggestions.

## Design system — "scholarly paper, not AI slop"
Warm paper `#FBFAF7`, ink `#1C2321`, deep scholarly teal `#0E6B5E`, amber highlighter `#E8A33D`
(flat band highlight on key terms — the signature detail). Fraunces (display serif) +
Instrument Sans (UI) + IBM Plex Mono (timers/counts). Left-aligned, rules over nested cards,
no purple gradients, no glassmorphism, no robot mascot. Motion: transform/opacity only,
420ms card flip, `prefers-reduced-motion` respected. All targets ≥44px, focus rings everywhere.

## Architecture
Vite + React 19 + TypeScript + Zustand, local-first (versioned localStorage, corrupt-data
backup + reseed, BYOK key in a separate key excluded from exports). Pure logic in `src/lib`
(SM-2, safe math parser — no `eval`, dates, tutor engine) unit-tested with Vitest.
No router dependency: state-based views in an app shell (sidebar → bottom nav on mobile).
Deploy: static `dist` on Vercel/Netlify, zero env vars required.

## Risks → mitigations
- Scope creep → feature list frozen above; accounts/sync/PWA cut.
- localStorage corruption/quota → versioned schema, raw backup key, save-failure banner, app never white-screens.
- SM-2/date bugs → single `dates.ts`, calendar-day math, unit tests for the 1→6→15→38 chain.
- BYOK dead-ends (bad key/CORS) → offline-first default, test-connection button, automatic offline fallback with source badge.
- Timer drift on mobile → timestamp-derived elapsed, interval only re-renders.

## QA gate (before "done")
Unit tests green (SM-2 sequences, math safety incl. injection rejects, tutor intents/summary/grading) ·
production build green · corrupt-storage boot test · mobile 375px pass · keyboard-only pass ·
fresh-profile first-run pass (onboarding → plan → first card flip in <60s).
