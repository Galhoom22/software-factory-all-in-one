# Judgment — publishing libraries and SDKs

Use this when **shipping** a reusable library, SDK or shared package to a registry (npm, PyPI, Maven, crates.io, NuGet, …) or an internal artifact feed. Distinct from [`packages.md`](packages.md), which judges **consuming** dependencies.

**When this applies:** first public or internal release of a library/SDK; breaking API change; signing / provenance setup; packaging tarball contents; consumer-facing changelog.

**Pairs with:** [`packages.md`](packages.md) (consume side) · [`cli-tools.md`](cli-tools.md) (when a CLI ships with the package) · [`ci-hardening.md`](ci-hardening.md) · [`09-CI-CD.md`](../09-CI-CD.md).

**Do not duplicate** language-pack build tooling — open those for idioms. This guide is the **publish rail**.

**Last checked:** 2026-12-05.

---

## 1. Rules

1. **Semver is a contract.** Major = breaking API or documented behavior; minor = additive; patch = fixes. Do not bump major for fun or skip major when you break callers.
2. **Changelog for humans.** Every release names what consumers must change. “Misc fixes” is not enough for a major or a security fix.
3. **Provenance and integrity.** Prefer registry features that attest builds (e.g. npm provenance, signed artifacts) and pin publish from CI, not a laptop with a long-lived token in a shell history.
4. **No secrets in the tarball.** Tokens, `.env`, private keys, customer data, and internal URLs must not land in the published artifact. Review `files` / `.npmignore` / packaging includes before first publish.
5. **Public API is intentional.** Export only what you support; mark experimental clearly. Accidental exports become forever APIs.
6. **Support window honesty.** State which majors you still patch; deprecate with a timeline before removal.
7. **License and NOTICE ship with the package** and match the repository.
8. **Documented examples are tests.** Run every example in the README and any agent skill file in CI against the packed artifact, and again after publishing against the copy downloaded from the registry, with release checksums checked. The checksum, not the version string, proves which artifact you tested. Some projects also keep the next pre-release version (`1.5.0-dev`) on the default branch between releases so a branch build is visibly not the published one; that is a useful convention, not proof. Source: [sculta release checklist](https://github.com/wrong-nebula/sculta/blob/main/CONTRIBUTING.md#release-checklist), checked 2026-12-21.

---

## Prefer / avoid

- **Prefer** GitHub Actions / GitLab **Trusted Publishing (OIDC)** for public packages (`id-token: write`, no long-lived publish tokens). For npm that takes CLI ≥ 11.5.1 (≥ 11.15.0 for [`npm stage publish`](https://docs.npmjs.com/staged-publishing)), Node ≥ 22.14.0 and a runner hosted by the CI service. A trusted publisher always allows `npm stage publish`; direct `npm publish` is a separate permission that you tick in its settings. npm attaches no provenance to a package built from a private repository ([npm, Trusted publishing](https://docs.npmjs.com/trusted-publishers), checked 2026-12-25).
- **Avoid** storing write-capable `NPM_TOKEN` in CI when Trusted Publishing is available.

| Prefer | Avoid |
|--------|-------|
| CI OIDC / short-lived publish credentials | Long-lived personal tokens on developer machines |
| Explicit `exports` / public module surface | Publishing the whole `src/` tree “just in case” |
| Provenance / signed releases when the registry supports them | “Trust me, I built it locally” |
| Consumer examples that use the **published** import path | Examples that only work against the monorepo path |
| Yank or security advisory process for bad releases | Quietly overwriting the same version |

---

## Checklist

- [ ] Version bump matches the change class (major / minor / patch).
- [ ] Changelog entry written for consumers; breaking changes called out first.
- [ ] Package contents inspected (`npm pack` / equivalent); no secrets, fixtures with PII, or junk.
- [ ] Publish from CI with least privilege; token not in git.
- [ ] Install-from-registry smoke on a clean machine / empty project.
- [ ] Types / docs / README entrypoint match the published layout.
- [ ] License file included; third-party notices if required.

---

## Common mistakes

| Mistake | Cost | Prevention |
|---------|------|------------|
| Breaking change as minor | Silent consumer breakage | Semver discipline + review |
| `.env` or key in package | Credential leak at scale | Pack dry-run gate in CI |
| Laptop publish only | Unreproducible; stolen laptop = stolen registry | CI publish + provenance |
| No changelog | Support burden; distrust | Require notes on release |
| Treating `packages.md` as publish advice | Wrong checklist | Consume vs publish split |

---

## Sources

| Claim area | Official URL | Checked |
|------------|--------------|---------|
| Semantic Versioning | https://semver.org/ | 2026-12-05 |
| npm package provenance | https://docs.npmjs.com/generating-provenance-statements | 2026-12-05 |
| PyPI Trusted Publishers | https://docs.pypi.org/trusted-publishers/ | 2026-12-05 |

## Kit homes

- [`packages.md`](packages.md) — **consume** judgment (do not merge the two)
- [`cli-tools.md`](cli-tools.md) — CLI contract when a binary ships
- [`ci-hardening.md`](ci-hardening.md) · [`09-CI-CD.md`](../09-CI-CD.md)
- [`integration-engineering.md`](integration-engineering.md) — partner SDKs the product **calls**, not ones it publishes
