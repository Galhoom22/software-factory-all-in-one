# Implementation GitHub Actions skeletons

Copy into the application's repository (each one, if the product has several) under `.github/workflows/`. With one codebase, use a single `ci.yml` that holds the checks of both skeletons that apply, not two pipelines. If it uses both Composer and npm, keep both "weekly update file" steps and give `dependabot.yml` an entry for each. Do **not** copy these into the planning repository (planning uses [`../../.github/workflows/ci.yml`](../../.github/workflows/ci.yml)).

**Two apps in one repository, a folder each:** one `ci.yml` too, with the jobs of both skeletons under different names. The skeletons expect the app at the root, so change these places for each folder:

- `working-directory: <folder>` on each step that installs, audits, formats, tests, builds or runs `php artisan`. The secret scan and the weekly update check stay at the root.
- `cache-dependency-path: <folder>/package-lock.json` beside `cache: npm`.
- One entry in `dependabot.yml` for each app, with `directory: /<folder>`, and the same folder instead of `"/"` in the weekly update check.
- The folder in front of every path in `hashFiles(...)` and in the image job.
- `needs:` of the deploy job names the jobs of both apps, unless each app has a deploy of its own.

**Progressive copy (do not skip ahead):**

| When | Copy |
|------|------|
| First implementation days (**Phase A**) | `backend-ci.yml` or `frontend-ci.yml` → rename to `.github/workflows/ci.yml`, and [`../../.github/dependabot.yml`](../../.github/dependabot.yml) → `.github/dependabot.yml` with `composer` or `npm` as its ecosystem and `directory: /`. The workflow runs three scripts, so copy them in the same commit: [`../scripts/check-ownership.mjs`](../scripts/check-ownership.mjs), [`../scripts/check-payments.mjs`](../scripts/check-payments.mjs) and [`../../scripts/check-current.mjs`](../../scripts/check-current.mjs) → `scripts/`, with [`../OWNERSHIP.md`](../OWNERSHIP.md) → `docs/OWNERSHIP.md`. No deploy jobs. |
| Automated AI PR review failover | `review-failover.yml` → `.github/workflows/review-failover.yml` + `review-failover-publish.yml` → `.github/workflows/review-failover-publish.yml` + `../scripts/review-failover.mjs` → `scripts/review-failover.mjs` + `../scripts/review-failover.test.mjs` → `scripts/review-failover.test.mjs`. Requires the official Claude GitHub App and secret `CLAUDE_CODE_OAUTH_TOKEN` (from `claude setup-token`). Land both workflow files on the default branch before the first smoke PR — the publisher runs only from the default branch (`evaluate` checks out the default branch and cannot load a script that exists only on a setup branch). Complete [`../../../07-judgment/review-failover.md`](../../../07-judgment/review-failover.md) (§ 6–7 post-renewal check, same-repo-only PR constraint, and non-Merge-Queue constraint) before marking `AI Review Failover` required in branch protection. |
| Host + staging hook exist (**Phase B**) | Add staging job from `ci-with-staging-deploy.yml`, and the variables it names (`STAGING_HEALTH_URL`, `DEPLOY_COMMIT_PARAM`). |
| Production release path ready (**Phase C**) | Add `deploy-production.yml` + GitHub `production` environment with reviewers and deployments limited to `main`. |

Before first push:

1. Pin every `uses:` action to a **commit SHA** (Dependabot can open PRs later).
2. Match PHP / Node versions to the product SRS §2 and lockfiles.
3. Keep the secret scan, unless the host's own scan is a required check on the terms of [`09-CI-CD.md`](../../../09-CI-CD.md) § Shared on every implementation PR: it is a merge gate, not an option.
4. **Do not** enable deploy jobs until the matching secret exists — a missing hook must never red every CI run.
5. Keep deploy hooks in GitHub secrets only — never in YAML plaintext.

Method: [`../../../09-CI-CD.md`](../../../09-CI-CD.md) (§ Progressive activation). Day loop: [`../../../08-IMPLEMENTATION-DAY.md`](../../../08-IMPLEMENTATION-DAY.md).
