# Cursor (Grok) — agent harness pack

**Pinned slice:** **Cursor IDE + Agent / Cloud Agents**, now documented as **Grok Build** (checked **2026-12-22**).  
**Official home:** [Grok Build docs](https://docs.grok.com/build), which `cursor.com/docs` now redirects to (re-verify)

**Region note:** Global product; follow Cursor ToS / availability for the account.

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- Coding or planning inside **Cursor / Grok Build**: Agent chat, Tab, the Agents Window, the terminal, or Cloud Agents.
- Wiring MCP tools, rules, and Skills for this factory.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Grok Build docs hub | https://docs.grok.com/build | 2026-12-22 |
| Rules in the desktop app | https://docs.grok.com/build/agents-window/rules | 2026-12-22 |
| Rules in the terminal | https://docs.grok.com/build/features/project-rules | 2026-12-22 |
| MCP servers | https://docs.grok.com/build/agents-window/mcp | 2026-12-22 |
| Changelog (carries the rename notice) | https://cursor.com/changelog | 2026-12-22 |

## How to drive it

- **Discovery pointer:** Project `.cursor/rules/*.mdc` (thin always-on rules) + `AGENTS.md`.
- **The rename does not move your files:** `.cursor/rules/`, `.cursor/mcp.json` and `.cursor/hooks.json` are still the project locations. Keep them; do not create a second copy under `.grok/`.
- **Two surfaces read rules differently:**

  | Surface | Reads | Watch for |
  |---------|-------|-----------|
  | Desktop app (editor, Agents Window) | `.mdc` files in `.cursor/rules`, plus `AGENTS.md` | A plain `.md` file in that folder is ignored |
  | Terminal | `AGENTS.md`, `CLAUDE.md`, `.grok/rules/`, and also `.cursor/rules/` and `.claude/rules/` | Plain `.md` rules and `.mdc` rules with `alwaysApply: true` load in full in every session, so a long or repeated pointer file costs tokens each time. An `.mdc` rule with `globs` or a `description` loads only as a pointer; a manual one does not load |

- **Depth:** **full**. If thin: deepen from official docs before claiming high coverage %.

## Use these

- Trust the project; keep `.cursor/rules` thin pointers to AGENTS.md / AGENT_START.
- Use MCP only when the task needs it; auth failed servers before relying on them.
- Day loop: one must-finish list → closeout → Pareto + handoff (implementation repos).
- **Review never stalls ([SF-44](../../DECISIONS.md#sf-44-review-never-stalls-failover-keeps-quality)):** if CodeRabbit is rate-limited or unavailable, fail over immediately (CLI/IDE, Claude `/code-review:code-review`, separate agent session, or human bar with evidence) — never idle-wait.
- **Finished branch cleanup ([SF-45](../../DECISIONS.md#sf-45-finished-branches-are-deleted-when-their-purpose-is-done)):** when a branch's purpose is fully done (PR merged/superseded + default-branch CI green), delete it immediately remote and local — only the default branch remains.
- **Finished PR cleanup ([SF-46](../../DECISIONS.md#sf-46-finished-prs-close-and-the-repo-stays-clean)):** when a PR's purpose is fully done (merged or superseded), close finished work and delete its head branch — repo stays clean; always move forward.
- Prefer @-mentions of real paths over pasting huge files.

## Stop using

- Do not put the full AGENTS.md into a Cursor user rule (drift).
- Do not disable delivery / ponytail project rules to “go faster.”
- Do not treat Cloud Agent output as Done without local CI / freshness gates.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Ignoring AGENT_START on a weak model | Paste AGENT_START first; reply ok only after rails load |
| Editing FE from BE seat (or reverse) | Read sibling; write owned seat only |
| Reading the new name as a new tool and seeding a new rule folder | Same product: keep `.cursor/`, and update names only in prose |
| MCP red error ignored | Auth / fix server; prove with a live tool call |

## Factory MCP (optional — SF-57)

Point the harness at the kit MCP server so tools can route without dumping folders:

```json
{
  "mcpServers": {
    "software-factory": {
      "command": "node",
      "args": ["software-factory-all-in-one/mcp/server.mjs"]
    }
  }
}
```

Use the path to the kit you have open (repository root or vendored folder). Tools: `factory_route_task`, `factory_get_guide`, `factory_check_gate`. Details: [`mcp/README.md`](../../mcp/README.md).

## Product vs pack

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive Cursor** so it obeys that rulebook.
- Discovery pointer: Project `.cursor/rules/*.mdc` (thin always-on rules) + `AGENTS.md`.
- Do not fork a second rulebook inside this pack.
