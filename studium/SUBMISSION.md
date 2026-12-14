# Studium — Ryze Hacks 2026 Submission

**Study calmly. Remember deeply.**

> Studium is an offline-first AI study companion that takes Ontario students in Grades 7–12 from
> "I don't get this" to a proven, exam-ready skill in ten calm minutes a day.
> No account, no API key, no wifi required after the first visit — it teaches first, makes the
> student do the thinking, and proves it worked.

**Live demo:** [PASTE DEPLOYED URL HERE] · **Repo:** [PASTE REPO URL HERE]
**Deadline:** Dec 17, 11:45 PM PST · **Judging:** Innovation 20 · Impact 25 · Technical 25 · Design 15 · Presentation 15

---

## What it is

Students already have an AI that answers anything and a flashcard app that drills anything.
Neither makes them *learn*: answers without understanding fail exams, and memorised facts collapse
on the first unfamiliar question. Studium closes that gap with one short daily loop:

1. **Diagnose** — a 12-question adaptive Placement Check (2 per subject) estimates readiness in
   each of the six subjects and recommends the right first lesson. It is a screener, not a grade:
   nothing here counts toward mastery.
2. **Learn** — every topic opens as a lesson, not a question bank: the idea in plain words →
   a worked example → the steps → "Try it yourself" → then practice. The tutor teaches
   Socratically with hints and faded examples; it never hands over the final answer first.
3. **Prove it** — quizzes whose wrong options are built from real misconceptions, each with a
   *why*. 80%+ across 3+ questions marks a topic Exam-ready and unlocks the next node on the Path.
4. **Lock it in** — SM-2 spaced repetition resurfaces flashcards right before you'd forget them;
   a dated study plan adds reviews at +3/+7/+14 days.

The library is the whole Ontario syllabus for Grades 7–12 across six subjects (Mathematics,
Science, English, History, Geography, Computer Science):
**215 topics · 717 quiz questions · 430 seed flashcards** — 3 questions and 2 cards per topic,
including Grade 11–12 pathway electives (BIO3U, SCH3U, MDM4U, MCV4U) on top of the core courses
(MTH1W, SNC1W, ENG1W, CHC1W, CGC1W, MPM2D, ICS2O, MCR3U, SPH3U, ENG4U, ICS4U…).
Expectations are **paraphrased for study** in Studium's own words — course codes follow Ontario's
published catalogue, but this is not reproduced ministry text.

Everything is local-first: progress, cards, plans and chat live only in the student's browser
(versioned `localStorage` with corrupt-data recovery and JSON export/import). There are no
accounts, no server, no analytics, no ads — and no shame mechanics: streaks survive rest days,
and the XP league is a private tier for the student, not a public leaderboard for minors.

## Features, mapped to the judging criteria

### Innovation — 20 pts
- **Offline-first, no-key tutor.** A built-in curriculum engine teaches, solves maths
  step-by-step with a safe hand-written parser (tokenizer → recursive-descent parser → evaluator;
  **no `eval`**, with injection-rejection tests), summarises pasted notes extractively, quizzes
  from due cards, and grades free-text answers. When it doesn't know something offline it says
  so and points to the closest topics — it never invents facts.
- **Lesson-first placement loop.** Placement (adaptive difficulty: correct → harder, miss → easier)
  → the weakest subject's first lesson → lesson-first topics → Path unlocking. Most apps start
  with a question bank; Studium starts by finding the right starting point, then teaches before it tests.
- **Optional BYOK AI.** Paste any OpenAI-compatible endpoint + model + key in Settings and the
  same Socratic tutor runs on a frontier model. The key stays in the browser, is isolated in its
  own storage key, is excluded from backups, and any failure falls back to the offline tutor.

### Impact — 25 pts
- **Free, whole-syllabus, no barrier to start.** Grades 7–12, six subjects, 215 topics — inside a
  valuable interaction in under a minute: no account, no install required, no API key.
- **Works where students actually are.** After the first visit the installable PWA works fully
  offline (service-worker app shell, stale-while-revalidate assets) — on school Chromebooks,
  buses, and cottages with no wifi; data never leaves the device, which is the privacy story
  parents and school boards trust.
- **A plan, not just content.** The Planner turns a grade + target date into a dated study plan
  in prerequisite order (new topic/day, practice next day, spaced reviews +3/+7/+14, light
  Sundays, mock test before the target). The Duolingo-style Path turns the same syllabus into a
  winding trail of unlockable nodes with daily quests, XP and streaks — planned learning
  students actually open every day.
- **Feedback that targets the misconception.** 0–100 mastery scores, trouble spots, recommended
  next skills and awards in Progress tell a student exactly what to fix next.

### Technical — 25 pts
- **Real SM-2** spaced repetition (Again/Hard/Good/Easy → 1d → 6d → 15d → 38d…) with interval previews.
- **Adaptive placement** — per-subject difficulty target rises/falls with each answer, round-robin
  across subjects, weakest subject drives the first-lesson recommendation (`src/features/Placement.tsx`).
