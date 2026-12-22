# Windsurf (Devin) — agent harness pack

**Pinned slice:** **Devin Desktop** with the Devin Local agent; Windsurf took this name on 2026-06-02 (checked **2026-12-22**).  
**Official home:** [Devin Desktop docs](https://docs.devin.ai/desktop/getting-started), which `docs.windsurf.com` now redirects to (re-verify)

**Region note:** Global (vendor availability).

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- Devin Desktop, or an older Windsurf install, on this repo.
- Devin CLI: it shares the same agent and the same rule files.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Getting started | https://docs.devin.ai/desktop/getting-started | 2026-12-22 |
| Questions about the rename | https://docs.devin.ai/desktop/devin-desktop-faq | 2026-12-22 |
| Rules, skills, MCP and hooks | https://docs.devin.ai/desktop/devin-local/customizations | 2026-12-22 |

## How to drive it

- **Discovery pointer:** `AGENTS.md` at the root, which the agent reads on its own; `.windsurf/rules/` thin pointer for older installs.
- **Both rule folders load:** `.devin/rules/*.md` is the current folder and `.windsurf/rules/*.md` is still imported. Keep one pointer in one folder, or the same text loads twice.
- **Depth:** **full**. If thin: deepen from official docs before claiming high coverage %.

## Use these

- Keep `.windsurf/rules` thin; AGENTS.md is SoT.
- Same delivery / no-MVP rails as other harnesses.

## Stop using

- Do not invent a Windsurf-only constitution.
- Do not start new work on Cascade, which the vendor files under legacy, or on the JetBrains plugin, which is in maintenance mode.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Rules drift from AGENTS | Edit AGENTS; keep pointer |

## Product vs pack

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive Devin Desktop** so it obeys that rulebook.
- Discovery pointer: `AGENTS.md`, plus the `.windsurf/rules/` thin pointer for older installs.
- Do not fork a second rulebook inside this pack.
