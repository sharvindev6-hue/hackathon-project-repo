# Studium

**Study calmly. Remember deeply.**

**Live demo:** https://studium-bay-six.vercel.app

Studium is a study app for Ontario students in Grades 7–12. It takes one topic at a time:
learn it properly, prove you can do it without hints, then review it right before you'd
forget it. Ten minutes a day is the whole ask.

![Studium landing page](screenshots/01-landing.png)

## Why I built it

ChatGPT will hand you any answer in seconds, and flashcard apps will drill whatever you paste
into them. Neither one checks whether you actually learned anything. Studium does the opposite
of an answer machine — the tutor gives you one small hint at a time and makes *you* produce
the step, then a mastery check proves it stuck.

## How it works

1. **Place** — a 12-question check (2 per subject) finds your starting level. It adapts:
   get one right, the next gets harder.
2. **Learn** — every topic opens as a lesson, not a question bank: the idea in plain words,
   a worked example, the steps, then "try it yourself."
3. **Prove it** — a mastery-check quiz where the wrong answers are built from real mistakes
   students make, each with an explanation. Hit 80% and the topic is stamped exam-ready.
4. **Keep it** — flashcards resurface on a spaced-repetition schedule (SM-2), and the planner
   books reviews at +3, +7 and +14 days so you revise before you forget.

![Dashboard](screenshots/03-dashboard.png)

## What's in the library

- **231 topics** across Mathematics, Science, English, History, Geography and Computer Science
- **861 quiz questions** — 5 on each of the 84 expanded topics, 3 on the rest
- **462 seed flashcards** (2 per topic), plus a full Grade 7–12 maths pathway with course routes
- Course codes follow Ontario's published catalogue (MTH1W, MPM2D, MCV4U, SCH3U…). The topic
  wording is my own paraphrase for studying — always worth checking against your teacher's outline.

![Learning path](screenshots/04-path.png)

There's also a Math Lab — a free-explore playground with 18 interactive widgets (number lines,
graph manipulators, fraction bars, angle builders…) where you predict first, then play.

![Math Lab](screenshots/05-math-lab.png)

## The tutor

The built-in tutor knows the whole library: it teaches Socratically, solves maths step by step
with a hand-written parser (no `eval`), quizzes you from due cards, and grades free-text answers.
When it doesn't know something, it says so and points you at the closest topic instead of making
stuff up.

Want a bigger brain? Paste any OpenAI-compatible endpoint and your own key in Settings and the
same tutor runs on that model. The key never leaves your browser, and if the provider fails the
built-in tutor picks up automatically.

## Privacy, plainly

No accounts, no server, no analytics, no ads. Your progress, cards, plans and chats live in your
browser's local storage, with JSON export/import if you ever want to move devices. Streaks survive
rest days and XP is a private tier, not a public leaderboard.

## Run it

```bash
npm install
npm run dev        # open the printed URL
```

No keys needed. To check the code:

```bash
npm test           # 412 tests — SM-2, the maths parser, tutor, placement, storage, graph integrity
npm run lint
npm run build      # typecheck + production build into dist/
```

Deploys to Vercel as-is (`vercel.json` handles the SPA fallback); `public/_headers` and
`public/_redirects` cover Cloudflare Pages too. Optional: set `VITE_GOOGLE_CLIENT_ID` to turn
on real Google sign-in — see [docs/AUTH.md](docs/AUTH.md).

## Project layout

```
src/
  data/        curriculum library (topics, questions, cards, Ontario course data)
  features/    screens: Dashboard, Lesson, Quiz, Flashcards, Path, MathLab, Tutor, Placement…
  features/widgets/  interactive maths widgets + the one registry that loads them
  lib/         the engine: SM-2, maths parser/evaluator, tutor, plans, placement, storage
  store.ts     versioned local persistence with corrupt-data recovery
public/        landing page export, manifest, service worker, security headers
docs/          syllabus map, demo script, judge checklist, research notes
screenshots/   the pictures above
```

The interesting engineering is in `src/lib/`: a tokenizer → recursive-descent parser → evaluator
for safe maths, SM-2 with interval previews, prerequisite-graph integrity tests (the whole
231-topic graph is acyclic and every prerequisite resolves), and sanitized rehydration so a
corrupted save can never brick the app.

## Docs

- [Submission](SUBMISSION.md) — the hackathon write-up
- [Syllabus map](docs/SYLLABUS.md) · [Demo script](docs/DEMO.md) · [Judge checklist](docs/JUDGES.md)
- [Team](docs/TEAM.md) · [Auth setup](docs/AUTH.md)

## License

MIT — see [LICENSE](LICENSE).
