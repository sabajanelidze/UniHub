# Why exam reminders don't work, and what the free plan allows

**Short answer:** no part of the chain works. It can be fixed for free with one message each morning. A "2 hours before" reminder needs a beta feature or a paid plan.

## What is broken in the old code (commit `218895a`)
| Problem | Where |
|---|---|
| No page registers the service worker or asks for permission, so nobody can sign up | nothing in `src/` calls `/api/push/subscribe` |
| Vercel's daily job calls with GET, the route only takes POST. The live route answers 405 (checked 2026-12-22) | `src/app/api/push/send/route.ts` |
| Sign-ups are written to a file inside the app folder. Vercel can't keep it | `src/app/api/push/subscribe/route.ts` |
| Sign-up works without login, for any address | same file |
| If `CRON_SECRET` is missing, anyone can start a send | `send/route.ts` |
| Every student would get every exam: the group is never checked | same |
| Exam times are read as UTC, 4 hours off from Tbilisi | same |
| Times like `9:00` make an invalid date and are skipped silently | same |
| It expects to run each hour, but runs once a day | same + `vercel.json` |
| The message is in English and opens `/exams`, a page that doesn't exist | same + `public/sw.js` |
| The service worker saves every page and API answer in the browser, also after sign-out. This starts the moment it is registered | `public/sw.js` |

## What the free Vercel plan allows
- **Cron jobs:** at most once a day, and the run comes some time within the chosen hour. An hourly job makes the deployment fail. https://vercel.com/docs/cron-jobs/usage-and-pricing
- **Schedules:** a newer feature, in beta on all plans. On Hobby it can run every 15 minutes, up to 15 minutes late, 5,000 runs per billing period, no separate price. Limits may change during the beta. https://vercel.com/docs/schedules/limits
- Neither tries again after a failed run, and a run can come twice. So sending must be safe to repeat.

## Database
The Neon database behind the local `.env.local` answers and has `users`, `conspects`, `votes` (read-only check, 2026-12-22). There is no table for reminders. Whether production uses the same database is not confirmed: the Vercel connector can't list environment variables.

## Phones
On iPhone, web notifications work only when the site is added to the Home Screen (iOS 16.4 and later). https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/

## Still unknown
- Do `CRON_SECRET`, `DATABASE_URL` and the three `VAPID` values exist in Vercel production?
- How often the university moves an exam at the last moment.
