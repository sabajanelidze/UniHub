---
id: 0002
title: One exam reminder each morning, by group
status: proposed
date: 2026-12-22
decided_by: Saba
---

# 0002: One exam reminder each morning, by group

## Why we had to decide
Reminders were planned for 1 week, 3 days, 1 day and 2 hours before an exam. The free Vercel plan runs a normal cron job only once a day. Facts: `docs/research/2026-12-22-exam-reminders.md`.

## What we decided
One message each morning (08:00 to 08:59) with the group's exams today, tomorrow, in 3 days and in 7 days. We store the push address and its keys, the group code and the date of the last message, but nothing that says who the student is.

## Options we considered
- **One morning message (picked):** free, stable, hard to get wrong. No "2 hours before".
- **Vercel Schedules, every hour:** free, allows "2 hours before", but it is in beta and its limits may change.
- **Vercel Pro:** paid.
- **Match by EMIS subjects instead of group:** more exact for students who take other groups' courses, but we would store what each student studies.

## What this means
- Exams without a group in the sheet get no reminder. The settings card says so.
- Going hourly later changes only the schedule and the picking rule.
