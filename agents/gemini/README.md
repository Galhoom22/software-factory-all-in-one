# Gemini — agent harness pack

**Pinned slice:** **Gemini CLI + Code Assist (GEMINI.md)**, for organizations (checked **2026-12-22**).  
**Official home:** [Gemini CLI docs](https://geminicli.com/docs/) · [Gemini API docs](https://aistudio.google.com/docs) (re-verify)

**Region note:** Global (Google AI availability; some products region-gated).

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

**Which Google tool?** Decide this before installing anything ([Gemini CLI status note](https://github.com/google-gemini/gemini-cli), 2026-12-22):

| Account | Use |
|---------|-----|
| Free, Google AI Pro or Google AI Ultra | Antigravity CLI — open [`google-antigravity/`](../google-antigravity/README.md). Gemini CLI stopped serving these accounts on 2026-06-18 |
| Gemini Code Assist Standard or Enterprise, or an older paid API key | Gemini CLI — this pack. It is not tuned for the Gemini 4 models |

## When to open this pack

- Gemini CLI or IDE Code Assist on this planning/implementation repo.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Gemini CLI repository and status note | https://github.com/google-gemini/gemini-cli | 2026-12-22 |
| `GEMINI.md` context files | https://geminicli.com/docs/cli/gemini-md/ | 2026-12-22 |
| Gemini API docs | https://aistudio.google.com/docs | 2026-12-22 |

## How to drive it

- **Discovery pointer:** `GEMINI.md` + `.gemini/settings.json` → AGENT_START + AGENTS.md.
- **Depth:** **full**. If thin: deepen from official docs before claiming high coverage %.

## Use these

- Keep GEMINI.md thin; import AGENTS.md.
- Re-check model/tooling docs this session before non-trivial API claims.

## Stop using

- Do not duplicate full rules into GEMINI.md.
- Do not recommend Gemini CLI to someone on a personal Google account; sign-in no longer works there.
- Do not assume Antigravity ToS allows wrapping Gemini login in third-party agents.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Stale model names from memory | Context7 / ai.google.dev this session |

## Product vs pack

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive Gemini** so it obeys that rulebook.
- Discovery pointer: `GEMINI.md` + `.gemini/settings.json` → AGENT_START + AGENTS.md.
- Do not fork a second rulebook inside this pack.
