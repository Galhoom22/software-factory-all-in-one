# Judgment — CLI tools (exit codes, streams, help, secrets)

Use this when designing, reviewing or shipping a **command-line interface** (product CLI, operator tool, or repo script users run by name), including CLI and MCP tools built for AI agents (§ 2). A CLI that prints secrets, lies about exit codes, or has no `--help` becomes a support and security liability.

**When this applies:** new CLI entrypoints; wrapping scripts as “the” way to run a task; reviewing argv / env / output contracts; packaging a CLI for PATH install.

**Pairs with:** [`packages.md`](packages.md) (consume vs build) · [`library-publishing.md`](library-publishing.md) (when the CLI ships as a published binary/package) · [`ci-hardening.md`](ci-hardening.md) · [`09-CI-CD.md`](../09-CI-CD.md).

**Do not duplicate** language-runtime craft (Node, Go, Rust, Python packs) — open those for idioms. This guide is the **CLI contract**.

**Last checked:** 2026-12-05.

---

## 1. Rules

1. **Exit codes mean something.** `0` = success; non-zero = failure the caller can branch on. Do not exit `0` after a failed job because “something printed.”
2. **stdout is data; stderr is diagnostics.** Machine-readable output (JSON, IDs, paths) goes to stdout so pipes work; progress, warnings and errors go to stderr.
3. **Every public command has `--help` / `-h`** (and a short usage line on bad argv). Document required args, flags, env vars and exit codes.
4. **Secrets never appear in argv.** Prefer env vars, files with locked permissions, or interactive prompt / credential helper. Process lists and shell history capture argv.
5. **Version the CLI with semver** (or the ecosystem’s equivalent) and expose it via `--version`. Breaking flag or output-shape changes are major; additive flags are minor; fixes are patch.
6. **Idempotent where operators retry.** A second run with the same inputs must not corrupt state; say so in `--help` when that is not true.
7. **Fail closed on missing required config.** Missing secret or bad path → non-zero + clear stderr message; never silent no-op success.

---

## 2. When the caller is an AI agent

A CLI or MCP server whose main user is a model is judged by what a correct result costs the agent, not by how short its commands look.

1. **Measure end to end, against a baseline.** Count the whole cost of reaching a valid result: tool schema and instructions, generated input, tool output, feedback and recovery turns. Record first-try success, turns and total tokens across at least two model families, and compare with the tool the agent would otherwise use. Re-run after every interface change.
2. **Prefer notation models already write.** An invented compressed syntax can produce shorter input yet lose on first-try success and total cost to a familiar, readable form. Decide with the measurement, not intuition.
3. **Fix the interface from failure transcripts.** Read the raw runs. When several models write the same "wrong" form (an unquoted name, a function call instead of a pipe, a common synonym for a parameter), accept it as an alias rather than documenting harder, then measure again.
4. **Budget the surface in CI.** Keep the tool count small and hold the schema's token count under a written cap that a check enforces. Load detailed reference by topic on demand instead of putting it in every call.
5. **Silent when clean, exact when not.** A successful call returns what the caller asked for (the data a read returns, or what a write changed) and nothing more. A failure returns the exact location and a concrete fix. Checks that pass and diagnostics nobody asked for add no output.
6. **Never leave the agent on a broken state.** For effects the tool can reverse (files, a model, local data), a strict mode rolls back any invalid result automatically, so the next call starts from the last good state. Effects it cannot take back (a sent message, a payment, a call to another system) are contained instead: report exactly what happened, mark the outcome unknown when it is, and reconcile before the next step. Explicit checkpoints are for exploratory edits only.
7. **Fuse the common loop.** Let one call build, check and export when that is what agents do every time; each saved turn also saves the context it would have re-read.
8. **Ship the operator aids.** An offline `doctor` command checks the install; an opt-in session log (one JSON line per call, no secrets) lets you diagnose an agent run afterwards. For self-hosted models, a published grammar of the input language enables constrained decoding.

Source checked 2026-12-21: [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta) (GPL-3.0; [agent guide](https://github.com/wrong-nebula/sculta/blob/main/AGENTS.md), [language ablation](https://github.com/wrong-nebula/sculta/blob/main/docs/PHASE2_LANGUAGE_ABLATION.md), [contribution rules](https://github.com/wrong-nebula/sculta/blob/main/CONTRIBUTING.md)). Method only; no text or code copied.

---

## Prefer / avoid

| Prefer | Avoid |
|--------|-------|
| Stable, documented flags; long options (`--json`) with short aliases only when common | Positional args that shift meaning by count alone |
| `--json` / `--format` for scripts; human text default for terminals | Mixing prose and parseable fields on the same stdout line |
| Env / secret-file for tokens (`FOO_TOKEN`, `--token-file`) | `--token=…` or `FOO_TOKEN=… command` baked into shared scripts in git |
| Semver tags that match published artifacts | “latest” as the only pin operators know |
| Tiny self-check or golden stdout fixture for non-trivial parsers | Untested flag matrices that break CI callers |

---

## Checklist

- [ ] `--help` and `--version` work on the public entrypoint.
- [ ] Success / failure exit codes verified from a script (not only by eye).
- [ ] Pipe test: useful payload on stdout; noise on stderr.
- [ ] No secrets in argv examples in README, CI logs or `--help`.
- [ ] Breaking output or flag changes called out as major; changelog or release notes updated.
- [ ] Dangerous commands require an explicit confirm flag (`--yes` / `--force`) when destructive.
- [ ] Agent-facing tools: schema token cap enforced in CI; cost to a valid result measured across model families against a baseline (§ 2).

---

## Common mistakes

| Mistake | Cost | Prevention |
|---------|------|------------|
| Exit 0 after partial failure | CI and scripts “green” while broken | Map every failure path to non-zero |
| Secrets in argv | Leak via `ps`, logs, support tickets | Env or token file |
| Human + JSON mixed on stdout | Broken pipes and brittle parsers | Split streams; `--json` mode |
| No `--help` | Wrong usage forever | Generate or hand-maintain usage |
| Silent major CLI break | All automation fails at once | Semver + migration note |

---

## Sources

| Claim area | Official URL | Checked |
|------------|--------------|---------|
| Exit status / stderr diagnostics | https://pubs.opengroup.org/onlinepubs/9799919799.2024edition/utilities/V3_chap01.html | 2026-12-05 |
| Utility syntax guidelines | https://pubs.opengroup.org/onlinepubs/9799919799.2024edition/basedefs/V1_chap12.html | 2026-12-05 |
| SemVer for CLI versioning | https://semver.org/ | 2026-12-05 |

## Kit homes

- [`packages.md`](packages.md) — when to consume a CLI package instead of DIY
- [`library-publishing.md`](library-publishing.md) — when publishing the CLI / SDK
- [`ci-hardening.md`](ci-hardening.md) · [`09-CI-CD.md`](../09-CI-CD.md)
- Language packs under [`technologies/`](../technologies/README.md) for runtime idioms