- **Sanitized local-first persistence** — versioned storage, corrupt-data backup + reseed,
  sanitized rehydration of progress/placement/lesson state.
- **PWA** — web app manifest + service worker (network-first navigations, stale-while-revalidate
  assets, cache versioning), registered in production builds only. See `OFFLINE.md`.
- **Test suite** — 90+ automated Vitest tests over SM-2, the safe maths parser (including
  injection rejection), tutor intents, grading, placement/insights, plans, path unlocking, and
  storage sanitization. Pure logic in `src/lib/` has zero React imports.
- **Safe rendering** — tutor/LLM text is always rendered as plain text, never HTML injection.

### Design — 15 pts
- A calm scholarly-editorial system instead of gamified noise: warm paper `#FBFAF7`, ink `#1C2321`,
  deep teal `#0E6B5E`, amber highlighter `#E8A33D`; Fraunces + Instrument Sans (+ IBM Plex Mono
  for data). Hairline rules instead of nested cards; motion is transform/opacity only with
  `prefers-reduced-motion` support; every target ≥44px; fully keyboard operable; responsive from
  mobile bottom-nav to desktop sidebar.

### Presentation — 15 pts
- One 90-second story, told live: hook → grade pick → Placement Check (adaptive difficulty +
  per-subject map) → first lesson → Path node → quest claim → Dashboard recommendation →
  offline reload. Full timed script with exact clicks: `DEMO.md`.

## Demo video outline (90 seconds, shot list)

| Time | Shot | On screen |
|---|---|---|
| 0:00–0:10 | Hook | Dashboard. "ChatGPT answers. Studium teaches." |
| 0:10–0:20 | Onboard | Pick name + Ontario grade → **Start learning** |
| 0:20–0:40 | Place | **Begin placement** — answer live; difficulty label steps Easier → Standard → Harder |
| 0:40–0:50 | Map | Per-subject readiness bars (*Ready to stretch / On track / Start with foundations*) → **Start first lesson** |
| 0:50–1:00 | Learn | Lesson chips: Idea → Worked example → Steps → Try it yourself |
| 1:00–1:08 | Path | Winding trail, pulsing START node, tap an unlocked node |
| 1:08–1:15 | Quests | Today's quests progress bars → **Claim +50 XP bonus** |
| 1:15–1:24 | Next step | Dashboard *Next best step* + *Recommended for you* → toggle offline → reload: app still works |
| 1:24–1:30 | Close | "Not an answer machine. A tutor that makes you do the thinking — and proves it worked." |

Fallback lines for every beat are in `DEMO.md` — if a live click fails, the narration never stops.

## Submission checklist

- [ ] **Ryze Submission ID** received and copied into the Devpost form exactly as issued — do not submit without it.
- [ ] **Deploy production:** `npx vercel deploy --prod` (Vercel config in `vercel.json`; zero env vars). Paste the live URL at the top of this file and into Devpost.
- [ ] **Verify the deployed build:** `npm test` green, `npm run build` succeeds, and on the *deployed* URL confirm the service worker registers (DevTools → Application) and the app reloads offline — the SW only registers in production builds, not `npm run dev`. See `OFFLINE.md`.
- [ ] **Devpost fields:** project title *Studium*; tagline = the 2-sentence pitch above; description = "What it is" + Features sections pasted in; live demo URL; repo URL; video URL (unlisted); team member emails/names as registered; any track/category fields per Ryze instructions.
- [ ] **Video:** record from `DEMO.md` (90s), upload unlisted, link it. Rehearse the offline toggle once on the deployed URL before filming.
- [ ] **Screenshots** (upload in this order): ① Placement results per-subject map ② Lesson — Worked example + Steps ③ Path trail with START node and quest card ④ Dashboard *Next best step* / *Recommended for you* ⑤ Quiz with explanation ("the why") ⑥ Syllabus view (e.g. MTH1W unit expanded).
- [ ] **Counts sanity:** grep docs for stale numbers before submitting — library is **215 topics · 717 questions · 430 seed flashcards** everywhere (see `README.md`).
- [ ] **Final proofread:** pitch, links, team names, and that no placeholder bracket text remains in the Devpost form.

## Try it

```bash
npm install && npm run dev
```

Then: finish the 30-second onboarding → **Placement** → **Start first lesson** → ask the tutor
*"Solve 3x + 5 = 20 step by step"* → say *"quiz me"* → build an exam plan in the Planner.

## Built in 24 hours

Vite + React + TypeScript + Zustand, local-first persistence, and a curriculum library assembled
in `src/data/curriculum.ts` from 24 starter topics mapped into Ontario grades plus 160 authored
syllabus entries (144 core + 16 Grade 11–12 pathway electives), each with 3 questions and 2
flashcards. See `README.md` for architecture and `SYLLABUS.md` for the course map.
