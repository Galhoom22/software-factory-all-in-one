# Judgment — Autonomous AI PR Review Failover (CodeRabbit → Claude Code)

**Last checked:** 2026-12-04.

Define an automated, fail-closed secondary PR review path when the primary AI reviewer (**CodeRabbit**) hits a rate limit, service failure, cancellation, or confirmed timeout — delegating automatically to **Claude Code + the official Anthropic Code Review plugin (`code-review@claude-plugins-official`)** without manual `/code-review` commands, paid API billing, or weakening merge protections.

**When this applies:** implementation repositories (or any repository enforcing automated AI PR review) using CodeRabbit as primary reviewer with Claude Code subscription failover.

**Pairs with:** [`09-CI-CD.md`](../09-CI-CD.md) · [`ci-hardening.md`](ci-hardening.md) · [`human-code-review.md`](human-code-review.md) · [`verification-engineering.md`](verification-engineering.md) · [`../templates/implementation/scripts/review-failover.mjs`](../templates/implementation/scripts/review-failover.mjs) · [`../templates/implementation/github-actions/review-failover.yml`](../templates/implementation/github-actions/review-failover.yml).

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
[1. Eligibility + SHA Idempotency Check]
   ├─ Draft / closed PR ──────────────────────────► INELIGIBLE (no Claude call)
   ├─ Existing terminal verdict for exact SHA S ──► PRESERVE_EXISTING (no duplicate run)
   └─ New head SHA (prior SHA A != S) ────────────► Prior verdict marked STALE; re-evaluate S
   │
   ▼
[2. Primary CodeRabbit Inspection (bounded wait)]
   ├─ Finished / No reviewable changes ───────────► Collect findings → PASSED / CHANGES_REQUESTED (Claude NOT called)
   ├─ Queued / In progress (within window) ───────► Poll with bounded wait
   └─ Rate limit / Failure / Cancelled / Timeout ─► Never retry rate limit → Invoke Claude fallback
   │
   ▼
[3. Secondary Claude Fallback (read-only /code-review:code-review)]
   ├─ Quota exhausted / Auth error / Invalid JSON ► BLOCKED (failure check; merge gate protected)
   ├─ Actionable findings on SHA S ───────────────► CHANGES_REQUESTED (failure check; fixes required)
   └─ Clean review on SHA S ──────────────────────► PASSED (success check)
