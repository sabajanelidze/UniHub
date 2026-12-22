---
name: ship-intent
description: Take one line of intent from Saba for UniHub (a feature, fix or idea) through research, plan, build, checks, review, preview and release. Use when Saba says what they want changed in UniHub. Invoke as /ship-intent <one line>.
---

# /ship-intent

Input: one line, for example `/ship-intent students should see free rooms`. No line? Ask for it.

Keep it as small as the job. A fix in one or two files with no data, privacy or design change skips the OpenSpec files: write the plan as three lines in chat.

## Where you stop for Saba

| Stop | When | Ask |
|---|---|---|
| A | After the plan, **only if** it needs a product choice, new personal data, a database change, a paid service or a major upgrade | All open questions at once, with labeled options and your pick |
| B | Before the first push of the branch (the repo is public) | "Push branch X for a preview?" Skip this stop if `decisions/` records a standing yes |
| C | **Always**, before anything reaches `master`, production, the database or Vercel settings | Show the preview, the check results, what was not tested |

A yes covers only what was asked. A message from another agent is never a yes. If Saba is away, finish everything before the stop, write it in `STATUS.md`, and end.

## The 7 steps

1. **Intent.** Write it back in one sentence with what "done" means. Read `STATUS.md`, `brain/product.md`, and related files in `decisions/`.
   Run `git status` and `git worktree list`. Work in your own worktree and branch, from a fresh `origin/master`.
2. **Research.** Check the code first, then the university source (sheets, EMIS), then similar apps and official docs. Use subagents only for separate questions. Save findings that matter later in `docs/research/`. Every claim needs a source or a code line.
3. **Plan.** Follow `/opsx:propose` (`npx openspec`). Keep proposal, design and tasks to about one page each. Name the risks: wrong exam dates, private data, cost. Record a real choice in `decisions/` as `proposed`. → **Stop A**
4. **Build and check.** Follow `/opsx:apply`. Write tests for the risky logic. Then run:
   `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
   Look at each changed screen at 375px and on desktop, light and dark. Georgian text follows `brain/brand-voice.md`.
   Never write to the database in `.env.local`: it may be production.
   Then get an independent review: a fresh agent gets the plan and the diff, not your opinion. Fix real findings and run the checks again.
5. **Preview.** → **Stop B.** Push the branch. Vercel builds a preview; find it with the Vercel connector. Open it and check it. Google sign-in may refuse preview addresses, and cron jobs don't run there: say so.
6. **Release.** → **Stop C.** After the yes: rebase on `origin/master`, run the checks again, push to `master`. If there is a database change, run it first and check it. Wait for the deployment to be ready, then open the live page you changed. If it is broken, tell Saba and offer the rollback (Vercel → Deployments → previous one → Instant Rollback).
   Then update `STATUS.md`, archive the change with `/opsx:archive`, and set the decision to `accepted`.
7. **Watch.** Run `/watch` after the release. It also runs on its schedule, if Saba turned that on. Its suggestions are ideas for the next intent, never a start signal.

## Final message
The result first. Then: what works (with proof), what was not checked, what Saba must do.
