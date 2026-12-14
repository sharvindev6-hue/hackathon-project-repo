<div align="center">
  <img src="assets/icon.svg" width="72" height="72" alt="TeachLoop logo">
  <h1>TeachLoop — Learn it by teaching it</h1>
  <p><strong>Ryze Hacks 2026 · Ideas into Impact</strong></p>
  <p>Don't reread it. <strong>Teach it.</strong></p>
</div>

> **The problem:** Most students "study" by rereading and highlighting. It feels productive — and mostly isn't. The gaps in their understanding stay invisible until the exam.
>
> **The solution:** TeachLoop flips the tutor. You teach **Nova**, a curious study companion who knows nothing yet — by voice or typing. Nova maps which key ideas you've actually explained, asks follow-up questions about the ones you skipped, and gently challenges classic misconceptions. You finish with a transparent Teach Score and the exact gaps to re-teach tomorrow.

**Themes (all three, in one loop):** AI in Education · Accessible Education · Student Wellbeing & Productivity

**Try it:** open `index.html` in any modern browser — no install, no signup, no API key. Works offline after first load.

---

## The full repo: four learning apps

This repo ships four connected study apps — pick by how you like to learn:

| App | Path | Best for | Open it |
|---|---|---|---|
| **TeachLoop** | `index.html` (repo root) | Teaching Nova aloud to expose gaps — 5 built-in topics, or paste your own notes | Double-click `index.html`, or serve the root |
| **Studium** | `studium/` | Ontario Grades 7–12 curriculum: lessons, adaptive quiz, flashcards, placement, AI-style tutor — 231 topics, 861 questions | `cd studium && npm install && npm run dev` |
| **PathQuest** | `quest/` | Gamified bite-size Spanish — 3 units × 4 lessons, 85 questions, hearts/XP/streaks, Teach-Pip boss rounds | Serve the repo root → `/quest/`, or open `quest/index.html` |
| **Falsify** | `falsify/` | Breaking misconceptions with experiments + confidence calibration — 7 labs (gravity, fractions, seasons, coin flips…) | `cd falsify && npm install && npm run dev` |

Serve TeachLoop + PathQuest from the repo root with one command:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
# TeachLoop   http://127.0.0.1:8000/
# PathQuest   http://127.0.0.1:8000/quest/
```

**Offline notes:** TeachLoop and PathQuest are plain static files — they work from `file://` or any static host, no build step. Falsify self-hosts its fonts and caches itself with a service worker, so it runs fully offline after first load (read-aloud needs a browser system voice). Studium is a Vite/React app: use its dev server, or `npm run build` and serve `dist/`.

---

## Why this wins (built against the judging criteria)

| Criterion | Marks | How TeachLoop earns it |
|---|---|---|
| **Innovation & Creativity** | 20 | Nobody else shipped a *reversed* tutor. Students don't consume explanations — they *produce* them, and the system listens for ideas, not answers. The "Nova forgets overnight, re-teach the gap in 2 minutes" loop turns the forgetting curve into the game mechanic. |
| **Impact & Relevance** | 25 | Solves a real, universal student problem (invisible gaps from passive rereading) with evidence behind it: practice testing + distributed practice are the highest-utility techniques in Dunlosky et al. (2013), and teach-back combines both. Works for any subject — paste your own notes. |
| **Technical Execution** | 25 | Fully working, zero dependencies. On-device idea-coverage engine, misconception detection, clarity/connection scoring, Web Speech voice in/out, read-aloud with sentence highlighting, plain-language simplifier, localStorage memory with spaced re-teach queue. No server, no key — the demo cannot be down. |
| **Design & UX** | 15 | Warm "paper notebook × lab partner" design system, expressive animated Nova avatar with five emotional states, live brain-map that fills as you teach. Accessibility is on the first screen: dyslexia spacing, high contrast, large text, calm motion, read-aloud — not buried in settings. |
| **Presentation & Demo** | 15 | 3-minute demo script in [SUBMISSION.md](SUBMISSION.md): the misconception moment (Nova catching "plants get food from the soil") lands in the first 30 seconds. |

## How it works

