# Coverage — agents, harnesses, CI, scripts, implementation Actions

Paths under `software-factory-all-in-one/templates/` unless noted.

---

## Single rulebook + harness discovery

| ✅ | Capability | Path | % | Notes |
|----|------------|------|---|-------|
| ✅ | Single rulebook | `AGENTS.template.md` | **95** | Becomes product `AGENTS.md` and links `ARCHITECTURE.md` § 1 task routes. `check-structure` guards the SF-45 and SF-46 cleanup exceptions. |
| ✅ | Agent discovery pack | `agent-discovery/**` | **93** | CLAUDE, GEMINI, llms.txt, Copilot, Windsurf, Gemini settings |
| ✅ | Agents harness library | `software-factory-all-in-one/agents/**` + `coverage/08-ai-agents` | **88** | Per-harness craft; atlas % (SF-11) |
| ✅ | Cursor rules | `cursor-rules/*.mdc` | **92** | delivery, ponytail, clean-code, engineering-standards, owner-standing, project-ui-design, requirements-activation |
| ✅ | Codex rails | `codex/**` | **90** | config.toml, hooks, SessionStart/Stop scripts, CLI.md |
| ✅ | Codex verify script | `scripts/verify-codex-cli.mjs` | **85** | Machine check |

**Harness average: ~91%**

---

## Planning-repo GitHub + scripts

| ✅ | Capability | Path | % | Notes |
|----|------------|------|---|-------|
| ✅ | Planning CI workflow | `.github/workflows/ci.yml` | **92** | Docs + content integrity + activation + lessons + structure + checksum-verified gitleaks + optional project-ui |
| ✅ | PR template | `.github/pull_request_template.md` | **85** | — |
| ✅ | Issue forms | `.github/ISSUE_TEMPLATE/**` | **85** | Blank issues off via config |
| ✅ | CODEOWNERS | `.github/CODEOWNERS` | **80** | Placeholder owners |
| ✅ | Dependabot | `.github/dependabot.yml` | **88** | Minor/patch groups |
| ✅ | Delivery check | `scripts/check-delivery.mjs` | **92** | No MVP wording, nor work left out for an MVP in other words / delivery rails / actor in focus named in one home |
| ✅ | Agents check | `scripts/check-agents.mjs` | **90** | Discovery not gutted |
| ✅ | Scope check | `scripts/check-scope.mjs` (with `workflow-steps.mjs`) | **88** | Planning-only scope, also for code without a manifest (`src/server.ts` alone); a prototype that CI is sure to install, test, lint and build, read from one plain workflow shape (SF-68) |
| ✅ | Requirement owners | `scripts/check-srs-owners.mjs` | **88** | Every FR / NFR row names FE, BE or Both |
| ✅ | Planning entry gate | `scripts/check-planning-entry.mjs` | **92** | Activation when entry file exists. CI checks required documents separately. |
| ✅ | Factory activation wiring | `software-factory-all-in-one/scripts/check-requirements-activation.mjs` | **92** | Factory self-check (method side) |
| ✅ | Workflow hardening + hidden-text gate | `software-factory-all-in-one/scripts/check-structure.mjs` | **90** | Kit + template workflows: SHA pins, top-level `permissions:`, no `pull_request_target`, no attacker-set `${{ }}` in scripts; no invisible/bidi characters in kit text (self-tested) |

---

## Implementation repository Actions (FE/BE)

| ✅ | Capability | Path | % | Notes |
|----|------------|------|---|-------|
| ✅ | Impl Actions README | `implementation/github-actions/README.md` | **90** | Phase A first |
| ✅ | Backend CI skeleton | `implementation/github-actions/backend-ci.yml` | **89** | SHA-pinned PHP setup, secret scan, format/tests, dependency audit, weekly update file + `check-api-clients.mjs` parity gate, image smoke and a secret scan of every image layer, label and command (`docker/scan-image.sh`, SF-71, SF-75), both proved on real images (`scripts/prove-image.mjs`, SF-74); read-only token, `persist-credentials: false` |
| ✅ | Frontend CI skeleton | `implementation/github-actions/frontend-ci.yml` | **89** | Secret scan, Node/lint/test/build, dependency audit, weekly update file (+ Playwright hook); read-only token, `persist-credentials: false` |
| ✅ | Staging deploy CI | `implementation/github-actions/ci-with-staging-deploy.yml` | **85** | Phase B — only when hooks exist |
| ⚠️ | Review failover workflow & orchestrator | `implementation/github-actions/review-failover.yml` (read-only), `implementation/github-actions/review-failover-publish.yml` (publisher: status + PR comment), `implementation/scripts/review-failover.mjs` | **82** | Read-only 4-job workflow (`prepare`/`evaluate`/`claude_fallback`/`handoff`) plus a separate trusted publisher, CodeRabbit publisher verification, `code-review@claude-plugins-official` read-only fallback, SHA-pinned actions, shared-head PR status aggregation, mocked/HTTP tests + Scenario G `review-failover` in `check-seed.mjs`; live Claude OAuth + PR smoke run pending |
| ✅ | Production deploy | `implementation/github-actions/deploy-production.yml` | **85** | Manual `workflow_dispatch` |
| ✅ | Method for progressive CD | `software-factory-all-in-one/09-CI-CD.md` | **94** | Agents auto-detect phase |

**Impl CI/CD average: ~88%**

---

## Studio / product scripts **outside** `templates/` (still part of the factory system)

These live in the **product planning repo** that owns the factory copy (not copied into every new seed unless you choose to). Still inventory them so agents do not “reinvent sync.”

| ✅ | Capability | Typical path (product planning repo) | % | Notes |
|----|------------|--------------------------------------|---|-------|
| ✅ | Upstream contributions (vendored copies read-only) | `CONTRIBUTING.md`, `scripts/seed.mjs --update` | **93** | Public OSS; pull requests upstream (SF-14) |
| ✅ | Jira CSV / card generators | `scripts/generate-jira-*.mjs` (product) | **70** | Product-specific; method + card checklist in `docs/jira` templates |
| ⚠️ | Coverage % auto-validator | `scripts/check-structure.mjs` (rollup arithmetic only) | **50** | Row %s stay judgment; the equal-weight breadth rollups are recomputed from their rows since both drifted (see `05-gaps`) |

---

## Agent decision cheat-sheet

| If owner asks to add… | Prefer | Avoid |
|-----------------------|--------|-------|
| New AI harness support | Pack under `software-factory-all-in-one/agents/<slug>/` + thin `agent-discovery/` pointer + `08-ai-agents` % | Forking a second rulebook |
| New CI gate | Extend `09-CI-CD` + matching YAML skeleton | Mid-day PR spam “for CI” |
| New CodeRabbit paid product | Wait for explicit owner opt-in (`08`: the AI PR reviewer is optional; start on Free) | Starting trials |
| Improve the factory | Pull request to the factory repository; refresh copies with `seed.mjs --update` | Editing a vendored copy in place |
