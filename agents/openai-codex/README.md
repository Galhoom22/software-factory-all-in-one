# OpenAI Codex — agent harness pack

**Pinned slice:** **Codex CLI + IDE / Desktop (project .codex/)** (checked **2026-12-22**).  
**Official home:** [ChatGPT and Codex docs](https://learn.chatgpt.com/docs) · [product page](https://openai.com/codex/) · project `.codex/CLI.md`

**Region note:** Global (OpenAI availability).

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- Running **Codex CLI**, IDE extension, or Desktop on a planning or implementation repo.

## Official references

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Codex CLI | https://learn.chatgpt.com/docs/codex/cli | 2026-12-22 |
| `AGENTS.md` discovery and size limit | https://learn.chatgpt.com/docs/agent-configuration/agents-md | 2026-12-22 |
| Hooks and trust | https://learn.chatgpt.com/docs/hooks | 2026-12-22 |
| OpenAI Codex product | https://openai.com/codex/ | 2026-12-22 |
| OpenAI API docs | https://developers.openai.com/api/docs | 2026-12-22 |

## How to drive it

- **Discovery pointer:** `.codex/` (config + hooks) + `AGENTS.md`. Prefer CLI from git root after trust.
- **Depth:** **full**.

## Use these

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

## Product vs pack

- This pack teaches **how to drive OpenAI Codex** so it obeys that rulebook.
- Discovery pointer: `.codex/` (config + hooks) + `AGENTS.md`. Prefer CLI from git root after trust.