1. **Pick a topic** (5 built-in: Photosynthesis, Fractions, The Water Cycle, Circuits, Vaccines — each with hand-built key ideas and classic misconceptions) **or paste your own notes**. For pasted material, the engine extracts key ideas on-device and builds Nova's brain map from *your* text.
2. **Energy check-in** — drained / okay / energised sets a gentle session goal (3 / 6 / 10 min) with a breathing-reset break. Wellbeing is a mechanic, not a banner.
3. **Teach Nova** by voice (Web Speech Recognition) or typing. As you teach, the **brain map** fills per idea; Nova acknowledges each idea in its own words, asks targeted follow-ups about uncovered ideas, and gets adorably confused by misconceptions ("Hmm wait — I thought plants *eat* food from the soil…").
4. **Teach Score** — Coverage (% of key ideas taught), Clarity (sentence structure, length, filler), Connection (because/so/for-example links). Fully transparent: every sub-score explains itself.
5. **Re-teach the gaps** — a focused round 2, then the session is saved to **Nova's memory**. Tomorrow, Nova has "forgotten" the gaps and invites a 2-minute re-teach — spaced retrieval practice, scheduled automatically.

## Designed to feel good while you learn

The loop only works if students *want* to stay in it, so feeling supported is a mechanic, not decoration:

- **First win in 30 seconds.** One sentence counts. Starter sentences, example ways to say it, and word banks sit under the box for every idea — finishing a half-finished sentence is still teaching, and asking for help is named as a skill, not a cheat.
- **Effort is seen before scores.** Nova reflects back the words you actually used and names near-misses ("you're circling X"), and the report opens with *what you did* — ideas taught, sentences written, links made — before any numbers. Scores are framed as information, never a grade; clicking finish with nothing taught prompts one friendly sentence instead of a 0% shame screen.
- **Gaps are gifts, not failures.** Missing ideas are "next tiny steps 🌱" with starter help attached, misconceptions are "brave guesses" to untangle together, and Nova's memory says "you taught X of Y" with "no rush" — there are no broken streaks to lose.
- **Control stays with the learner.** Energy check-in sets a gentle goal, a Breather button (not just a forced break) is always one tap away, progress auto-saves when you pause, and milestones celebrate the first idea and halfway point as they happen.

## Accessibility (first-class, not a settings page)

- **Voice-first:** teach entirely by speaking; Nova reads replies aloud (mutable, per-message replay buttons).
- **Read-aloud source** with sentence-by-sentence highlighting; **plain-language mode** (shorter sentences, everyday-word swaps, glossary).
- **Atkinson Hyperlegible** typeface; one-tap toggles for dyslexia-friendly spacing, high contrast, larger text, calm motion — persisted across visits.
- Fully keyboard operable, ARIA live regions for the chat and brain map, visible focus, reduced-motion respected.

## Technical details

- **Stack:** Vanilla HTML/CSS/JS. No framework, no build step, no backend — deploy anywhere static (GitHub Pages, Vercel, Netlify) in seconds.
- **TeachBack engine** (`js/engine.js`): stemming + keyword-phrase matching for idea coverage; transparent clarity composite (words, sentences, connectors, filler, run-ons); per-topic misconception patterns; rule-based plain-language simplifier. Deliberately on-device: fast, free, private, and always demoable. Stated honestly in the UI ("analysed on your device").
- **Idea extraction** (`js/data.js`): sentence-aware bigram/word scoring extracts key ideas from arbitrary pasted study material.
- **Speech:** Web Speech API (`SpeechRecognition` + `speechSynthesis`) with graceful fallbacks — typing works everywhere.
- **Persistence:** `localStorage` only. Nothing leaves the browser; no accounts, no tracking.
- **Files:** `index.html` · `css/styles.css` · `js/app.js` (UI/state/speech) · `js/engine.js` (analysis) · `js/data.js` (topics + extractor)

## Security (Cloudflare)

All apps are hardened at the Cloudflare edge: a security Worker (`cloudflare/security-worker/`) plus per-app `_headers` ship strict CSP (no inline/eval scripts), HSTS, frame/referrer/permissions lockdowns, probe-path blocking, and a fail-closed Turnstile verify endpoint — with WAF/dashboard steps in `cloudflare/waf-and-dashboard.md`. Full model, deploy steps, and honest residual risks: **[SECURITY.md](SECURITY.md)**.

## Run it

```bash
# Option A: just open it
open index.html        # macOS — or double-click

# Option B: serve it (recommended for speech features)
python3 -m http.server 8000
# then visit http://localhost:8000
```

Voice teaching works in Chrome/Edge (SpeechRecognition); read-aloud works in Chrome/Edge/Safari. Everything else — including the full teach → score → re-teach loop — works in every modern browser, offline.

## Team & credits

Built during Ryze Hacks 2026 (Dec 10–17, 2026) for the themes *AI in Education*, *Accessible Education*, and *Student Wellbeing & Productivity*. Evidence base: Dunlosky, Rawson, Marsh, Nathan & Willingham (2013), "Improving Students' Learning With Effective Learning Techniques," *Psychological Science in the Public Interest*. Typeface: Atkinson Hyperlegible (Braille Institute).
