# Tongyi Lingma (Qoder CN) — agent harness pack

**Pinned slice:** **Tongyi Lingma / Qoder CN** IDE plugins + Qoder CN IDE (checked **2026-12-05** on [Alibaba Cloud Lingma rules](https://help.aliyun.com/en/lingma/rules)).  
**Official home:** [tongyi.aliyun.com/lingma](https://tongyi.aliyun.com/lingma) · Rules: [EN](https://help.aliyun.com/en/lingma/rules) · [ZH](https://help.aliyun.com/zh/lingma/rules) · Prefer current docs at [docs.qoder.cn](https://docs.qoder.cn) when the help page banners a newer site.

**Region note:** Strongest in China / Alibaba Cloud ecosystems. Confirm international availability and model routing on official pages before promising a market.

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- VS Code / JetBrains / Visual Studio **Lingma / Qoder CN** plugin, or **Qoder CN IDE**, is the coding assistant.
- Sharing project rules via Git under `.lingma/rules/`.
- Chinese-comment or Alibaba-stack codebases where Lingma is the team default.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Rule settings (EN) | https://help.aliyun.com/en/lingma/rules | 2026-12-05 |
| Rule settings (ZH) | https://help.aliyun.com/zh/lingma/rules | 2026-12-05 |
| Tongyi Lingma home | https://tongyi.aliyun.com/lingma | 2026-12-05 |
| VS Code changelog (feature floor) | https://help.aliyun.com/en/lingma/changelogs-vscode | 2026-12-05 |

**Minimum versions for project rules (official):** JetBrains plugin **v2.1.5+**, VS Code plugin **v2.5.16+**, Visual Studio plugin **v0.4.4+**, or installed Qoder CN IDE.

## How to drive it

- **Discovery pointer:** There is no automatic `AGENTS.md` import documented on the rules page. Put the product constitution in **Always** rules under **`.lingma/rules/`** (Markdown, natural language only), and/or paste a short `AGENT_START` summary into the Always rule that **points agents to read root `AGENTS.md` first**. Keep `AGENTS.md` as the single SoT so Cursor/Codex/Claude stay aligned.
- **Rule directory:** `.lingma/rules/` in the project (commit to share; add to `.gitignore` for local-only).
- **Limits (official):** max **10,000 characters** per rule file (overflow truncated); **no images or links** parsed — write plain natural language.
- **Rule types:**

  | Type | Trigger | Use for |
  |------|---------|---------|
  | Manual | `#rule` (VS Code) or `@rule` (IDE/JetBrains) | One-off workflows |
  | Model Decision | Model picks from description | Scenario craft (tests, comments) |
  | Always | Every chat / inline request | Security, delivery, “read AGENTS.md” |
  | Specific Files | Glob list (comma-separated) | Language/folder craft |

- **Conflict:** If a rule conflicts with a memory, the **rule wins** (official).
- **Depth:** **full drive pack** for project rules (2026-12-05). Agent-mode tool lists and enterprise admin remain thin until a product pins Lingma as default.

## Use these

- Always rule: “Follow repository `AGENTS.md` / `docs/AGENT_START.md`; English replies; no secrets; no fabricated PII.”
- Specific Files globs for FE/BE folders instead of one giant Always blob (respect the 10k cap).
- Upgrade plugins past the minimum versions above before debugging “rules ignored”.
- Keep multi-repo day closeout on a stronger harness when Lingma depth is insufficient for the Studio bar.

## Stop using

- Do not treat plugin chat as git SoT or as Jira/Notion closeout.
- Do not embed URLs/images expecting the model to fetch them inside rules.
- Do not put secrets, tokens, or real personal data in `.lingma/rules/`.
- Do not fork a second full constitution that diverges from `AGENTS.md`.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Rules never apply | Upgrade plugin; confirm `.lingma/rules/` exists; use Always for rails |
| Truncated rules | Split files under 10k characters |
| Only local rules, teammates diverge | Commit `.lingma/rules/` (or document gitignore choice) |
| Memories override security rails | Re-state rails as Rules (rules beat memories) |

## Product vs pack

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive Tongyi Lingma / Qoder CN** so it obeys that rulebook.
- Discovery: Always rule → read `AGENTS.md`; optional Specific Files craft under `.lingma/rules/`.
- Do not fork a second rulebook inside this pack.
