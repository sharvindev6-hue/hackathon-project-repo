# Studium — judge checklist (Ryze Hacks 2026)

Internal rehearsal sheet: score ourselves against each criterion before a judge does.
Deadline Dec 17, 11:45 PM PST · Innovation 20 · Impact 25 · Technical 25 · Design 15 · Presentation 15.
"Evidence" = where a judge can verify the claim themselves, live or in the repo.

## Scoring checklist

### Innovation — 20 pts · Evidence strength: Strong
- [ ] Offline-first, no-key tutor that says "I don't know yet" instead of hallucinating
      → *Tutor → ask something obscure offline;* `src/lib/tutor.ts`, `src/lib/mathEval.ts`
- [ ] Lesson-first loop: diagnose (placement) → teach (worked example → try it) → prove (quiz) → lock in (SM-2)
      → `src/features/Placement.tsx`, `src/features/Lesson.tsx`
- [ ] Adaptive placement: correct → harder, miss → easier, per subject, scored with difficulty-weighted accuracy across the expanded bank; weakest subject picks the first lesson
      → `src/features/Placement.tsx` (12 questions, 2 per subject); `src/lib/placement.ts`
- [ ] Optional BYOK OpenAI-compatible AI with automatic offline fallback; key never leaves the browser
      → *Settings → AI tutor engine*

### Impact — 25 pts · Evidence strength: Strong
- [ ] Whole Ontario Grades 7–12, six subjects, free, no account/key/install to start; first value in <1 minute
      → onboarding overlay; `SYLLABUS.md` (course map by grade)
- [ ] Library depth: **215 topics · 717 questions · 430 seed flashcards**, incl. pathways BIO3U/SCH3U/MDM4U/MCV4U
      → `src/data/curriculum.ts` assembly (`TOPICS` = 24 starter + 191 syllabus entries)
- [ ] Mathematics Grades 7–12 pathway: **67 maths topics across 15 Ontario course routes** (Grade 7, Grade 8, MTH1W, MPM2D, MFM2P, MCR3U, MCF3M, MBF3C, MEL3E, MHF4U, MCV4U, MCT4C, MAP4C, MEL4E, MDM4U); the 36 original maths topics expanded to 5 questions each (Target-A 2/2/1 difficulty mix) and 31 new pathway topics added at 3 questions each — including Financial Literacy and Coding (G7–9) and Modelling capstones
      → `src/data/math-junior.ts` (16) + `src/data/math-senior.ts` (15); `MATH-PATHWAY.md` §1–2; course-coverage test in `src/lib/math-integrity.test.ts`
- [ ] Maths route map, not just a list: **Math Path** view shows the shared G7–9 foundation splitting into university vs applied/college/workplace routes, per-course progress, tap-topic → lesson, and a "Your next step" card
      → sidebar Σ **Math Path**; `src/features/MathPathway.tsx`
- [ ] Works on school Chromebooks / no wifi after first visit (installable PWA)
      → deployed URL → DevTools Offline → reload; `OFFLINE.md`, `public/sw.js`
- [ ] A dated plan, not just content: prerequisite order, reviews +3/+7/+14, mock test before target date
      → *Planner*; `src/lib/plan.ts`
- [ ] Private by design: localStorage only, no server/analytics/ads; export/import anytime
      → *Settings → Your data*

### Technical — 25 pts · Evidence strength: Strong
- [ ] Exact SM-2 algorithm with interval previews → `src/lib/sm2.ts`; *Flashcards*
- [ ] Safe maths parser (tokenizer → recursive-descent → evaluator + step trace), **no `eval`**
      → `src/lib/mathEval.ts`; injection-rejection tests in `src/lib/lib.test.ts`
- [ ] Sanitized, versioned persistence with corrupt-data recovery; BYOK key isolated in its own storage key
      → `src/store.ts`; `src/lib/store.test.ts`
- [ ] PWA: manifest + service worker (network-first navigations, stale-while-revalidate assets,
      cache versioning), production-only registration → `public/manifest.webmanifest`, `OFFLINE.md`
- [ ] Graph-integrity tests for the full prerequisite graph: every prereq resolves, no self-prereqs, acyclic (topological sort covers all 215 topics), per-grade order respects prereqs, no permanently-locked topic in any grade's path, and the 31-topic pathway registry matches grade + course prefix exactly (incl. never `MFM2D`)
      → `src/lib/math-integrity.test.ts`, `src/lib/mathpath.test.ts`, `src/data/ontario.test.ts`
- [ ] Difficulty recalibration so weighted placement scoring is meaningful: original maths topics expanded to 5 questions each at a 2/2/1 mix across difficulties 1/2/3; placement records the *actual* difficulty served and weights by it (a harder adaptive path is worth more)
      → `src/lib/placement.ts` (`weightedAccuracy`), `src/lib/placement.test.ts`; spec in `MATH-ASSESSMENT.md`
