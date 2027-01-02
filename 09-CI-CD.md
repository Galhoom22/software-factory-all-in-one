# CI / CD — quality gates for planning and implementation

Reusable method for **continuous integration** (prove every change) and **continuous delivery** (ship only from a green default branch through the pipeline). Keep product host names, secrets, and day-page URLs out of this file — put those in the product’s `docs/DEPLOYMENT.md` and `docs/OWNER_STANDING.md`.

Pairs with [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md): CI/CD is not optional decoration; it is a **hard gate** in the day closeout — **at the phase the product has reached**, not beyond it.

## Progressive activation (flexibility — hard rule)

Same spirit as the day loop’s **proportional depth** ([`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md) § Proportional day pipeline): Phase A is professional for early products; add B/C when hooks exist — do not fake CD or skip CI.

The template must work on **day one of a new product**, when there is no server and no deploy hooks yet. Do **not** require CD, Forge, staging domains, or production environments until those exist. Do **not** invent fake deploys. Agents detect the current phase and run only what that phase allows — no owner re-teaching each time.

| Phase | When it turns on | What the day closeout must do | What it must not do |
|-------|------------------|-------------------------------|---------------------|
| **A — CI only** | First implementation PR (default) | Local proof → PR → **CI green** → AI PR reviewer if used → merge → verify on `main` (+ CI on `main`) → tracker → day page | Fail or block Done because staging/production is missing; call a deploy hook that does not exist |
| **B — Staging CD** | Host is up (choose and bring it up with [`07-judgment/test-environments.md`](07-judgment/test-environments.md)) **and** staging deploy hook secret exists **and** a `deploy-staging` (or equivalent) job is in the workflow | Everything in A, then wait for staging deploy from green `main` → smoke from DEPLOYMENT guide → error-tracker glance if live (e.g. Sentry) | Deploy from a laptop; treat an empty error-tracker inbox as a Done gate before any live release |
| **C — Production CD** | GitHub `production` environment + production hook + owner approval path exist | Same as B for daily closeout; **production** only via manual `workflow_dispatch` + reviewers when the owner releases | Auto-deploy production on every day merge |

**How the agent detects the phase (automatic):**

1. If `.github/workflows/` has no deploy job **or** the staging hook secret is missing / undocumented as configured → **Phase A**.
2. If a deploy-staging job exists **and** product DEPLOYMENT / standing says the staging hook is configured → **Phase B**.
3. If a `deploy-production` workflow (or equivalent) + `production` environment exist → **Phase C** is available for releases; daily closeout still does not auto-ship production.

When the product later adds a server and hooks, the agent enables Phase B/C from this table and the skeletons under [`templates/implementation/github-actions/`](templates/implementation/github-actions/) — same method, next phase. No new delivery philosophy.

## Why this exists

Local tests catch most bugs. **GitHub Actions** catches “works on my machine,” missing files, wrong PHP/Node, and secret leaks. **CD** (host deploy hooks started by CI) stops laptop deploys and keeps staging/production tied to `main` only after checks pass. Together they raise professionalism without inventing a second delivery method — and without blocking early products that have only CI.

## Three layers

| Layer | Where | Job |
|-------|-------|-----|
| **Planning CI** | Planning repository | Docs/rails intact, secret scan, prototype build/tests from the first runnable prototype on (`project-ui/package.json` and its lockfile). Template: [`templates/.github/workflows/ci.yml`](templates/.github/workflows/ci.yml). |
| **Implementation CI** | FE and BE repositories | Lint/format, unit/feature tests, secret scan, dependency audit, weekly update file. Skeletons: [`templates/implementation/github-actions/`](templates/implementation/github-actions/). **Ship CI workflows first; leave deploy jobs commented or in a separate file until Phase B.** |
| **CD** | Same FE/BE repos + host (e.g. Forge) | **Phase B+ only.** After CI green on `main`: auto-deploy **staging**; **production** only via manual approved workflow. Never deploy from a laptop. Rules live in product `docs/DEPLOYMENT.md` (DR-01 / DR-02). |

## Principles (do not weaken)

1. **CI is a merge gate** once a CI workflow exists. Do not merge a day PR while the repository’s required GitHub Actions check is red or still running.
2. **Local proof first.** Agents still run the same checks locally before opening the PR (fail fast). CI is the shared proof, not a substitute for local runs.
3. **CD only from `main`, only after CI, only in Phase B+.** Staging may auto-deploy on push to `main`. Production requires an explicit approved run (`workflow_dispatch` + environment reviewers; a private repository without GitHub Enterprise has no such reviewers, see [`ci-hardening`](07-judgment/ci-hardening.md) item 9).
4. **Secrets only in host env and GitHub Actions secrets** — never in git, images, or chat.
5. **Pin Actions to commit SHAs** (Dependabot updates them), or adopt GitHub's workflow-dependency lockfile where the repository supports it. Pin CLI tools run via `npx` to exact versions. Least-privilege `permissions:`, no attacker-set `${{ }}` in scripts, and no privileged trigger running PR code — checklist in [`07-judgment/ci-hardening.md`](07-judgment/ci-hardening.md).
6. **AI PR review (for example CodeRabbit) ≠ CI.** Review finds design/security smells; CI proves tests and scans. Both are required in day closeout when the repo has them. Optional stronger path: two-model debate + babysit loop ([`07-judgment/adversarial-pr-review.md`](07-judgment/adversarial-pr-review.md)). **Review never stalls ([SF-44](DECISIONS.md#sf-44-review-never-stalls-failover-keeps-quality)):** if the AI reviewer is rate-limited or unavailable, fail over immediately — never idle-wait for a quota window. When automated failover is enabled, pair [`07-judgment/review-failover.md`](07-judgment/review-failover.md) with [`templates/implementation/github-actions/review-failover.yml`](templates/implementation/github-actions/review-failover.yml), [`templates/implementation/github-actions/review-failover-publish.yml`](templates/implementation/github-actions/review-failover-publish.yml), and [`templates/implementation/scripts/review-failover.mjs`](templates/implementation/scripts/review-failover.mjs) so CodeRabbit rate limits or failures fall back automatically to `code-review@claude-plugins-official` and fail closed (`BLOCKED`) when neither reviewer can complete.
7. **No CD theater / no future-dependency traps.** Until staging/production hooks exist, stay in Phase A: document CD for later, skip deploy, smoke and the post-deploy error-tracker glance honestly. Never add a live deploy job that will fail every PR because the secret is missing. Never make Done depend on infrastructure that is not live yet.
8. **A deploy is done when the new version is serving, not when the command exits.** Serialize deploys per environment (`concurrency` with `cancel-in-progress: false`: a cancelled deploy can stop between a migration and a restart). Check required configuration before touching the host, and fail there. Name the exact commit (or image digest) that passed CI in the deploy call: a host that takes "the head of `main`" can ship a newer commit nobody checked. Afterwards, confirm the running build is the commit just deployed (the health endpoint itself answers HTTP 200, not a redirect, with `{"status": "ok", "commit": "<sha>"}`: healthy, and the running build's own commit, compared field by field) and that no service ended rolled back or paused: orchestrators and hosts can return success after an automatic rollback, or as soon as the deploy is queued. Then run the smoke checks. Template: [`templates/implementation/github-actions/deploy-production.yml`](templates/implementation/github-actions/deploy-production.yml).
9. **Dependency updates arrive grouped by what must move together.** Group version-coupled packages in one pull request (a framework with its official plugins, a library with its types, a test runner with its UI), move noisy packages to a weekly schedule, and let CI read runtime versions from the file the project already pins (`.nvmrc`, `composer.json` platform) rather than a number typed into the workflow. Auto-merge only update types a required check really exercises: a base-image bump with no image build in CI waits for a person.

## Planning repository CI

Minimum jobs (grow with the product):

- Secret scan (e.g. gitleaks CLI).
- Every file of `scripts/required-files.txt` exists (`check-agents.mjs` reads the list; add your own documents to it); governing rules / delivery / agent-discovery / scope scripts.
- **Automation (always):** `software-factory-all-in-one/scripts/check-content-integrity.mjs --root . --product` (table rendering, link resolution, a complete decision index, no tool artifacts), `software-factory-all-in-one/scripts/check-requirements-activation.mjs` (factory wiring), and `scripts/check-planning-entry.mjs` (when root `my-project-requirements.md` exists, enforce agent activation rules and print planning progress; skip cleanly when the entry file is absent). The kit's own Factory CI exercises all three in freshly seeded repositories through `scripts/check-seed.mjs`.
- From the first runnable prototype on (`project-ui/package.json` and its lockfile; the folder itself is there from day one, with its documents only): install, lint, tests, build, UI anti-pattern detect.

Agents: run the same scripts locally before every push; watch the Actions run after push; fix red CI in the same session.

## Implementation repository CI

### Backend (typical Laravel)

- Checkout → setup PHP (**version from `composer.lock` / platform pins**, not memorized “latest”) → `composer install` → app key for testing → format check (e.g. Pint `--test`) → `php artisan test` (or Pest).
- **When the repo ships a container image** (a `Dockerfile`, alone or named by a Compose file): a separate `docker-image` job builds `docker/Dockerfile` from the PR, fails while another image file exists that it does not build, and smokes it (no `.env`, tests or dev dependencies inside; `composer check-platform-reqs --no-dev`, and no polyfill in place of an extension; the riskiest program, which you name in `probe=`, working as the runtime user; when Compose mounts the code, no start on packages from another lock file). The smoke runs inside the image and sees its last state only, so the job also takes the saved image apart and looks for secrets in every layer, variable, build argument and label, and in the command that starts it ([`scan-image.sh`](templates/implementation/docker/scan-image.sh), SF-71). The test job's setup action has extensions the image may lack, so a green test job never proves the image builds. Template: `docker-image` in [`templates/implementation/github-actions/backend-ci.yml`](templates/implementation/github-actions/backend-ci.yml).
- Keep the fast driver the test suite already uses (often SQLite `:memory:` via `phpunit.xml`) for the main job, and run the same tests once more on the production database engine: SQLite accepts values and comparisons that it refuses. Template: `tests-production-database` in `backend-ci.yml`. pgvector features need PostgreSQL or a documented fallback.
- `composer audit` on every PR (in the template). Static analysis ([Larastan](https://github.com/larastan/larastan), checked 2027-01-02, or the stack's own) on every PR from the first feature on (in the template; its comment names the two steps that set it up); an existing code base starts with a baseline that only shrinks.
- `node scripts/check-payments.mjs` on every PR (in the template): says at once when there is no payment code, and otherwise stops a merge that lacks a proof or holds a mistake that the text shows (keys in code, `*` origins, floating money, a signature over a re-written body, a `catch` that hides an error).
- Format locally before push — a red Pint/prettier gate is a closeout failure, not a surprise.

### Frontend (typical Next.js)

- Checkout → setup Node (Active LTS from SRS / lockfile) → `npm ci` → lint → unit/component tests → dependency audit (`npm audit`, as the template sets it) → build → **short Playwright list** when the TESTING guide requires it on PRs.
- Mock the API on PRs; full-stack smoke is staging/release.
- **Playwright on CI (when enabled):** `npx playwright install chromium --with-deps` (or only the browsers you run); `npx playwright test`; upload `playwright-report/` with `if: !cancelled()`; configure `trace: 'on-first-retry'` in `playwright.config` — not traces on every test. Prefer Linux runners. Shard only when the suite is large enough to need it.
- Keep `@playwright/test` current when upgrading; re-install browsers after bumps. Judgment: [`07-judgment/playwright-e2e.md`](07-judgment/playwright-e2e.md).

### Shared on every implementation PR

- Secret scan: a merge gate from the first PR. Either the pinned gitleaks step that both CI templates bring or, in its place, the host's own scan as a required check, with push protection on, nobody but a named reviewer able to bypass it, and no merge while an alert is open. Note in `docs/DEPLOYMENT.md` which one.
- Fail the job on test failure; do not `continue-on-error` for the merge gate.
- **Payments:** fake the provider in CI by default. If a sandbox is required, use a **CI-only** sandbox (never shared with local, never live keys). Cover bad webhook signatures and duplicate event ids when billing is in scope.

Copy the YAML under [`templates/implementation/github-actions/`](templates/implementation/github-actions/) into each FE/BE repo’s `.github/workflows/`, then pin SHAs and match the stack versions. **Start with `backend-ci.yml` / `frontend-ci.yml` and the weekly update file they check for (Phase A, steps in the folder's [README](templates/implementation/github-actions/README.md)).** Add staging/production from `ci-with-staging-deploy.yml` / `deploy-production.yml` only when entering Phase B/C.

## CD (continuous delivery)

Aligned with the shared deployment guide pattern — **Phase B+ only**:

```text
PR → CI green → merge to main
        ↓
CI on main green → call staging deploy hook with that commit (Forge / host)
        ↓
Smoke test (repo DEPLOYMENT guide) → optional error-tracker glance (e.g. Sentry)
        ↓
Production: manual “Deploy production” workflow on main, after green CI of that commit + environment approval
```

- Store deploy hook URLs only as GitHub secrets (`DEPLOY_HOOK_STAGING`, `DEPLOY_HOOK_PRODUCTION` in a `production` environment that allows deployments from `main` only).
- **Turn off the host's own deploy on every push** (Render: Auto-Deploy off). Otherwise it ships commits that CI has not checked, beside the job that waits for them. The build writes its own commit into the health answer; Render gives it as `RENDER_GIT_COMMIT`.
- API contract changes: deploy **backend** production before frontend.
- Rollback: revert on `main`, let CI redeploy staging, then run production deploy again (or host release history in an emergency, then fix `main` immediately).
- **Mobile store releases (iOS / Android / cross-platform):** store binaries follow the same progressive-gate discipline, but signing, store-controlled processing/review, staged rollouts and forward-only rollback constraints live in [`07-judgment/mobile-release.md`](07-judgment/mobile-release.md) — never claim a mobile release is live when the upload command exits.

## Publishing libraries (optional)

When this product (or a kit) publishes a public npm package from GitHub Actions, prefer **Trusted Publishing (OIDC)** over long-lived `NPM_TOKEN` secrets: `permissions.id-token: write`, GitHub-hosted runners, npm CLI ≥ 11.5.1 / Node ≥ 22.14, and a one-time Trusted Publisher binding on npmjs.com to the exact workflow filename ([Trusted publishers](https://docs.npmjs.com/trusted-publishers)). Let the pushed tag make the whole release: the gates, the registry, and last the release page, each in a job with only the right it needs (SF-72). A registry can accept a version minutes before it hands it out, so let the last job ask for the version until it is there: then no page announces something that nobody can install (SF-73). Pair with [`07-judgment/library-publishing.md`](07-judgment/library-publishing.md). This kit's own workflow is [`.github/workflows/publish-npm.yml`](.github/workflows/publish-npm.yml) (SF-59).

## Foundations before the first production release

Phase A CI, secret scanning, Dependabot, SEO and legal pages have their own homes. Before the first production deploy (Phase C), also confirm the items teams most often ship without:

- **Not-found page:** the framework's own 404 says what happened and links home, in the product's voice.
- **App icons:** a favicon and a large app icon exist as real image files; ask for the logo, never invent a brand mark.
- **Share image:** public pages set a 1200×630 preview image in the framework's metadata, not only `twitter:card`.
- **Error tracking:** the SDK is initialised at the app's entry and reads its key from the environment; the owner creates the account.
- **Reversible migrations:** every migration has a down step the tool can run.
- **No giant files:** no hand-written source file passes about 1,000 lines; split along its existing seams without changing behaviour.
- **README runs:** the install and run commands work on a clean clone, and every script they name exists.
- **Real packages:** each dependency exists on its registry and is the one you meant ([`packages`](07-judgment/packages.md)).

With Impeccable 4.12+ installed, `impeccable foundations` checks most of these offline; verify the rest by hand and never satisfy a check with a stub.

## Day closeout — where CI/CD sits

Full pipeline: [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md).

Order that raises quality without mid-day PR spam (run only the steps the current phase supports):

1. Must-finish **100%** + local proof.
2. **PR** (one for the day, or one for each separate outcome).
3. **CI green** on that PR (watch GitHub Actions; fix failures before continuing). *If the repo has no CI workflow yet, add Phase A CI in the same closeout before treating the day as done — do not skip inventing CI forever.*
4. **AI PR reviewer, if the product uses one** (for example CodeRabbit — Free: CLI/IDE primary; paid: GitHub review).
5. **Merge** to default branch.
6. **Verify on `main`** (local proof again) **and** confirm CI on `main` is green.
7. **CD (Phase B+ only):** wait for staging deploy; smoke; error tracker if live. **Phase A:** skip and write “CD not configured yet (Phase A)” in the day summary.
8. Tracker → day checklist page.
9. Final reply: Pareto 20% + new-chat handoff (cite CI run URL + merge SHA + current CI/CD phase).

## API readiness by environment

Pairs with [`07-judgment/api-readiness.md`](07-judgment/api-readiness.md) and day closeout in [`08-IMPLEMENTATION-DAY.md`](08-IMPLEMENTATION-DAY.md). **Local green ≠ every environment green.**

| Environment | What proves the API | Required for day Done? |
|-------------|---------------------|-------------------------|
| **Local** | Feature/HTTP tests + contract parity for surfaces touched today | **Yes** (always) |
| **CI (PR + main)** | Same suite on a clean runner | **Yes** once a CI workflow exists (Phase A+) |
| **Staging** | DEPLOYMENT smoke after deploy from green `main` (health + critical paths) | **Yes in Phase B+**; Phase A: skip honestly |
| **Production** | Same smoke on approved release only | **Release gate (Phase C)** — not every daily merge |

Rules:

1. Never mark an API Story Done for frontend consumption without contract parity + local + CI proof.
2. Never use real personal data on staging/production smoke — fictional fixtures only.
3. Never invent a staging/production pass in Phase A.
4. Backend production deploy before frontend when the contract changes (DR-08).

## Agent checklist (implementation day)

- [ ] Detect phase (A / B / C) from workflows + secrets + DEPLOYMENT — do not ask the owner to restate it every day.
- [ ] Local checks match what CI will run.
- [ ] PR open only after must-finish is 100%.
- [ ] `gh run watch` / Actions UI: PR CI green before merge.
- [ ] AI PR reviewer blocking findings fixed (or N/A — none configured).
- [ ] After merge: local verify + `main` CI green.
- [ ] Phase B+: smoke + error-tracker glance. Phase A: note “CD not configured yet” (honest, not a fake pass).
- [ ] Never force-push; never put secrets in workflows as plaintext; never enable a deploy job that will red-CI every push because hooks are missing.

## What this is not

- Not permission to open mid-day PRs to “get CI feedback early” when the day standing forbids it — finish the day, then open the pull request.
- Not a second product requirements source.
- Not a substitute for SECURITY / COMPLIANCE / Governing Product Rules / actor-loop delivery.
- Not a requirement to stand up staging/production before the first feature days — Phase A is valid and professional.
