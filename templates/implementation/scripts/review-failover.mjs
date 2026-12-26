#!/usr/bin/env node
/**
 * Autonomous AI PR Review Failover Orchestrator (zero dependencies).
 *
 * Provider priority:
 *   1. CodeRabbit — primary independent PR reviewer.
 *   2. Claude Code CLI + Official Anthropic Code Review Plugin (`code-review@claude-plugins-official`) — automatic secondary reviewer.
 *
 * Designed per Software Factory judgment `software-factory-all-in-one/07-judgment/review-failover.md`:
 *   - Distinguishes pending / ineligible / completed / rate-limited / failed / timed-out primary states.
 *   - Never retries after an explicit CodeRabbit rate limit or Claude usage exhaustion.
 *   - Binds every verdict and finding to the exact PR head SHA; new commits invalidate prior reviews.
 *   - Idempotent across duplicate GitHub webhook/workflow deliveries via SHA-keyed markers & checks.
 *   - Fails closed: unavailable providers or invalid review outputs yield BLOCKED (never false success).
 *   - Enforces read-only reviewer posture: never edits source, commits, pushes, or merges.
 */
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const OFFICIAL_PLUGIN_ID = "code-review@claude-plugins-official";
export const OFFICIAL_PLUGIN_COMMAND = "/code-review:code-review";
export const FAILOVER_CHECK_NAME = "AI Review Failover";
export const STATE_MARKER_PREFIX = "<!-- ai-review-failover:v1 ";
export const STATE_MARKER_SUFFIX = " -->";
export const MIN_LOCAL_CLAUDE_VERSION = "2.1.259";
export const FAILOVER_WORKFLOW_OR_SCRIPT_RE = /^(?:\.github\/workflows\/review-failover(?:-publish)?\.ya?ml|scripts\/review-failover\.mjs)$/i;

export const CODERABBIT_STATES = Object.freeze({
  PASSED: "PASSED",
  PENDING: "PENDING",
  RATE_LIMITED: "RATE_LIMITED",
  PROVIDER_FAILURE: "PROVIDER_FAILURE",
  CANCELLED: "CANCELLED",
  SKIPPED_UNREVIEWED: "SKIPPED_UNREVIEWED",
  NO_REVIEWABLE_FILES: "NO_REVIEWABLE_FILES",
  MISSING: "MISSING",
});

export const REVIEW_STATUS = Object.freeze({
  PASSED: "PASSED",
  CHANGES_REQUESTED: "CHANGES_REQUESTED",
  PENDING: "PENDING",
  BLOCKED: "BLOCKED",
  INELIGIBLE: "INELIGIBLE",
  STALE_HEAD: "STALE_HEAD",
});

export const SEVERITIES = new Set(["critical", "high", "medium", "low", "info"]);

export const DEFAULT_DISALLOWED_TOOLS = Object.freeze([
  "Edit",
  "Write",
  "MultiEdit",
  "NotebookEdit",
  "Bash(git commit:*)",
  "Bash(git push:*)",
  "Bash(git add:*)",
  "Bash(git rm:*)",
  "Bash(git reset:*)",
  "Bash(git checkout:*)",
  "Bash(git rebase:*)",
  "Bash(git merge:*)",
  "Bash(gh pr merge:*)",
  "Bash(gh pr close:*)",
  "Bash(gh pr diff:*)",
]);

export const DEFAULT_LOCAL_ALLOWED_TOOLS = Object.freeze([
  "Read",
  "Glob",
  "Grep",
  "Agent",
  "Bash(gh issue view *)",
  "Bash(gh issue list *)",
  "Bash(gh search *)",
  "Bash(gh pr view *)",
  "Bash(gh pr list *)",
  "Bash(gh pr comment *)",
]);

const DEFAULT_CONFIG = Object.freeze({
  startTimeoutMs: 5 * 60_000,
  completionTimeoutMs: 15 * 60_000,
  pollIntervalMs: 20_000,
  maxPolls: 45,
  claudeTimeoutMs: 10 * 60_000,
  maxTransientRetries: 1,
  includeDrafts: false,
  triggerFallbackOnSkipped: true,
  allowApiBilling: false,
});

