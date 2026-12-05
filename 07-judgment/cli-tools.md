# Judgment — CLI tools (exit codes, streams, help, secrets)

Use this when designing, reviewing or shipping a **command-line interface** (product CLI, operator tool, or repo script users run by name). A CLI that prints secrets, lies about exit codes, or has no `--help` becomes a support and security liability.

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
