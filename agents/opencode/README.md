# OpenCode — agent harness pack

**Pinned slice:** **OpenCode CLI / TUI** (checked **2026-12-08**; install and versions **2026-12-22**).
**Official home:** [OpenCode docs](https://opencode.ai/docs) (re-verify)

**Region note:** Global (open-source terminal coding agent).

Shared rules for every harness — the single rulebook, session habits and quality bar — are in [`../README.md`](../README.md).

## When to open this pack

- OpenCode CLI (`opencode`) as the coding agent on this repo — interactive TUI or `opencode run` in scripts/CI.
- Durable hub mode: OpenCode as a free or cheaper **Worker** CLI the owner starts one run at a time.

## Official references

Re-verify on the vendor site when bumping; prefer these over blogs.

| Topic | Official URL | Checked |
|-------|--------------|---------|
| Install | https://opencode.ai/docs | 2026-12-22 |
| Config file locations and precedence | https://opencode.ai/docs/config | 2026-12-08 |
| Permission rules (`action` / `resource` / `effect`) | https://opencode.ai/docs/permissions | 2026-12-08 |
| `AGENTS.md` discovery order | https://opencode.ai/docs/instructions | 2026-12-08 |
| CLI commands (`run`, `--session`, `--archived`) | https://opencode.ai/docs/cli | 2026-12-08 |
| Skills and `skill` permission action | https://opencode.ai/docs/skills | 2026-12-08 |
| V1 → V2 migration (deprecated keys, partial mapping) | https://opencode.ai/docs/migrate-v1/ | 2026-12-08 |

## How to drive it

- **Discovery pointer:** OpenCode loads `~/.config/opencode/AGENTS.md`, then every `AGENTS.md` from the workspace up toward the project root/home — the product `AGENTS.md` is picked up with no extra file.
- **Config:** project settings live in `opencode.json` / `opencode.jsonc` at the repo root or `.opencode/`; global in `~/.config/opencode/`; system in `/etc/opencode/`. Precedence runs low → high (system > project > global), and `permissions` rules combine in order with **last match wins**.
- **Depth:** **partial**. Permissions and discovery are documented and wired; live permission prompting on a real repo still needs a probe before claiming full coverage.

## Use these

- `permissions` rules for trust boundaries (V2 schema): `{ "action": "edit" | "shell" | "skill" | "read" | …, "resource": "<glob>", "effect": "allow" | "ask" | "deny" }` — an ordered ruleset, last match wins, broad rule first.
- **Install from the V2 page.** On npm the current major is **`@opencode/cli`** (2.6.6). The old package name `opencode-ai` still installs V1 (1.19.6), so an old install command quietly gives you the previous major (2026-12-22).
- **Choose the schema by installed major** — run `opencode --version` first. V2 (`opencode` 2.x, current) gets the `permissions` ruleset above; V1 (`opencode` 1.x) gets the `permission` object keyed by tool (`edit`, `bash`, `task`, …). Both majors read the same config locations, and the migration guide warns against pointing V1 at V2-only config — do not hand a V1 install a V2 file (https://opencode.ai/docs/migrate-v1/, checked 2026-12-08).
- `opencode run "<prompt>"` for non-interactive Worker runs; `--session <id>` to resume, `--archived` (V2.2.6+) to keep scripted runs out of session lists — on V1 or earlier V2, scripted runs simply appear in session lists.
- Agent-scoped rules under `agents.<id>.permissions` (V2; V1 uses `agent.<id>.permission`) when one agent needs stricter limits than the rest.

Optional `opencode.json` examples — Engineer-owned hub files ask before edit, while the Worker's own progress/report cells stay allowed. **V2** (`opencode` 2.x):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permissions": [
    { "action": "edit", "resource": "*engineering-execution-hub/*", "effect": "ask" },
    { "action": "edit", "resource": "*engineering-execution-hub/tasks/*/evidence/RUN-*.md", "effect": "allow" },
    { "action": "edit", "resource": "*engineering-execution-hub/tasks/*/progress.md", "effect": "allow" }
  ]
}
```

**V1** (`opencode` 1.x) — `permission` object keyed by tool. V1 ≥ 1.1.1 supports the same path scoping as a pattern object under `permission.edit` (last match wins):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permission": {
    "edit": {
      "*engineering-execution-hub/*": "ask",
      "*engineering-execution-hub/tasks/*/evidence/RUN-*.md": "allow",
      "*engineering-execution-hub/tasks/*/progress.md": "allow"
    },
    "bash": { "git push *": "ask", "git merge*": "ask" }
  }
}
```

Earlier V1 releases have no per-path edit rules — use the blanket form instead:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permission": {
    "edit": "ask",
    "bash": { "git push *": "ask", "git merge*": "ask" }
  }
}
```

Note: the `progress.md` allow glob is path-level only — it permits whole-file edits to every task's `progress.md`, not just the Done/Commit/Worker cells of the assigned task. The cell-level limit is enforced by `WORKER-PROTOCOL.md` and review, not by this config.

## Stop using

- Do not rely on chat memory for rules — `AGENTS.md` plus `opencode.json` are the enforceable surface; anything else is a hint, not a gate.
- Do not treat a permission rule as proven until it has prompted (or not) on a live run; docs describe intent, the probe proves behavior.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Writing config in the wrong schema for the installed major | Run `opencode --version`: V2 uses the `permissions` ruleset (`shell` / `subagent` / `skill`), V1 uses the `permission` object (`bash` / `task`); V1 keys map onto V2 only partly |
| Broad `ask` first, specific `allow`/`deny` never added | Last match wins — put exceptions **after** the broad rule |
| Permissions only in global config, repo drift unguarded | Commit project `opencode.json` so every clone gets the same rails |
| Assuming `edit` covers shell side effects | Shell commands need their own `shell` rules (`git push --force*` → `deny`, merges → `ask`) |

## Product vs pack

- **Single rulebook:** product `AGENTS.md` (+ `docs/AGENT_START.md`) remains the only full constitution. This pack teaches **how to drive OpenCode** so it obeys that rulebook.
- Discovery pointer: automatic `AGENTS.md` loading; no product-side pointer file needed.
- Do not fork a second rulebook inside this pack.