```

---

## 2. CodeRabbit primary detection rules

CodeRabbit GitHub checks do **not** map 1:1 to standard pass/fail GitHub Check conclusions:

| Condition | Authoritative GitHub signals | Orchestrator action |
|---|---|---|
| **Rate limited** | Check run `output.title` = `Review rate limited`, commit status description, or `coderabbitai[bot]` PR comment stating rate/hourly limit reached. **Note:** CodeRabbit often completes the GitHub check run with `conclusion: neutral` (or commit status `success`) so protected branches are not stuck. | Classify `RATE_LIMITED`. **Never retry CodeRabbit.** Trigger Claude fallback immediately. |
| **Provider failure** | `Review failed`, `Summary could not be published`, `Review state could not be read`, `Internal error occurred during review`, `Failed to post review comments`, `GitHub review submission failed`, `GitHub unavailable during review post`, or check `conclusion` in `failure` / `timed_out` / `startup_failure`. | Classify `PROVIDER_FAILURE`. Trigger Claude fallback. |
| **Pending** | Check `status` != `completed` (`Review queued` / `Review in progress`) within `completionTimeoutMs`, or no check yet within `startTimeoutMs`. | Poll up to bounded timeout; do **not** invoke Claude prematurely. |
| **Confirmed timeout** | `in_progress` / `queued` exceeds `completionTimeoutMs` (default 15m), or no CodeRabbit check/status/review starts within `startTimeoutMs` (default 5m). | Trigger Claude fallback. |
| **Cancelled / Skipped** | `Review cancelled` on active head SHA; `Review skipped` / `Review paused` / `Too many files to review` when reviewable code exists. | Trigger Claude fallback (`No reviewable changes` stays `PASSED`). |
| **Completed** | `Finished` / `Review completed` / `Review approved` with check `conclusion: success` and no failure/rate-limit text, or `coderabbitai[bot]` review on `headSha`. | Collect & normalize findings. Do **not** invoke Claude. |

---

## 3. Official Anthropic Code Review Plugin compatibility

Verified directly against [`anthropics/claude-plugins-official`](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review) (`code-review@claude-plugins-official`) and [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action):

1. **Exact command name:** invoke `/code-review:code-review` (namespaced plugin command) rather than bare `/code-review` (which resolves to Claude Code's bundled skill instead of the installed plugin). Pass `--comment` when posting PR/inline comments.
2. **Read-only tool surface:** the plugin's own frontmatter permits only read-only `gh` commands (`gh pr diff`, `gh pr view`, `gh pr list`, `gh issue view`, `gh issue list`, `gh search`), `gh pr comment`, and `mcp__github_inline_comment__create_inline_comment`. In CI (`claude-code-action`), `agent` mode defaults to `--permission-mode auto`, so the workflow **must** override it with `--permission-mode dontAsk` plus explicit `--disallowedTools` blocking `Edit`, `Write`, `MultiEdit`, `NotebookEdit`, `git commit`, `git push`, `git add`, `git rm`, `git reset`, `git checkout`, `git rebase`, `git merge`, `gh pr merge`, and `gh pr close`.
3. **Prior-comment early-exit guard (Scenario 4):** Step 1 of `commands/code-review.md` exits early if Claude previously commented anywhere on the PR. On multi-commit PRs (`SHA A → SHA B`), the workflow **must** pass `--append-system-prompt` instructing Claude not to skip `SHA B` because of older-commit comments, **and** `review-failover.mjs` rejects any skip response for `SHA B` as `BLOCKED` (`claude_invalid_review_output`) unless findings or an explicit clean verdict for `SHA B` exist.
4. **Inline comment MCP availability:** `mcp__github_inline_comment__create_inline_comment` is injected automatically by `anthropics/claude-code-action@v1` when listed in `--allowedTools`. Standalone local `claude -p` does not bundle that server unless added separately and posts via `gh pr comment` or structured stdout parsed by `review-failover.mjs`.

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
| **GitHub-hosted ephemeral `ubuntu-latest` + `anthropics/claude-code-action@<SHA>` + `CLAUDE_CODE_OAUTH_TOKEN`** | **Recommended** | Clean ephemeral VM per run; `allow_fork_prs: false` and `restrict_untrusted_prs: true` defaults; same-repo job `if:` and `resolve` step verify `head.repo.id == base.repo.id` on both `pull_request` and `workflow_dispatch` so untrusted fork PR code never reaches secrets; no persistent local credential exposure. |
| **Dedicated ephemeral self-hosted runner** | Optional | Acceptable only with fresh single-job VMs/containers and strict isolation from fork PRs (`ci-hardening.md` § Checklist 8). |
| **Developer local workstation (`--mode run-local`)** | Trusted local branches only | Useful only for manual/local invocation by an authorized developer on trusted branches; never expose to external PR triggers. |

Security invariants enforced by [`review-failover.yml`](../templates/implementation/github-actions/review-failover.yml) and [`review-failover.mjs`](../templates/implementation/scripts/review-failover.mjs):

- Zero `pull_request_target` triggers; zero `${{ }}` PR-text interpolation inside shell `run:` scripts; `persist-credentials: false` on checkout; `same_repo` verified on both `pull_request` and `workflow_dispatch`.
- Actions pinned to full 40-character commit SHAs (`anthropics/claude-code-action@8691f69327002595490e21392d8cf8d0308763df # v1.0.294`).
- `redactSecrets()` scrubs tokens from structured logs; credential keys never enter JSON logs or Git.

