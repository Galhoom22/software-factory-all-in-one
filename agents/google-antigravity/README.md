# Google Antigravity — agent harness pack

**Pinned slice:** **Google Antigravity** App / CLI (`agy`) / IDE extensions / Python SDK (checked **2026-12-05** on [antigravity.google/docs](https://antigravity.google/docs/getting-started/)).  
**Official home:** [antigravity.google](https://antigravity.google/) · [Docs](https://antigravity.google/docs/) · [Download](https://antigravity.google/download)

**Region note:** Availability is account- and region-gated — re-verify the official FAQ before assuming a country works. Do not wrap Antigravity login inside another agent product (ToS).

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- Owner runs Antigravity **App**, **CLI**, an **IDE extension**, or the **`google-antigravity` Python SDK**.
- Importing MCP / skills / rules from Cursor, Claude Code, Codex, or Gemini CLI into Antigravity (“Bring over my setup”).
- Choosing Local vs New worktree agent modes, or declarative SDK tool policies.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Get started (App / CLI / IDEs / SDK) | https://antigravity.google/docs/getting-started/ | 2026-12-05 |
| Google Antigravity home | https://antigravity.google/ | 2026-12-05 |
| Download builds | https://antigravity.google/download | 2026-12-05 |
| FAQ (availability / ToS) | https://antigravity.google/docs/faq/ | 2026-12-05 |

## How to drive it

- **Discovery pointer:** Open the product repository as an Antigravity **Project** (App: New Project → Add Folder). Keep **`AGENTS.md`** (and `docs/AGENT_START.md` when present) at the repo root — that is the single rulebook. There is no separate Antigravity constitution file in this kit; do not invent one.
- **Surfaces (pick one per session):**
  - **App** — Projects bound to local Git folders; Software Engineering layout offers **Local** mode (edit in place) or **New worktree** mode (isolated Git worktree). Knowledge Work layout skips the worktree prompt.
  - **CLI (`agy`)** — Install via official install scripts; verify with `agy --version`. Modes: `auto`, `plan`, `default`, `accept-edits` (Shift+Tab). Non-interactive: `agy -p "prompt"`. Review: `/diff`, Ctrl+R artifacts.
  - **IDE extensions** — Official plugins for VS Code (1.90+), JetBrains (2026.2.1+), Android Studio (ACP), Visual Studio 2026, Zed (0.140+), Xcode (27 beta 6+), Eclipse 2026-06+, plus standalone Antigravity IDE. Auth: personal Google OAuth, Gemini Enterprise / Google Cloud, or API key depending on surface.
  - **SDK** — `pip install google-antigravity` (Python 3.10+). Auth: `GEMINI_API_KEY`, or Vertex via `GOOGLE_GENAI_USE_VERTEXAI` + ADC. Use `LocalAgentConfig(policies=[deny("*"), allow("view_file"), ...])` for least privilege.
- **Depth:** **full drive pack** for session habits (2026-12-05). Preview churn still means re-verify shortcuts and installer paths before claiming API stability.
- **Personal setup (App v2.30.0+):** role pick (Software Engineering, Knowledge Work, …) only sets layout and starter prompts — it does **not** install a second rulebook. Prefer importing MCP/skills/rules from the studio’s primary harness rather than retyping product law.

### Useful slash / CLI commands

| Command | Use |
|---------|-----|
| `/goal` | Run until completion without mid-task pauses |
| `/grill-me` | Interview requirements before implementing |
| `/browser` | UI / screenshot subagent |
| `/plugin` | Marketplace / custom plugins |
| `/usage` | Model credit / quota |
| `agy -p "…"` | One-shot non-interactive prompt |

## Use these

- Trust workspace only after the CLI/App trust prompt; do not point Antigravity at untrusted trees with `auto` mode.
- Prefer **New worktree** for risky multi-file edits when the product uses Git.
- Keep secrets in env / keyring — never paste API keys into `AGENTS.md` or committed rules.
- Review Artifacts / `/diff` before merging agent output; same Done bar as other harnesses (tests, CI, human review).
- Enterprise: use business account + Cloud project; follow official Authenticate / Enterprise guides (do not improvise IAM).

## Stop using

- Do not claim Antigravity works in unsupported regions or account types.
- Do not pipe Antigravity OAuth into Claude Code / Cursor / third-party wrappers.
- Do not treat preview keybindings, IDE version floors, or SDK policy APIs as frozen without re-checking docs.
- Do not skip workspace trust or run `auto` on production credentials directories.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Assuming China / HK / Macau availability | Re-read FAQ geographical list for the account |
| Second rulebook inside `.agy` custom prompts | Point at root `AGENTS.md`; thin harness tips only here |
| `deny`/`allow` policies missing on SDK agents | Start from deny-all, allow the minimum tools |
| Publishing without reviewing worktree diffs | `/diff` + product CI before merge |
| Mixing personal OAuth with Vertex env vars | One auth path per session (docs Authenticate guide) |

## Product vs pack

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive Google Antigravity** so it obeys that rulebook.
- Discovery: open the repo as a Project / `agy` cwd so `AGENTS.md` is visible; optional “Bring over my setup” imports MCP/skills from other harnesses without forking product law.
- Do not fork a second rulebook inside this pack.
