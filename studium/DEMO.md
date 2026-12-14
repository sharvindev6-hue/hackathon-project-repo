# Studium — 90-second demo script

**Rule:** narrate through every click. If a click fails, say the fallback line (last column)
and keep moving — the story must never stop for the technology.

## Before you record (2 minutes)

- [ ] Serve the **production build** (`npm run build`, then `npm run preview` or the deployed
      Vercel URL). The service worker does **not** register under `npm run dev`, so the offline
      beat at 1:17 only works on a production build. See `OFFLINE.md`.
- [ ] Use a fresh browser profile (or clear site data) so onboarding shows.
- [ ] Rehearse once with this exact profile so today's quests are completable: answer a few
      quiz questions before filming, so the **Claim +50 XP bonus** button is active at 1:12.
      If it isn't, use the fallback line at 1:12 — do not fake the claim.
- [ ] Zoom to ~125%, cursor visible, notifications off. Have the Placement results screen
      reachable (screenshot in `SUBMISSION.md` checklist) as a visual fallback.
- [ ] Time yourself: if you pass 1:12 before the offline reload, skip the Path-node point and
      go straight to the quest card (same screen).

## Script

| Time | Say (voiceover) | Do (exact clicks) | If it fails, say |
|---|---|---|---|
| 0:00–0:10 Hook | "ChatGPT answers. Studium teaches. This is an AI tutor for Ontario Grades 7 to 12 that works offline — no account, no key, no wifi." | Dashboard already open behind title card. Smile at the calm board, don't scroll. | "The idea is simple: teach first, then prove it stuck." |
| 0:10–0:18 Onboard | "Thirty seconds in: your name, your Ontario grade, your subjects. That's the whole setup." | Onboarding overlay: type name → **Ontario grade** dropdown → pick **Grade 9** → leave Mathematics + Science chips selected → **Start learning**. | "Onboarding is just grade and subjects — everything else is changeable in Settings." Cut to Dashboard. |
| 0:18–0:36 Placement | "The Placement Check asks 12 questions, two per subject. Get one right, the next gets harder — watch the label step from easier to standard to harder. Miss, and it eases off. That's the adaptation." | Sidebar **Placement** → confirm grade → **Begin placement**. Answer 4 questions live, picking one correct then one wrong on camera so the *Easier / Standard / Harder question* label visibly moves. Montage-cut the rest (speed-ramp or hard cut). | "It's a screener, not a grade — nothing here counts toward mastery." Cut to results screenshot / pre-run results. |
| 0:36–0:44 Results map | "Here's your map: a readiness bar per subject — ready to stretch, on track, or start with foundations — and Studium points straight at your first lesson." | Results screen (*"X of 12 — here's your map"*): sweep cursor across the six subject bars, land on the weakest → click **Start first lesson: …**. | "Even a wrong answer is useful: it tells Studium where to start teaching." |
| 0:44–0:52 First lesson | "Every topic opens as a lesson: the idea in plain words, a worked example, the steps, then try it yourself — before a single quiz question." | Lesson view: click the **Steps** chip (page jumps), scroll past **Worked example**, pause on **Try it yourself**. Optional flourish if time: **Ask the tutor** chip → type `Solve 3x + 5 = 20 step by step`. | "Teach, show, then let the student produce the step. That's the whole pedagogy in one screen." |
| 0:52–1:07 Math Path | "And maths gets its own map. Grades 7 to 9 are shared, then the route splits — university, or applied and college. Watch MFM2P, the Grade 10 applied route: populated now, not a placeholder. Tap a topic, straight into its lesson." | Sidebar **Math Path** (Σ icon) → sweep across the split (shared Grades 7–9 → university / applied branches; applied nodes now populated) → expand **MFM2P** → tap a topic (e.g. *Modelling Linear Relations & Systems*) into its lesson. | "Every node is live topics from the library — if MFM2P is collapsed, tap its header to expand, then tap a topic." |
| 1:07–1:12 Path node | "Progress is a trail, not a test score. Nodes unlock in prerequisite order; hit 80% on a topic quiz and the node stamps itself." | Sidebar **Path**: point at the pulsing **START** node, a locked node and a stamped node (no tap — the Math Path tap already opened a lesson). | "Same syllabus as the Planner — you can see the prerequisites instead of just a list." Stay on Path, point at a stamped node. |
| 1:12–1:17 Quest claim | "Daily quests turn 'study somehow' into ten minutes today — and finishing them pays a bonus." | On Path (or Dashboard) **Today's quests** card: gesture across the progress bars → click **Claim +50 XP bonus** → *"Bonus claimed — nice work today"* appears. | "Quests track real actions — questions answered, cards reviewed. When the bars fill, the bonus unlocks." Don't click if it isn't active. |
| 1:17–1:25 Dashboard + offline | "Dashboard's next-best-step card now recommends exactly what to do next. And watch this — wifi off." *(beat)* "Still here. Whole syllabus, offline." | Sidebar **Home/Dashboard**: show *Next best step* and *Recommended for you* → **Start lesson**. Then DevTools **Offline** (or airplane mode) → reload → app loads from cache. | "Studium is local-first: your cards, plans and progress live only on this device, so offline is not a degraded mode — it's the default." If reload is slow, narrate over the loading shell. |
| 1:25–1:30 Close | "Not an answer machine — a tutor that makes you do the thinking, and proves it worked. 215 topics, 717 questions, fully offline. Studium." | Hold on Dashboard. End card: **Study calmly. Remember deeply.** + live URL. | Same line, over the screenshot montage. End on the tagline either way. |

## Fallback lines (keep in your pocket)

- **Placement won't start / questions don't load:** "Placement is a 12-question screener — two per
  subject, difficulty adapts per answer. Here's a completed map from rehearsal." (Show results screenshot.)
- **Service worker not active (dev build):** "Offline registers on the production build — this is
  exactly why we deploy to Vercel; the deployed URL does it live." (Switch to the deployed tab.)
- **Math Path node collapsed:** "Grades 7–9 are shared; after Grade 9 the route splits —
  tap MFM2P to expand it, then tap any topic into its lesson."
- **Quest claim inactive:** "The bonus unlocks when today's quests complete — same actions that
  drive the Path, no separate grind."
- **Offline reload shows a stale page:** "First visit caches the shell; we bump the cache version
  on every offline change — details in `OFFLINE.md`."
- **Anything else breaks:** "Everything you'd see is in the screenshots — the loop is:
  diagnose, learn, prove it, lock it in." Cut to the `SUBMISSION.md` screenshot sequence and
  finish the narration on time.

## Cut list (if you must trim to 60s)

Drop 1:07 Path-node point (keep the wide Path shot), merge 0:36 results into the last placement
answer, and shorten the hook to one sentence. Never drop: the adaptive-difficulty label, the
per-subject map, or the offline reload — those three beats carry Innovation, Impact and Technical.
