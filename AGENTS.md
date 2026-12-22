# UniHub — Agent Instructions

UniHub is a student portal for the Agricultural University of Georgia (Agruni, agruni.edu.ge). Students sign in with their `@agruni.edu.ge` Google account. They see their lecture schedule, exam dates, grades and GPA, tuition payments, and shared lecture notes. The whole interface is in Georgian.

- **Live:** https://unihub-edu.vercel.app (a free Vercel address; there is no own domain yet).
- **Code:** https://github.com/sabajanelidze/UniHub (public; the old `000Janela000` address redirects here repo, branch `master`).
- **Who made it:** Saba, as an Agruni student. It started as a schedule and exam tracker and grew into a full student portal. The goal is to replace EMIS (the university's own student system, emis.campus.edu.ge) as the students' daily tool. Saba's portfolio describes it as a pilot with the university.
- **Two parts:** the Next.js web app, and a Chrome extension called "UniHub EMIS Connector" (on the Chrome Web Store, ID `fhogblehhkpclmeoflmjpjcfldpmnlpa`).
- **State:** dormant since 2026-04-18. See `STATUS.md`.

**This file is shared by every AI agent.** Claude Code reads it through `CLAUDE.md`. Codex reads it directly. Keep tool-specific notes out of here.

**Shared rules for all projects:** `../_shared/README.md`. Before social media, Codex, video or browser work, read the matching file in `../_shared/playbooks/`. 🔒 Locks there can't be overridden here.

---

## Start of every session
1. Read `STATUS.md`.
2. Run `git status`. It should be clean, or match what `STATUS.md` says.
3. Before you trust an old doc (`docs/`, `openspec/`, `ANALYSIS.md`), check it against the code. Many of them are out of date (see "Old docs" below).

## End of every session
1. Update `STATUS.md` (log + open problems + next steps).
2. Commit with the repo's commit style (see "Rules").
3. **Ask Saba before pushing code.** A push to `master` publishes the live site at once (Vercel builds every push). Docs-only pushes are fine.

## Where things live
Checked against the code on 2026-10-08.

| Path | What it is |
|---|---|
| `src/app/layout.tsx` | Root layout: theme provider + login session provider, Georgian title and description. |
| `src/app/page.tsx` | Login page. Google sign-in, `@agruni.edu.ge` accounts only. |
| `src/app/onboarding/` | First-visit wizard, 2 steps: faculty, then year + group. |
| `src/app/setup/` | Set-up page for the EMIS Chrome extension. Links to the Chrome Web Store. |
| `src/app/privacy/` | Privacy policy page (Georgian). |
| `src/app/dashboard/` | The logged-in app. `layout.tsx` holds the sidebar (desktop), the bottom nav (mobile) and the login check. Pages: home (today's lectures, next exams, GPA, quick links), `schedule/` (week grid, 3 view modes), `exams/` (list with search and filters, grouped by date), `grades/` (grades + GPA from EMIS, or a set-up prompt), `conspects/` (+ `upload/`), `billing/` (ფინანსები: tuition, grants, payments from EMIS), `settings/` (profile, theme, about, sign-out). |
| `src/app/api/` | Server routes (code that runs on Vercel, not in the browser): `auth/[...nextauth]` (Google login), `sheets/exams`, `sheets/lectures`, `emis/token` (POST/GET/DELETE: keeps the EMIS token in a cookie), `emis/proxy` (forwards allowed calls to EMIS), `discover` (finds the current sheet links on agruni.edu.ge), `push/subscribe`, `push/send`, `conspects` (+ `[id]`, `[id]/vote`), `upload`. |
| `src/lib/` | Shared logic: `auth.ts` (NextAuth set-up), `google-auth.ts` (Google Drive access through Saba's university account, for the lecture file only), `subject-matcher.ts`, `group-decoder.ts`, `exam-types.ts` (reads Georgian exam types), `schedule-utils.ts`, `storage.ts` (browser storage keys), `sheets/` (Google Sheets parsing and caches), `db/` (database schema and client). |
| `src/hooks/` | React hooks: `use-emis.ts`, `use-emis-subjects.ts`, `use-exams.ts`, `use-schedule.ts`, `use-user-group.ts`. |
| `src/components/` | `ui/` (shadcn/ui parts), `layout/` (extension banner and modal), `onboarding/`, `auth/`, `theme-provider.tsx`. |
| `src/data/subject-map.json` | A list that maps subject names between the exam sheet, the lecture sheet and EMIS. Refresh it each new semester. |
| `src/types/` | TypeScript types: exam, lecture, group, Chrome APIs. |
| `extension/` | The Chrome extension (Manifest V3, version 1.2.3). `content.js` reads the EMIS login token, `sync.js` hands it to the web app, `background.js` passes messages, `popup.html/js` shows the connection state, `icons/` has 16, 48 and 128 px icons. |
| `scripts/` | `get-refresh-token.js`, `package-extension.sh`, `e2e-extension-test.mjs`, `watch.mjs` (read-only health check) (see "Run, check, deploy"). |
| `public/` | Icons, `manifest.json` (makes the site installable as an app, a "PWA"), `sw.js` (service worker: a background script, only for exam reminders; it must never save pages). |
| `data/` | Local file cache (`exams.json`, `lectures.json`). Gitignored. |
| `vercel.json` | Cache headers and the daily cron job (a timed task). |
| `drizzle.config.ts` | Database tool config. Reads `DATABASE_URL`. |
| `docs/` | Older docs. `PROGRESS.md` is the old progress tracker. Also `v2-roadmap.md`, `emis-research.md`, `phases/` (v1 build phases), `v0-prompts*.md` (design prompts). |
| `db/` | SQL files that Saba runs by hand in Neon. |
| `docs/monitoring.md`, `docs/research/` | Current: how errors and page views are tracked; research, one file per question. |
| `brain/` | `product.md` (what UniHub is and what matters most) and `brand-voice.md` (read before writing any text a student sees). |
| `decisions/` | One file per real choice. Only Saba accepts one. |
| `private/` | Marketing, strategy, feedback, watch reports. **Not in git**, because the repo is public. Only in the main folder, never in a worktree. |
| `.github/workflows/checks.yml` | Meant to run lint, typecheck, tests and build on every push. GitHub does not start it yet (`STATUS.md`), so run them yourself. |
| `ANALYSIS.md` | Design notes from 2026-03-31: extension flow, settings page, grades page. |
| `openspec/` | OpenSpec (a "write the spec first, then build" planning tool): `config.yaml` and one change, `changes/student-portal-v2/`. |
| `.claude/` | Claude Code settings, commands and skills. See `CLAUDE.md`. |
| `STATUS.md` | Current state and log. |

## Run, check, deploy
- `npm install`: run once per machine. The repo uses npm (`package-lock.json`). Dependencies don't sync between the PC and the Mac.
- `npm run dev`: dev server at http://localhost:3000. It needs `.env.local` (gitignored, never commit it).
- `npm run build`: the production build. Run it before you say a code task is done.
- `npm run lint`, `npm run typecheck`, `npm test`: run all three, plus the build, before you say a code task is done. Three old lint warnings are known.
- **Tests:** unit tests sit next to the code (`src/**/*.test.ts`, Vitest). They cover group codes, schedule, exam sheets, subject matching, the EMIS token check and the monitoring filter. The extension has its own test, `node scripts/e2e-extension-test.mjs`. It uses Playwright to check the extension's "log in to EMIS, then come back to UniHub" flow against fake local copies of both sites. It opens a real browser window (extensions need one).
- `npm run package:extension`: builds `dist/unihub-extension-<version>.zip` for upload to the Chrome Web Store. It needs `bash` and `zip`. Git Bash on the PC has no `zip` (checked 2026-10-08), so run it on the Mac, or install `zip` first.
- `node scripts/get-refresh-token.js`: one-time Google set-up. It opens a Google sign-in for the `@agruni.edu.ge` account and saves a refresh token (a long-lived Google login key) in `.env.local` as `GOOGLE_REFRESH_TOKEN`. It never prints it. Then copy it to Vercel. It reads `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from `.env.local`, and needs port 3000 free.
- **Deploy:** Vercel project `unihub` (team `janelas-projects-f87aa52d`), connected to GitHub. Every push to `master` builds and publishes production. Checked 2026-10-08: production runs commit `a3c0c9b`, the latest commit. Plan: free Hobby tier (from the old notes; not re-checked).
- **Release gate:** Vercel runs `npm test && npm run build` (`buildCommand` in `vercel.json`). The build also runs lint errors and types. If anything fails, the live site stays on the old version. See `decisions/0001`.
- **From idea to release:** `.claude/skills/ship-intent/SKILL.md` has the 7 steps and the places where you stop for Saba. Any agent can follow it.
- **Deploy safety:** never run the `vercel` CLI from the repo root without naming the project. Do a dry run or a preview first. See `../_shared/standards/repo-conventions.md`.
- **Extension release:** bump `version` in `extension/manifest.json`, run `npm run package:extension`, then upload the zip in the Chrome Web Store developer console (https://chrome.google.com/webstore/devconsole). Google reviews each version before users get it.

## Environment variables (names only)
The real values live in Vercel (project `unihub` → Settings → Environment Variables) and in your local `.env.local`. Never print them or copy them into a file that syncs or is committed. There is no `.env.example` file.

| Name | What it's for |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | The Google OAuth client (OAuth = the "Sign in with Google" system). Used for student sign-in and for reading Sheets/Drive. Google Cloud project `unischedule-490612`. |
| `GOOGLE_REFRESH_TOKEN` | A long-lived Google key from Saba's student account `sjane2021@agruni.edu.ge`. It lets the server read the lecture file, which only university accounts can open. |
| `NEXTAUTH_URL` | The site's own address: `http://localhost:3000` locally, the live address on Vercel. |
| `AUTH_SECRET` | NextAuth's signing secret. NextAuth reads it by itself; our code doesn't name it. |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Web push keys. VAPID is the key pair that proves push messages come from us. `VAPID_SUBJECT` is a `mailto:` contact address. |
| `CRON_SECRET` | Protects `/api/push/send`, so only the cron job can call it. |
| `DATABASE_URL` | The Neon Postgres database (a hosted database) for shared notes. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob (file storage) for uploaded notes. The `@vercel/blob` package reads it by itself. |
| `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_AUTH_TOKEN` | Optional. Error tracking (`docs/monitoring.md`). Off when not set. |
| `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` | Optional. Page views (`docs/monitoring.md`). Off when not set. |
| `VERCEL` | Set by Vercel automatically. The code uses it to keep the file cache in `/tmp` on Vercel. |

## Rules
- **Commits:** one subject line `type(scope): summary` or `type: summary`, in English. Types used: `fix`, `feat`, `refactor`, `docs`, `chore`, `perf`. Example: `fix(emis): reject expired JWTs at every layer + extension 1.2.3`. Fixes often have a short body that explains the cause. Almost every commit (80 of 84) ends with a `Co-Authored-By:` line for the AI agent. Keep this style.
- **Commit per phase:** when working in phases, commit after Saba confirms each phase.
- **Georgian UI:** all interface text is hard-coded Georgian. There is no translation system (it was removed). Note: `openspec/config.yaml` still says "i18n" and an indigo color. That is out of date; this file wins.
- **Named exports only.**
- **Path alias:** `@/*` points to `src/*`.
- **Mobile first:** design for 375px wide screens first, then scale up.
- **Server-side data:** fetch Google Sheets and Drive data only in API routes, never in the browser.
- **Login required:** every `/dashboard/*` page needs Google sign-in.
- **EMIS proxy whitelist:** `/api/emis/proxy` only forwards the EMIS endpoints listed in `ALLOWED_ENDPOINTS` in `src/app/api/emis/proxy/route.ts` (21 endpoints on 2026-10-08). Add a new endpoint there on purpose, never open the proxy to everything.
- **Live address is hard-coded** in `extension/manifest.json`, `extension/popup.html`, `src/app/privacy/page.tsx` and `.claude/skills/update-subject-map.md`. Change all of them together if the address changes.
- **Public repo:** never commit `.env*`, keys, `private/`, student data, or `.claude/settings.local.json`.
- **Plain, simple words** in all docs and notes.

## Overrides of the shared rules
- **Commit style** (kept from the repo's own history, since 2026-03): types `feat` / `fix` instead of `feature` / `bugfix`, short commit bodies are OK, and commits end with a `Co-Authored-By:` line. Reason: existing repos keep their habits (`../_shared/standards/repo-conventions.md`). Recorded 2026-10-08.
- **Sentry:** no session replay and no traces, not even on errors. Reason: the screens show grades and payments. Recorded 2026-12-22.

---

## Project knowledge
Moved here from the old `CLAUDE.md` on 2026-10-08. Facts marked "checked" were re-checked against the code that day.

### Tech stack
Next.js 14.2 (App Router) · TypeScript · Tailwind CSS v3 · shadcn/ui ("base-nova" style; ready-made UI parts copied into `src/components/ui/`) · next-themes · lucide-react (icons) · recharts (charts) · papaparse + xlsx (read spreadsheet files) · date-fns · googleapis + google-auth-library · NextAuth.js v5 (beta) · Drizzle ORM + Neon Postgres · Vercel Blob · web-push · Chrome extension (Manifest V3).

### Login (authentication)
- NextAuth.js v5 with the Google provider (`src/lib/auth.ts`).
- Only `@agruni.edu.ge` emails can sign in (checked in the `signIn` callback).
- The session is a JWT (a signed token kept in a cookie). There is no session database.
- Flow: not logged in → `/`. No group chosen yet → `/onboarding`. Otherwise → `/dashboard`. The dashboard login check is in `src/app/dashboard/layout.tsx` (checked).

### Data pipeline
- **Exams:** two public Google Sheets (midterms and finals), downloaded as `.xlsx` with no login (`src/lib/sheets/fetch-exams.ts`). Tab names are dates (`DD/MM`, exported as `DDMM`). The year comes from the link label on agruni.edu.ge.
- **Lectures:** the Drive API downloads the `.xlsx` file. The code reads the sheet "Total Schedule as a List". About 1,741 lectures.
- **Caching:** 3 layers. 1) In memory, 2) a file cache (`data/*.json` locally, `/tmp` on Vercel, where it only lasts while the same server copy stays "warm"), 3) the Google API. Cache life (checked): 24 hours by default, 7 days for lectures. (The old notes said 1 hour; that is out of date.)
- **Subject matching** (`src/lib/subject-matcher.ts`): exact match first, then Roman ↔ Arabic numbers (e.g. "II" = "2"), then without the text in brackets. Theory classes win over lab classes.
- **Sheet discovery** (`src/lib/sheets/discover-urls.ts`): finds the current sheets on agruni.edu.ge by their Georgian link labels. If the page fails, it uses the known IDs in that file (update them each semester). `/api/discover` shows the result.

### Google set-up
- OAuth client: Google Cloud project `unischedule-490612` (client ID starts with `414032735105-`).
- Scopes (permissions asked for): `spreadsheets.readonly`, `drive.readonly`, `userinfo.profile`, `userinfo.email`.
- The refresh token comes from `sjane2021@agruni.edu.ge`. It is needed for the lecture file, which only university accounts can open.
- The exam sheets are public, so they need no Google key.

### Group codes
A group code says the faculty, the start year and the group number. Example: `con24-01` = Civil Engineering, started 2024, group 1. Decoder: `src/lib/group-decoder.ts`.

| Prefix | Faculty | Example |
|---|---|---|
| agr | Agronomy | agr24-01 |
| chem | Chemistry | chem24-01 |
| bio | Biology | bio24-01 |
| food | Food Technology | food24-01 |
| eno | Viticulture-Winemaking | eno24-01 |
| vet | Veterinary | vet24-01 |
| for | Forestry | for24-01 |
| land | Landscape Management | land24-01 |
| elec | ECE (Electrical & Computer) | elec24-01 |
| con | Civil/Construction Engineering | con24-01 |
| mech | Mechanical Engineering | mech24-01 |
| (none) | First Year Common | 25-01 |
| MAGR | Master's Agronomy | MAGR25 |

First-year students (year = 1) have no prefix, just `YY-NN` (e.g. `25-01`). Their faculty is saved in the profile, not in the group code.

### EMIS integration (built)
EMIS is the university's student system. Background research: `docs/emis-research.md`.
- EMIS address: `https://emis.campus.edu.ge`. Students log in to it with Google (`/student/auth/google`). EMIS's own Google client ID (public, not a secret): `95206704161-7vdt8olo1jdndsukt5k5brb3ua8fgta2.apps.googleusercontent.com`.
- EMIS keeps its login token (a JWT) in the browser's `localStorage` under `Student-Token` and sends it as `Authorization: Bearer <token>`.
- EMIS allows calls from any website (CORS = the browser rule about cross-site calls; EMIS sends `Access-Control-Allow-Origin: *`). So our server can call the EMIS API.
- **Why a Chrome extension:** a web page can't read another site's `localStorage`. Pop-ups and iframes were tried and blocked. The extension reads the token on emis.campus.edu.ge and hands it to UniHub.
- **Token flow:** the extension captures the token → `sync.js` posts it to `/api/emis/token` → the server keeps it in an `httpOnly` cookie (a cookie page scripts can't read) → `/api/emis/proxy` calls EMIS with it. Expired tokens (about 24 hours) are rejected everywhere (commit `3e08e68`).
- API paths start with `/student/`.

Confirmed EMIS endpoints (from the research):

| Endpoint | Method | Data |
|---|---|---|
| `/student/students/getDetails` | POST | Student profile, group, program |
| `/student/result/get` | POST | Grades / results |
| `/student/registration/getStudentData` | GET | Enrollment data |
| `/student/registration/getRegistrationBooks` | POST | Registered courses |
| `/student/registration/getProgram` | POST | Curriculum / program |
| `/student/tables/getAcTables` | POST | Academic tables / schedule |
| `/student/arch/getProgram` | POST | Program structure |
| `/student/bib/getItems` | POST | Library items |
| `/student/chancellery/getUserInfo` | GET | User info |
| `/student/login` | POST | Username/password login (needs reCAPTCHA) |
| `/student/checkUsername` | POST | Check if a username exists |

The proxy whitelist now has more (21 in total), for example the billing endpoints (`/student/billing/...`) used by the billing page.

### Shared notes ("conspects")
Conspects are lecture notes that students upload and share.
- Database: Neon Postgres through Drizzle ORM (a TypeScript database library). Schema in `src/lib/db/schema.ts`: tables `users`, `conspects`, `votes`. There is no `drizzle/` migrations folder in the repo.
- Files: Vercel Blob, through `/api/upload`. Max 10 MB. Allowed: PDF, Word, PowerPoint, PNG, JPEG.
- Features: upload, list, up/down votes.
- Whether the database and the Blob store are set up in production: not checked (see `STATUS.md`).

### Exam reminders (push notifications)
- One message per device each morning (cron at 04:00 UTC, 08:00-08:59 in Tbilisi) for exams today, in 1, 3 or 7 days. Why not hourly: `decisions/0002`.
- Code: `src/lib/reminders/` (`digest.ts` picks exams and words the message, `send.ts` sends, `store.ts` database, `subscription.ts` checks sign-ups, `device.ts` runs in the browser), `src/components/reminders/`, `/api/push/subscribe`, `/api/push/send`.
- Exams are matched by group code only. Exams without a group get no reminder.
- `last_sent_on` in `push_subscriptions` stops a second message on the same day.
- A new push key (VAPID) means every student must turn reminders on again (the card then shows "off"). Empty the table at the same time, or the daily run keeps failing on the old rows.
- Rows are found by push address only. Never match them by `session.user.id`: NextAuth makes a new random id at every sign-in.
- Table: `db/push_subscriptions.sql`. Live state: `STATUS.md`.

### Design system ("Emerald & Gold", made with v0.dev)
- Primary color: emerald green (oklch hue 160). Accent: gold (oklch hue 85).
- Logo: an SVG hexagon with a "U" letter and a gold dot.
- Dark mode: deep green tones.
- Fonts: Inter for Latin letters, the system font for Georgian.
- Mobile: bottom nav with 3 tabs (Dashboard, Schedule, Exams) + a "More" drawer.
- Desktop: a fixed sidebar, 240px wide.
- Glass-style cards on the login, onboarding and setup pages. Moving gradient backgrounds on full-screen pages.

### v2 roadmap (from the old notes)
- Phase 1, v0.dev design: done.
- Phase 2, dashboard + navigation: done.
- Phase 3, EMIS integration: done (extension, proxy, `useEmis` hook, grades page). Billing page added later.
- Phase 4, conspect sharing: the code exists (database, upload, votes). Production state not checked.
- Phase 5, polish + production: to do (final UI, speed, SEO, error tracking).

### Old docs
These are kept for history. Check them against the code before you trust them.
- `docs/PROGRESS.md`: the old progress tracker ("v2 in progress"). `STATUS.md` replaces it.
- `openspec/changes/student-portal-v2/tasks.md`: all 66 boxes are unchecked, but much of it is built.
- `openspec/config.yaml`: its project summary is older than this file (indigo color, i18n).
