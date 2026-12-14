# Devpost submission copy — Falsify: Break your wrong ideas

## Title
**Falsify — Break your wrong ideas**

## Tagline (one line)
The misconception lab: it finds the wrong ideas you feel 95% sure about, breaks them with live experiments you predicted yourself, and measures your calibration.

## Themes & tracks to opt into
- **Primary: Accessible Education** — read-aloud everywhere (Web Speech API), three reading levels
  (Standard / Plain language / ELI5), dyslexia-friendly layout (Atkinson Hyperlegible + spacing),
  fully offline, no account, works on any device/browser.
- **Also: Student Wellbeing & Productivity** — false confidence is a primary driver of exam-day collapse
  ("I studied all night and still failed"). Training calibration turns "feeling ready" into *being* ready.
- **Best Design track** — a dark laboratory interface designed around one moment: your prediction vs reality.

*(No AI track claim: Falsify deliberately uses no LLMs/APIs. Judges can run it anywhere, instantly.)*

## The problem
Students study by rereading and drilling flashcards. Both can raise **confidence** without fixing
**understanding** — the illusion of competence. Research on misconceptions shows students carry durable
wrong mental models ("heavy falls faster", "1/4 > 1/3 because 4 > 3", "seasons = distance from the Sun")
that survive normal teaching, then surface at the worst possible moment: the exam. Nobody measures the
other half of the problem either — *how sure* you were while being wrong.

## The solution
Falsify is built on **Predict → Observe → Explain (POE)**, the evidence-based method for breaking
misconceptions — made into a product:

1. **Diagnose (3 min):** six of the most durable school misconceptions, each answered with a
   confidence slider (50–100%). Output: which beliefs are sound, shaky, or *falsified* — sorted by
   how confidently you were wrong.
2. **Experiments:** for each false belief, you re-commit to a prediction, then watch a live Canvas
   simulation prove reality wrong-for-you: hammer vs feather stopwatches tying at 3.0s, a bar of 8
   squeezed by ×0.5, Earth orbiting with a fixed 23.5° tilt, a tree gaining 75 kg while its soil loses
   57 g (drawn to the same scale), 120 coin flips converging to 50%.
3. **Explain + rebuild:** the correct model at three reading levels, read aloud on demand — then two
   *unseen* transfer questions. Only passing both earns the "Belief repaired" stamp.
4. **Calibration:** every prediction is scored for correctness *and* confidence. Your profile shows
   accuracy, average confidence, and the calibration gap — the number that predicts exam-day shock.

## Why this is different from existing tools
Quizlet, Anki, Duolingo and AI tutors (Khanmigo etc.) all do the same job: deliver content and test
recall. None of them (a) target *false beliefs* instead of missing facts, (b) put your prediction on
record before showing the answer, or (c) measure confidence-vs-accuracy calibration. A student can
score 100% on flashcards about gravity and still believe heavy things fall faster. Falsify's unit of
work is not the flashcard — it's the wrong idea, falsified.

## Impact
Every student, every subject, every exam season: misconceptions are universal, and overconfidence is
how they stay hidden until grading day. The diagnostic takes three minutes on any phone/laptop, needs
no account, no internet, no paid APIs, and speaks every explanation aloud at three reading levels —
so it reaches exactly the students other tools price or language-lock out: younger students, ESL
learners, dyslexic students, and schools with nothing but old Chromebooks.

## Technical execution
- React 19 + TypeScript + Vite; state via Zustand with a hardened, versioned localStorage layer
  (schema sanitization, corrupt-data backup with recovery banner, export/reset).
- Six hand-built Canvas 2D simulations (gravity race, fraction fills, scaling bar, orbital tilt,
  photosynthesis timelapse, 120-flip probability chart) with devicePixelRatio scaling and
  reduced-motion end-state fallback.
- Calibration engine (belief status derivation, confidently-wrong ranking, gap math) unit-tested
  with Vitest (13 tests), plus data-integrity tests over the misconception library.
- Accessibility: Web Speech TTS with rate control, dyslexia mode, keyboard-first controls,
  ARIA radiogroups/progress, verified at 390px mobile (bottom nav, no horizontal overflow).

## Tools, APIs & models used
React, TypeScript, Vite, Zustand, Canvas 2D, Web Speech API (speechSynthesis), Google Fonts
(Space Grotesk, Instrument Sans, IBM Plex Mono, Atkinson Hyperlegible), Vitest.
**No APIs and no AI models** — by design, so it runs anywhere, offline, for free.

## Demo video
See `DEMO_SCRIPT.md` (3-minute shot-by-shot). Gravity lab is the hero: 95%-sure wrong prediction →
stopwatch tie → rebuild → verdict stamp → calibration gap.

## Links
- Live demo: _paste your Vercel/static URL here before submitting_
- Code: _paste your GitHub repo URL here_
- Ryze Submission ID: _paste ID from ryzeapp.org/hackathon here_

## Screenshots (saved in browser-artifacts during QA)
Onboarding, home/index with stamps, diagnostic report, gravity experiment result, verdict stamp,
calibration dashboard — paths listed in the final handoff message.
