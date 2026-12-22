## Why

Exam reminders never worked. Students can't sign up, sign-ups would be lost, and the daily job fails with 405. Details: `docs/research/2026-12-22-exam-reminders.md`. A missed exam is the worst thing UniHub could help prevent.

## What Changes

- A card in Settings turns reminders on or off for this device.
- Each morning (08:00 to 08:59 Tbilisi time) a student gets one message with the exams of their group that are today, tomorrow, in 3 days or in 7 days. No exams, no message.
- Sign-ups move from a file to a new database table.
- Sign-up needs login. Sending needs the cron secret, always.
- The service worker only shows notifications. It no longer saves pages in the browser.
- **BREAKING:** the planned "2 hours before" reminder is dropped. The free plan can't run it on a stable feature.

## Capabilities

### New Capabilities
- `exam-reminders`: sign up for, send and stop exam reminders on a device

### Modified Capabilities

None.

## Impact

- Code: `src/app/api/push/*`, `src/lib/reminders/*`, `src/lib/db/schema.ts`, `public/sw.js`, settings page, dashboard layout, privacy page, `vercel.json`.
- Database: one new table. No change to existing tables.
- Cost: none. No new package.
- Risks:
  - **Wrong dates:** the job reads the sheets fresh each morning. If a sheet can't be read, it sends nothing and reports an error.
  - **Private data:** we store the device's push address and its keys, the group code and the date of the last message. No account number, name, email, grades or subjects.
  - **Gaps:** exams with no group in the sheet (some retakes) get no reminder. The card says so.
