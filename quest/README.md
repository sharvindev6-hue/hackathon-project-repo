# PathQuest — a Duolingo-style learning app

Learn Spanish in 5 minutes a day: winding path with locked nodes, hearts, XP, gems, day streaks, daily quests, a leaderboard, and bite-size lessons — plus a **Teach Pip boss round** at the end of lessons where you explain the Spanish back in your own words.

## Open it

The dev server from the repo root serves it (already running):

**http://127.0.0.1:4173/quest/**  (use 127.0.0.1, not localhost — this machine's localhost resolves to IPv6 and the server binds IPv4)

Or serve the folder yourself:

```bash
python3 -m http.server 4173 --bind 127.0.0.1   # run from repo root, then open /quest/
```

## What's inside

- **3 units × 4 lessons = 85 questions** (`js/data.js`): Greetings (incl. alphabet, ñ, and ser vs. estar), Food & drink (incl. el/la gender), Around town (numbers to veinte) — every lesson ends with a Teach Pip boss round
- **6 exercise types:** multiple choice, tap-the-tiles sentence building, listening (Web Speech, `es-ES`), typing (accent-insensitive, with accent-key buttons), matching pairs, and teach-back boss rounds with a live idea checklist
- **Game systems:** hearts (wrong answers cost one; refill over time, via a real 3-question practice round, or with 25 gems), XP + perfect-lesson bonus, gems earned from daily quests (+5/+10/+15) and perfect lessons, day streaks (local time), daily quests, a demo-bot practice leaderboard (labelled as such), confetti results, WebAudio sound effects with mute
- **Persisted progress** in `localStorage` (`pathquest.v1`) — path unlocks, streak, stats
- Mascot **Pip the fox** (original SVG) reacts happy/sad to your answers

## Files

- `index.html` — path view, lesson player, results, out-of-hearts modal
- `css/styles.css` — vibrant gradient design system: glossy 3D nodes, spring animations, animated background shapes, canvas particle confetti (all icons are custom inline SVG — no emojis)
- `js/data.js` — curriculum (question constructors: `mc`, `tiles`, `listen`, `type`, `match`, `teach`)
- `js/app.js` — path rendering, lesson engine, hearts/XP/streak economy, sounds, speech

No build step, no backend, no API keys. To add a lesson, append questions to a lesson in `js/data.js` — the engine handles the rest.
