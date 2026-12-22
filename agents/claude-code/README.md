# Claude Code — agent harness pack

**Pinned slice:** **Claude Code CLI (CLAUDE.md pointer, official plugins, subscription OAuth & GitHub Actions)** (checked **2026-12-04**).  
**Official home:** [Claude Code docs](https://code.claude.com/docs/en/overview) (re-verify)

**Region note:** Global (Anthropic availability).

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- Using **Claude Code** CLI or Anthropic coding harness on this repo.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Claude Code docs | https://code.claude.com/docs/en/overview | 2026-12-04 |
| Authentication & `setup-token` | https://code.claude.com/docs/en/authentication | 2026-12-04 |
| Headless / programmatic CLI | https://code.claude.com/docs/en/headless | 2026-12-04 |
| Claude Code GitHub Actions | https://code.claude.com/docs/en/github-actions | 2026-12-04 |
| Official Code Review plugin | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review | 2026-12-04 |
| Optional: Arabic–Latin chat display (`arabic-bidi`) | https://github.com/amElnagdy/claude-arabic-bidi | 2026-12-05 |
| Claude Platform docs hub | https://platform.claude.com/docs/en/home | 2026-12-22 |

## How to drive it

- **Discovery pointer:** Root `CLAUDE.md` → `@docs/AGENT_START.md` + `@AGENTS.md`.
- **Depth:** **full**. If thin: deepen from official docs before claiming high coverage %.

## Use these

- Keep project `CLAUDE.md` a thin pointer only.
- Prefer long-running harness habits: one feature / clean commit / progress outside chat.
- Use Skills only when they map to factory judgment — do not vendor a second constitution.
- **Review never stalls ([SF-44](../../DECISIONS.md#sf-44-review-never-stalls-failover-keeps-quality)):** when CodeRabbit is rate-limited or unavailable, run `/code-review:code-review` (or the next independent path) immediately — never idle-wait for the hourly window; fix blocking findings before merge.
- **Finished branch cleanup ([SF-45](../../DECISIONS.md#sf-45-finished-branches-are-deleted-when-their-purpose-is-done)):** when a branch's purpose is fully done (PR merged/superseded + default-branch CI green), delete it immediately remote and local — only the default branch remains.
- **Finished PR cleanup ([SF-46](../../DECISIONS.md#sf-46-finished-prs-close-and-the-repo-stays-clean)):** when a PR's purpose is fully done (merged or superseded), close finished work and delete its head branch — repo stays clean; always move forward.
- **Automated PR review failover ([`07-judgment/review-failover.md`](../../07-judgment/review-failover.md)):** invoke the official plugin via its namespaced command `/code-review:code-review` (not bare `/code-review`, which triggers the built-in skill), enforce read-only `--permission-mode dontAsk` + `--disallowedTools` blocking edits/commits/pushes/merges, authenticate subscription CI runs with `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token`) while keeping `ANTHROPIC_API_KEY` unset, and **never** pass `--bare` with OAuth (`--bare` ignores `CLAUDE_CODE_OAUTH_TOKEN` and local `/login` sessions).
- **Machine defaults layer (optional, local):** keep a user-level craft home (rules + skills + MCP inventory) outside the repo, then sync into Claude’s user dirs (`~/.claude/rules/`, `~/.claude/skills/`, user-scope MCP). Project `AGENTS.md` stays the product constitution; machine defaults only supply cross-product craft (least-code bar, English replies, current-docs MCP). Never commit user MCP tokens or product-private paths into this kit.

## Stop using

- Do not paste a third-party skills pack as AGENTS.md.
- Do not wrap Antigravity / other logins in ways that violate third-party ToS.
- Do not publish personal MCP secrets or machine-absolute private paths in this pack.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Forking rules into CLAUDE.md | Keep pointer; edit AGENTS.md |
| Huge chat dumps as SoT | Use handoff + git |
| Expecting Claude to see Cursor-only skills | Junction or pointer into `~/.claude/skills/` / project `.claude/skills/` |
| Copying MCP bearer tokens into the kit | Keep tokens in user-scope config or env vars only |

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

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive Claude Code** so it obeys that rulebook.
- Discovery pointer: Root `CLAUDE.md` → `@docs/AGENT_START.md` + `@AGENTS.md`.
- Do not fork a second rulebook inside this pack.

