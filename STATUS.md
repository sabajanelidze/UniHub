# UniHub — Status

> Read this at the start of every session. Update it at the end.
> Rule: if it matters next session, write it here. Never put secret values here; write only where they live.
> Last updated: **2026-12-22**

## Where we are
- **Live:** https://unihub-edu.vercel.app. Checked 2026-10-08: the home page and `/privacy` answer (status 200). Checked again 2026-12-22 after the release of `a6a8456`: pages and exams answer, lectures still fail (problem 0).
- **Stage:** live and being worked on again since 2026-12-22. The Chrome extension has 6 users. How many students use the site is unknown: page views are prepared but not switched on.
- **Hosting / deploy:** Vercel project `unihub`. Every push to `master` publishes production. Plan: free Hobby tier. A daily cron job (a timed task) calls `/api/push/send`; on the live site it still fails (problem 1).
- **Chrome extension:** "UniHub EMIS Connector", version 1.2.3 in the repo, listed on the Chrome Web Store. Which version the store serves today: not checked.
- **What the code has:** Google sign-in, onboarding, schedule, exams, grades and GPA (from EMIS, the university's student system), billing (from EMIS), and shared notes ("conspects": upload, list, votes). Whether the shared-notes database and file storage are set up in production: not checked.
- **Workspace setup:** "light setup" done on 2026-10-08: `AGENTS.md`, `CLAUDE.md` (now Claude-only), `STATUS.md`. The GitHub homepage link now points to the live address. Not set up yet: own domain, Search Console, analytics, error tracking (Sentry). See "Full setup when this project becomes active" below.
- **Older detailed tracker:** `docs/PROGRESS.md` (with `docs/v2-roadmap.md` and `openspec/changes/student-portal-v2/`). Kept for history; this file replaces it. Parts of it are out of date.

## Waiting for Saba's yes (2026-12-22)
Two finished branches, pushed to GitHub on 2026-12-22 with Saba's yes (worktree on the PC: `.claude/worktrees/agent-flow`). `feat/agent-flow` was released on 2026-12-22 (`a6a8456`). The reminders are not released. Error tracking, page views and the weekly report are still off.

| Branch | What it holds |
|---|---|
| `feat/agent-flow` (released) | `/ship-intent` and `/watch`, `brain/`, `decisions/`, `docs/research/`, unit tests, lint, checks on GitHub, a release gate, error tracking and page views (both off until a key is set) |
| `feat/exam-reminders` (on top of the first) | Working exam reminders |

**Saba decides:**
1. ~~Push both branches.~~ Done. The reminders preview built on Vercel, and Vercel ran the tests before the build. **Not working yet:** GitHub started no checks (`checks.yml`) for 3 pushes, though Actions is on for the repo; cause not known. Saba chose to skip this for now (2026-12-22). The file stays, and the Vercel gate does not need it. Vercel also made no preview for `feat/agent-flow`; all its code is in the reminders preview.
2. ~~Accept `decisions/0001`.~~ Done. Still open: `decisions/0002` (one morning message instead of hourly).
3. Release `feat/exam-reminders`, after the steps below.
4. Turn on the weekly `/watch` report (suggested: Monday 10:00 Tbilisi).

This file is updated only on `feat/exam-reminders`, so the copy in the main folder stays old until that branch is released.

**Saba does, before the reminders go live:**
1. In Vercel (project `unihub` → Settings → Environment Variables), check that these names exist for Production: `CRON_SECRET`, `DATABASE_URL`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`. An agent has no access to that list.
2. In Neon (the database site), open the database that `DATABASE_URL` in Vercel points at, and run `db/push_subscriptions.sql` in its SQL editor. It only adds one new table.
3. Read the new Georgian texts: the card in Settings, the privacy page, and the messages in `src/lib/reminders/digest.ts`.
4. After release: turn reminders on with a real phone and check the next morning.

**Any time:** the new Google key for lectures (problem 0), and the Sentry and Cloudflare steps in `docs/monitoring.md`.

## Open problems (most important first)
0. **The lecture schedule is broken on the live site; exams work again** (found 2026-12-22; failing since at least 2026-10-19). Google rejects the saved `GOOGLE_REFRESH_TOKEN` (`invalid_grant`), both on Vercel and in the local `.env.local`. Why is not known.
   - **Exams: fixed and published 2026-12-22 (`5b8d8fa`), checked live: 578 Agruni exams.** They now come from the public sheets and need no key.
   - **Lectures: need a new key from Saba (HUMAN).** Run `node scripts/get-refresh-token.js`, sign in with the `@agruni.edu.ge` account, then copy the new `GOOGLE_REFRESH_TOKEN` from `.env.local` to Vercel and redeploy. The new lecture file has not been read yet, so its layout may have changed.
   - **Then:** refresh `src/data/subject-map.json` (last done 2026-03-21). It needs the lecture names too.
1. **Exam reminders don't work on the live site. The fix is built and waits for Saba's yes** (`feat/exam-reminders`). What was wrong: `docs/research/2026-12-22-exam-reminders.md`. Plan: `openspec/changes/fix-exam-reminders/`.
   - Known limit: exams with no group in the sheet get no reminder. The Settings card says so.
2. ~~`.claude/settings.local.json` could leak into the public repo.~~ Fixed 2026-10-08 (`6d11d92`): it is in `.gitignore`.
3. **Search engines get no help.** `/robots.txt` and `/sitemap.xml` return 404 on the live site. The home page has no canonical tag (the tag that tells Google the one true address of a page). Checked 2026-10-08.
4. **No error tracking and no analytics yet.** The code is live but off until Saba makes the keys (`docs/monitoring.md`).
5. **The live address is a `.vercel.app` address.** It is hard-coded in the Chrome extension (`extension/manifest.json`, `extension/popup.html`), in `src/app/privacy/page.tsx` and in `.claude/skills/update-subject-map.md`. Moving to an own domain needs a new extension version first (see the full setup list).
6. **Code checks:** done and released (lint, types, unit tests, checks on GitHub, release gate). GitHub does not start its run (see above). Vercel runs the tests before each build; that a failing test stops a release there is not tried.
7. **Old docs are out of date.** `openspec/changes/student-portal-v2/tasks.md` has all 66 boxes unchecked, though much is built. `docs/PROGRESS.md` only says "v2 in progress". `AGENTS.md` now holds the checked facts.
8. **Known security warnings in the packages:** 5 critical, 18 high, 9 moderate in the live packages (`npm audit`, 2026-12-22). Next.js and NextAuth need their own upgrade job, and Saba's yes.
9. **Shared notes probably break after a student signs in again** (read in the code, not tested). NextAuth makes a new random `session.user.id` at every sign-in, and notes, votes and the `users` table use it as the student's id. Uploading with a new id would hit the "one email, one user" rule and fail. Fix: a lasting id from the Google account, in `src/lib/auth.ts`.
10. **Private notes:** one more code job is written in `private/notes/` (main folder only, not in git).

## Next steps
- **Saba (HUMAN):** go through "Waiting for Saba's yes" above.
- **Saba decides (HUMAN):** is UniHub a student side project or an official pilot with Agruni? This decides the domain, the Vercel plan and how much setup is worth it.
- **Then, one `/ship-intent` job each:** security upgrades (problem 8), shared notes (problem 9), the job in `private/notes/` (problem 10). The lecture data and `src/data/subject-map.json` belong to the session "ProjectWise feature status" (problem 0).

## Waiting on someone outside
- Nothing recorded. No contact or agreement with Agruni about the pilot is written down in this repo.

## Full setup when this project becomes active
An ordered checklist from the shared standards, made for UniHub. Markers: **AUTO** = an agent does it alone · **BROWSER** = an agent does it in the Playwright browser after Saba logs in · **HUMAN** = Saba does it. Mark each step done here, with the date.

1. **HUMAN: choose the address.** Today it's `unihub-edu.vercel.app`. Options:
   - Keep the `.vercel.app` address. Free, but it looks less official, and Search Console needs the harder path (step 11b).
   - Buy an own `.ge` name, for example `unihub.ge` (availability not checked). A `.ge` is bought at a Georgian registrar.
   - Ask Agruni for a subdomain, for example `unihub.agruni.edu.ge`. Only if the university agrees. Then the DNS (the internet's address book) belongs to the university, not to Saba's Cloudflare, and steps 3, 6 and 7 need their IT team.
   - See `../_shared/standards/new-domain.md`, step 1.
2. **HUMAN: Vercel plan.** Vercel Hobby (free) is for non-commercial use only. If UniHub starts to earn money (ads, paid features, a paid contract with the university), it needs **Pro**. See `../_shared/standards/web-basics.md`, "Rules".
3. **AUTO: put the domain on Cloudflare DNS** (`new-domain.md`, step 2). For a `.ge`, Saba first points the nameservers to Cloudflare at the registrar (HUMAN).
4. **Prepare the move before you switch.** UniHub-specific, because the extension and Google login are tied to the address:
   - **AUTO (code):** add the new address to `extension/manifest.json` (the `sync.js` content script `matches` and `externally_connectable`) and to `extension/popup.html`. Keep the old address in the lists too. Bump the version. Run `npm run package:extension`.
   - **BROWSER:** upload the new extension zip in the Chrome Web Store developer console. **HUMAN:** wait for Google's review. Switch the address only after the new version is live.
   - **BROWSER:** in Google Cloud project `unischedule-490612`, add `https://<new address>/api/auth/callback/google` to the OAuth client's allowed redirect addresses, and the new address to its allowed origins. Without this, Google sign-in breaks.
   - **AUTO:** set `NEXTAUTH_URL` to the new address in Vercel. Update the address in `src/app/privacy/page.tsx` and `.claude/skills/update-subject-map.md`.
5. **BROWSER + AUTO: connect the domain to Vercel** (`new-domain.md`, step 3). Add it in the `unihub` project's Domains page, then add the CNAME records in Cloudflare, **DNS-only (grey cloud)**. Redirect `unihub-edu.vercel.app` to the new address, so the two don't compete in Google (`web-basics.md`, "Rules").
6. **AUTO + HUMAN: email in.** Cloudflare Email Routing: `hello@` and `support@` (a product with users) and a catch-all, to Saba's inbox. Check the existing MX records first (MX = the record that says which server receives mail). HUMAN: verify the inbox once if it's new. Then **AUTO:** change `VAPID_SUBJECT` in Vercel to `mailto:hello@<domain>`, instead of Saba's student email. See `../_shared/standards/email.md`.
7. **BROWSER: DMARC** (`new-domain.md`, step 6). In Cloudflare: zone → Email → DMARC Management → Enable. It starts at `p=none`. UniHub sends no email today (no mail library in the code, checked 2026-10-08). So after 2–4 clean weeks, tighten it, and use `p=reject` if the domain will never send mail (`email.md`, "DMARC").
8. **Skip Resend for now.** UniHub sends no email. Add Resend only if a feature starts sending mail (`new-domain.md`, step 7).
9. **AUTO (code): site basics** (`new-domain.md`, step 8; `web-basics.md`). In Next.js:
   - `src/app/robots.ts`: allow `/` and `/privacy`; block `/dashboard`, `/api`, `/setup`, `/onboarding` (they need login or are private).
   - `src/app/sitemap.ts`: `/` and `/privacy` (the only public pages).
   - In `src/app/layout.tsx`: `metadataBase` and a canonical address, plus link-preview tags (og/twitter) with the final address.
   - A real 404 page.
   - The site is Georgian only, so no `alternates.languages` is needed.
10. **BROWSER + AUTO: Cloudflare Web Analytics** (`new-domain.md`, step 9). BROWSER: Web Analytics → Add a site → type the hostname → the option for a site that isn't on Cloudflare (Vercel is DNS-only) → "Enable with JS Snippet installation". AUTO (code): add the snippet to `src/app/layout.tsx` (with Next's `<Script>`). There is no Content-Security-Policy today, so nothing else to change. It uses no cookies, so no cookie banner is needed. Consider one line about it in the privacy page.
11. **Search Console** (`new-domain.md`, step 11):
    - **a. With an own domain:** AUTO with `node ../_shared/tools/google.mjs`:
      1. `verify-token <domain>`, then add that TXT value at the domain root in Cloudflare.
      2. `verify <domain>`.
      3. `add-owner <domain> ssjanelidze@gmail.com`.
      4. `sc-add <domain>`.
      5. `sitemap <domain> https://<domain>/sitemap.xml`.
      6. BROWSER, once: open the property as Saba and click **"Verify your ownership"**.
      7. BROWSER: "Inspect any URL" → home page → **"Request indexing"**.

      Keep the TXT record forever.
    - **b. If it stays on `.vercel.app`:** a Domain property is not possible (nobody can add DNS records to `vercel.app`). `google.mjs` can't help either: it only does DNS-TXT checks and Domain properties (checked 2026-10-08). Instead:
      1. BROWSER: Saba adds a **URL-prefix** property `https://unihub-edu.vercel.app/` in Search Console and picks the **HTML file** check.
      2. AUTO: put that file in `public/` and deploy (a push to `master`; ask Saba first).
      3. BROWSER: click Verify, submit the sitemap, and request indexing for the home page.
