---
id: 0001
title: Agents do the work, Saba says yes before each release
status: proposed
date: 2026-12-22
decided_by: Saba
---

# 0001: Agents do the work, Saba says yes before each release

## Why we had to decide
Every push to `master` publishes the live site. The app shows grades and payments. There were no tests and no checks before a release.

## What we decided
One line from Saba starts `/ship-intent`: research, plan, build, checks, independent review, preview. Nothing goes live without Saba's yes. A watch report suggests the next job.

Vercel runs the tests, lint and type check inside its build (`buildCommand` in `vercel.json`). If one fails, the build fails and the live site stays on the old version.

## Options we considered
- **Checks inside the Vercel build (picked):** free, lives in the repo, works with direct pushes to `master`.
- **Vercel Deployment Checks:** waits for GitHub Actions before the domain moves. Needs dashboard clicks. The docs don't say if it covers a free plan or a `.vercel.app` address.
- **A GitHub rule on `master`:** free for public repos, but it ends direct pushes and brings pull requests. Can be added later.
- **Paperclip or another agent platform:** not needed. Claude sessions, skills and scheduled tasks are enough.

## What this means
- Each release takes a few seconds longer.
- The gate checks code, not looks. That is what the preview link is for.
- GitHub Actions runs the same checks on every branch, so problems show before a release.
