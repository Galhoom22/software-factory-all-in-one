# CodeRabbit — Review Setup

> ⚠️ **Planning only.** Copy the owner yaml and guidelines into each **implementation** repository. Default to the **Free** plan until the owner explicitly pays.

> Product: [CodeRabbit](https://www.coderabbit.ai/). Docs: [configuration reference](https://docs.coderabbit.ai/reference/configuration) · [path instructions](https://docs.coderabbit.ai/pr-reviews/review-instructions) · [code guidelines](https://docs.coderabbit.ai/knowledge-base/code-guidelines).

| Field | Value |
|-------|-------|
| Document | CodeRabbit setup |
| Status | Draft |
| Related | SECURITY, COMPLIANCE, API contract, frontend/backend TESTING |

## 1. How we use it

| Repository | Config to copy | Guidelines |
|------------|----------------|------------|
| Frontend | `docs/frontend/coderabbit.yaml` → `.coderabbit.yaml` | `docs/frontend/CODERABBIT_GUIDELINES.md` |
| Backend | `docs/backend/coderabbit.yaml` → `.coderabbit.yaml` | `docs/backend/CODERABBIT_GUIDELINES.md` |

Keep `AGENTS.md` in each implementation repo (CodeRabbit loads it by default).

### Where it sits in the day pipeline

Default **Free** plan: full reviews via **CLI/IDE**; GitHub PRs get **summarization** only ([plans](https://docs.coderabbit.ai/management/plans)). Do not enable paid trials or usage products unless the owner asks.

Closeout: **must-finish 100% → PR → CI green → human code-review bar** (readability + modern pinned-line syntax + best practices — `software-factory-all-in-one/07-judgment/human-code-review.md`) **+ CodeRabbit** (Free: CLI/IDE + summary; paid: GitHub review) → merge → verify → tracker → day page.

| Surface | Free | Paid later |
|---------|------|------------|
| **CLI / IDE** | Primary merge gate | Optional early |
| **GitHub App** | PR summary; keep repos connected | Full PR review gate |
| **Web** | Connect org + repos + yaml | Same |

## 2. Free-plan install checklist (default)

1. Stay on **Free** — do not start paid trials, usage-based reviews, Deep Scan, or Agent unless the owner asks.
2. Create a CodeRabbit account (GitHub login). Connect the product org and install the GitHub App on both implementation repos (enables **PR summarization** on Free).
3. Commit `.coderabbit.yaml` and `CODERABBIT_GUIDELINES.md` (+ `AGENTS.md`) in each implementation repo.
4. Install/auth the **CLI** (`coderabbit auth login`) and optionally the Cursor/VS Code extension — this is the **full-review merge gate** on Free. The number of reviews is limited: see the [current table](https://docs.coderabbit.ai/management/plans#rate-limits), and `coderabbit usage` for what is left.
5. Smoke: on a day branch run `coderabbit review` (or IDE review); open a small PR and confirm a **summary** posts on GitHub.
6. Never put real personal data in branches CodeRabbit sees.

## 3. Non-negotiable review themes

Secrets; trust boundary (server authority); cross-user access; PII in AI/logs/URLs; HTML injection; unsigned payment webhooks; API contract drift; out-of-scope features.

## 4. Automated failover (CodeRabbit → Claude Code)

Optional — automatic fallback and `AI Review Failover` merge gating are active only after the product installs and configures [`review-failover.yml`](../software-factory-all-in-one/templates/implementation/github-actions/review-failover.yml), [`review-failover-publish.yml`](../software-factory-all-in-one/templates/implementation/github-actions/review-failover-publish.yml), [`review-failover.mjs`](../software-factory-all-in-one/templates/implementation/scripts/review-failover.mjs), the official Claude GitHub App, and `CLAUDE_CODE_OAUTH_TOKEN`. CodeRabbit is the automated primary only where GitHub PR reviews are enabled. A Free-plan CLI or IDE review does not reach this workflow and does not trigger failover; the Free-plan closeout path stays CLI/IDE review plus the GitHub PR summary. Once configured, when a GitHub CodeRabbit review hits a rate limit (`Review rate limited`, which often completes the GitHub check as `neutral`), fails, or times out, failover automatically delegates to Claude Code (`code-review@claude-plugins-official`) as a strict read-only secondary reviewer and fails closed (`BLOCKED`) when both reviewers are unavailable or Claude usage is exhausted. Complete [`software-factory-all-in-one/07-judgment/review-failover.md`](../software-factory-all-in-one/07-judgment/review-failover.md) (§ 6–7 same-repository-only PR and non-Merge-Queue constraints plus post-renewal verification) before marking `AI Review Failover` required in branch protection.

## 5. What CodeRabbit does not replace

The **human code-review bar** (readability / modern pinned-line syntax / best practices — `software-factory-all-in-one/07-judgment/human-code-review.md`); human judgment on auth, billing, and deletion; CI tests; legal counsel; product decisions.