const SECRET_PATTERNS = [
  /\bgh[pousr]_[\w.-]{12,}/g, // the token of a workflow is ghs_<app id>_<JWT>
  /\bgithub_pat_[A-Za-z0-9_]{16,}/g,
  /\bsk-[\w-]{16,}/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}/g,
  /(Authorization\s*:\s*Bearer\s+)[^\s"']+/gi,
  /((?:CLAUDE_CODE_OAUTH_TOKEN|ANTHROPIC_API_KEY|GITHUB_TOKEN|GH_TOKEN)=)[^\s"']+/gi,
];

export function redactSecrets(input) {
  let out = String(input ?? "");
  for (const re of SECRET_PATTERNS) {
    out = out.replace(re, (_, prefix) => `${typeof prefix === "string" ? prefix : ""}[REDACTED]`);
  }
  return out;
}

export function logStructured(event, details = {}, sink = console.error) {
  const safe = {};
  for (const [k, v] of Object.entries(details)) {
    if (/token|secret|password|authorization|api_?key|credential/i.test(k)) continue;
    safe[k] = typeof v === "string" ? redactSecrets(v) : v;
  }
  sink(
    JSON.stringify({
      ts: new Date().toISOString(),
      component: "review-failover",
      event,
      ...safe,
    }),
  );
}

const isCodeRabbitBotLogin = (login) => /^coderabbitai\[bot\]$/i.test(String(login ?? "").trim());
const isCodeRabbitAppIdentity = (value) => /^(?:coderabbitai|coderabbit)$/i.test(String(value ?? "").trim());
function isCodeRabbitBotAccount(account) {
  if (!account || typeof account !== "object") return false;
  if (!isCodeRabbitBotLogin(account.login)) return false;
  const type = String(account.type ?? account.__typename ?? "").trim().toLowerCase();
  return type === "bot";
}
const isCodeRabbitCheckName = (name) => /^coderabbit$/i.test(String(name ?? "").trim());
const isCodeRabbitCheckRun = (check) => {
  if (!check || typeof check !== "object") return false;
  const appMatch = isCodeRabbitAppIdentity(check.app?.slug) || isCodeRabbitAppIdentity(check.app?.name);
  const nameMatch = isCodeRabbitCheckName(check.name) || isCodeRabbitAppIdentity(check.name);
  return appMatch && nameMatch;
};
const isCodeRabbitCommitStatus = (status) => {
  if (!status || typeof status !== "object") return false;
  return isCodeRabbitCheckName(status.context) && isCodeRabbitBotAccount(status.creator ?? status.author);
};
const TRUSTED_MARKER_AUTHOR_RE = /^(?:github-actions\[bot\]|ai-review-failover(?:\[bot\])?)$/i;

const RATE_LIMIT_RE = /\b(rate[ -]?limit(?:ed)?|review limit reached|exceeded (?:the )?(?:hourly|review) limit|allowance(?: is)? exhausted|usage limit)\b/i;
const BOT_COMMENT_RATE_LIMIT_RE = /\b(?:coderabbit\s+(?:rate|usage|review)\s+limit|review\s+limit\s+reached|rate\s+limit\s+exceeded|exceeded\s+(?:the\s+)?(?:hourly|daily|review)\s+limit|review\s+allowance\s+(?:is\s+)?exhausted|usage\s+limit\s+(?:reached|exceeded)|allowance\s+is\s+exhausted)\b/i;
const PROVIDER_FAIL_RE = /\b(review failed|summary could not be published|review state could not be read|internal error occurred during review|failed to post review comments|github review submission failed|github rate limit blocked review|github unavailable during review post|review not published)\b/i;
const SKIPPED_RE = /\b(review skipped|review paused|too many files to review|incremental review skipped|no files to review)\b/i;
const NO_FILES_RE = /\bno reviewable changes\b/i;
const COMPLETED_RE = /\b(finished|review completed|review approved|prior review carried forward)\b/i;
const CANCELLED_RE = /\b(review cancelled|review publication stopped)\b/i;

function tsMs(iso) {
  const t = Date.parse(String(iso ?? ""));
  return Number.isFinite(t) ? t : 0;
}

const firstObservedAtByHead = new Map();

export function clearFirstObservationTimes() {
  firstObservedAtByHead.clear();
}

function firstObservationMs(prNumber, headSha, nowMs) {
  const prKey = String(prNumber ?? "");
  const key = `${prKey}:${String(headSha ?? "").toLowerCase()}`;
  for (const existing of [...firstObservedAtByHead.keys()]) {
    if (existing.startsWith(`${prKey}:`) && existing !== key) firstObservedAtByHead.delete(existing);
  }
  if (!firstObservedAtByHead.has(key)) firstObservedAtByHead.set(key, nowMs);
  return firstObservedAtByHead.get(key);
}

function latestByTime(items, field = "updated_at") {
  if (!Array.isArray(items) || items.length === 0) return null;
  return [...items].sort((a, b) => {
    const ta = tsMs(a?.[field]) || tsMs(a?.created_at);
    const tb = tsMs(b?.[field]) || tsMs(b?.created_at);
    if (tb !== ta) return tb - ta;
    return Number(b?.id || 0) - Number(a?.id || 0);
  })[0];
}

const COMMIT_STATUS_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function ownedCommitStatusMatches(status, expectedState, nowMs = Date.now()) {
  if (!status || status.state !== expectedState) return false;
  const updated = tsMs(status.updated_at) || tsMs(status.created_at);
  if (!updated) return false;
  return nowMs - updated <= COMMIT_STATUS_MAX_AGE_MS;
}

export function parseTrustedDispatchPrNumber(displayTitle) {
  const match = /^dispatch-pr:([1-9][0-9]*)$/.exec(String(displayTitle ?? "").trim());
  return match ? match[1] : null;
}

function extractMentionedCommitShas(text) {
  const out = new Set();
  const s = String(text ?? "");
  for (const m of s.matchAll(/\b([0-9a-f]{40})\b/gi)) out.add(m[1].toLowerCase());
  for (const m of s.matchAll(/\b(?:commit|sha)[s/\s:#-]*([0-9a-f]{7,40})\b/gi)) out.add(m[1].toLowerCase());
  return [...out];
}

/**
 * Inspect GitHub PR + commit signals strictly bound to expectedHeadSha.
 * Never trusts check conclusion "success"/"neutral" alone without inspecting
 * publisher identity, check output title/summary, commit status description,
 * and CodeRabbit PR comments.
 */
export function inspectCodeRabbitStatus(snapshot, options = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...options };
  const pr = snapshot?.pullRequest ?? {};
  const expectedSha = String(options.expectedHeadSha || pr.headSha || "");
  const nowMs = Number.isFinite(options.nowMs) ? options.nowMs : Date.now();

  if (!expectedSha || (pr.headSha && pr.headSha !== expectedSha)) {
    return {
      state: CODERABBIT_STATES.MISSING,
      eligible: false,
      eligibilityReason: "stale_head_sha",
      headSha: expectedSha || pr.headSha || "",
      shouldInvokeClaude: false,
      retryPrimary: false,
      reason: "PR head SHA changed; target commit is stale",
    };
  }

  if (pr.state && pr.state.toLowerCase() !== "open") {
    return {
      state: CODERABBIT_STATES.MISSING,
      eligible: false,
      eligibilityReason: "pr_closed",
      headSha: expectedSha,
      shouldInvokeClaude: false,
      retryPrimary: false,
      reason: `PR state is ${pr.state}`,
    };
  }

  if (pr.draft && !cfg.includeDrafts) {
    return {
      state: CODERABBIT_STATES.MISSING,
      eligible: false,
      eligibilityReason: "pr_draft",
      headSha: expectedSha,
      shouldInvokeClaude: false,
      retryPrimary: false,
      reason: "Draft PR is not eligible for automated review",
    };
  }

  const checkRuns = (snapshot.checkRuns ?? []).filter(
    (c) => (!c.head_sha || c.head_sha === expectedSha) && isCodeRabbitCheckRun(c),
  );
  const statuses = (snapshot.statuses ?? []).filter(
    (s) => (!s.sha || s.sha === expectedSha) && isCodeRabbitCommitStatus(s),
  );

  const headCommitMs = tsMs(pr.headCommittedAt);
  const expectedLower = expectedSha.toLowerCase();
  const shortSha = expectedLower.slice(0, 7);
  const botComments = (snapshot.comments ?? []).filter((c) => {
    if (!isCodeRabbitBotAccount(c.user ?? c.author)) return false;
    const body = String(c.body ?? "");
    const mentionedShas = extractMentionedCommitShas(body);
    if (mentionedShas.length > 0) {
      return mentionedShas.some((sha) => expectedLower.startsWith(sha) || sha === expectedLower);
    }
    if (body.toLowerCase().includes(expectedLower) || (shortSha && body.toLowerCase().includes(shortSha))) return true;
    const cTime = tsMs(c.created_at ?? c.createdAt);
    // An unqualified notice cannot decide this head when its commit time or the notice time is unknown.
    if (!headCommitMs || !cTime) return false;
    return cTime >= headCommitMs - 5_000;
  });
  const botReviews = (snapshot.reviews ?? []).filter(
    (r) => isCodeRabbitBotAccount(r.user ?? r.author) && (!r.commit_id || r.commit_id === expectedSha),
  );
  const submittedBotReviews = botReviews.filter((r) => {
    const st = String(r.state ?? "").trim().toUpperCase();
    return st !== "DISMISSED" && st !== "PENDING";
  });

  const check = latestByTime(checkRuns, "completed_at") || latestByTime(checkRuns, "started_at");
  const status = latestByTime(statuses, "updated_at");
  const latestComment = latestByTime(botComments, "created_at");

  const nonWalkthroughBotComments = botComments.filter((c) => !String(c.body ?? "").includes("<!-- walkthrough_start -->"));
  const botNoticeText = nonWalkthroughBotComments.map((c) => c.body ?? "").join("\n");
  const checkText = [check?.output?.title, check?.output?.summary, check?.output?.text].filter(Boolean).join("\n");
  const statusText = [status?.description, status?.state].filter(Boolean).join("\n");

  const checkHasRateLimit = RATE_LIMIT_RE.test(checkText);
  const statusHasRateLimit = RATE_LIMIT_RE.test(statusText);
  // Rate-limit notices apply only when bound to the current head SHA: an unqualified notice
  // from an earlier head must never send a new commit straight to fallback.
  const shaBoundRateLimitComments = nonWalkthroughBotComments
    .filter((c) => BOT_COMMENT_RATE_LIMIT_RE.test(String(c.body ?? "")))
    .filter((c) => {
      const body = String(c.body ?? "").toLowerCase();
      return body.includes(expectedLower) || (shortSha && body.includes(shortSha));
    });
  const latestRateLimitComment = latestByTime(shaBoundRateLimitComments, "created_at");

  // A commit check is shared by every PR on this SHA. Another PR's clean check must not pass this one.
  const sharedHead = options.sharedHead === true || snapshot?.sharedHead === true;
  const shaBoundCompletionComment = nonWalkthroughBotComments.some((c) => {
    const body = String(c.body ?? "");
    if (!COMPLETED_RE.test(body)) return false;
    const mentioned = extractMentionedCommitShas(body);
    return mentioned.some((sha) => expectedLower === sha || expectedLower.startsWith(sha));
  });
  const prScopedCompletion = submittedBotReviews.length > 0 || shaBoundCompletionComment;
  const checkCompletedClean =
    Boolean(check) &&
    check.status === "completed" &&
    check.conclusion === "success" &&
    !checkHasRateLimit &&
    !PROVIDER_FAIL_RE.test(checkText) &&
    !CANCELLED_RE.test(checkText) &&
    !SKIPPED_RE.test(checkText) &&
    (prScopedCompletion || (!sharedHead && COMPLETED_RE.test(checkText)));
  const statusCompletedClean =
    !check &&
    Boolean(status) &&
    status.state === "success" &&
    !statusHasRateLimit &&
    !PROVIDER_FAIL_RE.test(statusText) &&
    !SKIPPED_RE.test(statusText) &&
    (prScopedCompletion || (!sharedHead && COMPLETED_RE.test(statusText)));
  const hasCompletedReview = checkCompletedClean || statusCompletedClean || submittedBotReviews.length > 0;

  const rateLimitTimestamps = [];
  if (checkHasRateLimit) rateLimitTimestamps.push(tsMs(check?.completed_at) || tsMs(check?.started_at));
  if (statusHasRateLimit) rateLimitTimestamps.push(tsMs(status?.updated_at) || tsMs(status?.created_at));
  if (latestRateLimitComment) {
    rateLimitTimestamps.push(tsMs(latestRateLimitComment?.updated_at) || tsMs(latestRateLimitComment?.created_at));
  }
  const hasRateLimitSignal = rateLimitTimestamps.length > 0;
  const allRateLimitsTimestamped = rateLimitTimestamps.every((t) => t > 0);
  const latestRateLimitMs = allRateLimitsTimestamped ? Math.max(...rateLimitTimestamps) : 0;
  const completionMs = Math.max(
    checkCompletedClean ? tsMs(check?.completed_at) || tsMs(check?.started_at) : 0,
    statusCompletedClean ? tsMs(status?.updated_at) || tsMs(status?.created_at) : 0,
    ...submittedBotReviews.map((r) => tsMs(r.submitted_at) || tsMs(r.created_at)),
  );
  const completedNewerThanRateLimit =
    hasCompletedReview && allRateLimitsTimestamped && latestRateLimitMs > 0 && completionMs > latestRateLimitMs;

  // 1. Explicit rate-limit detection wins — unless a newer timestamped completed review superseded the notice on this SHA.
  if (hasRateLimitSignal && !completedNewerThanRateLimit) {
    return {
      state: CODERABBIT_STATES.RATE_LIMITED,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: true,
      retryPrimary: false,
      reason: "CodeRabbit reported an explicit rate limit",
      evidence: (check?.output?.title || status?.description || latestRateLimitComment?.body || latestComment?.body || "rate limit").slice(0, 200),
    };
  }

  // 2. Active pending check or commit status — check for completion timeout.
  const isCheckPending = check && check.status !== "completed";
  const isStatusPending = !check && status && status.state === "pending";
  if (isCheckPending || isStatusPending) {
    const startedMs = tsMs(check?.started_at) || tsMs(check?.created_at) || tsMs(status?.created_at) || headCommitMs || nowMs;
    const elapsedMs = Math.max(0, nowMs - startedMs);
    if (elapsedMs >= cfg.completionTimeoutMs || cfg.pollExhausted) {
      return {
        state: CODERABBIT_STATES.PROVIDER_FAILURE,
        eligible: true,
        headSha: expectedSha,
        shouldInvokeClaude: true,
        retryPrimary: false,
        reason: `CodeRabbit review timed out after ${Math.round(elapsedMs / 1000)}s`,
        evidence: check?.output?.title || status?.description || "Review in progress timed out",
      };
    }
    return {
      state: CODERABBIT_STATES.PENDING,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: false,
      retryPrimary: false,
      reason: "CodeRabbit review is currently queued or in progress",
      elapsedMs,
    };
  }

  // 3. Explicit provider failure on check run or commit status.
  // A newer verified completion on this SHA supersedes an older failure. An untimestamped failure stays.
  const checkFailed =
    PROVIDER_FAIL_RE.test(checkText) ||
    (check && ["failure", "timed_out", "action_required", "startup_failure", "stale"].includes(check.conclusion));
  const statusFailed =
    PROVIDER_FAIL_RE.test(statusText) || (status && ["failure", "error"].includes(status.state));
  if (checkFailed || statusFailed) {
    const failureStamps = [];
    if (checkFailed) failureStamps.push(tsMs(check?.completed_at) || tsMs(check?.started_at));
    if (statusFailed) failureStamps.push(tsMs(status?.updated_at) || tsMs(status?.created_at));
    const failureTimestamped = failureStamps.length > 0 && failureStamps.every((stamp) => stamp > 0);
    const latestFailureMs = failureTimestamped ? Math.max(...failureStamps) : 0;
    const completionSupersedesFailure = hasCompletedReview && failureTimestamped && completionMs > latestFailureMs;
    if (!completionSupersedesFailure) {
      return {
        state: CODERABBIT_STATES.PROVIDER_FAILURE,
        eligible: true,
        headSha: expectedSha,
        shouldInvokeClaude: true,
        retryPrimary: false,
        reason: "CodeRabbit review failed or errored",
        evidence: (check?.output?.title || status?.description || check?.conclusion || status?.state || "failure").slice(0, 200),
      };
    }
  }

  // 4. Cancelled on active head SHA.
  if (CANCELLED_RE.test(checkText) || check?.conclusion === "cancelled") {
    return {
      state: CODERABBIT_STATES.CANCELLED,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: true,
      retryPrimary: false,
      reason: "CodeRabbit review was cancelled on active head SHA",
      evidence: check?.output?.title || "Review cancelled",
    };
  }

  // 5. "No reviewable changes" stays passed even when the check conclusion is skipped.
  // A shared commit check is not evidence for this PR; require the same PR-scoped proof as completion.
  if ((NO_FILES_RE.test(checkText) || NO_FILES_RE.test(statusText)) && (!sharedHead || prScopedCompletion)) {
    return {
      state: CODERABBIT_STATES.NO_REVIEWABLE_FILES,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: false,
      retryPrimary: false,
      reason: "CodeRabbit reported no reviewable changes on this commit",
      evidence: check?.output?.title || status?.description || "No reviewable changes",
    };
  }

  if (SKIPPED_RE.test(checkText) || SKIPPED_RE.test(statusText) || SKIPPED_RE.test(botNoticeText) || check?.conclusion === "skipped") {
    return {
      state: CODERABBIT_STATES.SKIPPED_UNREVIEWED,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: Boolean(cfg.triggerFallbackOnSkipped),
      retryPrimary: false,
      reason: "CodeRabbit skipped or paused review for this commit",
      evidence: (check?.output?.title || status?.description || latestComment?.body || "Review skipped").slice(0, 200),
    };
  }

  // 6. Verified completion (either check run finished cleanly with a completion notice/review, status succeeded with completed text, or submitted non-dismissed bot review exists on headSha).
  if (checkCompletedClean || statusCompletedClean || submittedBotReviews.length > 0) {
    return {
      state: CODERABBIT_STATES.PASSED,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: false,
      retryPrimary: false,
      reason: "CodeRabbit completed review for the current head SHA",
      evidence: check?.output?.title || status?.description || `reviews=${submittedBotReviews.length}`,
    };
  }

  // 7. Never started: wait inside startTimeoutMs before treating as confirmed timeout.
  // headCommitMs is CodeRabbit-scoped activity only; without it, the first observation of this PR+SHA starts the wait.
  const pushMs = headCommitMs || firstObservationMs(pr.number, expectedSha, nowMs);
  const sincePushMs = Math.max(0, nowMs - pushMs);
  if (sincePushMs >= cfg.startTimeoutMs || cfg.pollExhausted) {
    return {
      state: CODERABBIT_STATES.MISSING,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: true,
      retryPrimary: false,
      reason: `CodeRabbit did not start within ${Math.round(sincePushMs / 1000)}s`,
      evidence: "No CodeRabbit check run, commit status, or review for head SHA",
    };
  }

  return {
    state: CODERABBIT_STATES.PENDING,
    eligible: true,
    headSha: expectedSha,
    shouldInvokeClaude: false,
    retryPrimary: false,
    reason: "Waiting for CodeRabbit to start review",
    elapsedMs: sincePushMs,
  };
}

export function normalizeFinding(raw, defaults = {}) {
  const file = String(raw?.file ?? raw?.path ?? "").trim();
  const explanation = String(raw?.explanation ?? raw?.description ?? raw?.body ?? raw?.message ?? "").trim();
  if (!file || !explanation) return null;

  const rawSeverity = String(raw?.severity ?? defaults.severity ?? "medium").toLowerCase();
  const severity = SEVERITIES.has(rawSeverity) ? rawSeverity : "medium";
  const line = Number.isInteger(Number(raw?.line)) && Number(raw.line) > 0 ? Number(raw.line) : 1;
  const confidence = raw?.confidence ?? defaults.confidence ?? "high";
  const evidence = String(raw?.evidence ?? raw?.snippet ?? explanation).trim();
  const reproductionOrValidation = String(
    raw?.reproductionOrValidation ?? raw?.reproduction ?? raw?.validation ?? "Inspect the referenced file and line against PR diff and test suite.",
  ).trim();
  const recommendedFix = String(raw?.recommendedFix ?? raw?.suggestion ?? raw?.fix ?? "Address the root cause at the cited line and add a regression test.").trim();
  const headSha = String(raw?.headSha ?? defaults.headSha ?? "").trim();
  const provider = String(raw?.provider ?? defaults.provider ?? "unknown").trim();

  if (defaults.expectedHeadSha && headSha && headSha !== defaults.expectedHeadSha) {
    return null;
  }

  return {
    severity,
    confidence,
    file,
    line,
    explanation,
    evidence,
    reproductionOrValidation,
    recommendedFix,
    headSha: headSha || defaults.expectedHeadSha || "",
    provider,
  };
}

export function deduplicateFindings(findings) {
  const map = new Map();
  for (const item of findings) {
    if (!item) continue;
    const key = `${item.file}:${item.line}:${item.explanation.toLowerCase().replace(/\s+/g, " ").slice(0, 120)}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        ...item,
        providers: [item.provider],
        independentEvidence: [{ provider: item.provider, evidence: item.evidence }],
      });
      continue;
    }
    if (!existing.providers.includes(item.provider)) existing.providers.push(item.provider);
    if (!existing.independentEvidence.some((e) => e.provider === item.provider && e.evidence === item.evidence)) {
      existing.independentEvidence.push({ provider: item.provider, evidence: item.evidence });
    }
  }
  return [...map.values()];
}

export function parseCodeRabbitFindings(snapshot, expectedHeadSha) {
  const rawFindings = [];
  const inlineComments = (snapshot.reviewComments ?? []).filter(
    (c) => isCodeRabbitBotAccount(c.user ?? c.author) && (!c.commit_id || !expectedHeadSha || c.commit_id === expectedHeadSha),
  );
  for (const c of inlineComments) {
    const f = normalizeFinding(
      {
        severity: /\b(critical|security)\b/i.test(c.body) ? "critical" : /\b(major|bug)\b/i.test(c.body) ? "high" : "medium",
        confidence: "high",
        file: c.path,
        line: c.line ?? c.original_line ?? 1,
        explanation: c.body,
        evidence: c.diff_hunk || c.body,
        recommendedFix: "Apply the requested change and push a new commit for re-review.",
        headSha: c.commit_id || expectedHeadSha,
        provider: "coderabbit",
      },
      { expectedHeadSha },
    );
    if (f) rawFindings.push(f);
  }
  const reviews = (snapshot.reviews ?? []).filter(
    (r) => isCodeRabbitBotAccount(r.user ?? r.author) && (!r.commit_id || r.commit_id === expectedHeadSha),
  );
  for (const r of reviews) {
    if (/CHANGES_REQUESTED/i.test(r.state) && rawFindings.length === 0) {
      const f = normalizeFinding(
        {
          severity: "high",
          confidence: "high",
          file: "PR_REVIEW_SUMMARY",
          line: 1,
          explanation: String(r.body ?? "").trim() || "CodeRabbit requested changes on this commit.",
          evidence: `CodeRabbit review state=${r.state}`,
          headSha: r.commit_id || expectedHeadSha,
          provider: "coderabbit",
        },
        { expectedHeadSha },
      );
      if (f) rawFindings.push(f);
    }
  }
  return deduplicateFindings(rawFindings);
}

const USAGE_EXHAUSTED_RE = /\b(usage limit|hit your (?:session|weekly|opus|sonnet|monthly spend|individual spend|individual usage|team'?s shared) limit|spend limit reached|credit balance|rate_limit|rate limit reached)\b/i;
const AUTH_ERROR_RE = /\b(authentication_failed|oauth_org_not_allowed|account_on_hold|invalid auth token|login expired|login reached its time limit|missing .*token|CLAUDE_CODE_OAUTH_TOKEN)\b/i;
const SKIPPED_PRIOR_COMMENT_RE = /\b(already commented on this PR|skipping review.*already commented)\b/i;
const CLEAN_PLUGIN_RE = /No issues found\.\s*Checked for bugs and CLAUDE\.md compliance\./i;
const INCOMPLETE_REVIEW_RE = /\b(?:unable to (?:review|complete|inspect|access|fetch|verify)|could not (?:review|complete|inspect|access|fetch|load|read|verify)|failed to (?:review|complete|inspect|access|fetch|load|read)|review (?:is )?(?:incomplete|unverified|skipped)|skipped (?:the |this )?review|did not (?:complete|review))\b/i;
const NEGATED_CLEAN_RE = /\b(?:not|cannot|can't|couldn't|never|hardly|cannot confirm|cannot say|cannot conclude|don't think|do not think)\b[^.\n]{0,40}\bno (?:high-signal )?issues found\b/i;

/** The shape Claude Code must answer in, so that no wording has to be recognised. The workflow holds the same line. */
export const VERDICT_SCHEMA =
  '{"type":"object","required":["verdict","findings"],"properties":{"verdict":{"enum":["passed","changes_requested","incomplete"]},"findings":{"type":"array","items":{"type":"object","required":["severity","confidence","file","line","explanation","evidence","reproductionOrValidation","recommendedFix"],"properties":{"severity":{"enum":["critical","high","medium","low"]},"confidence":{"enum":["high","medium","low"]},"file":{"type":"string"},"line":{"type":"integer"},"explanation":{"type":"string"},"evidence":{"type":"string"},"reproductionOrValidation":{"type":"string"},"recommendedFix":{"type":"string"}}}}}}';
const VERDICT_RULE =
  'Answer with "passed" and no findings when you found nothing, with "changes_requested" and every finding, or with "incomplete" when you could not review all of it.';

/** The answer in that shape, or null when there is none. It is never read as prose: a finding may quote "Final verdict:". */
function structuredAnswer(resultMsg, expectedHeadSha) {
  const answer = resultMsg?.structured_output;
  if (answer === undefined || answer === null) return null;
  return verdictFromObject(JSON.stringify(answer), expectedHeadSha)?.value ?? malformedVerdictResult();
}

function isStandaloneCleanFinal(text) {
  const trimmed = String(text ?? "").trim();
  if (!trimmed) return false;
  // The clean phrase is accepted only when it is the entire section. A trailing line must not hide an earlier verdict.
  const phrase = trimmed.match(CLEAN_PLUGIN_RE);
  if (phrase && phrase[0].length === trimmed.length) return true;
  return /^no (?:high-signal )?issues found\.?$/i.test(trimmed);
}

function extractMessagesFromClaudePayload(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    if (Array.isArray(payload.messages)) return payload.messages;
    return [payload];
  }
  return [];
}

function scanTopLevelJsonObjects(text) {
  const objects = [];
  const stack = [];
  let inString = false;
  let escape = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\n" || ch === "\r") {
      // RFC 8259 forbids raw newlines inside JSON strings; reset so stray prose quotes never swallow trailing JSON.
      inString = false;
      escape = false;
    }
    if (inString) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") {
      stack.push(i);
    } else if (ch === "}" && stack.length > 0) {
      const start = stack.pop();
      objects.push({ raw: text.slice(start, i + 1), endIndex: i + 1 });
    }
  }
  return { objects, unclosed: stack.length > 0 };
}

function malformedVerdictResult() {
  return { structured: true, verdict: null, rawFindingsCount: 0, invalidFindingsCount: 1, findings: [] };
}

function verdictFromObject(raw, expectedHeadSha) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !("verdict" in parsed)) return null;
  if (!Array.isArray(parsed.findings)) return { malformed: true };
  const list = parsed.findings;
  const normalizedList = list.map((item) =>
    normalizeFinding(
      item && typeof item === "object" ? { ...item, provider: "claude-code-plugin", headSha: item.headSha || expectedHeadSha } : null,
      { expectedHeadSha },
    ),
  );
  const validList = normalizedList.filter(Boolean);
  return {
    malformed: false,
    value: {
      structured: true,
      verdict: parsed.verdict ?? null,
      rawFindingsCount: list.length,
      invalidFindingsCount: normalizedList.length - validList.length,
      findings: deduplicateFindings(validList),
    },
  };
}

function lastFinalSection(text) {
  const marker = [...String(text ?? "").matchAll(/final\s+(?:verdict|review)\s*:/gi)].at(-1);
  if (!marker) return null;
  return String(text)
    .slice(marker.index + marker[0].length)
    .trim()
    .replace(/^```(?:json)?[ \t]*\r?\n?/i, "")
    .replace(/\r?\n?```[ \t]*$/i, "")
    .trim();
}

function parseFinalSectionOnly(section, expectedHeadSha) {
  if (isStandaloneCleanFinal(section)) {
    return {
      structured: false,
      verdict: null,
      rawFindingsCount: 0,
      invalidFindingsCount: 0,
      findings: [],
      finalClean: true,
      finalSectionText: section,
    };
  }
  const { objects, unclosed } = scanTopLevelJsonObjects(section);
  if (unclosed) return malformedVerdictResult();
  const verdicts = [];
  for (const obj of objects) {
    const found = verdictFromObject(obj.raw, expectedHeadSha);
    if (!found) continue;
    if (found.malformed) return malformedVerdictResult();
    verdicts.push({ raw: obj.raw, value: found.value });
  }
  if (verdicts.length !== 1) return malformedVerdictResult();
  const outside = section.replace(verdicts[0].raw, "").trim();
  if (outside) return malformedVerdictResult();
  return { ...verdicts[0].value, finalSectionText: section };
}

function parseJsonFindingsFromText(text, expectedHeadSha) {
  const trimmed = String(text ?? "").trim();
  const finalSection = lastFinalSection(trimmed);
  if (finalSection !== null) return parseFinalSectionOnly(finalSection, expectedHeadSha);

  const { objects, unclosed } = scanTopLevelJsonObjects(trimmed);
  let lastVerdict = null;
  let lastVerdictEnd = -1;
  for (const obj of objects) {
    const found = verdictFromObject(obj.raw, expectedHeadSha);
    if (!found) continue;
    lastVerdict = found;
    lastVerdictEnd = obj.endIndex;
  }
  // The last completed verdict object decides. Nested braces are included; an earlier example cannot outrank it.
  if (lastVerdict?.malformed) return malformedVerdictResult();
  if (lastVerdict?.value) {
    const after = trimmed.slice(lastVerdictEnd);
    // An unfinished trailing object is not a verdict yet, even when it has no "verdict" key.
    if (unclosed && after.includes("{")) return malformedVerdictResult();
    return lastVerdict.value;
  }
  if (unclosed && (trimmed.includes('"verdict"') || trimmed.includes('{"findings"'))) return malformedVerdictResult();

  for (const obj of objects) {
    let parsed;
    try {
      parsed = JSON.parse(obj.raw);
    } catch {
      continue;
    }
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.findings) ? parsed.findings : null;
    if (!list || (parsed && typeof parsed === "object" && !Array.isArray(parsed) && "verdict" in parsed)) continue;
    const normalizedList = list.map((item) =>
      normalizeFinding(
        item && typeof item === "object" ? { ...item, provider: "claude-code-plugin", headSha: item.headSha || expectedHeadSha } : null,
        { expectedHeadSha },
      ),
    );
    const validList = normalizedList.filter(Boolean);
    return {
      structured: true,
      verdict: parsed?.verdict ?? null,
      rawFindingsCount: list.length,
      invalidFindingsCount: normalizedList.length - validList.length,
      findings: deduplicateFindings(validList),
    };
  }
  return { structured: false, verdict: null, rawFindingsCount: 0, invalidFindingsCount: 0, findings: [] };
}

function parseMarkdownFindingsFromText(text, expectedHeadSha) {
  const items = [];
  const blocks = String(text ?? "").split(/\n(?=###?\s+|-\s+\*\*?(?:Severity|Finding)|(?:\d+\.|[-*])\s+\[(?:CRITICAL|HIGH|MEDIUM|LOW)\])/i);
  for (const block of blocks) {
    const fileMatch = block.match(/(?:File|Path|`)[`:\s]*([A-Za-z0-9_./-]+\.[A-Za-z0-9]+)(?::(\d+))?/i);
    if (!fileMatch) continue;
    const sevMatch = block.match(/\b(critical|high|medium|low|info)\b/i);
    const f = normalizeFinding(
      {
        severity: sevMatch ? sevMatch[1].toLowerCase() : "medium",
        confidence: "high",
        file: fileMatch[1],
        line: fileMatch[2] ? Number(fileMatch[2]) : 1,
        explanation: block.trim().slice(0, 1000),
        evidence: block.trim().slice(0, 500),
        headSha: expectedHeadSha,
        provider: "claude-code-plugin",
      },
      { expectedHeadSha },
    );
    if (f) items.push(f);
  }
  return deduplicateFindings(items);
}

/**
 * Evaluate raw Claude Code execution output (from `execution_file` SDK messages,
 * `claude -p --output-format json`, or inline PR comments posted on `expectedHeadSha`).
 * Never marks invalid/empty/exhausted/error outputs as successful.
 */
export function detectClaudeOutcome(claudeResult, expectedHeadSha, snapshot = {}) {
  if (!claudeResult || typeof claudeResult !== "object") {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_invalid_review_output",
      detail: "Claude execution produced no structured result payload",
      findings: [],
    };
  }

  if (!Number.isInteger(claudeResult.exitCode)) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_invalid_review_output",
      detail: "Claude execution exit code was missing or invalid",
      findings: [],
    };
  }
  const exitCode = claudeResult.exitCode;
  let parsedPayload = claudeResult.payload ?? null;
  if (!parsedPayload && typeof claudeResult.rawJson === "string" && claudeResult.rawJson.trim()) {
    try {
      parsedPayload = JSON.parse(claudeResult.rawJson);
    } catch {
      const lines = claudeResult.rawJson.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      try {
        parsedPayload = lines.length > 0 ? lines.map((l) => JSON.parse(l)) : null;
      } catch {
        return {
          ok: false,
          status: REVIEW_STATUS.BLOCKED,
          reason: "claude_invalid_review_output",
          detail: "Claude output was not valid JSON",
          findings: [],
        };
      }
    }
  }

  const messages = extractMessagesFromClaudePayload(parsedPayload);
  const initMsg = messages.find((m) => m?.type === "system" && m?.subtype === "init");
  const retryErrors = messages.filter((m) => m?.type === "system" && m?.subtype === "api_retry").map((m) => m.error || "");
  const resultMsg = [...messages].reverse().find((m) => m?.type === "result") || (parsedPayload?.subtype ? parsedPayload : null);

  const isFailedExecution = exitCode !== 0 || !resultMsg || resultMsg.is_error === true || resultMsg.subtype !== "success";
  const executionErrorText = [
    claudeResult.stderr,
    ...(Array.isArray(resultMsg?.errors) ? resultMsg.errors : []),
    ...retryErrors,
    ...(isFailedExecution ? [claudeResult.stdout, resultMsg?.result] : []),
  ]
    .filter(Boolean)
    .join("\n");

  if (USAGE_EXHAUSTED_RE.test(executionErrorText) || retryErrors.some((e) => e === "rate_limit" || e === "billing_error")) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_usage_exhausted",
      detail: "Claude subscription or usage quota is exhausted",
      findings: [],
    };
  }

  if (AUTH_ERROR_RE.test(executionErrorText) || retryErrors.some((e) => ["authentication_failed", "oauth_org_not_allowed", "account_on_hold"].includes(e))) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_auth_unavailable",
      detail: "Claude authentication missing, expired, or rejected",
      findings: [],
    };
  }

  if (Array.isArray(initMsg?.plugin_errors) && initMsg.plugin_errors.length > 0) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_plugin_error",
      detail: `Official review plugin failed to load: ${initMsg.plugin_errors.map((e) => e.message || e.plugin).join("; ")}`,
      findings: [],
    };
  }

  if (isFailedExecution) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_invalid_review_output",
      detail: `Claude execution failed (exitCode=${exitCode}, subtype=${resultMsg?.subtype ?? "missing"}, is_error=${Boolean(resultMsg?.is_error)})`,
      findings: [],
    };
  }

  const structured = structuredAnswer(resultMsg, expectedHeadSha);
  const resultText = structured ? "" : String(resultMsg.result ?? "").trim();
  const isFallbackActor = (login) => {
    const actor = String(login ?? "").trim();
    return Boolean(actor) && !isCodeRabbitBotLogin(actor) && /(?:claude|github-actions\[bot\])/i.test(actor);
  };
  const prInlineComments = (snapshot.reviewComments ?? []).filter(
    (c) => isFallbackActor(c.user?.login ?? c.author?.login) && c.commit_id === expectedHeadSha,
  );
  const prSummaryComments = (snapshot.comments ?? []).filter(
    (c) => isFallbackActor(c.user?.login ?? c.author?.login) && c.body?.includes(expectedHeadSha),
  );

  // Guard against the official plugin's built-in "Claude already commented on this PR" shortcut
  // when a new commit SHA has arrived without a review for expectedHeadSha.
  if (SKIPPED_PRIOR_COMMENT_RE.test(resultText) && prInlineComments.length === 0 && prSummaryComments.length === 0) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_invalid_review_output",
      detail: `Claude skipped ${expectedHeadSha.slice(0, 7)} because a prior commit had a comment`,
      findings: [],
    };
  }

  const jsonParsed = structured ?? parseJsonFindingsFromText(resultText, expectedHeadSha);
  let findings = jsonParsed.findings;

  if (!jsonParsed.structured && findings.length === 0 && !jsonParsed.finalClean) {
    if (prInlineComments.length > 0) {
      findings = deduplicateFindings(
        prInlineComments.map((c) =>
          normalizeFinding(
            {
              severity: /\b(critical|security)\b/i.test(c.body) ? "critical" : "high",
              confidence: "high",
              file: c.path,
              line: c.line ?? c.original_line ?? 1,
              explanation: c.body,
              evidence: c.diff_hunk || c.body,
              headSha: expectedHeadSha,
              provider: "claude-code-plugin",
            },
            { expectedHeadSha },
          ),
        ),
      );
    } else {
      findings = parseMarkdownFindingsFromText(resultText, expectedHeadSha);
    }
  }

  if (jsonParsed.structured && jsonParsed.invalidFindingsCount > 0) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_invalid_review_output",
      detail: "Claude structured payload declared findings that failed file/SHA validation",
      findings: [],
    };
  }

  const hasStructuredVerdict = jsonParsed.structured && Boolean(String(jsonParsed.verdict ?? "").trim());
  const proseScope = jsonParsed.finalSectionText || resultText;
  const reviewIncompleteOrNegated = INCOMPLETE_REVIEW_RE.test(proseScope) || NEGATED_CLEAN_RE.test(proseScope);
  const explicitlyClean =
    !reviewIncompleteOrNegated &&
    (jsonParsed.finalClean
      ? true
      : hasStructuredVerdict
        ? jsonParsed.rawFindingsCount === 0 && String(jsonParsed.verdict).trim().toLowerCase() === "passed"
        : isStandaloneCleanFinal(resultText));

  if (findings.length === 0 && !explicitlyClean) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_invalid_review_output",
      detail: "Claude output contained neither structured/actionable findings nor an explicit clean-review verdict",
      findings: [],
    };
  }

  return {
    ok: true,
    status: findings.length > 0 ? REVIEW_STATUS.CHANGES_REQUESTED : REVIEW_STATUS.PASSED,
    reason: findings.length > 0 ? "claude_findings_posted" : "claude_passed",
    detail: findings.length > 0 ? `Claude Code plugin reported ${findings.length} actionable finding(s)` : "Claude Code plugin reported no issues",
    findings,
    sessionId: initMsg?.session_id || resultMsg?.session_id || null,
  };
}

const RETRY_ERROR_CODES = new Set(["rate_limit", "billing_error", "authentication_failed", "oauth_org_not_allowed", "account_on_hold"]);

function parseExecutionMessages(rawText) {
  const text = String(rawText ?? "").trim();
  if (!text) return [];
  try {
    return extractMessagesFromClaudePayload(JSON.parse(text));
  } catch {
    const messages = [];
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        messages.push(JSON.parse(trimmed));
      } catch {
        return [];
      }
    }
    return messages;
  }
}

function classifiedRetryError(value) {
  const text = String(value ?? "").trim();
  if (RETRY_ERROR_CODES.has(text)) return text;
  if (USAGE_EXHAUSTED_RE.test(text)) return "rate_limit";
  if (AUTH_ERROR_RE.test(text)) return "authentication_failed";
  return "";
}

function minimizedFinding(finding) {
  return {
    severity: finding.severity,
    confidence: finding.confidence,
    file: finding.file,
    line: finding.line,
    headSha: finding.headSha || "",
    explanation: redactSecrets(finding.explanation).slice(0, 500),
    evidence: redactSecrets(finding.evidence).slice(0, 300),
    reproductionOrValidation: redactSecrets(finding.reproductionOrValidation).slice(0, 300),
    recommendedFix: redactSecrets(finding.recommendedFix).slice(0, 300),
  };
}

function minimizedVerdictText(resultText) {
  const text = String(resultText ?? "");
  if (isStandaloneCleanFinal(text)) return text.trim();
  const parsed = parseJsonFindingsFromText(text, "");
  if (parsed.finalClean) return "No issues found. Checked for bugs and CLAUDE.md compliance.";
  if (parsed.structured && parsed.invalidFindingsCount === 0 && (parsed.findings.length > 0 || String(parsed.verdict ?? "").trim())) {
    if (parsed.findings.length === 0 && (INCOMPLETE_REVIEW_RE.test(text) || NEGATED_CLEAN_RE.test(text))) return "review incomplete";
    return JSON.stringify({
      verdict: parsed.verdict,
      findings: parsed.findings.map(minimizedFinding),
    });
  }
  if (USAGE_EXHAUSTED_RE.test(text)) return "usage limit reached";
  if (AUTH_ERROR_RE.test(text)) return "authentication_failed";
  if (SKIPPED_PRIOR_COMMENT_RE.test(text)) return "already commented on this PR";
  if (!(parsed.structured && parsed.invalidFindingsCount > 0)) {
    const proseFindings = parseMarkdownFindingsFromText(text, "");
    if (proseFindings.length > 0) {
      return JSON.stringify({ verdict: null, findings: proseFindings.map(minimizedFinding) });
    }
  }
  if (INCOMPLETE_REVIEW_RE.test(text) || NEGATED_CLEAN_RE.test(text)) return "review incomplete";
  return "";
}

/**
 * Keep the verdict and error class the publisher reads. Drop tool transcripts before any artifact upload.
 */
export function sanitizeClaudeExecutionPayload(rawText) {
  const messages = parseExecutionMessages(rawText);
  const initMsg = messages.find((message) => message?.type === "system" && message?.subtype === "init");
  // The same shapes that detectClaudeOutcome accepts: a list with a result, or the bare result object.
  const resultMsg = [...messages].reverse().find((message) => message?.type === "result") || (messages.length === 1 && messages[0]?.subtype && messages[0].type === undefined ? messages[0] : undefined);
  const payload = [];
  if (initMsg) {
    const pluginErrors = Array.isArray(initMsg.plugin_errors)
      ? initMsg.plugin_errors.map((error) => ({
          message: redactSecrets(error?.message || error?.plugin || "plugin_error").slice(0, 180),
          plugin: redactSecrets(error?.plugin || "").slice(0, 120),
        }))
      : [];
    payload.push({ type: "system", subtype: "init", plugin_errors: pluginErrors });
  }
  for (const message of messages) {
    if (message?.type !== "system" || message?.subtype !== "api_retry") continue;
    const error = classifiedRetryError(message.error);
    if (error) payload.push({ type: "system", subtype: "api_retry", error });
  }
  const errors = Array.isArray(resultMsg?.errors)
    ? resultMsg.errors.map((error) => classifiedRetryError(error) || (USAGE_EXHAUSTED_RE.test(String(error ?? "")) ? "rate_limit" : "")).filter(Boolean)
    : [];
  const structured = structuredAnswer(resultMsg, "");
  payload.push({
    type: "result",
    subtype: resultMsg?.subtype ?? "error",
    is_error: resultMsg?.is_error === true,
    result: structured ? "" : minimizedVerdictText(resultMsg?.result ?? ""),
    // A finding that did not hold up leaves no findings list, which blocks.
    ...(structured && { structured_output: { verdict: structured.verdict, findings: structured.invalidFindingsCount ? null : structured.findings.map(minimizedFinding) } }),
    errors,
  });
  return JSON.stringify(payload);
}

const VALID_REVIEW_STATUSES = new Set(Object.values(REVIEW_STATUS));

export function isTrustedFailoverPublisher(comment, options = {}) {
  const login = String(comment?.user?.login ?? comment?.author?.login ?? "").trim();
  if (!login) return false;
  if (TRUSTED_MARKER_AUTHOR_RE.test(login)) return true;
  const extras = Array.isArray(options.trustedPublishers) ? options.trustedPublishers : [];
  return extras.some((a) => String(a ?? "").trim().toLowerCase() === login.toLowerCase());
}

export function isValidFailoverMarkerPayload(parsed) {
  return Boolean(
    parsed &&
      typeof parsed === "object" &&
      /^[0-9a-f]{40}$/i.test(String(parsed.headSha ?? "")) &&
      VALID_REVIEW_STATUSES.has(parsed.status) &&
      typeof parsed.terminal === "boolean" &&
      typeof parsed.provider === "string" &&
      parsed.provider.trim().length > 0,
  );
}

export function selectOwnedFailoverMarkerComments(comments = [], options = {}) {
  const owned = [];
  for (const c of comments) {
    if (!isTrustedFailoverPublisher(c, options)) continue;
    const body = String(c?.body ?? "");
    const start = body.indexOf(STATE_MARKER_PREFIX);
    if (start < 0) continue;
    const end = body.indexOf(STATE_MARKER_SUFFIX, start + STATE_MARKER_PREFIX.length);
    if (end < 0) continue;
    try {
      const parsed = JSON.parse(body.slice(start + STATE_MARKER_PREFIX.length, end));
      if (!isValidFailoverMarkerPayload(parsed)) continue;
      owned.push({ commentId: c.id ?? null, createdAt: c.created_at ?? null, ...parsed });
    } catch {
      // ignore corrupted historical marker
    }
  }
  return owned;
}

export function parseFailoverStateMarker(comments = [], options = {}) {
  const markers = selectOwnedFailoverMarkerComments(comments, options);
  return latestByTime(markers, "updatedAt") || markers.at(-1) || null;
}

export function formatFailoverStateMarker(state) {
  const payload = {
    headSha: state.headSha,
    status: state.status,
    provider: redactSecrets(state.provider),
    reason: redactSecrets(state.reason),
    terminal: Boolean(state.terminal),
    findingsCount: Number(state.findingsCount ?? 0),
    updatedAt: state.updatedAt || new Date().toISOString(),
  };
  return `${STATE_MARKER_PREFIX}${JSON.stringify(payload)}${STATE_MARKER_SUFFIX}`;
}

/** Every finding blocks, whatever its severity: a reviewer that calls a real bug "low" must not open the gate. */
export function computeMergeGateVerdict(status, findings = []) {
  if (status === REVIEW_STATUS.PASSED && findings.length === 0) {
    return { mergeEligible: true, checkConclusion: "success", summaryState: REVIEW_STATUS.PASSED };
  }
  if (status === REVIEW_STATUS.INELIGIBLE) {
    return { mergeEligible: true, checkConclusion: "skipped", summaryState: REVIEW_STATUS.INELIGIBLE };
  }
  if (status === REVIEW_STATUS.PENDING) {
    return { mergeEligible: false, checkConclusion: "neutral", summaryState: REVIEW_STATUS.PENDING };
  }
  if (status === REVIEW_STATUS.CHANGES_REQUESTED || findings.length > 0) {
    return { mergeEligible: false, checkConclusion: "failure", summaryState: REVIEW_STATUS.CHANGES_REQUESTED };
  }
  return { mergeEligible: false, checkConclusion: "failure", summaryState: REVIEW_STATUS.BLOCKED };
}

/**
 * Pure core evaluation for Scenario 1 (primary success), Scenario 2 (failover),
 * Scenario 4 (new SHA invalidates old review), and Scenario 5 (duplicate events).
 */
export function evaluateFailover({ snapshot, priorState = null, options = {} }) {
  const primary = inspectCodeRabbitStatus(snapshot, options);

  if (!primary.eligible) {
    return {
      action: primary.eligibilityReason === "stale_head_sha" ? "STALE_HEAD" : "SKIP_INELIGIBLE",
      status: primary.eligibilityReason === "stale_head_sha" ? REVIEW_STATUS.STALE_HEAD : REVIEW_STATUS.INELIGIBLE,
      primary,
      duplicateEvent: false,
      stalePriorState: Boolean(priorState && priorState.headSha !== primary.headSha),
      shouldInvokeClaude: false,
      findings: [],
    };
  }

  const stalePriorState = Boolean(priorState && priorState.headSha && priorState.headSha !== primary.headSha);
  const primaryCompleted =
    primary.state === CODERABBIT_STATES.PASSED || primary.state === CODERABBIT_STATES.NO_REVIEWABLE_FILES;
  // A truncated review-comment page must not become a pass; the next run retries while the gate stays closed.
  if (primaryCompleted && snapshot?.reviewCommentsComplete === false) {
    return {
      action: "INVENTORY_INCOMPLETE",
      status: REVIEW_STATUS.PENDING,
      primary: { ...primary, reason: "Review comment inventory is incomplete" },
      duplicateEvent: false,
      stalePriorState,
      shouldInvokeClaude: false,
      findings: [],
    };
  }

  // Idempotency: preserve terminal decision for the exact same headSha across duplicate webhooks,
  // unless an explicit recovery/reevaluate flag allows retrying a BLOCKED verdict (e.g. after quota renewal).
  // A completed primary review replaces a same-SHA BLOCKED marker or a cached Claude fallback verdict.
  // Without a new primary result, the duplicate guard still keeps the cached marker.
  const allowBlockedRecovery = Boolean(options.recoverBlocked && priorState?.status === REVIEW_STATUS.BLOCKED);
  const priorIsClaudeFallback = /claude/i.test(String(priorState?.provider ?? ""));
  const completedPrimarySupersedesBlock =
    primaryCompleted &&
    !stalePriorState &&
    priorState?.headSha === primary.headSha &&
    (priorState?.status === REVIEW_STATUS.BLOCKED || priorIsClaudeFallback);
  if (
    primaryCompleted &&
    !stalePriorState &&
    priorState &&
    priorState.headSha === primary.headSha &&
    priorState.status === REVIEW_STATUS.PASSED &&
    priorState.terminal === true &&
    !priorIsClaudeFallback
  ) {
    const findings = parseCodeRabbitFindings(snapshot, primary.headSha);
    const status = findings.length > 0 ? REVIEW_STATUS.CHANGES_REQUESTED : REVIEW_STATUS.PASSED;
    if (status === priorState.status && findings.length === Number(priorState.findingsCount ?? 0)) {
      return {
        action: "PRESERVE_EXISTING",
        status: priorState.status,
        primary,
        duplicateEvent: true,
        stalePriorState: false,
        shouldInvokeClaude: false,
        findings: [],
        preservedState: priorState,
      };
    }
    return {
      action: "COMPLETE_PRIMARY",
      status,
      primary,
      duplicateEvent: false,
      stalePriorState,
      shouldInvokeClaude: false,
      findings,
    };
  }
  if (
    !completedPrimarySupersedesBlock &&
    priorState &&
    !stalePriorState &&
    priorState.headSha === primary.headSha &&
    priorState.terminal === true &&
    !options.forceReevaluate &&
    !allowBlockedRecovery
  ) {
    return {
      action: "PRESERVE_EXISTING",
      status: priorState.status,
      primary,
      duplicateEvent: true,
      stalePriorState: false,
      shouldInvokeClaude: false,
      findings: [],
      preservedState: priorState,
    };
  }

  if (primary.state === CODERABBIT_STATES.PASSED || primary.state === CODERABBIT_STATES.NO_REVIEWABLE_FILES) {
    const findings = parseCodeRabbitFindings(snapshot, primary.headSha);
    const status = findings.length > 0 ? REVIEW_STATUS.CHANGES_REQUESTED : REVIEW_STATUS.PASSED;
    return {
      action: "COMPLETE_PRIMARY",
      status,
      primary,
      duplicateEvent: false,
      stalePriorState,
      shouldInvokeClaude: false,
      findings,
    };
  }

  if (primary.state === CODERABBIT_STATES.PENDING) {
    return {
      action: "WAIT_PRIMARY",
      status: REVIEW_STATUS.PENDING,
      primary,
      duplicateEvent: false,
      stalePriorState,
      shouldInvokeClaude: false,
      findings: [],
    };
  }

  if (!primary.shouldInvokeClaude) {
    return {
      action: "PRIMARY_UNREVIEWED_BLOCKED",
      status: REVIEW_STATUS.BLOCKED,
      primary,
      duplicateEvent: false,
      stalePriorState,
      shouldInvokeClaude: false,
      findings: [],
    };
  }

  return {
    action: "INVOKE_CLAUDE",
    status: REVIEW_STATUS.PENDING,
    primary,
    duplicateEvent: false,
    stalePriorState,
    shouldInvokeClaude: true,
    findings: [],
  };
}

export function buildReviewStatusComment({ headSha, status, provider, reason, findings = [], gate }) {
  const safeProvider = redactSecrets(provider);
  const safeReason = redactSecrets(reason);
  const lines = [
    formatFailoverStateMarker({
      headSha,
      status,
      provider: safeProvider,
      reason: safeReason,
      terminal: status !== REVIEW_STATUS.PENDING,
      findingsCount: findings.length,
    }),
    `### AI Review Failover Status: \`${status}\``,
    "",
    `- **Head SHA:** \`${headSha}\``,
    `- **Active reviewer:** ${safeProvider}`,
    `- **Reason:** ${safeReason}`,
    `- **Merge gate:** ${gate.mergeEligible ? "ELIGIBLE" : "BLOCKED"} (\`${gate.checkConclusion}\`)`,
  ];
  if (findings.length > 0) {
    lines.push("", `#### Actionable findings (${findings.length})`, "");
    for (const f of findings.slice(0, 20)) {
      const safeFile = redactSecrets(f.file);
      const safeLine = redactSecrets(String(f.explanation ?? "").split("\n")[0]);
      lines.push(`- **[${f.severity.toUpperCase()}]** \`${safeFile}:${f.line}\` — ${safeLine} (confidence: ${f.confidence})`);
    }
  } else if (status === REVIEW_STATUS.BLOCKED) {
    lines.push(
      "",
      "> Review could not complete on either automated provider. CI checks continue and merge protections remain enforced; if `AI Review Failover` is a required check, human approval alone will not clear this `failure` status — unblock via post-recovery `workflow_dispatch` rerun (`RECOVER_BLOCKED=true`) or an authorized branch-protection bypass.",
    );
  }
  return lines.join("\n");
}

function defaultAuthCheck(env = process.env, options = {}) {
  if (env.ANTHROPIC_API_KEY && !options.allowApiBilling) {
    return {
      ok: false,
      reason: "anthropic_api_billing_forbidden",
      detail: "ANTHROPIC_API_KEY is set while allowApiBilling=false; unset it to avoid paid API billing",
    };
  }
  if (env.CLAUDE_CODE_OAUTH_TOKEN) {
    return { ok: true, mode: "oauth_env_token" };
  }
  if (options.hasLocalSession) {
    return { ok: true, mode: "local_subscription_session" };
  }
  return {
    ok: false,
    reason: "claude_auth_unavailable",
    detail: "CLAUDE_CODE_OAUTH_TOKEN is missing and no local Claude subscription session is enabled",
  };
}

/**
 * Full async orchestrator wiring primary inspection, bounded waiting, Claude fallback,
 * finding normalization, idempotent publishing, and fail-closed BLOCKED handling.
 */
export async function orchestrateReview(deps, options = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...options };
  const log = deps.log ?? logStructured;
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const getNowMs = () => options.nowMs ?? (deps.now ? deps.now() : Date.now());

  let snapshot = await deps.github.getPrSnapshot();
  if (options.sharedHead == null && typeof deps.github.listOpenPullRequests === "function") {
    try {
      cfg.sharedHead = headShaIsShared(await deps.github.listOpenPullRequests(), snapshot.pullRequest.headSha);
    } catch {
      cfg.sharedHead = true;
    }
  }
  let priorState = parseFailoverStateMarker(snapshot.comments, cfg);
  let evaluation = evaluateFailover({ snapshot, priorState, options: { ...cfg, nowMs: getNowMs() } });

  let polls = 0;
  while (evaluation.action === "WAIT_PRIMARY" && cfg.wait && polls < cfg.maxPolls) {
    polls++;
    log("primary_pending_poll", { headSha: evaluation.primary.headSha, poll: polls });
    await sleep(cfg.pollIntervalMs);
    snapshot = await deps.github.getPrSnapshot();
    priorState = parseFailoverStateMarker(snapshot.comments, cfg);
    evaluation = evaluateFailover({ snapshot, priorState, options: { ...cfg, nowMs: getNowMs() } });
  }

  if (evaluation.action === "WAIT_PRIMARY" && cfg.wait) {
    evaluation = evaluateFailover({
      snapshot,
      priorState,
      options: { ...cfg, nowMs: getNowMs() + cfg.completionTimeoutMs, pollExhausted: true },
    });
  }

  if (evaluation.duplicateEvent) {
    const gate = computeMergeGateVerdict(evaluation.status, []);
    const expectedState = evaluation.status === REVIEW_STATUS.PENDING ? "pending" : gate.mergeEligible ? "success" : "failure";
    const latestOwnedStatus = latestByTime(
      (snapshot.statuses ?? []).filter((s) => s.context === FAILOVER_CHECK_NAME),
      "updated_at",
    );
    const hasOwnedStatus = ownedCommitStatusMatches(latestOwnedStatus, expectedState, getNowMs());
    let mergeEligible = gate.mergeEligible;
    if (!hasOwnedStatus && deps.github.publishResult) {
      const published = await deps.github.publishResult({
        headSha: evaluation.primary.headSha,
        status: evaluation.status,
        provider: evaluation.preservedState?.provider ?? "cached",
        reason: evaluation.preservedState?.reason ?? "Reconciled missing commit status for terminal review state",
        findings: [],
        gate,
        statusOnly: true,
      });
      if (published && typeof published.mergeEligible === "boolean") mergeEligible = published.mergeEligible;
    }
    log("duplicate_event_ignored", { headSha: evaluation.primary.headSha, status: evaluation.status });
    return {
      status: evaluation.status,
      provider: evaluation.preservedState?.provider ?? "cached",
      headSha: evaluation.primary.headSha,
      duplicateEvent: true,
      claudeInvoked: false,
      findings: [],
      gate,
      mergeEligible,
    };
  }

  if (!evaluation.shouldInvokeClaude) {
    const gate = computeMergeGateVerdict(evaluation.status, evaluation.findings);
    let mergeEligible = gate.mergeEligible;
    if (deps.github.publishResult && evaluation.status !== REVIEW_STATUS.INELIGIBLE && evaluation.status !== REVIEW_STATUS.STALE_HEAD) {
      const published = await deps.github.publishResult({
        headSha: evaluation.primary.headSha,
        status: evaluation.status,
        provider: "coderabbit",
        reason: evaluation.primary.reason,
        findings: evaluation.findings,
        gate,
      });
      if (published && typeof published.mergeEligible === "boolean") mergeEligible = published.mergeEligible;
    }
    log("primary_resolved", { headSha: evaluation.primary.headSha, status: evaluation.status, claudeInvoked: false });
    return {
      status: evaluation.status,
      provider: "coderabbit",
      headSha: evaluation.primary.headSha,
      duplicateEvent: false,
      stalePriorState: evaluation.stalePriorState,
      claudeInvoked: false,
      findings: evaluation.findings,
      gate,
      mergeEligible,
    };
  }

  const authCheck = (deps.checkAuth ?? defaultAuthCheck)(deps.env ?? process.env, cfg);
  if (!authCheck.ok) {
    const gate = computeMergeGateVerdict(REVIEW_STATUS.BLOCKED, []);
    let mergeEligible = gate.mergeEligible;
    if (deps.github.publishResult) {
      const published = await deps.github.publishResult({
        headSha: evaluation.primary.headSha,
        status: REVIEW_STATUS.BLOCKED,
        provider: "none",
        reason: `${evaluation.primary.reason}; ${authCheck.detail}`,
        findings: [],
        gate,
      });
      if (published && typeof published.mergeEligible === "boolean") mergeEligible = published.mergeEligible;
    }
    log("fallback_blocked_auth", { headSha: evaluation.primary.headSha, reason: authCheck.reason });
    return {
      status: REVIEW_STATUS.BLOCKED,
      provider: "none",
      headSha: evaluation.primary.headSha,
      duplicateEvent: false,
      stalePriorState: evaluation.stalePriorState,
      claudeInvoked: false,
      reason: authCheck.reason,
      findings: [],
      gate,
      mergeEligible,
    };
  }

  let claudeOutcome = null;
  let lastRawRun = null;
  let attempts = 0;
  while (attempts <= cfg.maxTransientRetries) {
    attempts++;
    log("claude_fallback_start", { headSha: evaluation.primary.headSha, attempt: attempts, trigger: evaluation.primary.state });
    const rawRun = await deps.claudeRunner.runReview({
      repo: snapshot.pullRequest.repo,
      prNumber: snapshot.pullRequest.number,
      headSha: evaluation.primary.headSha,
      plugin: OFFICIAL_PLUGIN_ID,
      command: OFFICIAL_PLUGIN_COMMAND,
      timeoutMs: cfg.claudeTimeoutMs,
      disallowedTools: DEFAULT_DISALLOWED_TOOLS,
      allowedTools: DEFAULT_LOCAL_ALLOWED_TOOLS,
    });
    lastRawRun = rawRun;
    claudeOutcome = detectClaudeOutcome(rawRun, evaluation.primary.headSha, snapshot);
    if (claudeOutcome.ok) break;
    // Never retry exhausted quota, auth failures, or plugin errors.
    if (["claude_usage_exhausted", "claude_auth_unavailable", "claude_plugin_error"].includes(claudeOutcome.reason)) break;
    if (!rawRun?.transientError) break;
  }

  // Verify the live PR head did not advance while Claude ran; never attribute B's review to superseded SHA A.
  const latestSnapshot = await deps.github.getPrSnapshot();
  if (latestSnapshot?.pullRequest?.headSha && latestSnapshot.pullRequest.headSha !== evaluation.primary.headSha) {
    const staleGate = computeMergeGateVerdict(REVIEW_STATUS.STALE_HEAD, []);
    log("stale_head_during_fallback", {
      expectedHeadSha: evaluation.primary.headSha,
      liveHeadSha: latestSnapshot.pullRequest.headSha,
    });
    return {
      status: REVIEW_STATUS.STALE_HEAD,
      provider: "none",
      headSha: evaluation.primary.headSha,
      liveHeadSha: latestSnapshot.pullRequest.headSha,
      duplicateEvent: false,
      stalePriorState: evaluation.stalePriorState,
      claudeInvoked: true,
      reason: "stale_head_during_fallback",
      findings: [],
      gate: staleGate,
      mergeEligible: staleGate.mergeEligible,
    };
  }
  // CodeRabbit may have completed while the local fallback ran: a completed primary always wins over fallback.
  if (latestSnapshot) {
    const freshPrimary = evaluateFailover({ snapshot: latestSnapshot, options: { expectedHeadSha: evaluation.primary.headSha, sharedHead: cfg.sharedHead === true } });
    if (freshPrimary.action === "COMPLETE_PRIMARY") {
      const gate = computeMergeGateVerdict(freshPrimary.status, freshPrimary.findings);
      let mergeEligible = gate.mergeEligible;
      if (deps.github.publishResult) {
        const published = await deps.github.publishResult({
          headSha: evaluation.primary.headSha,
          status: freshPrimary.status,
          provider: "coderabbit",
          reason: freshPrimary.primary.reason,
          findings: freshPrimary.findings,
          gate,
        });
        if (published && typeof published.mergeEligible === "boolean") mergeEligible = published.mergeEligible;
      }
      log("fallback_superseded_by_primary", { headSha: evaluation.primary.headSha, status: freshPrimary.status, fallbackStatus: claudeOutcome.status });
      return {
        status: freshPrimary.status,
        provider: "coderabbit",
        headSha: evaluation.primary.headSha,
        duplicateEvent: false,
        stalePriorState: evaluation.stalePriorState,
        claudeInvoked: true,
        reason: "primary_completed_during_fallback",
        findings: freshPrimary.findings,
        gate,
        mergeEligible,
      };
    }
  }
  if (lastRawRun && latestSnapshot) {
    claudeOutcome = detectClaudeOutcome(lastRawRun, evaluation.primary.headSha, latestSnapshot);
  }

  const gate = computeMergeGateVerdict(claudeOutcome.status, claudeOutcome.findings);
  let mergeEligible = gate.mergeEligible;
  if (deps.github.publishResult) {
    const published = await deps.github.publishResult({
      headSha: evaluation.primary.headSha,
      status: claudeOutcome.status,
      provider: claudeOutcome.ok ? `claude-code (${OFFICIAL_PLUGIN_ID})` : "none",
      reason: `${evaluation.primary.reason}; ${claudeOutcome.detail}`,
      findings: claudeOutcome.findings,
      gate,
    });
    if (published && typeof published.mergeEligible === "boolean") mergeEligible = published.mergeEligible;
  }

  log("fallback_finished", {
    headSha: evaluation.primary.headSha,
    status: claudeOutcome.status,
    reason: claudeOutcome.reason,
    findingsCount: claudeOutcome.findings.length,
  });

  return {
    status: claudeOutcome.status,
    provider: claudeOutcome.ok ? `claude-code (${OFFICIAL_PLUGIN_ID})` : "none",
    headSha: evaluation.primary.headSha,
    duplicateEvent: false,
    stalePriorState: evaluation.stalePriorState,
    claudeInvoked: true,
    reason: claudeOutcome.reason,
    findings: claudeOutcome.findings,
    gate,
    mergeEligible,
  };
}

export function parseClaudeCliVersion(versionOutput) {
  const m = String(versionOutput ?? "").match(/\bv?(\d+)\.(\d+)\.(\d+)\b/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function isSupportedLocalClaudeVersion(versionOutput, minVersion = MIN_LOCAL_CLAUDE_VERSION) {
  const detected = parseClaudeCliVersion(versionOutput);
  const min = parseClaudeCliVersion(minVersion);
  if (!detected || !min) return null;
  for (let i = 0; i < 3; i++) {
    if (detected[i] !== min[i]) return detected[i] > min[i];
  }
  return true;
}

export function buildLocalClaudeArgs({ repo, prNumber, headSha, pluginDir = null, commentOnPr = false }) {
  const prompt = commentOnPr
    ? `${OFFICIAL_PLUGIN_COMMAND} --comment ${repo}/pull/${prNumber}`
    : `${OFFICIAL_PLUGIN_COMMAND} ${repo}/pull/${prNumber}`;
  const systemAppend = [
    `PR head commit SHA is ${headSha}.`,
    "You are an independent read-only code reviewer.",
    "Never modify source files, never commit, never push, and never merge PRs.",
    `Override Step 1 earlier-comment and trivial-change skips: even if Claude previously commented on this PR for an older commit SHA, you MUST review ${headSha}.`,
    "Do not run gh pr diff; it follows the live pull request head. Review only this verified clean checkout of the named SHA.",
    "Inspect correctness, security/authz, data integrity/migrations, concurrency, error handling, performance, architecture, regression risk, test coverage, and repo conventions.",
    "Include severity, confidence, file, line, technical explanation, supporting evidence, reproduction/validation, and recommended fix for every finding.",
    VERDICT_RULE,
  ].join(" ");

  const disallowed = commentOnPr
    ? [...DEFAULT_DISALLOWED_TOOLS]
    : [...DEFAULT_DISALLOWED_TOOLS, "Bash(gh pr comment:*)", "mcp__github_inline_comment__create_inline_comment"];

  // Never pass --bare when authenticating with subscription OAuth (CLAUDE_CODE_OAUTH_TOKEN / ~/.claude/.credentials.json).
  // --permission-prompts requires Claude Code CLI >= v2.1.259 (verified in createLocalClaudeRunner).
  const args = [
    "-p",
    prompt,
    "--output-format",
    "json",
    "--no-session-persistence",
    "--permission-prompts",
    "none",
    "--permission-mode",
    "dontAsk",
    "--max-turns",
    "25",
    "--allowedTools",
    DEFAULT_LOCAL_ALLOWED_TOOLS.join(","),
    "--disallowedTools",
    disallowed.join(","),
    "--append-system-prompt",
    systemAppend,
    "--json-schema",
    VERDICT_SCHEMA,
  ];
  if (pluginDir) args.push("--plugin-dir", pluginDir);
  return args;
}

export function isSameGitHubApiTarget(fullUrl, apiBase) {
  try {
    const base = new URL(String(apiBase).replace(/\/+$/, ""));
    const target = new URL(fullUrl);
    if (target.origin !== base.origin) return false;
    const basePath = base.pathname.replace(/\/+$/, "");
    if (!basePath) return true;
    return target.pathname === basePath || target.pathname.startsWith(`${basePath}/`);
  } catch {
    return false;
  }
}

export function combineSharedHeadStatusState(currentState, siblingVerdicts = []) {
  const rank = { success: 0, pending: 1, failure: 2 };
  let worst = rank[currentState] ?? 2;
  let blockingSibling = null;
  for (const sib of siblingVerdicts) {
    let sibState = "pending";
    if (sib?.marker && sib.marker.headSha === sib.headSha) {
      if (sib.marker.status === REVIEW_STATUS.PASSED || sib.marker.status === REVIEW_STATUS.INELIGIBLE) {
        sibState = "success";
      } else if (sib.marker.status === REVIEW_STATUS.PENDING || sib.marker.terminal === false) {
        sibState = "pending";
      } else {
        sibState = "failure";
      }
    }
    if ((rank[sibState] ?? 1) > worst) {
      worst = rank[sibState];
      blockingSibling = sib.prNumber;
    }
  }
  const state = worst === 2 ? "failure" : worst === 1 ? "pending" : "success";
  return { state, blockingSibling };
}

export const TRUSTED_FAILOVER_WORKFLOW_PATH = ".github/workflows/review-failover.yml";
const GITHUB_PR_FILES_CAP = 3000;

export function isTrustedFailoverWorkflow(eventPath, eventWorkflowId, workflow) {
  const pathName = String(eventPath ?? "").replace(/\\/g, "/").replace(/^\.\//, "");
  const eventId = String(eventWorkflowId ?? "").trim();
  if (pathName !== TRUSTED_FAILOVER_WORKFLOW_PATH || !/^[1-9][0-9]*$/.test(eventId)) return false;
  if (!workflow || typeof workflow !== "object") return false;
  return String(workflow.id) === eventId && String(workflow.path) === TRUSTED_FAILOVER_WORKFLOW_PATH;
}

export function bundleMatchesPublishTarget(meta, target) {
  if (!meta || typeof meta !== "object" || !target) return false;
  const bundleSha = String(meta.head_sha ?? "");
  return (
    String(meta.pr_number ?? "") === String(target.prNumber ?? "") &&
    /^[0-9a-f]{40}$/i.test(bundleSha) &&
    bundleSha.toLowerCase() === String(target.headSha ?? "").toLowerCase()
  );
}

export function pullRequestModifiedFailover(files, complete) {
  if (complete !== true) return true;
  return (files ?? []).some((file) => FAILOVER_WORKFLOW_OR_SCRIPT_RE.test(String(file?.filename ?? "")));
}

export function statusWriteMatchesMarker(marker, sha, status) {
  if (!marker || String(marker.headSha).toLowerCase() !== String(sha ?? "").toLowerCase()) return true;
  return marker.status === status;
}

function sharedMarkerState(sib) {
  if (!sib?.marker || String(sib.marker.headSha).toLowerCase() !== String(sib.headSha ?? "").toLowerCase()) return null;
  if (sib.marker.status === REVIEW_STATUS.PASSED) return "success";
  if (sib.marker.status === REVIEW_STATUS.PENDING || sib.marker.terminal === false) return "pending";
  if (sib.marker.status === REVIEW_STATUS.INELIGIBLE) return "success";
  return "failure";
}

export function sharedHeadStateExcludingSelf(siblingVerdicts = []) {
  const known = (siblingVerdicts ?? []).map((sib) => ({ sib, state: sharedMarkerState(sib) })).filter((row) => row.state);
  if (!known.some((row) => row.state === "success")) {
    const failed = known.find((row) => row.state === "failure");
    if (failed) return { state: "failure", blockingSibling: failed.sib.prNumber ?? null };
    return { state: "pending", blockingSibling: null };
  }
  return combineSharedHeadStatusState("success", siblingVerdicts);
}

export function pullRequestSharesEligibleHead(pr, sha) {
  if (!pr || pr.draft) return false;
  const headRepoId = pr.head?.repo?.id;
  const baseRepoId = pr.base?.repo?.id;
  if (headRepoId == null || baseRepoId == null || headRepoId !== baseRepoId) return false;
  return String(pr.head?.sha ?? "").toLowerCase() === String(sha ?? "").toLowerCase();
}

export function headShaIsShared(openPrs, sha) {
  const want = String(sha ?? "").toLowerCase();
  if (!want) return false;
  let count = 0;
  for (const pr of openPrs ?? []) {
    if (String(pr?.head?.sha ?? "").toLowerCase() === want) count += 1;
    if (count > 1) return true;
  }
  return false;
}

function markerVote(status) {
  if (status === REVIEW_STATUS.PENDING) return "pending";
  if (status === REVIEW_STATUS.PASSED || status === REVIEW_STATUS.INELIGIBLE) return "success";
  return "failure";
}

function readLockRecord(lockPath) {
  try {
    const text = fs.readFileSync(lockPath, "utf8").trim();
    const match = /^(\d+):([^\s:]+)$/.exec(text);
    if (!match) return { complete: false, text };
    const pid = Number(match[1]);
    if (!Number.isInteger(pid) || pid <= 0) return { complete: false, text };
    return { complete: true, text, pid };
  } catch (err) {
    if (err?.code === "ENOENT") return null;
    return { complete: false, text: "" };
  }
}

function pidIsAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    if (err?.code === "EPERM") return true;
    if (err?.code === "ESRCH") return false;
    return true;
  }
}

function releaseOwnedFile(filePath, token) {
  try {
    if (fs.readFileSync(filePath, "utf8").trim() === token) fs.unlinkSync(filePath);
  } catch {
    // The claim is already gone.
  }
}

function tryAcquireClaimFile(claimPath, token) {
  try {
    fs.writeFileSync(claimPath, `${token}\n`, { flag: "wx" });
    return true;
  } catch (err) {
    if (err?.code !== "EEXIST") throw err;
  }
  const owner = readLockRecord(claimPath);
  if (!owner?.complete || pidIsAlive(owner.pid)) return false;
  const grave = `${claimPath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.grave`;
  try {
    fs.renameSync(claimPath, grave);
  } catch {
    return false;
  }
  let moved = "";
  try {
    moved = fs.readFileSync(grave, "utf8").trim();
  } catch {
    moved = "";
  }
  if (moved === owner.text && !pidIsAlive(owner.pid)) {
    try {
      fs.unlinkSync(grave);
    } catch {
      // The grave is already gone.
    }
    try {
      fs.writeFileSync(claimPath, `${token}\n`, { flag: "wx" });
      return true;
    } catch {
      return false;
    }
  }
  try {
    fs.renameSync(grave, claimPath);
  } catch {
    // A replacement claim is in place. Leave the moved file so a live claim is not deleted.
  }
  return false;
}

function reclaimDeadLock(lockPath, owner) {
  const claimPath = `${lockPath}.reclaim`;
  const claimToken = `${process.pid}:${crypto.randomBytes(8).toString("hex")}`;
  if (!tryAcquireClaimFile(claimPath, claimToken)) return false;
  try {
    const again = readLockRecord(lockPath);
    let claimStillOwned = false;
    try {
      claimStillOwned = fs.readFileSync(claimPath, "utf8").trim() === claimToken;
    } catch {
      claimStillOwned = false;
    }
    if (!claimStillOwned || !again?.complete || again.text !== owner.text || pidIsAlive(again.pid)) return false;
    const grave = `${lockPath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.grave`;
    try {
      fs.renameSync(lockPath, grave);
    } catch {
      return false;
    }
    let moved = "";
    try {
      moved = fs.readFileSync(grave, "utf8").trim();
    } catch {
      moved = "";
    }
    if (moved === owner.text) {
      try {
        fs.unlinkSync(grave);
      } catch {
        // The dead record is already gone.
      }
      return true;
    }
    try {
      fs.renameSync(grave, lockPath);
    } catch {
      // lockPath was recreated. Do not delete that replacement.
    }
    return false;
  } finally {
    releaseOwnedFile(claimPath, claimToken);
  }
}

const inProcessShaLocks = new Map();

export async function withShaPublishLock(lockKey, fn, options = {}) {
  const lockDir = options.lockDir || process.env.REVIEW_FAILOVER_LOCK_DIR || path.join(os.tmpdir(), "review-failover-locks");
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 30_000;
  const pollMs = Number.isFinite(options.pollMs) ? options.pollMs : 25;
  // shortcut: dead owner pid only; age must not expire a live lock. An incomplete owner record is not reclaimed. Upgrade if a reused pid wedges the lock.

  const previous = inProcessShaLocks.get(lockKey) ?? Promise.resolve();
  let releaseInProcess;
  const current = new Promise((resolve) => {
    releaseInProcess = resolve;
  });
  const chained = previous.then(() => current);
  inProcessShaLocks.set(lockKey, chained);

  await previous;
  try {
    fs.mkdirSync(lockDir, { recursive: true });
    const digest = crypto.createHash("sha256").update(String(lockKey)).digest("hex").slice(0, 32);
    const lockPath = path.join(lockDir, `${digest}.lock`);
    const deadline = Date.now() + timeoutMs;
    let acquired = false;
    let ownerToken = "";
    for (;;) {
      ownerToken = `${process.pid}:${crypto.randomBytes(8).toString("hex")}`;
      const tmpPath = path.join(lockDir, `.${digest}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`);
      let refusal = null;
      try {
        fs.writeFileSync(tmpPath, `${ownerToken}\n`, { flag: "wx" });
        try {
          fs.linkSync(tmpPath, lockPath);
          acquired = true;
        } catch (err) {
          // Windows answers EPERM, EACCES or EBUSY while a released lock is still being deleted.
          if (!["EEXIST", "EPERM", "EACCES", "EBUSY"].includes(err?.code)) throw err;
          refusal = err;
        }
      } finally {
        try {
          fs.unlinkSync(tmpPath);
        } catch {
          // The temp name is gone; a successful link keeps the lock inode.
        }
      }
      if (acquired) break;
      const owner = readLockRecord(lockPath);
      if (owner?.complete && !pidIsAlive(owner.pid)) {
        // Reclaim under a claim file, then delete only the renamed dead record. A waiter must not unlink a replacement lock.
        if (reclaimDeadLock(lockPath, owner)) continue;
      }
      if (Date.now() >= deadline) {
        throw new Error(`Timed out waiting for review publish lock (${lockKey})`, { cause: refusal });
      }
      await new Promise((r) => setTimeout(r, pollMs));
    }
    try {
      return await fn();
    } finally {
      try {
        const current = fs.readFileSync(lockPath, "utf8").trim();
        // Only the recursive form retries a delete that Windows refuses for a moment.
        if (current === ownerToken) fs.rmSync(lockPath, { recursive: true, force: true, maxRetries: 5, retryDelay: 20 });
      } catch {
        // Ignore already cleaned lock file
      }
    }
  } finally {
    releaseInProcess();
    if (inProcessShaLocks.get(lockKey) === chained) {
      inProcessShaLocks.delete(lockKey);
    }
  }
}

function createGitHubApiAdapter({ repo, prNumber = null, headSha, token, apiBase = process.env.GITHUB_API_URL || "https://api.github.com", dryRun = false }) {
  const normalizedBase = String(apiBase).replace(/\/+$/, "");
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "software-factory-review-failover",
  };
  let viewerChecked = false;
  let viewerLogin = null;
  async function ghResponse(urlOrPath, init = {}) {
    const fullUrl = /^https?:\/\//i.test(urlOrPath) ? urlOrPath : `${normalizedBase}${urlOrPath}`;
    if (!isSameGitHubApiTarget(fullUrl, normalizedBase)) {
      throw new Error(`Refusing external GitHub pagination target outside ${normalizedBase}`);
    }
    const method = String(init.method || "GET").toUpperCase();
    const maxAttempts = method === "GET" ? 3 : 1;
    let lastError = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      let res;
      try {
        res = await fetch(fullUrl, {
          ...init,
          signal: init.signal ?? AbortSignal.timeout(30_000),
          headers: { ...headers, ...(init.headers || {}) },
        });
      } catch (err) {
        lastError = err;
        if (method !== "GET" || attempt === maxAttempts) throw err;
        await new Promise((r) => setTimeout(r, 100 * attempt));
        continue;
      }
      if (res.ok) return res;
      lastError = new Error(`GitHub API ${method} ${urlOrPath} failed with ${res.status}`);
      const transient = method === "GET" && [429, 502, 503, 504].includes(res.status);
      if (!transient || attempt === maxAttempts) throw lastError;
      await new Promise((r) => setTimeout(r, 100 * attempt));
    }
    throw lastError;
  }
  async function ghJson(urlOrPath, init = {}) {
    const res = await ghResponse(urlOrPath, init);
    return res.json();
  }
  async function ghCollectPages(urlPath, extractItems = (data) => (Array.isArray(data) ? data : []), maxPages = 20) {
    const collected = [];
    let nextUrl = urlPath;
    for (let page = 0; page < maxPages && nextUrl; page++) {
      const res = await ghResponse(nextUrl);
      const data = await res.json();
      collected.push(...extractItems(data));
      const link = res.headers.get("link") || "";
      const nextMatch = link.match(/<([^>]+)>;\s*rel="next"/i);
      nextUrl = nextMatch ? nextMatch[1] : null;
    }
    return { items: collected, complete: !nextUrl };
  }
  async function ghJsonPaginated(urlPath, extractItems, maxPages) {
    const { items } = await ghCollectPages(urlPath, extractItems, maxPages);
    return items;
  }
  async function resolveTrustedPublishers() {
    if (!viewerChecked) {
      viewerChecked = true;
      try {
        const res = await fetch(`${normalizedBase}/user`, { headers, signal: AbortSignal.timeout(10_000) });
        if (res.ok) {
          const user = await res.json();
          if (user?.login) viewerLogin = user.login;
        }
      } catch {
        // GitHub Actions installation tokens lack /user access; default bot logins still apply.
      }
    }
    return viewerLogin ? [viewerLogin] : [];
  }
  return {
    async getTrustedPublishers() {
      return resolveTrustedPublishers();
    },
    async listOpenPullRequests() {
      return ghJsonPaginated(`/repos/${repo}/pulls?state=open&per_page=100`);
    },
    async getPullRequest(targetPr = prNumber) {
      return ghJson(`/repos/${repo}/pulls/${targetPr}`);
    },
    async getPullRequestFiles(targetPr = prNumber) {
      const page = await ghCollectPages(
        `/repos/${repo}/pulls/${targetPr}/files?per_page=100`,
        (data) => (Array.isArray(data) ? data : []),
        30,
      );
      return { files: page.items, complete: page.complete && page.items.length < GITHUB_PR_FILES_CAP };
    },
    async getActionsWorkflow(workflowFile) {
      return ghJson(`/repos/${repo}/actions/workflows/${encodeURIComponent(workflowFile)}`);
    },
    async getPrSnapshot(targetPr = prNumber, overrideHeadSha = headSha) {
      const pr = await ghJson(`/repos/${repo}/pulls/${targetPr}`);
      const sha = overrideHeadSha || pr.head.sha;
      const [checkRuns, statuses, comments, reviews, reviewComments] = await Promise.all([
        ghJsonPaginated(`/repos/${repo}/commits/${sha}/check-runs?per_page=100`, (d) => d?.check_runs ?? []),
        ghJsonPaginated(`/repos/${repo}/commits/${sha}/statuses?per_page=100`),
        ghJsonPaginated(`/repos/${repo}/issues/${targetPr}/comments?per_page=100`),
        ghJsonPaginated(`/repos/${repo}/pulls/${targetPr}/reviews?per_page=100`),
        ghCollectPages(`/repos/${repo}/pulls/${targetPr}/comments?per_page=100`, (data) => (Array.isArray(data) ? data : []), 100),
      ]);
      // Head became eligible on this PR: earliest CodeRabbit-scoped activity for this SHA,
      // else PR open time. Never an unrelated check's start (a PR can open on an old SHA).
      const reviewActivity = [
        ...checkRuns
          .filter((c) => isCodeRabbitCheckRun(c) && (!c.head_sha || c.head_sha === sha))
          .map((c) => tsMs(c.started_at || c.completed_at)),
        ...reviews
          .filter((r) => isCodeRabbitBotAccount(r.user ?? r.author) && (!r.commit_id || r.commit_id === sha))
          .map((r) => tsMs(r.submitted_at || r.created_at)),
      ].filter(Boolean);
      const earliestReviewActivityIso = reviewActivity.length ? new Date(Math.min(...reviewActivity)).toISOString() : null;
      return {
        pullRequest: {
          repo,
          number: pr.number,
          state: pr.state,
          draft: Boolean(pr.draft),
          headSha: pr.head.sha,
          headRepoId: pr.head?.repo?.id ?? null,
          baseRepoId: pr.base?.repo?.id ?? null,
          // Null when no CodeRabbit signal exists yet: callers then start a fresh bounded wait
          // from first observation instead of inheriting PR open time for a newer head.
          headCommittedAt: earliestReviewActivityIso,
          createdAt: pr.created_at,
          updatedAt: pr.updated_at,
        },
        checkRuns,
        statuses,
        comments,
        reviews,
        reviewComments: reviewComments.items,
        reviewCommentsComplete: reviewComments.complete,
      };
    },
    async recomputeHeadFromEligiblePrs(sha) {
      const normalizedSha = String(sha ?? "");
      if (!HEX40_SHA_RE.test(normalizedSha)) return { state: "pending", blockingSibling: null };
      if (dryRun) return { state: "pending", blockingSibling: null };
      return withShaPublishLock(`${normalizedBase}:${repo}:${normalizedSha}`, async () => {
        const trustedPublishers = await resolveTrustedPublishers();
        const aggregateEligible = async () => {
          const openPrs = await ghJsonPaginated(`/repos/${repo}/pulls?state=open&per_page=100`);
          const eligible = openPrs.filter((p) => pullRequestSharesEligibleHead(p, normalizedSha));
          const votes = [];
          for (const pr of eligible) {
            const comments = await ghJsonPaginated(`/repos/${repo}/issues/${pr.number}/comments?per_page=100`);
            votes.push({
              prNumber: pr.number,
              headSha: normalizedSha,
              marker: parseFailoverStateMarker(comments, { trustedPublishers }),
            });
          }
          return sharedHeadStateExcludingSelf(votes);
        };
        const postAggregate = async (aggregated) => {
          await ghJson(`/repos/${repo}/statuses/${normalizedSha}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              state: aggregated.state,
              context: FAILOVER_CHECK_NAME,
              description: `Reconciled ${aggregated.state} from pull requests still on this commit`.slice(0, 140),
            }),
          });
        };
        const readStartedMs = Date.now();
        const listFailoverStatuses = async () => {
          const statuses = await ghJsonPaginated(`/repos/${repo}/commits/${normalizedSha}/statuses?per_page=100`);
          return (Array.isArray(statuses) ? statuses : []).filter((status) => status.context === FAILOVER_CHECK_NAME);
        };
        const pendingWrittenAfterRead = (statuses) =>
          statuses.some((status) => status.state === "pending" && (tsMs(status.created_at) || tsMs(status.updated_at)) >= readStartedMs);
        const postWithoutStaleSuccess = async (next) => {
          let state = next;
          if (state.state === "success" && pendingWrittenAfterRead(await listFailoverStatuses())) {
            state = { state: "pending", blockingSibling: null };
          }
          await postAggregate(state);
          if (state.state === "success" && pendingWrittenAfterRead(await listFailoverStatuses())) {
            state = { state: "pending", blockingSibling: null };
            await postAggregate(state);
          }
          return state;
        };
        let aggregated = await aggregateEligible();
        aggregated = await postWithoutStaleSuccess(aggregated);
        const fresh = await aggregateEligible();
        if (fresh.state !== aggregated.state) aggregated = await postWithoutStaleSuccess(fresh);
        if (aggregated.state === "success" && pendingWrittenAfterRead(await listFailoverStatuses())) {
          aggregated = await postWithoutStaleSuccess({ state: "pending", blockingSibling: null });
        }
        return aggregated;
      });
    },
    async publishResult({ headSha: sha, status, provider, reason, findings, gate, statusOnly = false, recomputeWithoutSelf = false, downgradeUntilPassed = false, prNum = prNumber }) {
      const ownState = recomputeWithoutSelf || downgradeUntilPassed ? "pending" : status === REVIEW_STATUS.PENDING ? "pending" : gate.mergeEligible ? "success" : "failure";
      const safeProvider = redactSecrets(provider);
      const safeReason = redactSecrets(reason);
      const statusDesc = `${status} (${safeProvider}): ${safeReason}`.replace(/\s+/g, " ").slice(0, 140);
      if (dryRun) {
        logStructured("dry_run_publish", { headSha: sha, status, provider: safeProvider, statusState: ownState, conclusion: gate.checkConclusion, statusOnly });
        return { state: ownState, blockingSibling: null, mergeEligible: ownState === "success", skipped: false };
      }
      return withShaPublishLock(`${normalizedBase}:${repo}:${sha}`, async () => {
        const trustedPublishers = await resolveTrustedPublishers();
        const computeAggregate = async (vote = ownState, honorMarker = !recomputeWithoutSelf && !downgradeUntilPassed) => {
          const openPrs = await ghJsonPaginated(`/repos/${repo}/pulls?state=open&per_page=100`);
          const sharedPrs = openPrs.filter((p) => pullRequestSharesEligibleHead(p, sha) && p.number !== prNum);
          const siblingVerdicts = [];
          for (const sib of sharedPrs) {
            const sibComments = await ghJsonPaginated(`/repos/${repo}/issues/${sib.number}/comments?per_page=100`);
            const marker = parseFailoverStateMarker(sibComments, { trustedPublishers });
            siblingVerdicts.push({ prNumber: sib.number, headSha: sha, marker });
          }
          if (recomputeWithoutSelf) return sharedHeadStateExcludingSelf(siblingVerdicts);
          let ownVote = vote;
          if (honorMarker && prNum) {
            const ownComments = await ghJsonPaginated(`/repos/${repo}/issues/${prNum}/comments?per_page=100`);
            const ownMarker = parseFailoverStateMarker(ownComments, { trustedPublishers });
            if (ownMarker && String(ownMarker.headSha).toLowerCase() === String(sha).toLowerCase()) ownVote = markerVote(ownMarker.status);
          }
          return combineSharedHeadStatusState(ownVote, siblingVerdicts);
        };
        if (!statusOnly && !recomputeWithoutSelf && !downgradeUntilPassed) {
          // Per-PR lock covers every head SHA. Re-read the live head immediately before and after the write.
          await withShaPublishLock(`${normalizedBase}:${repo}:pr:${prNum}`, async () => {
            const liveHeadSha = async () => String((await ghJson(`/repos/${repo}/pulls/${prNum}`))?.head?.sha ?? "");
            if ((await liveHeadSha()).toLowerCase() !== String(sha).toLowerCase()) {
              logStructured("marker_update_skipped_stale_head", { prNumber: prNum, headSha: sha });
              return;
            }
            const body = buildReviewStatusComment({ headSha: sha, status, provider: safeProvider, reason: safeReason, findings, gate });
            const existingComments = await ghJsonPaginated(`/repos/${repo}/issues/${prNum}/comments?per_page=100`);
            const existingMarker = selectOwnedFailoverMarkerComments(existingComments, { trustedPublishers }).at(-1);
            if ((await liveHeadSha()).toLowerCase() !== String(sha).toLowerCase()) {
              logStructured("marker_update_skipped_stale_head", { prNumber: prNum, headSha: sha });
              return;
            }
            const rollbackMarker = async (commentId, previousBody) => {
              await ghJson(`/repos/${repo}/issues/comments/${commentId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ body: previousBody }),
              });
              logStructured("marker_update_rolled_back_stale_head", { prNumber: prNum, headSha: sha });
            };
            if (existingMarker?.commentId) {
              const previousBody = existingComments.find((c) => c.id === existingMarker.commentId)?.body ?? null;
              await ghJson(`/repos/${repo}/issues/comments/${existingMarker.commentId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ body }),
              });
              if ((await liveHeadSha()).toLowerCase() !== String(sha).toLowerCase() && previousBody != null) {
                await rollbackMarker(existingMarker.commentId, previousBody);
              }
            } else {
              const created = await ghJson(`/repos/${repo}/issues/${prNum}/comments`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ body }),
              });
              if ((await liveHeadSha()).toLowerCase() !== String(sha).toLowerCase() && created?.id) {
                await rollbackMarker(created.id, "Review marker retracted because the pull request head changed.");
              }
            }
          });
        }
        // Aggregate across non-draft open PRs sharing head SHA so a passing PR never clears another PR's blocking gate.
        if (statusOnly && !recomputeWithoutSelf) {
          const existingComments = await ghJsonPaginated(`/repos/${repo}/issues/${prNum}/comments?per_page=100`);
          const marker = parseFailoverStateMarker(existingComments, { trustedPublishers });
          if (!statusWriteMatchesMarker(marker, sha, status)) {
            logStructured("status_only_skipped_stale_marker", { headSha: sha, attempted: status, markerStatus: marker?.status });
            const aggregated = await computeAggregate(markerVote(marker.status));
            return {
              state: aggregated.state,
              blockingSibling: aggregated.blockingSibling,
              mergeEligible: aggregated.state === "success",
              skipped: true,
            };
          }
        }
        const postAggregateStatus = async (aggregated) => {
          const finalStatusDesc = redactSecrets(
            aggregated.state !== ownState && aggregated.blockingSibling
              ? `Held by PR #${aggregated.blockingSibling} sharing commit ${sha.slice(0, 7)}; PR #${prNum} is ${ownState}`
              : statusDesc,
          ).slice(0, 140);
          const targetUrl =
            process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
              ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
              : undefined;
          await ghJson(`/repos/${repo}/statuses/${sha}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              state: aggregated.state,
              context: FAILOVER_CHECK_NAME,
              description: finalStatusDesc,
              ...(targetUrl ? { target_url: targetUrl } : {}),
            }),
          });
        };
        if (downgradeUntilPassed) {
          const existingComments = await ghJsonPaginated(`/repos/${repo}/issues/${prNum}/comments?per_page=100`);
          const marker = parseFailoverStateMarker(existingComments, { trustedPublishers });
          const alreadyPassed =
            marker &&
            String(marker.headSha).toLowerCase() === String(sha).toLowerCase() &&
            marker.status === REVIEW_STATUS.PASSED;
          if (alreadyPassed) {
            return { state: "success", blockingSibling: null, mergeEligible: true, skipped: true };
          }
          let downgraded = await computeAggregate("pending", false);
          await postAggregateStatus(downgraded);
          const freshDowngrade = await computeAggregate("pending", false);
          if (freshDowngrade.state !== downgraded.state) {
            downgraded = freshDowngrade;
            await postAggregateStatus(downgraded);
          }
          return {
            state: downgraded.state,
            blockingSibling: downgraded.blockingSibling,
            mergeEligible: downgraded.state === "success",
            skipped: false,
          };
        }
        let aggregated = await computeAggregate();
        await postAggregateStatus(aggregated);
        // Re-read this PR's marker and siblings so a stale captured vote cannot leave success over a newer BLOCKED marker.
        const freshAggregate = await computeAggregate();
        if (freshAggregate.state !== aggregated.state) {
          aggregated = freshAggregate;
          await postAggregateStatus(aggregated);
        }
        return {
          state: aggregated.state,
          blockingSibling: aggregated.blockingSibling,
          mergeEligible: aggregated.state === "success",
          skipped: false,
        };
      });
    },
  };
}

export function verifyLocalReviewCheckout({ repo, headSha, cwd = process.cwd(), exec = spawnSync } = {}) {
  const git = (args) => exec("git", args, { cwd, encoding: "utf8" });
  const head = git(["rev-parse", "HEAD"]);
  if (head?.error || head?.status) return { ok: false, reason: "checkout_unreadable" };
  const actual = String(head?.stdout ?? "").trim().toLowerCase();
  if (!headSha || actual !== String(headSha).toLowerCase()) return { ok: false, reason: "head_mismatch" };
  const status = git(["status", "--porcelain"]);
  if (status?.error || status?.status || String(status?.stdout ?? "").trim()) return { ok: false, reason: "dirty_tree" };
  const remote = git(["remote", "get-url", "origin"]);
  const url = String(remote?.stdout ?? "").trim().replace(/\.git$/i, "").replace(/\\/g, "/").toLowerCase();
  const slug = String(repo ?? "").trim().toLowerCase();
  const matches = Boolean(slug) && (url.endsWith(`/${slug}`) || url.endsWith(`:${slug}`));
  if (remote?.error || remote?.status || !matches) return { ok: false, reason: "repo_mismatch" };
  return { ok: true, cwd };
}

export function createLocalClaudeRunner({ commentOnPr = false, pluginDir = null, env = process.env, exec = spawnSync, cwd = process.cwd() } = {}) {
  return {
    async runReview({ repo, prNumber, headSha, timeoutMs }) {
      const checkout = verifyLocalReviewCheckout({ repo, headSha, cwd, exec });
      if (!checkout.ok) {
        return {
          exitCode: 1,
          rawJson: "",
          stdout: "",
          stderr: `Refusing local Claude review (${checkout.reason})`,
          transientError: false,
        };
      }
      const args = buildLocalClaudeArgs({ repo, prNumber, headSha, pluginDir, commentOnPr });
      const childEnv = { ...env };
      delete childEnv.ANTHROPIC_API_KEY;
      const verRes = exec("claude", ["--version"], {
        encoding: "utf8",
        timeout: Math.min(timeoutMs || 15_000, 15_000),
        env: childEnv,
      });
      if (verRes.error) {
        return {
          exitCode: 1,
          rawJson: "",
          stdout: verRes.stdout || "",
          stderr: `Failed to verify Claude Code CLI version: ${verRes.error.message}${process.platform === "win32" ? " (on Windows this needs claude.exe of the native build; the npm shim claude.cmd cannot take the review prompt)" : ""}`,
          transientError: false,
        };
      }
      const verText = `${verRes.stdout || ""}\n${verRes.stderr || ""}`.trim();
      const versionSupported = isSupportedLocalClaudeVersion(verText, MIN_LOCAL_CLAUDE_VERSION);
      if (versionSupported === false) {
        return {
          exitCode: 1,
          rawJson: "",
          stdout: verRes.stdout || "",
          stderr: `Claude Code CLI >= v${MIN_LOCAL_CLAUDE_VERSION} is required for --permission-prompts none (detected: ${verText || "unknown"})`,
          transientError: false,
        };
      }
      const res = exec("claude", args, {
        cwd: checkout.cwd,
        encoding: "utf8",
        timeout: timeoutMs,
        env: childEnv,
        maxBuffer: 16 << 20,
      });
      return {
        exitCode: res.status ?? 1,
        rawJson: res.stdout,
        stdout: res.stdout,
        stderr: res.stderr,
        transientError: Boolean(res.error && res.error.code === "ETIMEDOUT"),
      };
    },
  };
}

const CLI_SWITCHES = {
  "--wait": "wait",
  "--dry-run": "dryRun",
  "--defer-publish": "deferPublish",
  "--comment": "commentOnPr",
  "--recover-blocked": "recoverBlocked",
};
const CLI_VALUES = {
  "--mode": "mode",
  "--repo": "repo",
  "--pr": "prRaw",
  "--head-sha": "headSha",
  "--execution-file": "executionFile",
  "--forced-status": "forcedStatus",
  "--forced-reason": "forcedReason",
  "--plugin-dir": "pluginDir",
  "--bundle-dir": "bundleDir",
  "--download-outcome": "downloadOutcome",
  "--workflow-run-event": "workflowRunEvent",
  "--workflow-run-head-sha": "workflowRunHeadSha",
  "--workflow-run-head-branch": "workflowRunHeadBranch",
  "--default-branch": "defaultBranch",
  "--workflow-run-path": "workflowRunPath",
  "--workflow-run-workflow-id": "workflowRunWorkflowId",
  "--workflow-run-display-title": "workflowRunDisplayTitle",
  "--workflow-run-action": "workflowRunAction",
  "--workflow-run-pr-number": "workflowRunPrNumber",
  "--publish-lock-sha": "publishLockSha",
  "--sanitized-output": "sanitizedOutput",
};

function parseCliArgs(argv) {
  const opts = {
    wait: false,
    dryRun: false,
    deferPublish: false,
    commentOnPr: false,
    recoverBlocked: process.env.RECOVER_BLOCKED === "true" || process.env.FORCE_REEVALUATE === "true",
    mode: "evaluate-primary",
    bundleDir: process.env.BUNDLE_DIR || ".failover-bundle",
    downloadOutcome: process.env.BUNDLE_DOWNLOAD_OUTCOME || "success",
    workflowRunEvent: process.env.WORKFLOW_RUN_EVENT || "",
    workflowRunHeadSha: process.env.WORKFLOW_RUN_HEAD_SHA || "",
    workflowRunHeadBranch: process.env.WORKFLOW_RUN_HEAD_BRANCH || "",
    defaultBranch: process.env.DEFAULT_BRANCH || "",
    workflowRunPath: process.env.WORKFLOW_RUN_PATH || "",
    workflowRunWorkflowId: process.env.WORKFLOW_RUN_WORKFLOW_ID || "",
    workflowRunDisplayTitle: process.env.WORKFLOW_RUN_DISPLAY_TITLE || "",
    workflowRunAction: process.env.WORKFLOW_RUN_ACTION || "",
    workflowRunPrNumber: process.env.WORKFLOW_RUN_PR_NUMBER || "",
    publishLockSha: process.env.PUBLISH_LOCK_SHA || "",
    sanitizedOutput: "",
    maxPolls: process.env.FAILOVER_MAX_POLLS ? Number(process.env.FAILOVER_MAX_POLLS) : DEFAULT_CONFIG.maxPolls,
    pollIntervalMs: process.env.FAILOVER_POLL_INTERVAL_MS ? Number(process.env.FAILOVER_POLL_INTERVAL_MS) : DEFAULT_CONFIG.pollIntervalMs,
  };
  // A flag that is ignored changes what runs ("--dryrun" would review for real), so an unknown one stops here.
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (Object.hasOwn(CLI_SWITCHES, flag)) opts[CLI_SWITCHES[flag]] = true;
    else if (!Object.hasOwn(CLI_VALUES, flag)) throw new Error(`unknown option ${flag}`);
    else if (argv[i + 1] === undefined || Object.hasOwn(CLI_SWITCHES, argv[i + 1]) || Object.hasOwn(CLI_VALUES, argv[i + 1])) throw new Error(`${flag} needs a value`);
    else opts[CLI_VALUES[flag]] = argv[++i] || opts[CLI_VALUES[flag]]; // workflows pass empty text for what they do not know
  }
  return opts;
}

function writeGithubOutput(key, val) {
  if (!process.env.GITHUB_OUTPUT) return;
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${val}\n`);
}

const VALID_CLI_MODES = new Set(["evaluate-primary", "run-local", "finalize-fallback", "publish-workflow-run", "recompute-former-head"]);
const REPO_SLUG_RE = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;
const CANONICAL_PR_RE = /^[1-9][0-9]*$/;
const HEX40_SHA_RE = /^[0-9a-f]{40}$/i;

function readFailoverBundle(bundleDir) {
  const metaPath = path.join(bundleDir, "meta.json");
  const execPath = path.join(bundleDir, "execution.json");
  let meta = null;
  if (fs.existsSync(metaPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      if (parsed && typeof parsed === "object") meta = parsed;
    } catch {
      meta = null;
    }
  }
  const executionExists = fs.existsSync(execPath);
  return { meta, execPath, executionExists };
}

async function runPublishWorkflowRun({ repo, token, opts, trustedPublishers }) {
  const api = createGitHubApiAdapter({ repo, token: token || "dry-run", dryRun: opts.dryRun });
  const { meta, execPath, executionExists } = readFailoverBundle(opts.bundleDir);
  let upstreamTrusted = false;
  try {
    const workflow = await api.getActionsWorkflow("review-failover.yml");
    upstreamTrusted = isTrustedFailoverWorkflow(opts.workflowRunPath, opts.workflowRunWorkflowId, workflow);
  } catch (err) {
    logStructured("upstream_workflow_untrusted", { error: err?.message || "lookup_failed" });
  }
  const bundleDownloaded = opts.downloadOutcome === "success" && Boolean(meta);
  const trustedBundle = upstreamTrusted && bundleDownloaded;
  const runEvent = String(opts.workflowRunEvent || "").trim();
  const publishLockMatchesEvaluatedSha = (evaluatedSha) => {
    const lockSha = String(opts.publishLockSha || "").trim();
    if (!HEX40_SHA_RE.test(lockSha) || lockSha.toLowerCase() !== String(evaluatedSha || "").toLowerCase()) {
      console.error("publication refused: resolved lock SHA differs from the evaluated SHA");
      logStructured("publish_lock_sha_mismatch", { evaluatedSha: String(evaluatedSha || ""), lockSha });
      return false;
    }
    return true;
  };

  const targets = [];
  let sharedPool = [];
  if (runEvent === "workflow_dispatch") {
    if (String(opts.workflowRunAction || "").trim() === "requested") return;
    if (!opts.defaultBranch || opts.workflowRunHeadBranch !== opts.defaultBranch) {
      console.error("Refusing workflow_dispatch publication: upstream run did not execute on repository default branch");
      process.exit(1);
    }
    if (!upstreamTrusted) {
      console.error("workflow_dispatch target resolution failed: upstream workflow is not the trusted review-failover.yml");
      logStructured("dispatch_target_resolution_failed", { reason: "untrusted_upstream_workflow" });
      process.exit(1);
    }
    const dispatchPr = parseTrustedDispatchPrNumber(opts.workflowRunDisplayTitle);
    if (!dispatchPr) {
      console.error("workflow_dispatch target resolution failed: run title is not dispatch-pr:<number>");
      logStructured("dispatch_target_resolution_failed", { reason: "unresolved_dispatch_title" });
      process.exit(1);
    }
    let dispatchPull;
    try {
      dispatchPull = await api.getPullRequest(Number(dispatchPr));
    } catch (err) {
      console.error("workflow_dispatch target resolution failed: eligible pull request could not be read");
      logStructured("dispatch_target_resolution_failed", { reason: "pr_lookup_failed", prNumber: dispatchPr, error: err?.message || "lookup_failed" });
      process.exit(1);
    }
    const liveSha = String(dispatchPull?.head?.sha ?? "");
    const headRepoId = dispatchPull?.head?.repo?.id;
    const baseRepoId = dispatchPull?.base?.repo?.id;
    if (headRepoId && baseRepoId && headRepoId !== baseRepoId) {
      console.error("workflow_dispatch target resolution failed: pull request is a fork");
      logStructured("dispatch_target_resolution_failed", { reason: "ineligible_pull_request", prNumber: dispatchPr });
      process.exit(1);
    }
    const evaluatedSha = trustedBundle && HEX40_SHA_RE.test(String(meta?.head_sha ?? "")) ? String(meta.head_sha) : "";
    if (!HEX40_SHA_RE.test(evaluatedSha)) {
      console.error("workflow_dispatch publication failed: evaluated head SHA is unavailable; not publishing a terminal verdict");
      logStructured("dispatch_evaluated_sha_unknown", { prNumber: dispatchPr });
      process.exit(1);
    }
    if (evaluatedSha.toLowerCase() !== liveSha.toLowerCase()) {
      console.error("workflow_dispatch publication skipped: evaluated SHA does not match the live head; not publishing a terminal verdict");
      logStructured("dispatch_head_moved", { prNumber: dispatchPr, evaluatedSha, liveSha });
      return;
    }
    if (!publishLockMatchesEvaluatedSha(evaluatedSha)) return;
    targets.push({ prNumber: Number(dispatchPr), headSha: evaluatedSha, recoverBlocked: true });
  } else if (runEvent === "pull_request") {
    const runSha = String(opts.workflowRunHeadSha || "").trim();
    if (!HEX40_SHA_RE.test(runSha)) {
      console.error("publish-workflow-run for pull_request requires valid 40-hex --workflow-run-head-sha");
      process.exit(2);
    }
    if (!publishLockMatchesEvaluatedSha(runSha)) return;
    const openPrs = await api.listOpenPullRequests();
    sharedPool = openPrs;
    const matching = openPrs.filter(
      (p) => p?.head?.sha === runSha && p?.head?.repo?.id && p?.base?.repo?.id && p.head.repo.id === p.base.repo.id,
    );
    if (matching.length === 0) {
      logStructured("workflow_run_no_matching_open_pr", { headSha: runSha });
      return;
    }
    for (const pr of matching) {
      targets.push({ prNumber: pr.number, headSha: runSha, recoverBlocked: false });
    }
  } else {
    console.error(`Unsupported workflow_run event for publish-workflow-run: ${runEvent || "(empty)"}`);
    process.exit(2);
  }

  if (runEvent === "workflow_dispatch") {
    try {
      sharedPool = await api.listOpenPullRequests();
    } catch {
      sharedPool = [];
    }
  }
  if (String(opts.workflowRunAction || "").trim() === "requested") {
    if (runEvent !== "pull_request") return;
    for (const target of targets) {
      const snapshot = await api.getPrSnapshot(target.prNumber, target.headSha);
      if (snapshot.pullRequest.headSha !== target.headSha) continue;
      if (
        snapshot.pullRequest.headRepoId &&
        snapshot.pullRequest.baseRepoId &&
        snapshot.pullRequest.headRepoId !== snapshot.pullRequest.baseRepoId
      ) {
        continue;
      }
      if (snapshot.pullRequest.draft) {
        await api.publishResult({
          prNum: target.prNumber,
          headSha: target.headSha,
          status: REVIEW_STATUS.INELIGIBLE,
          provider: "none",
          reason: "Draft PR excluded; shared status recomputed from remaining open non-draft PRs",
          findings: [],
          gate: computeMergeGateVerdict(REVIEW_STATUS.INELIGIBLE, []),
          recomputeWithoutSelf: true,
        });
        continue;
      }
      await api.publishResult({
        prNum: target.prNumber,
        headSha: target.headSha,
        status: REVIEW_STATUS.PENDING,
        provider: "none",
        reason: "Eligible pull request has no passing review on this SHA",
        findings: [],
        gate: computeMergeGateVerdict(REVIEW_STATUS.PENDING, []),
        downgradeUntilPassed: true,
      });
    }
    return;
  }

  let anyGateBlocked = false;
  for (const target of targets) {
    let snapshot = await api.getPrSnapshot(target.prNumber, target.headSha);
    if (
      snapshot.pullRequest.headRepoId &&
      snapshot.pullRequest.baseRepoId &&
      snapshot.pullRequest.headRepoId !== snapshot.pullRequest.baseRepoId
    ) {
      logStructured("workflow_run_fork_pr_skipped", { prNumber: target.prNumber, headSha: target.headSha });
      continue;
    }
    if (snapshot.pullRequest.headSha !== target.headSha) {
      logStructured("stale_head_during_workflow_run", { prNumber: target.prNumber, expectedHeadSha: target.headSha, liveHeadSha: snapshot.pullRequest.headSha });
      continue;
    }

    if (snapshot.pullRequest.draft) {
      await api.publishResult({
        prNum: target.prNumber,
        headSha: target.headSha,
        status: REVIEW_STATUS.INELIGIBLE,
        provider: "none",
        reason: "Draft PR excluded; shared status recomputed from remaining open non-draft PRs",
        findings: [],
        gate: computeMergeGateVerdict(REVIEW_STATUS.INELIGIBLE, []),
        recomputeWithoutSelf: true,
      });
      continue;
    }

    await api.publishResult({
      prNum: target.prNumber,
      headSha: target.headSha,
      status: REVIEW_STATUS.PENDING,
      provider: "none",
      reason: "Eligible pull request has no passing review on this SHA",
      findings: [],
      gate: computeMergeGateVerdict(REVIEW_STATUS.PENDING, []),
      downgradeUntilPassed: true,
    });

    const sharedHead = headShaIsShared(sharedPool, target.headSha);
    const filePage = runEvent === "pull_request" ? await api.getPullRequestFiles(target.prNumber) : { files: [], complete: true };
    const prModifiedFailover = pullRequestModifiedFailover(filePage.files, filePage.complete);

    let prior = parseFailoverStateMarker(snapshot.comments, { trustedPublishers });
    let evalRes = evaluateFailover({
      snapshot,
      priorState: prior,
      options: { expectedHeadSha: target.headSha, recoverBlocked: target.recoverBlocked, sharedHead },
    });

    // If upstream did not legitimately finalize fallback (or PR modified failover files), enforce default-branch bounded wait.
    const bundleForTarget = trustedBundle && bundleMatchesPublishTarget(meta, target);
    const canReuseFallbackTiming = Boolean(bundleForTarget && meta?.needs_fallback === true && !prModifiedFailover);
    if (evalRes.action === "WAIT_PRIMARY" && !canReuseFallbackTiming) {
      let polls = 0;
      const maxPolls = Number.isFinite(opts.maxPolls) && opts.maxPolls >= 0 ? opts.maxPolls : DEFAULT_CONFIG.maxPolls;
      const pollIntervalMs = Number.isFinite(opts.pollIntervalMs) && opts.pollIntervalMs >= 0 ? opts.pollIntervalMs : DEFAULT_CONFIG.pollIntervalMs;
      while (evalRes.action === "WAIT_PRIMARY" && polls < maxPolls) {
        polls++;
        await new Promise((r) => setTimeout(r, pollIntervalMs));
        snapshot = await api.getPrSnapshot(target.prNumber, target.headSha);
        prior = parseFailoverStateMarker(snapshot.comments, { trustedPublishers });
        evalRes = evaluateFailover({
          snapshot,
          priorState: prior,
          options: { expectedHeadSha: target.headSha, recoverBlocked: target.recoverBlocked, sharedHead },
        });
      }
    }
    if (evalRes.action === "WAIT_PRIMARY") {
      evalRes = evaluateFailover({
        snapshot,
        priorState: prior,
        options: {
          expectedHeadSha: target.headSha,
          recoverBlocked: target.recoverBlocked,
          sharedHead,
          nowMs: Date.now() + DEFAULT_CONFIG.completionTimeoutMs,
          pollExhausted: true,
        },
      });
    }

    if (snapshot.pullRequest.draft) {
      await api.publishResult({
        prNum: target.prNumber,
        headSha: target.headSha,
        status: REVIEW_STATUS.INELIGIBLE,
        provider: "none",
        reason: "Draft PR excluded; shared status recomputed from remaining open non-draft PRs",
        findings: [],
        gate: computeMergeGateVerdict(REVIEW_STATUS.INELIGIBLE, []),
        recomputeWithoutSelf: true,
      });
      continue;
    }

    if (evalRes.status === REVIEW_STATUS.INELIGIBLE || evalRes.status === REVIEW_STATUS.STALE_HEAD) {
      continue;
    }

    if (evalRes.duplicateEvent) {
      const gate = computeMergeGateVerdict(evalRes.status, []);
      const expectedState = evalRes.status === REVIEW_STATUS.PENDING ? "pending" : gate.mergeEligible ? "success" : "failure";
      const latestOwnedStatus = latestByTime(
        (snapshot.statuses ?? []).filter((s) => s.context === FAILOVER_CHECK_NAME),
        "updated_at",
      );
      if (!ownedCommitStatusMatches(latestOwnedStatus, expectedState)) {
        const published = await api.publishResult({
          prNum: target.prNumber,
          headSha: target.headSha,
          status: evalRes.status,
          provider: evaluationProvider(evalRes),
          reason: evalRes.preservedState?.reason ?? "Reconciled missing commit status for preserved verdict",
          findings: [],
          gate,
          statusOnly: true,
        });
        const eligible = published && typeof published.mergeEligible === "boolean" ? published.mergeEligible : gate.mergeEligible;
        if (!eligible && evalRes.status !== REVIEW_STATUS.PENDING) anyGateBlocked = true;
      } else if (!gate.mergeEligible && evalRes.status !== REVIEW_STATUS.PENDING) anyGateBlocked = true;
      continue;
    }

    if (!evalRes.shouldInvokeClaude) {
      const gate = computeMergeGateVerdict(evalRes.status, evalRes.findings);
      const published = await api.publishResult({
        prNum: target.prNumber,
        headSha: target.headSha,
        status: evalRes.status,
        provider: "coderabbit",
        reason: evalRes.primary.reason,
        findings: evalRes.findings,
        gate,
      });
      const eligible = published && typeof published.mergeEligible === "boolean" ? published.mergeEligible : gate.mergeEligible;
      if (!eligible && evalRes.status !== REVIEW_STATUS.PENDING) anyGateBlocked = true;
      continue;
    }

    const triggeringPrNumber = runEvent === "workflow_dispatch" ? String(target.prNumber) : String(opts.workflowRunPrNumber || "");
    const metaMatchesTarget = bundleMatchesPublishTarget(meta, target);
    const missingBundleForTrigger =
      !bundleDownloaded &&
      (triggeringPrNumber === String(target.prNumber) || (targets.length === 1 && triggeringPrNumber === ""));
    if (!metaMatchesTarget && !missingBundleForTrigger && !prModifiedFailover) {
      logStructured("sibling_fallback_skipped", { prNumber: target.prNumber, headSha: target.headSha });
      continue;
    }

    let outcome;
    if (prModifiedFailover) {
      outcome = {
        ok: false,
        status: REVIEW_STATUS.BLOCKED,
        reason: "failover_workflow_modified_by_pr",
        detail: "PR modifies review-failover workflow or orchestrator; untrusted PR-branch fallback artifact rejected",
        findings: [],
      };
    } else if (!upstreamTrusted) {
      outcome = {
        ok: false,
        status: REVIEW_STATUS.BLOCKED,
        reason: "untrusted_upstream_workflow",
        detail: "Upstream workflow is not the trusted review-failover.yml",
        findings: [],
      };
    } else if (!bundleDownloaded) {
      outcome = {
        ok: false,
        status: REVIEW_STATUS.BLOCKED,
        reason: "claude_artifact_transfer_failed",
        detail: "Failover execution bundle could not be downloaded from upstream workflow run",
        findings: [],
      };
    } else if (!bundleMatchesPublishTarget(meta, target)) {
      if (String(meta?.pr_number ?? "") !== String(target.prNumber)) {
        logStructured("workflow_run_bundle_pr_mismatch", { prNumber: target.prNumber, bundlePr: meta?.pr_number, headSha: target.headSha });
        continue;
      }
      outcome = {
        ok: false,
        status: REVIEW_STATUS.BLOCKED,
        reason: "failover_bundle_target_mismatch",
        detail: "Failover bundle does not match this pull request and head SHA",
        findings: [],
      };
    } else if (meta.has_oauth !== true) {
      outcome = {
        ok: false,
        status: REVIEW_STATUS.BLOCKED,
        reason: "claude_auth_unavailable",
        detail: "Claude authentication unavailable (CLAUDE_CODE_OAUTH_TOKEN missing)",
        findings: [],
      };
    } else if (!executionExists) {
      outcome = {
        ok: false,
        status: REVIEW_STATUS.BLOCKED,
        reason: "claude_artifact_transfer_failed",
        detail: "Claude left no review output; the claude_fallback job of the AI Review Failover run shows which step failed",
        findings: [],
      };
    } else {
      const rawJson = fs.readFileSync(execPath, "utf8");
      outcome = detectClaudeOutcome({ exitCode: Number(meta.claude_exit_code ?? 1), rawJson }, target.headSha, snapshot);
    }

    const gate = computeMergeGateVerdict(outcome.status, outcome.findings);
    const published = await api.publishResult({
      prNum: target.prNumber,
      headSha: target.headSha,
      status: outcome.status,
      provider: outcome.ok ? `claude-code (${OFFICIAL_PLUGIN_ID})` : "none",
      reason: outcome.detail,
      findings: outcome.findings,
      gate,
    });
    const eligible = published && typeof published.mergeEligible === "boolean" ? published.mergeEligible : gate.mergeEligible;
    writeGithubOutput("review_status", outcome.status);
    writeGithubOutput("merge_eligible", String(eligible));
    if (!eligible) anyGateBlocked = true;
  }

  if (runEvent === "pull_request" && trustedBundle && meta) {
    const previousHeadSha = String(meta.previous_head_sha || "").trim().toLowerCase();
    const currentHeadSha = String(meta.head_sha || "").trim().toLowerCase();
    const ownerNumber = String(meta.pr_number ?? "");
    if (
      HEX40_SHA_RE.test(previousHeadSha) &&
      !/^0{40}$/.test(previousHeadSha) &&
      previousHeadSha !== currentHeadSha &&
      targets.some((target) => String(target.prNumber) === ownerNumber)
    ) {
      try {
        const filePage = await api.getPullRequestFiles(Number(ownerNumber));
        if (!pullRequestModifiedFailover(filePage.files, filePage.complete)) {
          writeGithubOutput("former_head_sha", previousHeadSha);
          writeGithubOutput("former_pr_number", ownerNumber);
        }
      } catch (err) {
        logStructured("previous_head_untrusted", { error: err?.message || "files_unreadable" });
      }
    }
  }

  if (anyGateBlocked) process.exit(1);
}

async function runRecomputeFormerHead({ repo, prNumber, token, opts }) {
  const headSha = String(opts.headSha || "").trim().toLowerCase();
  const lockSha = String(opts.publishLockSha || "").trim().toLowerCase();
  if (!HEX40_SHA_RE.test(headSha) || headSha !== lockSha) {
    console.error("recompute-former-head refused: --head-sha must match --publish-lock-sha");
    process.exit(2);
  }
  const api = createGitHubApiAdapter({ repo, prNumber, headSha, token: token || "dry-run", dryRun: opts.dryRun });
  if (opts.dryRun) return;
  try {
    const filePage = await api.getPullRequestFiles(prNumber);
    if (pullRequestModifiedFailover(filePage.files, filePage.complete)) {
      logStructured("previous_head_untrusted", { prNumber, headSha });
      return;
    }
  } catch (err) {
    logStructured("previous_head_untrusted", { error: err?.message || "files_unreadable" });
    return;
  }
  await api.recomputeHeadFromEligiblePrs(headSha);
}

async function main() {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`review-failover: ${err.message}; nothing was run`);
    process.exit(2);
  }
  if (opts.mode === "sanitize-execution") {
    if (!opts.executionFile || !fs.existsSync(opts.executionFile)) {
      console.error("sanitize-execution requires an existing --execution-file");
      process.exit(2);
    }
    const sanitized = sanitizeClaudeExecutionPayload(fs.readFileSync(opts.executionFile, "utf8"));
    fs.writeFileSync(opts.sanitizedOutput || opts.executionFile, sanitized);
    return;
  }
  const repo = opts.repo || process.env.GITHUB_REPOSITORY;
  const rawPrStr = String(opts.prRaw ?? process.env.PR_NUMBER ?? "").trim();
  const prNumber = CANONICAL_PR_RE.test(rawPrStr) ? Number(rawPrStr) : NaN;
  const headSha = opts.headSha || process.env.HEAD_SHA;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

  const needsPrNumber = opts.mode !== "publish-workflow-run";
  if (
    !VALID_CLI_MODES.has(opts.mode) ||
    !REPO_SLUG_RE.test(String(repo ?? "")) ||
    String(repo).split("/").some((seg) => seg === "." || seg === "..") ||
    (needsPrNumber && (!Number.isInteger(prNumber) || prNumber <= 0)) ||
    (headSha && !HEX40_SHA_RE.test(headSha)) ||
    (!token && !opts.dryRun)
  ) {
    console.error("usage: review-failover.mjs --repo <owner/repo> --pr <number> [--head-sha <40-hex-sha>] [--mode evaluate-primary|run-local|finalize-fallback|publish-workflow-run|recompute-former-head] | --mode sanitize-execution --execution-file <file> [--sanitized-output <file>]");
    process.exit(2);
  }
  if (opts.mode === "run-local" && opts.dryRun && opts.commentOnPr) {
    console.error("Refusing --dry-run with --comment: plugin --comment posts directly to GitHub PRs");
    process.exit(2);
  }

  if (opts.mode === "recompute-former-head") {
    await runRecomputeFormerHead({ repo, prNumber, token, opts });
    return;
  }

  if (opts.mode === "publish-workflow-run") {
    const trustedApi = createGitHubApiAdapter({ repo, token: token || "dry-run", dryRun: opts.dryRun });
    const trustedPublishers = opts.dryRun ? [] : await trustedApi.getTrustedPublishers();
    await runPublishWorkflowRun({ repo, token, opts, trustedPublishers });
    return;
  }

  const github = createGitHubApiAdapter({ repo, prNumber, headSha, token: token || "dry-run", dryRun: opts.dryRun });
  const trustedPublishers = opts.dryRun ? [] : await github.getTrustedPublishers();

  if (opts.mode === "evaluate-primary") {
    let snapshot = await github.getPrSnapshot();
    let sharedHead = false;
    try {
      sharedHead = headShaIsShared(await github.listOpenPullRequests(), headSha || snapshot.pullRequest.headSha);
    } catch {
      sharedHead = true;
    }
    let prior = parseFailoverStateMarker(snapshot.comments, { trustedPublishers });
    let evalRes = evaluateFailover({
      snapshot,
      priorState: prior,
      options: { expectedHeadSha: headSha, recoverBlocked: opts.recoverBlocked, sharedHead },
    });
    let polls = 0;
    while (evalRes.action === "WAIT_PRIMARY" && opts.wait && polls < DEFAULT_CONFIG.maxPolls) {
      polls++;
      await new Promise((r) => setTimeout(r, DEFAULT_CONFIG.pollIntervalMs));
      snapshot = await github.getPrSnapshot();
      prior = parseFailoverStateMarker(snapshot.comments, { trustedPublishers });
      evalRes = evaluateFailover({
        snapshot,
        priorState: prior,
        options: { expectedHeadSha: headSha, recoverBlocked: opts.recoverBlocked, sharedHead },
      });
    }
    if (evalRes.action === "WAIT_PRIMARY" && opts.wait) {
      evalRes = evaluateFailover({
        snapshot,
        priorState: prior,
        options: { expectedHeadSha: headSha, recoverBlocked: opts.recoverBlocked, sharedHead, nowMs: Date.now() + DEFAULT_CONFIG.completionTimeoutMs, pollExhausted: true },
      });
    }
    const shouldPublish =
      evalRes.status !== REVIEW_STATUS.INELIGIBLE &&
      evalRes.status !== REVIEW_STATUS.STALE_HEAD &&
      (!evalRes.shouldInvokeClaude || evalRes.duplicateEvent);
    writeGithubOutput("needs_fallback", String(evalRes.shouldInvokeClaude));
    writeGithubOutput("primary_state", evalRes.primary.state);
    writeGithubOutput("review_status", evalRes.status);
    writeGithubOutput("duplicate_event", String(evalRes.duplicateEvent));
    writeGithubOutput("should_publish", String(shouldPublish));
    if (opts.deferPublish) {
      return;
    }
    if (evalRes.duplicateEvent && evalRes.status !== REVIEW_STATUS.INELIGIBLE && evalRes.status !== REVIEW_STATUS.STALE_HEAD) {
      const gate = computeMergeGateVerdict(evalRes.status, []);
      const expectedState = evalRes.status === REVIEW_STATUS.PENDING ? "pending" : gate.mergeEligible ? "success" : "failure";
      const latestOwnedStatus = latestByTime(
        (snapshot.statuses ?? []).filter((s) => s.context === FAILOVER_CHECK_NAME),
        "updated_at",
      );
      const hasOwnedStatus = ownedCommitStatusMatches(latestOwnedStatus, expectedState);
      if (!hasOwnedStatus) {
        const published = await github.publishResult({
          headSha: evalRes.primary.headSha,
          status: evalRes.status,
          provider: evaluationProvider(evalRes),
          reason: evalRes.preservedState?.reason ?? "Reconciled missing commit status for preserved verdict",
          findings: [],
          gate,
          statusOnly: true,
        });
        const eligible = published && typeof published.mergeEligible === "boolean" ? published.mergeEligible : gate.mergeEligible;
        if (!eligible && evalRes.status !== REVIEW_STATUS.PENDING) process.exit(1);
      } else if (!gate.mergeEligible && evalRes.status !== REVIEW_STATUS.PENDING) process.exit(1);
    } else if (!opts.deferPublish && evalRes.shouldInvokeClaude && !evalRes.duplicateEvent) {
      // No fallback can run in this context (e.g. final publish step): fail closed instead of exiting without a status.
      logStructured("primary_became_unavailable_before_publish", { headSha: evalRes.primary.headSha, reason: evalRes.primary.reason });
      const gate = computeMergeGateVerdict(REVIEW_STATUS.BLOCKED, []);
      await github.publishResult({
        headSha: evalRes.primary.headSha,
        status: REVIEW_STATUS.BLOCKED,
        provider: "coderabbit",
        reason: "CodeRabbit became unavailable before publish; re-run evaluation to recover",
        findings: [],
        gate,
      });
      process.exit(1);
    } else if (!evalRes.shouldInvokeClaude && !evalRes.duplicateEvent && evalRes.status !== REVIEW_STATUS.INELIGIBLE && evalRes.status !== REVIEW_STATUS.STALE_HEAD) {
      const gate = computeMergeGateVerdict(evalRes.status, evalRes.findings);
      await github.publishResult({
        headSha: evalRes.primary.headSha,
        status: evalRes.status,
        provider: "coderabbit",
        reason: evalRes.primary.reason,
        findings: evalRes.findings,
        gate,
      });
      if (!gate.mergeEligible && evalRes.status !== REVIEW_STATUS.PENDING) process.exit(1);
    }
    return;
  }

  if (opts.mode === "finalize-fallback") {
    if (opts.executionFile && !headSha) {
      console.error("finalize-fallback with --execution-file requires --head-sha or HEAD_SHA");
      process.exit(2);
    }
    const snapshot = await github.getPrSnapshot();
    const sha = headSha || snapshot.pullRequest.headSha;
    if (headSha && snapshot.pullRequest.headSha && snapshot.pullRequest.headSha !== headSha) {
      logStructured("stale_head_during_fallback", { expectedHeadSha: headSha, liveHeadSha: snapshot.pullRequest.headSha });
      writeGithubOutput("review_status", REVIEW_STATUS.STALE_HEAD);
      writeGithubOutput("merge_eligible", "false");
      process.exit(1);
    }
    // CodeRabbit may have completed after the evaluator timed out: a completed primary always wins over fallback.
    let sharedHead = false;
    try {
      sharedHead = headShaIsShared(await github.listOpenPullRequests(), sha);
    } catch {
      sharedHead = true;
    }
    const freshPrimary = evaluateFailover({ snapshot, options: { expectedHeadSha: sha, sharedHead } });
    if (freshPrimary.action === "COMPLETE_PRIMARY") {
      const gate = computeMergeGateVerdict(freshPrimary.status, freshPrimary.findings);
      const published = await github.publishResult({
        headSha: sha,
        status: freshPrimary.status,
        provider: "coderabbit",
        reason: freshPrimary.primary.reason,
        findings: freshPrimary.findings,
        gate,
      });
      const aggregateMergeEligible = published ? Boolean(published.mergeEligible) : gate.mergeEligible;
      writeGithubOutput("review_status", freshPrimary.status);
      writeGithubOutput("merge_eligible", String(aggregateMergeEligible));
      if (!aggregateMergeEligible) process.exit(1);
      return;
    }
    let outcome;
    if (opts.forcedStatus === "blocked") {
      outcome = { ok: false, status: REVIEW_STATUS.BLOCKED, reason: opts.forcedReason || "claude_auth_unavailable", detail: opts.forcedReason || "Claude authentication unavailable", findings: [] };
    } else if (!opts.executionFile || !fs.existsSync(opts.executionFile)) {
      outcome = { ok: false, status: REVIEW_STATUS.BLOCKED, reason: "claude_invalid_review_output", detail: "Claude execution output file missing", findings: [] };
    } else {
      const rawJson = fs.readFileSync(opts.executionFile, "utf8");
      outcome = detectClaudeOutcome({ exitCode: Number(process.env.CLAUDE_EXIT_CODE || NaN), rawJson }, sha, snapshot); // an unknown exit code is no success
    }
    const gate = computeMergeGateVerdict(outcome.status, outcome.findings);
    const published = await github.publishResult({
      headSha: sha,
      status: outcome.status,
      provider: outcome.ok ? `claude-code (${OFFICIAL_PLUGIN_ID})` : "none",
      reason: outcome.detail,
      findings: outcome.findings,
      gate,
    });
    const aggregateMergeEligible = published ? Boolean(published.mergeEligible) : gate.mergeEligible;
    writeGithubOutput("review_status", outcome.status);
    writeGithubOutput("merge_eligible", String(aggregateMergeEligible));
    if (!aggregateMergeEligible) process.exit(1);
    return;
  }

  if (opts.mode === "run-local") {
    const localSession = fs.existsSync(path.join(process.env.USERPROFILE || process.env.HOME || "", ".claude", ".credentials.json"));
    const result = await orchestrateReview(
      {
        github,
        claudeRunner: createLocalClaudeRunner({ commentOnPr: opts.commentOnPr && !opts.dryRun, pluginDir: opts.pluginDir }),
      },
      { wait: opts.wait, expectedHeadSha: headSha, hasLocalSession: localSession, recoverBlocked: opts.recoverBlocked, trustedPublishers },
    );
    const mergeEligible = typeof result.mergeEligible === "boolean" ? result.mergeEligible : result.gate.mergeEligible;
    logStructured("run_local_complete", { status: result.status, mergeEligible, headSha: result.headSha });
    if (!mergeEligible) process.exit(1);
    return;
  }

  console.error(`Unknown mode: ${opts.mode}`);
  process.exit(2);
}

function evaluationProvider(evalRes) {
  return evalRes.preservedState?.provider ?? "cached";
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    logStructured("fatal_error", { error: err?.message || String(err) });
    process.exit(1);
  });
}
