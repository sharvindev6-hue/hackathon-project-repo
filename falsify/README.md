# Falsify — Break your wrong ideas

**The misconception lab for students.** Every other study tool teaches you new facts and measures whether
you can repeat them. Falsify targets the opposite problem: the ideas you already believe that feel like
facts and aren't — and the dangerous confidence attached to them.

You **predict** (answer + how sure you are), **observe** a live experiment disagree with you, **explain**
the correct model, then **rebuild** by passing fresh transfer questions. Your calibration — the gap
between your confidence and your accuracy — is measured throughout.

Built for **Ryze Hacks 2026** (themes: Accessible Education + Student Wellbeing & Productivity).

## Run it

```bash
npm install
npm run dev        # local development
npm run build      # production build → dist/
npm run preview    # preview the production build
npm test           # unit tests (vitest)
```

Deploy on Cloudflare Pages (security headers + SPA fallback in `public/_headers` / `public/_redirects`; see `../SECURITY.md`). No accounts, no API keys, no backend — the whole app
runs in the browser and works offline (system voices permitting for read-aloud).

## The six experiments

| # | Belief under test | Live simulation | The "wait, really?" fact |
|---|---|---|---|
| EXP. 01 | Heavier things fall faster | Hammer vs feather drop with dual stopwatches | Apollo 15, 1971: they landed together |
| EXP. 02 | 1/4 is bigger than 1/3 | Pizza bars filling slice by slice | A 1/3 slice is 33%; 1/4 is 25% |
| EXP. 03 | Multiplication always grows numbers | A bar of 8 squeezed by ×0.5 | ×0.5 is division by 2 in disguise |
| EXP. 04 | Summer = closer to the Sun | Orbit + fixed 23.5° axis animation | Earth is closest to the Sun in January |
| EXP. 05 | A tree's mass comes from the soil | 5-year growth timelapse, CO₂ streaming into leaves | Soil −57 g vs tree +75,000 g (same scale) |
| EXP. 06 | After 5 heads, tails is "due" | 120 auto-flips with a running-% chart | The coin has no memory; 50/50 forever |

Each lab: prediction + confidence → animated Canvas 2D experiment → explanation in standard / plain-language /
ELI5 (with read-aloud via the Web Speech API) → two unseen transfer questions → a "Belief repaired" verdict.

## Accessibility, built in (not bolted on)

- **Read-aloud** on every explanation (browser-native speech synthesis, adjustable speed)
- **Three reading levels** for every model: Standard · Plain language · Explain-it-like-I'm-five
- **Dyslexia-friendly layout**: Atkinson Hyperlegible, wider letter/line spacing
- Full keyboard operability, visible focus, `prefers-reduced-motion` respected (simulations jump to their result)
- Works entirely offline — no school network, paywall, or device requirements

## Why this helps (the impact argument)

Students rarely fail because of facts they never met. They fail on **misconceptions they were sure about** —
the illusion of competence. Rereading and flashcards can even deepen false confidence. Falsify inverts the
loop: it makes the wrong idea explicit, lets reality refute it in front of you (the Predict–Observe–Explain
method from science education), measures your confidence honestly, and only counts a belief "repaired" when
you pass questions you haven't seen. Calibration then becomes a trained skill in the app, not a hope.

## Tech

React 19 + TypeScript + Vite, Zustand store with hardened versioned localStorage (sanitization,
corrupt-data backup → reseed with recovery banner), hand-built Canvas 2D simulations, Vitest.
Deliberately **no AI APIs**: the diagnostic is a curated expert-system library, so the demo — and any
student, anywhere — needs nothing but a browser.

## Project layout

- `src/data/beliefs.ts` — the misconception library (probes, explanations ×3 levels, rebuild questions)
- `src/components/Sim.tsx` — the six Canvas experiments
- `src/features/` — Home (lab index), Diagnose, LabRunner, Calibration, Settings
- `src/lib/calibrate.ts` — belief status + calibration math (tested)
- `SUBMISSION.md` — Devpost submission copy · `DEMO_SCRIPT.md` — 3-minute demo shot-by-shot
