# Judgment — Autonomous AI PR Review Failover (CodeRabbit → Claude Code)

**Last checked:** 2026-12-04.

Define an automated, fail-closed secondary PR review path when the primary AI reviewer (**CodeRabbit**) hits a rate limit, service failure, cancellation, or confirmed timeout — delegating automatically to **Claude Code + the official Anthropic Code Review plugin (`code-review@claude-plugins-official`)** without manual `/code-review` commands, paid API billing, or weakening merge protections.

## 0. Session agents never idle-wait ([SF-44](../DECISIONS.md#sf-44-review-never-stalls-failover-keeps-quality))

When CodeRabbit (or any primary AI reviewer) is rate-limited, skipped, failed, timed out, or unavailable — or when a **session agent** would otherwise stall closeout on a pending review with no usable verdict: **do not sit for a quota window**. Immediately use this failover (or the next available independent path of equal rigor — CLI review, Claude `/code-review:code-review`, a separate agent session, or the human code-review bar with recorded evidence), fix blocking findings, and continue. Idle-waiting is a professionalism failure; skipping review is also forbidden.

**Two clocks (do not confuse them):** (1) **CI automated evaluator** — while CodeRabbit is merely queued / in progress, poll only up to `startTimeoutMs` / `completionTimeoutMs` (§ 2); do **not** invoke Claude early on a healthy in-progress primary. (2) **Session agents** (Claude Code CLI, OpenCode CLI, Cursor, Codex, …) — never idle-wait for a human quota window; if closeout would stall, start the next independent path immediately (in parallel with CI when failover is already running).

**When this applies:** implementation repositories (or any repository enforcing automated AI PR review) using CodeRabbit as primary reviewer with Claude Code subscription failover.

**Pairs with:** [`09-CI-CD.md`](../09-CI-CD.md) · [`ci-hardening.md`](ci-hardening.md) · [`human-code-review.md`](human-code-review.md) · [`verification-engineering.md`](verification-engineering.md) · [`../templates/implementation/scripts/review-failover.mjs`](../templates/implementation/scripts/review-failover.mjs) · [`../templates/implementation/github-actions/review-failover.yml`](../templates/implementation/github-actions/review-failover.yml) · [`../templates/implementation/github-actions/review-failover-publish.yml`](../templates/implementation/github-actions/review-failover-publish.yml).

---

## 1. Architecture and provider priority

| Priority | Provider | Role | Allowed to edit / commit / merge? |
|---:|---|---|---|
| 1 | **CodeRabbit** | Primary independent PR reviewer | No |
| 2 | **Claude Code (`code-review@claude-plugins-official`)** | Automatic secondary PR reviewer on confirmed primary unavailability | **No** (strict read-only review authority only) |
| — | **Implementer agent** | Writes code, pushes fixes after review findings | Yes (application changes only) |

```text
PR opened / updated (head SHA = S)
   │
   ▼
[1. Prepare & Eligibility (canonical PR number, same-repo fork guard, trusted default ref)]
   ├─ Draft / closed PR ──────────────────────────► INELIGIBLE (no Claude call)
   ├─ Existing terminal verdict for exact SHA S ──► PRESERVE_EXISTING (no duplicate run)
   │    except a completed primary on S, which replaces a same-SHA BLOCKED marker or a cached Claude fallback verdict
   └─ New head SHA (prior SHA A != S) ────────────► Prior verdict marked STALE; re-evaluate S
   │
   ▼
[2. Read-only Evaluate on trusted_ref (bounded wait for verified CodeRabbit publisher)]
   ├─ Finished / No reviewable changes ───────────► Collect findings → publish PASSED / CHANGES_REQUESTED (Claude NOT called)
   ├─ Queued / In progress (within window) ───────► Poll with bounded wait
   └─ Rate limit / Failure / Cancelled / Timeout ─► Never retry rate limit → Invoke Claude fallback
   │
   ▼
[3. Isolated Read-only Claude Fallback on PR head_sha (no statuses: write / pull-requests: write)]
   └─ Run /code-review:code-review without --comment; handoff uploads bundle artifact (sanitized verdict + meta)
   │
   ▼
[4. Trusted Publish — separate workflow_run workflow on the default branch (no CLAUDE_CODE_OAUTH_TOKEN)]
   ├─ Quota exhausted / Auth error / Invalid JSON ► BLOCKED (failure check; merge gate protected)
   ├─ Actionable findings on SHA S ───────────────► CHANGES_REQUESTED (failure check; fixes required)
   └─ Clean review on SHA S ──────────────────────► PASSED (success check; aggregated across non-draft same-repository open PRs on S)
```

