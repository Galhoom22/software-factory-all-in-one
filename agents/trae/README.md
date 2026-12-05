# Trae — agent harness pack

**Pinned slice:** **Trae IDE (ByteDance)** — international + China editions (checked **2026-12-05** on [docs.trae.ai](https://docs.trae.ai/ide/rules)).  
**Official home:** [trae.ai](https://www.trae.ai/) · [trae.cn](https://www.trae.cn/) · [Rules docs](https://docs.trae.ai/ide/rules)

**Region note:** Domestic and international editions differ (accounts, models, docs language). Confirm which edition the machine uses before assuming models or marketplace plugins transfer.

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- Team uses Trae IDE (SOLO / agent chat) as a primary or secondary coding harness.
- Migrating rules from Cursor / Claude Code into Trae (`.trae/rules`, `AGENTS.md`, `CLAUDE.md`).
- Configuring MCP servers alongside project rules.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Rules (EN) | https://docs.trae.ai/ide/rules | 2026-12-05 |
| Rules (ZH) | https://docs.trae.ai/ide/rules?_lang=zh | 2026-12-05 |
| Trae international | https://www.trae.ai/ | 2026-12-05 |
| Trae China | https://www.trae.cn/ | 2026-12-05 |

## How to drive it

- **Discovery pointer:** Keep **`AGENTS.md`** at the repo root (single rulebook). In Trae: **Settings → Rules & Memories → Import Settings** — enable **Include AGENTS.md in the context** (and **CLAUDE.md** when migrating from Claude Code). Without those toggles, root files are ignored even if present.
- **Native project rules:** Markdown under **`.trae/rules/`** (commit to share; gitignore for local-only). Application modes (official):
  - **Always Apply** → `alwaysApply: true`
  - **Apply to Specific Files** → `globs` (e.g. `*.ts,src/**/*.tsx`)
  - **Apply Intelligently** → `description` use-case; model decides
  - **Apply Manually** → `@Rule` mention only
- **Global user rules:** `~/.trae/user_rules` (macOS/Linux) or `%userprofile%\.trae\user_rules` (Windows) — personal habits, not product law.
- **Subfolder rules:** rules under a subdirectory of `.trae/rules/` apply when that module’s files are read or mentioned.
- **Depth:** **full drive pack** for rules + AGENTS import (2026-12-05). MCP / SOLO agent-mode details stay thin until a product standardizes Trae as default — deepen from official MCP docs when adopted.

## Use these

- Put studio/product constitution in root `AGENTS.md`; use `.trae/rules/` only for Trae activation mechanics (globs, always-on style tips) that point back to AGENTS.md.
- Turn on AGENTS.md import before the first implementation session.
- Match edition docs (`trae.ai` vs `trae.cn`) to the signed-in account.
- Prefer Always Apply for non-negotiable security / delivery rails; globs for language-specific craft.

## Stop using

- Do not maintain a second full constitution inside `.trae/rules/` that contradicts `AGENTS.md`.
- Do not assume domestic models work on the international login (or the reverse).
- Do not treat agent-only custom prompts as shared project standards — those stay per-agent; put shared law in AGENTS.md / project rules.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| `AGENTS.md` present but never loaded | Enable Import Settings toggles |
| Wrong edition documentation | Match trae.ai vs trae.cn to the account |
| Huge always-on rules drowning context | Split: Always = rails; globs / intelligent = craft |
| Local-only rules accidentally committed | gitignore `.trae/rules/` when personal |

## Product vs pack

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive Trae** so it obeys that rulebook.
- Discovery: root `AGENTS.md` + Trae Import Settings; optional `.trae/rules/` for activation modes only.
- Do not fork a second rulebook inside this pack.