12. **BROWSER: Sentry error tracking** (`web-basics.md`, "Sentry set-up per stack"). Run `npx @sentry/wizard@latest -i nextjs` (it opens a browser login). One Sentry project, `unihub`. Set `tunnelRoute` (so ad blockers don't drop error reports). Put `SENTRY_AUTH_TOKEN` in Vercel. Keep `tracesSampleRate` low (0.1). Record replays only on errors. EMIS proxy errors are the most useful thing to catch.
13. **Uptime: skip unless Saba picks UniHub.** Sentry gives only 1 free uptime monitor for the whole workspace. It's better used on the most important site (`new-domain.md`, step 12).
14. **AUTO: speed baseline** (`new-domain.md`, step 13). Run `node ../_shared/tools/google.mjs psi https://<address>/` for `/` and `/privacy`. The other pages need login, so PageSpeed can't test them. Save the scores here.
15. **AUTO, 3–7 days later:** check the sitemap status and whether the home page is indexed. Report (`new-domain.md`, step 14).
16. **AUTO: update the registry**: `../_shared/registry/projects.md`, plus `domains.md` if there is a domain. Then update this file.

Not needed for UniHub: Google Business Profile (no physical place), `brain/` and social accounts (no marketing yet), AI-crawler settings (the Vercel records are DNS-only, so Cloudflare's crawler blocking doesn't apply).

## Log (newest first)
- **2026-12-22 (agent flow + reminders):** built the way of working (`/ship-intent`) and proved it on the exam reminders. The flow is released; the reminders wait on their branch. Tested with real Chrome and Google's real push service against an in-memory test database: turn on, one message arrives, a second run sends nothing, a group change follows, turn off and sign-out delete the sign-up. An independent review found 7 real problems (the worst: turning off after a new sign-in kept the sign-up on the server); all but one are fixed and tested. The one left: if agruni.edu.ge is down, the run uses the last known sheets and only logs the last exam date. In one of about ten runs Google said a fresh sign-up was already gone; it did not happen again and the cause is not known, so sign-ups now repair themselves once a day. Not tested: a notification seen on a screen, a real phone, the Vercel cron, the production database.
- **2026-12-22:** Saba bought `unihub.ge` at Magticom (paid until 2027-12-23). Added to Cloudflare with DNS-only CNAMEs for `unihub.ge` and `www` to Vercel. **HUMAN, open:** set the nameservers at Magticom to `ariella.ns.cloudflare.com` and `sage.ns.cloudflare.com`. Vercel is done: `unihub.ge` serves production and `www` redirects to it (308); both show "Invalid Configuration" until the nameservers change. **Do not redirect the old address or change `NEXTAUTH_URL` yet:** first do step 4 of "Full setup" (extension version, Google login).
- **2026-12-22:** status check, then the data fix (see problem 0). The app picks the sheets by their labels on agruni.edu.ge, with this year's IDs as backup, and reads the midterm and final sheets together (578 Agruni exams, 2026-27). It understands this year's wording ("შუალედური გამოცდა 2", subgroups in brackets), skips the Culinary school, and pages show an error with a retry button instead of "no exams". Fixed: an exam today was hidden on the home page; a failed Google login wrote the key to Vercel's logs. Tested with a local build and the live sheets. Also found: 35 known security warnings in the live packages, 5 critical (Next.js, NextAuth); the Chrome store serves extension 1.2.3, 6 users. The extension test could not run: its Playwright browser is not installed on the PC.
- **2026-10-08:** light setup (agent docs) added; GitHub homepage link fixed. Added `AGENTS.md` and `STATUS.md`. `CLAUDE.md` now holds only Claude-specific notes. The project facts from the old `CLAUDE.md` moved into `AGENTS.md` and were re-checked against the code (cache life, EMIS whitelist size, file layout). The open problems above were found during this check.
- **2026-04-18:** last code work. EMIS fixes: reject expired tokens everywhere, extension 1.2.3 (`3e08e68`); fix a page-load race between `sync.js` and the cookie check (`a3c0c9b`).