---

## 6. Review findings schema and merge governance

Every normalized finding carries: `severity`, `confidence`, `file`, `line`, `explanation`, `evidence`, `reproductionOrValidation`, `recommendedFix`, `headSha`, and `provider`. Duplicate findings across CodeRabbit/Claude subagents are collapsed by `(file, line, explanation)` while preserving every source's `independentEvidence`.

**Merge governance (`AI Review Failover` SHA-bound GitHub Commit Status via `statuses: write`):**

- `PASSED`: primary or fallback completed on exact `headSha` with zero blocking findings → commit status `success`.
- `CHANGES_REQUESTED`: actionable findings remain on `headSha` → commit status `failure`; implementer pushes a new commit (`SHA B`), invalidating `SHA A` and requiring a fresh review.
- `BLOCKED`: CodeRabbit failed/rate-limited **and** Claude is exhausted, unauthenticated, plugin-errored, or returned invalid/unparseable output → commit status `failure`. CI checks continue running, merge protections remain enforced, and owner/human review or post-renewal `workflow_dispatch` rerun (`RECOVER_BLOCKED=true` / `--recover-blocked`) is required. Provider unavailability **never** becomes a passing check.
- **Fork PR branch-protection constraint:** `review-failover.yml` skips/refuses fork PRs so `CLAUDE_CODE_OAUTH_TOKEN` is never exposed to untrusted code. Repositories that accept external fork PRs **must not** mark `AI Review Failover` as a required branch-protection check unless a separate non-credentialed status path handles forks; private/internal studio repositories only accept same-repository branches.

---

## 7. Post-renewal live verification procedure

When Claude subscription usage is renewed and `CLAUDE_CODE_OAUTH_TOKEN` + the Claude GitHub App are installed on an implementation repository:

1. Copy `.github/workflows/review-failover.yml`, `scripts/review-failover.mjs`, and `scripts/review-failover.test.mjs`, and confirm `node --test scripts/review-failover.test.mjs` passes locally (mocked scenarios 1–9 + HTTP CLI suite).
2. Confirm repository secret `CLAUDE_CODE_OAUTH_TOKEN` is set (never `ANTHROPIC_API_KEY`) and [Claude GitHub App](https://github.com/apps/claude) is installed with Pull Requests + Issues + Contents permissions.
3. On a test PR in a non-production branch where CodeRabbit reports `Review rate limited` (or trigger `workflow_dispatch` with `pr_number` to recover a previously `BLOCKED` head SHA after verifying primary unavailability):
   - Observe the `AI Review Failover` workflow run automatically without typing `/code-review`.
   - Confirm `execution_file` has no `plugin_errors`, `subtype === "success"`, and references the exact PR `head_sha`.
   - Confirm the SHA-bound `AI Review Failover` commit status and trusted marker comment `<!-- ai-review-failover:v1 ... -->` appear on the PR.
   - Push a new commit `SHA B` and verify `SHA A` becomes stale and triggers a fresh evaluation; push a no-op webhook rerun on `SHA B` and verify duplicate prevention.
4. For repositories accepting only same-repository PRs, add `AI Review Failover` to branch protection required status checks once live verification succeeds.

---

## Sources (checked 2026-12-04)

- CodeRabbit Docs — [Status Check](https://docs.coderabbit.ai/pr-reviews/status-check) and [Rate Limits](https://docs.coderabbit.ai/management/rate-limits)
- Claude Code Docs — [Authentication](https://code.claude.com/docs/en/authentication), [Run Claude Code programmatically (headless)](https://code.claude.com/docs/en/headless), [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions), [Manage costs](https://code.claude.com/docs/en/costs), and [Errors](https://code.claude.com/docs/en/errors)
- Anthropic Repositories — [`anthropics/claude-plugins-official` (`plugins/code-review`)](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review) and [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action)
- GitHub Docs — [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use)
