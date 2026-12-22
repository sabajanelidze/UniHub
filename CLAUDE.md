@AGENTS.md

# Claude Code — extra notes

The shared rules and all project facts are in `AGENTS.md` (imported above). This part is only for Claude Code.

- **Browser:** always use a saved profile, never a throwaway browser, for any site that needs a login (rule in `AGENTS.md`). When a site asks for a login, stop and ask Saba to log in in that window.
- **MCP servers:** this repo has no `.mcp.json`. It uses only the user-level servers (for example the Vercel connector for project `unihub`).
- **Settings:** `.claude/settings.json` (committed) allows all tools in this repo, including any `Bash` command. `.claude/settings.local.json` is local to one machine. It is not in git and must never be committed (it has an `env` block).

## OpenSpec (spec-first planning)
OpenSpec is a tool where you write a proposal, a design and a task list first, and then build from it. Config: `openspec/config.yaml`. Open changes sit in `openspec/changes/`, finished or replaced ones in `openspec/changes/archive/`.

| Command | Skill (in `.claude/skills/`) | Use it to |
|---|---|---|
| `/opsx:explore` | `openspec-explore` | Think a problem or idea through before building. |
| `/opsx:propose` | `openspec-propose` | Write a new change: proposal, design, specs and tasks in one step. |
| `/opsx:apply` | `openspec-apply-change` | Build the tasks of a change, one by one. |
| `/opsx:archive` | `openspec-archive-change` | Close a finished change and move it to `openspec/changes/archive/`. |

The commands live in `.claude/commands/opsx/`.

## Project skills
- **`/ship-intent <one line>`**: takes one line from Saba to a finished, checked change. It stops for Saba's yes before anything goes live.
- **`/watch`**: read-only health report with at most 3 suggested next jobs.

## Other skills
- **`update-subject-map`** (`.claude/skills/update-subject-map.md`): refreshes `src/data/subject-map.json` from the exam and lecture sheets. Run it when a new semester's exams or lectures are added. It is a plain file, not a `<name>/SKILL.md` folder, so Claude Code does not load it as a skill (checked 2026-10-08). Read the file and follow its steps by hand.