- [ ] 139 automated tests passing (SM-2, parser, tutor intents, grading, placement/insights, plans, path/math-path, storage, maths graph integrity)
      → `npm test` — 11 test files: 10 under `src/lib/` + `src/data/ontario.test.ts`
- [ ] No HTML injection from tutor/LLM text (rendered as plain text) → `README.md` Architecture note

### Design — 15 pts · Evidence strength: Strong
- [ ] Calm scholarly system: paper `#FBFAF7`, ink `#1C2321`, teal `#0E6B5E`, amber `#E8A33D`;
      Fraunces + Instrument Sans → `src/styles.css` tokens, `index.html` fonts
- [ ] Hairlines over nested cards; motion transform/opacity only; `prefers-reduced-motion` supported
- [ ] ≥44px targets, fully keyboard operable, responsive mobile bottom-nav → desktop sidebar
- [ ] No ads, no shame mechanics (rest-day-proof streaks, private XP tier — not a public leaderboard)

### Presentation — 15 pts · Evidence strength: Moderate → Strong if rehearsed
- [ ] 90-second story with exact clicks and fallbacks → `DEMO.md`
- [ ] One clean beat per criterion: adaptive label (Innovation), offline reload (Impact/Technical),
      per-subject map + Math Path route split (Impact), brand board (Design)
- [ ] Screenshots tell the same story if the live demo dies → `SUBMISSION.md` checklist order ①–⑥
- [ ] Numbers consistent everywhere (215 / 717 / 430) → grep before submitting

## Known limitations (say them before a judge finds them)

1. **Curriculum expectations are paraphrased, not verbatim ministry text.** Course codes follow
   Ontario's published catalogue; topic wording is Studium's own for study purposes. Students
   should confirm against their teacher's course outline. (`SYLLABUS.md`, Notes on sources)
2. **Placement is a screener, not a diagnosis.** 12 questions (2 per subject) estimate readiness
   and pick a first lesson; it does not count toward mastery and can't pinpoint a misconception
   the way the tutor/quiz loop does. It improves as students answer real practice.
3. **BYOK AI needs network** (and the student's own key). All core study features — lessons,
   quizzes, SM-2, plans, offline tutor — work without it; there is no offline LLM.
4. **First visit needs network once** for the browser to download the app shell and register the
   service worker. Offline starts on the second load. (`OFFLINE.md`)
5. **Local-first means device-local.** No accounts or sync: progress lives on one browser/device
   (export/import JSON to move it). That's a deliberate privacy trade-off, not an oversight.
6. **Offline tutor coverage is the built library.** Outside the 215 topics (and maths it can
   parse), the offline tutor says it doesn't know yet and suggests the closest topics; the BYOK
   engine covers everything else.
7. **Newest maths topics carry 3 questions, not 5.** The 31 pathway topics in
   `src/data/math-junior.ts` / `math-senior.ts` have 3 questions each (difficulties 1–3, at least
   one numeric per topic), while the 36 original maths topics have 5. Depth is uneven by
   design — say so plainly if asked.

## The 5 questions judges will ask — crisp answers

**1. "How is this different from ChatGPT + Quizlet?"**
ChatGPT hands over answers; Quizlet drills what you paste in. Studium checks *where you actually
are* (placement), teaches the concept first with a worked example, makes you produce the final
step, then proves it with a no-hints mastery check and schedules the review before you forget.
The answer is never the product — the retained skill is.

**2. "Is the Ontario content real, or made up?"**
The structure is real: Grades 7–12, six subjects, Ontario course codes (MTH1W, SNC1W, ENG1W,
MHF4U… plus BIO3U/SCH3U/MDM4U/MCV4U pathways), prerequisites chained across grades — 215 topics,
67 of them mathematics across 15 course routes — 717 questions. The expectation *wording* is paraphrased in our own words for study, never
presented as ministry text, and we tell students to confirm against their course outline.

**3. "Does the placement actually adapt?"**
Yes, within screener limits: 12 questions, two per subject, round-robin. A correct answer raises
that subject's difficulty target (Easier → Standard → Harder; scoring weights the actual difficulty served), a miss lowers it. The weakest
subject then drives the recommended first lesson. It never touches mastery scores — it's a
starting-point estimate, and we say so on screen.

**4. "You said offline — really? What about the AI?"**
Really, with two honest footnotes. After the first visit, the installable PWA serves the whole
app from its service-worker cache — lessons, quizzes, SM-2, plans, and the built-in tutor. The
footnotes: the first visit needs network once, and the *optional* bring-your-own-key AI needs
network because it calls the student's own provider. Core studying never does.

**5. "Is it safe for minors? Where does the data go?"**
Nowhere. There are no accounts, no server, no analytics and no ads; cards, plans, progress and
chat live in the student's own browser storage, with JSON export/import and corrupt-data
recovery. The only request that ever leaves the device is a chat to an AI provider the student
configured with their own key — and that key is excluded from backups. Gamification is private:
streaks survive rest days and the XP league is the student's own tier, not a public ranking.