---

## 2. CodeRabbit primary detection rules

CodeRabbit GitHub checks do **not** map 1:1 to standard pass/fail GitHub Check conclusions:

| Condition | Authoritative GitHub signals | Orchestrator action |
|---|---|---|
| **Rate limited** | Verified CodeRabbit check run (`app.slug`/`app.name` and check `name` match CodeRabbit) `output.title` = `Review rate limited`, verified commit status description, or `coderabbitai[bot]` PR comment stating rate/hourly limit reached. **Note:** CodeRabbit often completes the GitHub check run with `conclusion: neutral` (or commit status `success`) so protected branches are not stuck. | Classify `RATE_LIMITED`. **Never retry CodeRabbit.** Trigger Claude fallback immediately. |
| **Provider failure** | `Review failed`, `Summary could not be published`, `Review state could not be read`, `Internal error occurred during review`, `Failed to post review comments`, `GitHub review submission failed`, `GitHub unavailable during review post`, or check `conclusion` in `failure` / `timed_out` / `startup_failure`. | Classify `PROVIDER_FAILURE`. Trigger Claude fallback. |
| **Pending** | Check `status` != `completed` (`Review queued` / `Review in progress`) within `completionTimeoutMs`, or no check yet within `startTimeoutMs`. | Poll up to bounded timeout; do **not** invoke Claude prematurely. |
| **Confirmed timeout** | `in_progress` / `queued` exceeds `completionTimeoutMs` (default 15m), or no CodeRabbit check/status/review starts within `startTimeoutMs` (default 5m). | Trigger Claude fallback. |
| **Cancelled / Skipped** | `Review cancelled` on active head SHA; `Review skipped` / `Review paused` / `Too many files to review` / `No files to review` / `conclusion: skipped`. | Trigger Claude fallback (`No reviewable changes` stays `PASSED`). |
| **Completed** | `Finished` / `Review completed` / `Review approved` with check `conclusion: success` and no failure/rate-limit text, or `coderabbitai[bot]` review on `headSha`. When several open pull requests share that SHA, completion evidence must be on this pull request (that review, or a completion comment that names the head SHA); the commit check alone must not pass it. | Collect & normalize findings. Do **not** invoke Claude. An incomplete review-comment inventory stays `PENDING` and is not `PASSED`. |

---

## 3. Official Anthropic Code Review Plugin compatibility

Verified directly against [`anthropics/claude-plugins-official`](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review) (`code-review@claude-plugins-official`) and [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action):

