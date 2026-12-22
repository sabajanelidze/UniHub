---
name: watch
description: Read-only health report for UniHub. Checks the live site, exam and lecture data, runtime errors, security warnings and usage, then suggests at most 3 next jobs. Use after a release, on the watch schedule, or when Saba asks how UniHub is doing. Invoke as /watch.
---

# /watch

**Read-only.** Never fix, push, deploy, message anyone or change settings here.

1. Run `node scripts/watch.mjs`.
2. Vercel connector, project `unihub`, team `team_bzZEa72VYQkrMBPQBhxeTKos`: `list_deployments` (did the last one succeed?) and `get_runtime_errors` for `7d`.
   Note only the error name, route and count. **Never copy raw log text**: old logs held a Google key.
3. If set up (see `docs/monitoring.md`): Sentry issue titles and counts, and Cloudflare page views per path.
4. Compare with "Open problems" in `STATUS.md`. Say what is new.

## Report (short, plain words)
- **State:** all fine, or what needs a look.
- **New since last time.**
- **Next jobs:** at most 3, each as a ready line: `/ship-intent …`, with the reason and number behind it. None is a fine answer.

On a schedule, save the report as `private/notes/watch-YYYY-MM-DD.md` in the main folder and write nothing else.

## Schedule (off until Saba says yes)
Weekly, Monday 10:00 Tbilisi, a Claude desktop scheduled task in this folder, prompt: `Run /watch. Read-only. Save the report. Do not fix anything.` The computer must be on and the Claude app open. After Saba's yes, create it and record that in `STATUS.md`.
