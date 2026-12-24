# OpenAI Codex — agent harness pack

**Pinned slice:** **Codex CLI + IDE / Desktop (project .codex/)** (checked **2026-12-22**).  
**Official home:** [ChatGPT and Codex docs](https://learn.chatgpt.com/docs) · [product page](https://openai.com/codex/) · project `.codex/CLI.md`

**Region note:** Global (OpenAI availability).

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- Running **Codex CLI**, IDE extension, or Desktop on a planning or implementation repo.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Codex CLI | https://learn.chatgpt.com/docs/codex/cli | 2026-12-22 |
| `AGENTS.md` discovery and size limit | https://learn.chatgpt.com/docs/agent-configuration/agents-md | 2026-12-22 |
| Hooks and trust | https://learn.chatgpt.com/docs/hooks | 2026-12-22 |
| OpenAI Codex product | https://openai.com/codex/ | 2026-12-22 |
| OpenAI API docs | https://developers.openai.com/api/docs | 2026-12-22 |

## How to drive it

- **Discovery pointer:** `.codex/` (config + hooks) + `AGENTS.md`. Prefer CLI from git root after trust.
- **Depth:** **full**. If thin: deepen from official docs before claiming high coverage %.

## Use these

- **Review never stalls ([SF-44](../../DECISIONS.md#sf-44-review-never-stalls-failover-keeps-quality)):** if CodeRabbit is rate-limited or unavailable, fail over immediately (CLI/IDE, Claude `/code-review:code-review`, separate agent session, or human bar with evidence) — never idle-wait. Same rule for OpenCode CLI and every other harness.
- **Finished branch cleanup ([SF-45](../../DECISIONS.md#sf-45-finished-branches-are-deleted-when-their-purpose-is-done)):** when a branch's purpose is fully done (PR merged/superseded + default-branch CI green), delete it immediately remote and local — only the default branch remains.
- **Finished PR cleanup ([SF-46](../../DECISIONS.md#sf-46-finished-prs-close-and-the-repo-stays-clean)):** when a PR's purpose is fully done (merged or superseded), close finished work and delete its head branch — repo stays clean; always move forward.

- Keep the `AGENTS.md` files on one path under **32 KiB together**. Codex stops adding files at that size (`project_doc_max_bytes`), and the files nearest your folder are the ones it reaches last ([source](https://learn.chatgpt.com/docs/agent-configuration/agents-md)).
- After any edit to `.codex/hooks.json`, review and trust the hook again: trust belongs to the exact definition, and an untrusted hook is skipped ([source](https://learn.chatgpt.com/docs/hooks)).
- Start from repo root; trust project; approve hooks if prompted (`.codex/hooks.json`).
- Obey SessionStart rails; run verify script when documented.
- Small stages + Conventional Commits on planning repos.
- For the first session, use the prompt "OpenAI Codex CLI (first session)" in `05-PROMPTS.md`: a bare "ok" shows that the rails were read.

## Stop using

- Do not skip `.codex/` hooks “to save time.”
- Do not invent endpoints outside API_CONTRACT.
- Do not force-push or rewrite main history.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Starting CLI outside git root | cd to repo root before `codex` |
| Ignoring stop-check failures | Fix rails; re-run verify |
| Second constitution in chat | Point back to AGENTS.md |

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

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive OpenAI Codex** so it obeys that rulebook.
- Discovery pointer: `.codex/` (config + hooks) + `AGENTS.md`. Prefer CLI from git root after trust.
- Do not fork a second rulebook inside this pack.
