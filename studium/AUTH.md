# Accounts: Google sign-in + per-user study setup

Every student gets their own Studium workspace: Google sign-in (or guest/demo)
→ a short setup questionnaire (province → grade → subjects → **exact Canadian
courses** → goal/date/confidence → routine) → a plan, cards and dashboard
scoped to *only* those courses. Example: a Grade 10 student who picks only
Mathematics + **MPM2D** never sees MFM2P (or Grade 9) topics in their plan,
flashcards or next steps. The full library remains browsable in Syllabus.

## Turn on real Google sign-in (5 minutes, free)

Until this is done the app honestly falls back to Guest + a clearly-labelled
**Demo account** — both still get fully separate per-user workspaces, so every
flow is testable without keys.

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → create/select a project.
2. **APIs & Services → OAuth consent screen** → External → app name "Studium",
   support email = you. (Test users: add the Google accounts you'll demo with.)
3. **APIs & Services → Credentials → Create credentials → OAuth client ID →
   Web application.**
4. **Authorized JavaScript origins** — add every origin the app runs on:
   - `http://localhost:5173` (local dev)
   - your production origin, e.g. `https://<your-app>.vercel.app`
5. Copy `.env.example` to `.env.local` and set `VITE_GOOGLE_CLIENT_ID=<your-id>.apps.googleusercontent.com`.
6. Restart `npm run dev` (or redeploy on Vercel with the same env var). The
   official “Sign in with Google” button appears in setup and Settings.

No client secret ever goes in this repo: the browser app only uses the public
client id. Never commit `.env.local` (it's git-ignored).

## How accounts work today

- `src/lib/auth.ts` loads Google Identity Services (GIS), renders Google's
  button, and decodes the returned ID token (`sub`, email, name, picture,
  expiry) into an `AuthUser`. The session (profile + expiry, **not** the raw
  token) is kept in `localStorage` under `studium.auth.v1`.
- `src/store.ts` gives each account its own workspace keys
  (`studium.store.v1.u.<id>`; guests use `.guest`, AI keys likewise). Old
  installs under the bare `studium.store.v1` key migrate to Guest untouched.
  First Google sign-in on a device carries that device's guest progress into
  the account; signing out returns to the guest workspace. Reset in Settings
  wipes only the active account.
- **Security limits (read this):** there is no server, so the ID token can't
  be cryptographically verified server-side — it's decoded in the browser to
  bootstrap the local session. Study data never leaves the device in this
  mode, so this is a per-person workspace, not a security boundary against
  someone with physical access to a shared browser. Don't reuse a "workspace"
  you created this way as proof of identity anywhere else.

## Production path (multi-device sync)

When you're ready for accounts that follow students across devices:

1. **Firebase Auth** (Google provider) replaces GIS in `auth.ts` — same
   `AuthUser` shape, server-verified tokens, built-in session refresh.
2. **Firestore** (or a backend + database) stores one document per user id
   mirroring the persisted store shape; `sanitizePersisted` already validates
   everything coming back.
3. The recommended managed database in this project's catalog is
   **MongoDB Atlas** (free tier) behind a small API that verifies the Google
   ID token before reading/writing a student's document from their `sub` claim.
   Sign-up: https://index.trygravity.com/go/deb127c3-a3b5-4c0f-8d8e-8b78f503adbe
   (set `MONGODB_URI` server-side only — never in browser env vars).

## What the questionnaire stores

On `Profile` (see `src/types.ts`): `province`, `focusedSubjects`,
`focusedCourses` (exact course strings), `mathCourse`, `goal`, `targetDate`,
`studyDaysPerWeek`, `confidence` per subject, `weakTopics`, `helpStyle`
(hints-first / step-by-step / ELI5). `focusedTopicsForProfile`
(`src/lib/personalization.ts`) resolves them to topics; courses are grouped
dynamically from the syllabus data (`course:` string + `grade` + `subjectId`),
so new Canadian courses appear in the picker automatically.

Students can re-run the questionnaire anytime: **Settings → Edit my study setup**.
