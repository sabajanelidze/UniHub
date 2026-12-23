# UniHub — Status

> Read this at the start of every session. Update it at the end.
> Rule: if it matters next session, write it here. Never put secret values here; write only where they live.
> Last updated: **2026-12-23**

> **Order of work: `ROADMAP.md`** (proposed 2026-12-22, waits for Saba's yes). Old plans moved to `docs/archive/`.

## Where we are
- **Live:** https://unihub.ge since 2026-12-22. The old address redirects to it.
- **Stage:** live, but **dormant**. The last commit is from 2026-04-18 (`a3c0c9b`). Nobody has worked on it for about 6 months. How many students use it is unknown: there is no analytics.
- **Hosting / deploy:** Vercel project `unihub`. Every push to `master` publishes production. Checked 2026-10-08: production runs `a3c0c9b`, the latest commit. Plan: free Hobby tier (from the old notes; not re-checked). A daily cron job (a timed task) calls `/api/push/send` at 07:00 UTC.
- **Chrome extension:** "UniHub EMIS Connector", version 1.2.4 on branch `feat/unihub-ge`. **Submitted to the Chrome Web Store 2026-12-22, status "Pending review"** (the store says up to several weeks); it publishes by itself when it passes. Until then the store serves 1.2.3.
- **What the code has:** Google sign-in, onboarding, schedule, exams, grades and GPA (from EMIS, the university's student system), billing (from EMIS), and shared notes ("conspects": upload, list, votes). Whether the shared-notes database and file storage are set up in production: not checked.
- **Workspace setup:** "light setup" done on 2026-10-08: `AGENTS.md`, `CLAUDE.md` (now Claude-only), `STATUS.md`. The GitHub homepage link now points to the live address. Not set up yet: own domain, Search Console, analytics, error tracking (Sentry). See "Full setup when this project becomes active" below.

## Open problems (most important first)
0. **The lecture schedule is broken on the live site; exams work again** (found 2026-12-22; failing since at least 2026-10-19). Google rejects the saved `GOOGLE_REFRESH_TOKEN` (`invalid_grant`), both on Vercel and in the local `.env.local`. Why is not known.
   - **Exams: fixed and published 2026-12-22 (`5b8d8fa`), checked live: 578 Agruni exams.** They now come from the public sheets and need no key.
   - **Lectures: need a new key from Saba (HUMAN).** Run `node scripts/get-refresh-token.js`, sign in with the `@agruni.edu.ge` account, then copy the new `GOOGLE_REFRESH_TOKEN` from `.env.local` to Vercel and redeploy. The new lecture file has not been read yet, so its layout may have changed.
   - **Then:** refresh `src/data/subject-map.json` (last done 2026-03-21). It needs the lecture names too.
1. **Exam reminders (push notifications) don't work.** Checked in the code and on the live site, 2026-10-08:
   - No page registers the service worker (`public/sw.js`) or asks the browser for push permission. So no student can sign up for reminders. Nothing in `src/` calls `/api/push/subscribe`.
   - `/api/push/send` only accepts POST. Vercel cron jobs call the path with GET (Vercel's examples use a `GET` handler: https://vercel.com/docs/cron-jobs/manage-cron-jobs). A GET to the live route returns 405 ("method not allowed"). So the daily job fails.
   - Sign-ups are saved to `data/subscriptions.json` inside the app folder (`src/app/api/push/subscribe/route.ts`, line 5). On Vercel only `/tmp` can be written, and it is not kept. So sign-ups would be lost.
   - The code expects an hourly run ("hourly cron window", ±30 minutes around 1 week / 3 days / 1 day / 2 hours before an exam), but `vercel.json` runs it once a day. Check Vercel's plan limits before you make it hourly.
   - Fix (a code change, when active): decide first whether reminders are still wanted. If yes: register the service worker and a sign-up button, add a GET handler, keep sign-ups in the Neon database. If no: remove the routes and the cron entry.
2. ~~`.claude/settings.local.json` could leak into the public repo.~~ Fixed 2026-10-08 (`6d11d92`): it is in `.gitignore`.
3. **Search engines get no help.** `/robots.txt` and `/sitemap.xml` return 404 on the live site. The home page has no canonical tag (the tag that tells Google the one true address of a page). Checked 2026-10-08.
4. **No error tracking and no analytics.** If the site breaks, or EMIS changes its API, nobody finds out. Nobody knows if students use it.
5. **The live address is a `.vercel.app` address.** It is hard-coded in the Chrome extension (`extension/manifest.json`, `extension/popup.html`), in `src/app/privacy/page.tsx` and in `.claude/skills/update-subject-map.md`. Moving to an own domain needs a new extension version first (see the full setup list).
6. **Code checks are thin.** ESLint has no config file, so `npm run lint` asks a set-up question. There are no unit tests; only the manual extension test `scripts/e2e-extension-test.mjs`.
7. ~~Old docs are out of date.~~ Moved to `docs/archive/` and `openspec/changes/archive/` on 2026-12-22.
8. **Dependencies are 6 months old.** Last update 2026-04-16. Next.js 14.2.35 and NextAuth v5 **beta**. Run `npm audit` and plan updates before new work.

## Next steps
- **Saba decides (HUMAN):** keep UniHub dormant, or make it active again? If active, is it a student side project or an official pilot with Agruni? This decides the domain, the Vercel plan and how much setup is worth it.
- **When active:** first `npm install`, `npm audit` and `npm run build` on this machine. Then fix the exam reminders (problem 1) or remove them. Then work through "Full setup" below.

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
   - ✅ **Prepared 2026-12-22 on branch `feat/unihub-ge`:** extension 1.2.4 works on both addresses (tested with `scripts/e2e-extension-addresses.mjs`). `popup.html` keeps the old address on purpose: it works before the switch and redirects after it. Submitted for review 2026-12-22. **Next version, needs Saba's OK on the wording:** the store's data form lists only "Authentication information", but the login token also holds the student's name and GPA (`extension/popup.js`); the listing says the extension works only on emis.campus.edu.ge, but it also runs on the UniHub addresses. Expect the update to switch the extension off for current users (6 on 2026-12-22) until they accept the new address in Chrome: a new `content_scripts` address triggers a warning (Chrome docs, "Declare permissions" and "Permission warning guidelines"; not tested with a real update).
   - **AUTO (code), original note:** add the new address to `extension/manifest.json` (the `sync.js` content script `matches` and `externally_connectable`) and to `extension/popup.html`. Keep the old address in the lists too. Bump the version. Run `npm run package:extension`.
   - **BROWSER:** upload the new extension zip in the Chrome Web Store developer console. **HUMAN:** wait for Google's review. Switch the address only after the new version is live.
   - ✅ **Done 2026-12-22:** `https://unihub.ge/api/auth/callback/google` is allowed in the Google Cloud project `unischedule-490612`, next to the old addresses. Allowed origins are not needed (sign-in runs on the server).
   - ✅ **Switched 2026-12-22 (`3166a57`), before the store approved 1.2.4 (Saba's choice).** The address is set in `src/lib/auth.ts`, the redirect in `next.config.mjs`; nothing changed in Vercel. Checked live: redirect, exams, and the Google sign-in page opens with the `unihub.ge` return address. A full sign-in works (Saba, 2026-12-22). **Not tested: EMIS.** Until 1.2.4 is approved, students with extension 1.2.3 can't refresh grades and payments.
   - **Release the exam reminders (`feat/exam-reminders`) after this switch.** A reminder sign-up belongs to one web address, so moving later would make students turn them on again. Update the address in `src/app/privacy/page.tsx` and `.claude/skills/update-subject-map.md`.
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
- **2026-12-23:** readable week view on phones live (`36dff32`): days stacked, "happening now" only on today's lecture, lecture types in Georgian. Desktop keeps five columns. Tested at 320 to 1280 px with made-up lectures, **not with real ones** (problem 0). **Waiting for Saba:** make the new Google key (problem 0); confirm a full sign-in and the grades and payments pages on the new version. Next for the agent: prepare `feat/exam-reminders`.
- **2026-12-22:** Next.js 16 + React 19 live (`390556a`). npm warnings now 7, none critical. 57 screens compared before and after with a made-up student: same, apart from redrawn icons. First visit 156 kB instead of 117 kB. Needs iOS 16.4+ or Chrome 111+. **Not confirmed yet: a full sign-in and real EMIS data on the new version (Saba).** Undo: Vercel, Deployments, the one before, Instant Rollback. Found: on phones the text in the weekly schedule ran over the next column (fixed 2026-12-23). `feat/exam-reminders` was written for Next.js 14: merge `master` into it and rerun its checks before release.
- **2026-12-22:** security update live (`4056788`): the EMIS proxy matches its list exactly and never follows redirects; next-auth beta.32 and other packages updated (npm warnings 46 to 13). Checked live: pages, exams, Google sign-in start. A full sign-in with the new version is not confirmed yet. **Left: Next.js 14 has no more fixes, so it needs a major upgrade (needs Saba's yes);** `xlsx` has no fixed version on npm.
- **2026-12-22:** the site moved to `unihub.ge` (`3166a57`). Vercel needs an email code to edit settings or create a token, and only Saba enters codes, so the address lives in our code. `BLOB_READ_WRITE_TOKEN` is not in Vercel's settings list, so uploading shared notes probably fails live (not tested).
- **2026-12-22:** Saba bought `unihub.ge` at Magticom (paid until 2027-12-23). Added to Cloudflare with DNS-only CNAMEs for `unihub.ge` and `www` to Vercel. Nameservers point to Cloudflare. **`https://unihub.ge` serves the live site since 2026-12-22**, and `www` redirects to it (308). Google sign-in and the extension do not work on the new address yet. **Do not redirect the old address or change `NEXTAUTH_URL` yet:** first do step 4 of "Full setup" (extension version, Google login).
- **2026-12-22:** status check, then the data fix (see problem 0). The app picks the sheets by their labels on agruni.edu.ge, with this year's IDs as backup, and reads the midterm and final sheets together (578 Agruni exams, 2026-27). It understands this year's wording ("შუალედური გამოცდა 2", subgroups in brackets), skips the Culinary school, and pages show an error with a retry button instead of "no exams". Fixed: an exam today was hidden on the home page; a failed Google login wrote the key to Vercel's logs. Tested with a local build and the live sheets. Also found: 35 known security warnings in the live packages, 5 critical (Next.js, NextAuth); the Chrome store serves extension 1.2.3, 6 users. The extension test could not run: its Playwright browser is not installed on the PC.
- **2026-10-08:** light setup (agent docs) added; GitHub homepage link fixed. Added `AGENTS.md` and `STATUS.md`. `CLAUDE.md` now holds only Claude-specific notes. The project facts from the old `CLAUDE.md` moved into `AGENTS.md` and were re-checked against the code (cache life, EMIS whitelist size, file layout). The open problems above were found during this check.
- **2026-04-18:** last code work. EMIS fixes: reject expired tokens everywhere, extension 1.2.3 (`3e08e68`); fix a page-load race between `sync.js` and the cookie check (`a3c0c9b`).
