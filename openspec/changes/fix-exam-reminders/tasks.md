## 1. Data

- [x] 1.1 Add `pushSubscriptions` to `src/lib/db/schema.ts` and a SQL file that only creates this table
- [x] 1.2 Add the store in `src/lib/reminders/store.ts`

## 2. Sending

- [x] 2.1 `src/lib/reminders/digest.ts`: pick exams by group and Tbilisi day, word the message (tests: days, midnight, month and year change, `9:00`, order, more than 3 exams)
- [x] 2.2 `src/lib/reminders/send.ts`: claim, send, clean up (tests: run twice, gone device, passing error, one failure doesn't stop others)
- [x] 2.3 `src/app/api/push/send/route.ts`: GET, secret required, fresh exams (tests: no secret, wrong secret)
- [x] 2.4 Cron at 04:00 UTC in `vercel.json`

## 3. Sign-up

- [x] 3.1 `src/lib/reminders/subscription.ts`: check the address, keys and group (tests: other hosts, http, bad keys)
- [x] 3.2 `src/app/api/push/subscribe/route.ts`: POST and DELETE, login required
- [x] 3.3 `public/sw.js`: notifications only, right link
- [x] 3.4 Card in Settings, group sync in the dashboard layout, turn off at sign-out
- [x] 3.5 Privacy page

## 4. Check

- [x] 4.1 Lint, typecheck, tests, build
- [x] 4.2 Real browser run: turn on, a real push arrives and Chrome accepts the notification (nobody saw it on screen, see 5.2), turn off; screenshots at 375px and desktop, light and dark
- [x] 4.3 Independent review, fix findings

## 5. Release (after Saba's yes)

- [ ] 5.1 Check environment variables in Vercel, create the table, release
- [ ] 5.2 Sign up with a real phone, check the first morning run
