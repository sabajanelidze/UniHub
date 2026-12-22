# Monitoring

How we learn that UniHub is broken, and whether students use it. Everything here is free. The code is ready and **off** until its key is set in Vercel.

## Rules
- Grades, payments, login tokens, names, emails and group codes never go to a monitoring service.
- No session replay (a video of the student's screen). The screens show grades and payments.
- No own events with student data in analytics. Page views only.

## What we use

| Need | Tool | State |
|---|---|---|
| Server errors | Vercel runtime errors (built in, read through the Vercel connector) | works today |
| Browser errors | Sentry | code ready, needs a key |
| Page views | Cloudflare Web Analytics, no cookies | code ready, needs a key |
| Health report | `/watch` (`scripts/watch.mjs`) | works by hand, schedule is off |

**What Sentry gets:** the error type, a cleaned message, the page path and the code lines. `src/lib/monitoring/scrub-event.ts` builds each report from that short list and drops the rest. Its tests are next to it. Checked 2026-12-22 with a real browser crash and a fake server: no name, number or IP address was sent.

**Limits:**
- Most pages catch their own errors and show a message, so Sentry sees only crashes. Server errors are in Vercel.
- With Sentry on, each first visit loads roughly 100 kB more JavaScript (Next.js 16, measured 2026-12-22). With it off, nothing extra: `next.config.mjs` sets the empty value on purpose.
- The browser part starts in `src/instrumentation-client.ts`. Checked again 2026-12-22 on Next.js 16 with a real crash: one clean report with a DSN, none without.

## Turn on page views (Saba, about 5 minutes)
1. Cloudflare → Web Analytics → Add a site → `unihub-edu.vercel.app` → "Enable with JS Snippet installation".
2. Copy only the `token` from the snippet. It is public, not a secret.
3. Vercel → project `unihub` → Settings → Environment Variables → add `NEXT_PUBLIC_CF_ANALYTICS_TOKEN`, **Production only**.
4. Redeploy. An agent adds one line about it to the privacy page first.

## Turn on Sentry (Saba, about 10 minutes)
1. sentry.io, the existing organization → Create project → Next.js → name `unihub`.
2. Project Settings → Security & Privacy → turn on **Prevent Storing of IP Addresses** (a second lock; the code already asks for no IP).
3. Copy the DSN (the address reports go to; public, not a secret).
4. Vercel → Environment Variables → add `NEXT_PUBLIC_SENTRY_DSN` (Production and Preview).
5. For readable code lines, also add `SENTRY_ORG` and `SENTRY_AUTH_TOKEN`. The token is a secret: put it only in Vercel.
6. Redeploy. An agent then checks that a test error arrives, clean, and updates the privacy page.