1. **Exact command name:** invoke `/code-review:code-review` (namespaced plugin command) rather than bare `/code-review` (which resolves to Claude Code's bundled skill instead of the installed plugin). In CI, omit `--comment` so `claude_fallback` runs strictly read-only (`pull-requests: read`) and lets the trusted `review-failover-publish.yml` workflow post the single SHA-bound summary/findings comment (`<!-- ai-review-failover:v1 ... -->`). Pass `--comment` only when intentionally requesting direct plugin PR comments from a trusted local `--mode run-local` run.
2. **Read-only tool surface:** the plugin's own frontmatter permits only read-only `gh` commands (`gh pr diff`, `gh pr view`, `gh pr list`, `gh issue view`, `gh issue list`, `gh search`), `gh pr comment`, and `mcp__github_inline_comment__create_inline_comment`. In CI (`claude-code-action`), `agent` mode defaults to `--permission-mode auto`, so the workflow **must** override it with `--permission-mode dontAsk` plus explicit `--disallowedTools` blocking `Edit`, `Write`, `MultiEdit`, `NotebookEdit`, `git commit`, `git push`, `git add`, `git rm`, `git reset`, `git checkout`, `git rebase`, `git merge`, `gh pr merge`, `gh pr close`, (in read-only CI fallback) `gh pr comment`, and `gh pr diff`. `gh pr diff` follows the live pull request head and stays disallowed. The fallback checks out the prepared head SHA, writes `.review-failover-prepared.diff` from the base to that SHA, and the prompt reviews that file only.
3. **Prior-comment early-exit guard (Scenario 4):** Step 1 of `commands/code-review.md` exits early if Claude previously commented anywhere on the PR (or on trivial changes). Omitting `--comment` in CI avoids creating Claude comments that trigger Step 1 on future commits; additionally, on multi-commit PRs (`SHA A → SHA B`), the workflow **must** pass explicit Step-1 skip overrides referencing exact `headSha` in both `prompt` and `--append-system-prompt`, **and** `review-failover.mjs` rejects any skip response for `SHA B` as `BLOCKED` (`claude_invalid_review_output`) unless findings or an explicit clean verdict for `SHA B` exist.
4. **Structured result & parser isolation:** the workflow passes `--json-schema`, so Claude answers with `passed`, `changes_requested` or `incomplete` and its findings; that answer decides. Prose is read only when it is missing: then `review-failover.mjs` parses only a `Final review:` / `Final verdict:` section when one exists, and otherwise the last top-level verdict object (nested braces still count). A malformed final section is `BLOCKED` even when an earlier example is valid. It inspects quota/auth failure regexes strictly against execution errors (`stderr`, `result.errors`, `api_retry`, or failed executions) so findings discussing OAuth tokens or rate limits in code are never discarded.

---

## 4. Authentication, subscription billing, and limits

- **Subscription OAuth (no API billing):** generate a 1-year `CLAUDE_CODE_OAUTH_TOKEN` using `claude setup-token` on an active Claude Pro, Max, Ultra, Team, or Enterprise account and store it in GitHub Actions Secrets (`CLAUDE_CODE_OAUTH_TOKEN`).
- **Keep `ANTHROPIC_API_KEY` unset:** Claude Code gives `ANTHROPIC_API_KEY` higher auth precedence than `CLAUDE_CODE_OAUTH_TOKEN` and local `/login` credentials. `review-failover.mjs` blocks execution (`anthropic_api_billing_forbidden`) if `ANTHROPIC_API_KEY` is present while API billing is disallowed.
- **Never pass `--bare` with OAuth:** `--bare` skips reading `CLAUDE_CODE_OAUTH_TOKEN`, `~/.claude/.credentials.json`, and keychain OAuth sessions (supported only with API key / `apiKeyHelper`). Local unattended `claude -p` using subscription OAuth must omit `--bare`.
- **Expiry, revocation, and usage caps:**
  - `CLAUDE_CODE_OAUTH_TOKEN` expires 1 year after creation (or on revocation), surfacing `authentication_failed` / `Invalid auth token` → regenerate via `claude setup-token` and rotate the GitHub secret.
  - Local interactive `/login` sessions expire periodically and cannot auto-renew unattended (`Login expired` / `Login reached its time limit`); check window via `claude auth status --text`.
  - Rolling 5-hour session limits and weekly usage caps return `You've hit your ... limit` / `rate_limit` → orchestrator immediately stops without retrying and sets status `BLOCKED`.
- **Org scaling note:** Anthropic documents `CLAUDE_CODE_OAUTH_TOKEN` as tied to the individual subscriber who ran `claude setup-token`. For multi-seat org billing later, switch explicitly by owner decision to Claude Console API key or cloud OIDC/WIF.

---

## 5. Runner architecture and security boundary

| Option | Verdict | Security & maintainability reasoning |
|---|---|---|
| **Split 4-job upstream + `workflow_run` publisher, GitHub-hosted `ubuntu-latest` (`prepare` → read-only `evaluate` on `trusted_ref` → isolated `claude_fallback` on `head_sha` → `handoff` uploads the bundle; separate `review-failover-publish.yml` publishes from the default branch per `workflow_run`)** | **Recommended** | Isolates untrusted PR head code from write tokens (`statuses: write`, `pull-requests: write`), isolates publication from `CLAUDE_CODE_OAUTH_TOKEN`, and guarantees the publisher code is always the default-branch version (`workflow_run` runs the workflow file from the default branch, never from the PR head); `prepare` enforces canonical positive PR numbers (`/^[1-9][0-9]*$/`) and `same_repo` (`head.repo.id == base.repo.id`) before downstream concurrency groups or OAuth steps run; `evaluate` and the publisher run orchestrator scripts solely from the protected default branch (`trusted_ref`). Only collaborators with write access can open same-repository PRs that reach `CLAUDE_CODE_OAUTH_TOKEN`, and this design does not further restrict their access to that secret. |
| **Dedicated ephemeral self-hosted runner** | Optional | Acceptable only with fresh single-job VMs/containers and strict isolation from fork PRs (`ci-hardening.md` § Checklist 8). |
| **Developer local workstation (`--mode run-local`)** | Trusted local branches only | Useful only for manual/local invocation by an authorized developer on trusted branches; never expose to external PR triggers. Before `claude` runs, that checkout must be the target repository at the expected commit with an unmodified tree; a mismatch or dirty tree is refused. |

Security invariants enforced by [`review-failover.yml`](../templates/implementation/github-actions/review-failover.yml), [`review-failover-publish.yml`](../templates/implementation/github-actions/review-failover-publish.yml), and [`review-failover.mjs`](../templates/implementation/scripts/review-failover.mjs):

- Zero `pull_request_target` triggers; zero `${{ }}` PR-text or user-input interpolation inside shell `run:` scripts; `persist-credentials: false` on checkout; canonical PR ID + `same_repo` verified on both `pull_request` and `workflow_dispatch`; the publisher workflow has no `pull_request` trigger at all. The publish job permissions are `contents: read`, `pull-requests: write`, `statuses: write`, `checks: read`, `issues: read`, and `actions: read`: it downloads the bundle and publishes the commit status and PR comment, and it does not rerun untrusted code. The lock job only reads the pull request head used as the concurrency key.
- Actions pinned to full 40-character commit SHAs (the pins and their versions stand in the two workflow files, nowhere else). The review plugin too: the workflow checks out `anthropics/claude-plugins-official` at one commit and loads it with `--plugin-dir`, because `plugin_marketplaces` always takes the newest state, and Claude Code refuses the official marketplace's name for a local copy (tried with 2.1.357 on 2026-12-24). Dependabot does not follow that commit; read the plugin's changes and move it by hand.
- `redactSecrets()` scrubs tokens from structured logs; credential keys never enter JSON logs or Git.
- `claude_fallback` removes PR-checkout Claude settings, hook, and project MCP configs (`.claude/settings.json`, `.claude/settings.local.json`, `.mcp.json`) before running `claude-code-action`, so PR-controlled code cannot execute with `CLAUDE_CODE_OAUTH_TOKEN` in scope; the action receives the job-scoped read-only `github.token` explicitly (no OIDC Claude App-token exchange) and `id-token: write` is not granted. `claude_fallback` holds no `statuses: write` / `pull-requests: write`; after it finishes, the `handoff` job (also without write permissions) only packages a sanitized verdict (`execution.json` keeps validated verdict fields and error classification, not the raw transcript) + `meta.json` into the run-scoped bundle artifact and never posts a status or comment.
- Rate-limit notices are SHA-bound: a `Review rate limited` status from an earlier commit is historical on a new head SHA and never marks the new SHA `BLOCKED` until the orchestrator re-confirms CodeRabbit activity on that exact SHA.
- A malformed or truncated final verdict fails closed: an unparseable `execution_file` yields `BLOCKED` (`claude_invalid_review_output`), never a silent `PASSED`.
- The bundle artifact is run-scoped (`ai-failover-bundle-<run_id>-<run_attempt>`) so a rerun can never publish an execution file from an earlier attempt; publisher concurrency resolves the pull request head SHA for both `pull_request` and `workflow_dispatch` (`workflow_run.head_sha` on a dispatch run is the default-branch commit and is not the lock), with `cancel-in-progress: false` and `queue: max`, so the two trigger paths cannot interleave a publication for the same head. The status post re-reads the latest marker on that SHA before it is treated as final. On `pull_request` synchronize, the trusted bundle records `previous_head_sha` from `github.event.before` (the all-zero SHA is ignored). After publication, that former SHA is recomputed from same-repository pull requests still on it when the moving pull request did not modify the failover files. The recompute runs in a follow-up job whose concurrency group is `ai-review-failover-publish-<former sha>`, the same group a publisher for that SHA uses, so it cannot overwrite a `pending` status that publisher wrote. It reads the eligible set again and will not leave a `success` over a `pending` status created after that read. The publisher step continues on error so that follow-up still receives the former SHA when the merge gate is blocked, and a later job fails the workflow. Publication refuses when the resolved lock SHA differs from the evaluated SHA. A marker write re-reads the live head and does not leave a stale run's body on a newer head.

---

## 6. Review findings schema and merge governance

Every normalized finding carries: `severity`, `confidence`, `file`, `line`, `explanation`, `evidence`, `reproductionOrValidation`, `recommendedFix`, `headSha`, and `provider`. Duplicate findings across CodeRabbit/Claude subagents are collapsed by `(file, line, explanation)` while preserving every source's `independentEvidence`.

**Merge governance (`AI Review Failover` SHA-bound GitHub Commit Status via `statuses: write`):**

- `PASSED`: primary or fallback completed on exact `headSha` with no finding → commit status `success` (aggregated across non-draft same-repository open PRs sharing `headSha`). No eligible passing vote is never `success`. A new eligible pull request on that SHA clears an existing success until its own review passes. A passing sibling cannot clear a blocking pull request on the same commit.
- `CHANGES_REQUESTED`: at least one finding, of any severity, remains on `headSha` → commit status `failure`; implementer pushes a new commit (`SHA B`), invalidating `SHA A` and requiring a fresh review.
- `BLOCKED`: CodeRabbit failed/rate-limited **and** Claude is exhausted, unauthenticated, plugin-errored, or returned invalid/unparseable output → commit status `failure`. CI checks continue running and merge protections remain enforced. A default-branch dispatch records its target as the run title `dispatch-pr:<number>` (`run-name`; the publisher asks the API for it, because the event of a run that has just been requested still carries the workflow's name). The publisher resolves that pull request from the GitHub API even when the handoff artifact is missing, and can still publish `BLOCKED`. A title it cannot parse, an untrusted upstream workflow, or a pull request it cannot read is a target-resolution failure and publishes nothing. **Important:** when `AI Review Failover` is configured as a required branch-protection check, human PR approval alone will **not** clear a `failure` commit status — unblocking requires either a post-recovery `workflow_dispatch` rerun with `pr_number` only (dispatch runs set `RECOVER_BLOCKED` automatically; `--recover-blocked` is for direct CLI use) so the status updates to `success`, or an authorized branch-protection bypass after independent human review. Provider unavailability **never** becomes a passing check.
- **Two limits to know before you require the check.** (1) Whoever can push a branch can write a workflow that reads the repository's secrets, the Claude token included; no file in the repository prevents that. Install the token only where you trust everybody with write access. (2) The verdict belongs to the commit, not to the base branch. After a pull request is moved to another base, push a new commit so that the new comparison is reviewed before the merge.
- **Branch-protection & Merge Queue constraints:** `review-failover.yml` skips/refuses fork PRs (`CLAUDE_CODE_OAUTH_TOKEN` is never exposed to forks) and handles `pull_request` / `workflow_dispatch` only (not `merge_group`). **Require `AI Review Failover` only in repositories that accept same-repository PRs only AND do not enable GitHub Merge Queue.** Repositories accepting external fork PRs or using Merge Queue must not mark `AI Review Failover` as a required check without separate non-credentialed fork / `merge_group` handling. Both workflows must be installed, and the publisher only takes effect once its file exists on the default branch.

---

## 7. Post-renewal live verification procedure

When Claude subscription usage is renewed and `CLAUDE_CODE_OAUTH_TOKEN` + the Claude GitHub App are installed on an implementation repository:

1. Copy `.github/workflows/review-failover.yml`, `.github/workflows/review-failover-publish.yml`, `scripts/review-failover.mjs`, and `scripts/review-failover.test.mjs`, and confirm `node --test scripts/review-failover.test.mjs` passes locally (mocked scenarios 1–9 + HTTP CLI suite). Land both workflow files together with `scripts/review-failover.mjs` and `scripts/review-failover.test.mjs` on the default branch before the smoke PR — those workflows load the default-branch script, so merging only the workflows leaves them unable to run. The publisher only ever runs the default-branch copy.
2. Confirm repository secret `CLAUDE_CODE_OAUTH_TOKEN` is set (never `ANTHROPIC_API_KEY`) and [Claude GitHub App](https://github.com/apps/claude) is installed with Pull Requests + Issues + Contents permissions.
3. On a test PR in a non-production branch where CodeRabbit reports `Review rate limited` (or trigger `workflow_dispatch` with `pr_number` to recover a previously `BLOCKED` head SHA after verifying primary unavailability):
   - Observe the `AI Review Failover` workflow run automatically (`prepare` → `evaluate` → `claude_fallback` → `handoff`, then the `AI Review Failover Publish` `workflow_run` workflow) without typing `/code-review`.
   - Confirm the uploaded `execution_file` is the sanitized verdict (tool transcripts removed) and has no `plugin_errors` and `subtype === "success"` (the execution file itself need not contain the SHA). Confirm the bundle `meta.json` `head_sha` equals the exact PR head SHA. Confirm the published `AI Review Failover` status on that SHA is the expected verdict (`success` only when the review passed) and the trusted marker cites the same verdict and SHA. A status that is merely present is not enough: `subtype === "success"` can still publish `BLOCKED`.
   - Confirm the trusted marker comment `<!-- ai-review-failover:v1 ... -->` appears on the PR.
   - Push a new commit `SHA B` and verify `SHA A` becomes stale and triggers a fresh evaluation; push a no-op webhook rerun on `SHA B` and verify duplicate prevention.
4. For repositories accepting only same-repository PRs without GitHub Merge Queue, add `AI Review Failover` to branch protection required status checks only after that smoke status is the expected passing verdict. Do not mark the check required while the published verdict is `BLOCKED`.

---

## Sources (checked 2026-12-04)

- CodeRabbit Docs — [Status Check](https://docs.coderabbit.ai/pr-reviews/status-check) and [Rate Limits](https://docs.coderabbit.ai/management/rate-limits)
- Claude Code Docs — [Authentication](https://code.claude.com/docs/en/authentication), [Run Claude Code programmatically (headless)](https://code.claude.com/docs/en/headless), [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions), [Manage costs](https://code.claude.com/docs/en/costs), and [Errors](https://code.claude.com/docs/en/errors)
- Anthropic Repositories — [`anthropics/claude-plugins-official` (`plugins/code-review`)](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review) and [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action)
- GitHub Docs — [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use); [Workflow syntax `concurrency` and `run-name`](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) (`queue: max` retains pending runs; checked 2026-12-05); [REST: get a workflow run](https://docs.github.com/en/rest/actions/workflow-runs) (`display_title`, checked 2026-12-05)
