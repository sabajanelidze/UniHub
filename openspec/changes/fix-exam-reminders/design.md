## Context

Vercel's free plan runs a cron job once a day, some time within the chosen hour. Research: `docs/research/2026-12-22-exam-reminders.md`.

## Goals / Non-Goals

**Goals:** right exams, right day, one message, little stored data, safe to run twice.

**Non-Goals:** reminders hours before an exam, choice of times, lecture reminders, email, reminders by EMIS subject.

## Decisions

1. **One message each morning, counted in Tbilisi calendar days.** "Tomorrow" is about the date, so an exact run time doesn't matter. Alternative: hourly runs with Vercel Schedules. Possible for free, but beta. It can be added later.
2. **Cron at 04:00 UTC** (08:00 to 08:59 in Tbilisi). The first exams start at 10:00.
3. **New table `push_subscriptions`**, one row per device, with the push address as key. `last_sent_on` holds the last day a message went out. The job first claims the day in the row, then sends. A second run finds the day taken. If sending fails for a passing reason, the claim is given back.
4. **Match by group code only.** Subjects from EMIS would be more exact, but we would have to store what each student studies.
5. **Only known push services** (Google, Mozilla, Microsoft, Apple) are accepted as an address. Otherwise a user could make our server call any address.
6. **Logic apart from storage and network.** `digest.ts` picks and words the message, `send.ts` runs the job against a small store interface. Both are tested without a database.
7. **Service worker without a fetch handler.** Pages are never saved in the browser.

## Risks / Trade-offs

- A failed morning run loses that day's message → the student still gets the 3-day, 1-day and same-day ones. `/watch` shows the error.
- A subscription stays after the session ends without sign-out → messages hold only public exam data.

- agruni.edu.ge is down → the last known sheets in `discover-urls.ts` are used. If they are from an old semester, no reminders go out and the run still looks fine. The log line shows the last exam date.
- A push service drops a device by mistake → the browser saves its sign-up again on the next day's dashboard visit.

## Migration Plan

1. Saba checks that the environment variables exist in Vercel.
2. Create the table (`db/push_subscriptions.sql`). It only adds, so the old site keeps working.
3. Release the code. Saba turns reminders on with a real phone.
4. Next morning: check the cron run in Vercel.

Rollback: go back to the previous deployment. The table can stay.

## Open Questions

- Is one morning message enough, or is "2 hours before" worth a beta feature? Default: enough.
