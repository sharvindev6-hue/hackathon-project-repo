# Devpost submission pack — TeachLoop

Copy-paste ready. Judging: Innovation 20 · Impact 25 · Technical 25 · Design 15 · Presentation 15.
Opt in to **all track prizes** (AI in Education, Accessible Education, Wellbeing & Productivity, Best Design) — TeachLoop genuinely covers each, and track prizes go to the next-best project in that track.

## Title
TeachLoop — Learn it by teaching it

## Tagline (one line)
Nova knows nothing. You teach Nova your topic by voice or typing — then watch exactly which ideas landed, which gaps remain, and re-teach them tomorrow in 2 minutes.

## Devpost "about" text

**The problem**
Most students study by rereading and highlighting. It feels like learning, but the gaps stay invisible until the exam. Passive review is rated low-utility compared with practice testing and distributed practice (Dunlosky et al., 2013).

**Our solution — flip the tutor**
TeachLoop reverses the usual model. Meet Nova, a curious companion who knows *nothing* yet. You teach Nova your topic in your own words, by voice or typing. As you teach:
- Nova's **brain map** fills with the key ideas you've actually explained
- Nova asks follow-up questions about ideas you skipped
- Nova gets gently confused by classic misconceptions ("Plants get food from the soil?" — *"Hmm, wait…"*)
- You finish with a transparent **Teach Score**: Coverage, Clarity, and Connection — plus the exact gaps to re-teach

Nova "forgets" overnight, so a 2-minute re-teach tomorrow is when it sticks. Spaced retrieval, scheduled automatically.

**Built for every learner — all three tracks in one loop**
- *Accessible Education:* voice-first teaching for dyslexic students, read-aloud with sentence highlighting, plain-language mode with a built-in glossary, Atkinson Hyperlegible type, and one-tap dyslexia-spacing / high-contrast / large-text / calm-motion toggles on the first screen.
- *Student Wellbeing:* an energy check-in sets a gentle session goal (3/6/10 min), breathing-reset breaks, and language that never shames — Nova says "I'm still missing…" never "wrong."
- *AI in Education:* an on-device TeachBack engine listens for *ideas* (not exact wording), extracts key ideas from any pasted notes, and scores clarity and connection — no API key, no server, works offline.

**How we built it**
Vanilla HTML/CSS/JS (no build step, no backend). `js/engine.js` does stemming + phrase matching for idea coverage, a transparent clarity composite, per-topic misconception patterns, and a rule-based plain-language simplifier. The Web Speech API powers voice teaching and read-aloud, with typing as a universal fallback. Sessions persist in localStorage as Nova's memory. Deployed as a static site — the demo cannot be down.

**What's next**
LLM-powered open-ended misconception detection behind the same interface; teacher view aggregating a class's gaps; multilingual voice teaching. The loop stays the same: teach, surface gaps, re-teach.

## Tools / APIs / AI models (Devpost field)
HTML5, CSS3, vanilla JavaScript · Web Speech API (SpeechRecognition + speechSynthesis) · Atkinson Hyperlegible & Fraunces fonts · On-device TeachBack engine (custom stemming/coverage/clarity analysis — no external AI API, by design, for reliability and privacy) · localStorage · No backend, no API keys.

## Ryze Submission ID
`[paste your ID from ryzeapp.org/hackathon here before submitting]`

## 3-minute demo video — shot-by-shot script

Record at 1080p, Chrome fullscreen. Enable "Nova reads aloud" toggle ON. Total ≈ 2:45.

| Time | On screen | Say / do |
|---|---|---|
| 0:00–0:20 | Landing page. Hover the access toggles. | "Most students reread notes they think they know. TeachLoop flips it: the student teaches an AI that knows *nothing* — and the gaps can't hide." |
| 0:20–0:45 | Click **Teach Nova this** on *How plants make food*. Pick **Okay · 6 min**. | "Meet Nova. Quick energy check-in first — wellbeing sets the session length. Now I teach." |
| 0:45–1:30 | Type/teach (use mic if quiet): *"Plants get food from the soil, using sunlight…"* then correct yourself after Nova reacts. | Nova goes **confused**: "I thought plants eat food from the soil…" — "See? That misconception just surfaced in ten seconds. Now watch the brain map fill as I teach properly." Teach the remaining ideas in your own words; brain map fills live; Nova happy. |
| 1:30–2:00 | Click **Show me what I taught + what's next 🎉**. | "Coverage, Clarity, Connection — every score explains itself. And these exact gaps save to Nova's memory for tomorrow's two-minute re-teach." |
| 2:00–2:25 | Click **Teach my next steps** (one round), then Back home → scroll to **"Use my own notes"**, load the sample paragraph, extract ideas. | "Works for *any* subject — paste your own notes and Nova builds its brain map from your material. No signup, no API key, works offline." |
| 2:25–2:45 | Home screen. Toggle **Dyslexia-friendly spacing** + **High contrast** on/off; play a read-aloud. | "Voice-first, dyslexia-friendly, plain-language, calm by design. AI in Education, Accessible Education, and Wellbeing — one loop: teach it, gap it, re-teach it. I'm TeachLoop. Thank you." |

**Recording tips:** rehearse the misconception line once (it's scripted to trigger on "food from the soil"). If mic echo is an issue, type instead — the demo works identically. End-card: repo + live link for 5 seconds.

## Submission checklist
- [ ] Register at ryzeapp.org/hackathon → save Ryze Submission ID (required field above)
- [ ] Join hackathon on Devpost; opt in to all track prizes
- [ ] Deploy static site (GitHub Pages / Vercel) → test the live link in a fresh browser
- [ ] Public GitHub repo with this README
- [ ] Demo video uploaded (YouTube/Vimeo, unlisted is fine) — follow the script above
- [ ] Screenshots: hero, brain-map filling mid-teach, Teach Score report, access toggles on
- [ ] Submit before Dec 17, 11:45 PM PST (Dec 18, 1:45 AM CST)
