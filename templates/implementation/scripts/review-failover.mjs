#!/usr/bin/env node
/**
 * Autonomous AI PR Review Failover Orchestrator (zero dependencies).
 *
 * Provider priority:
 *   1. CodeRabbit — primary independent PR reviewer.
 *   2. Claude Code CLI + Official Anthropic Code Review Plugin (`code-review@claude-plugins-official`) — automatic secondary reviewer.
 *
 * Designed per Software Factory judgment `07-judgment/review-failover.md`:
 *   - Distinguishes pending / ineligible / completed / rate-limited / failed / timed-out primary states.
 *   - Never retries after an explicit CodeRabbit rate limit or Claude usage exhaustion.
 *   - Binds every verdict and finding to the exact PR head SHA; new commits invalidate prior reviews.
 *   - Idempotent across duplicate GitHub webhook/workflow deliveries via SHA-keyed markers & checks.
 *   - Fails closed: unavailable providers or invalid review outputs yield BLOCKED (never false success).
 *   - Enforces read-only reviewer posture: never edits source, commits, pushes, or merges.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const OFFICIAL_PLUGIN_ID = "code-review@claude-plugins-official";
export const OFFICIAL_PLUGIN_COMMAND = "/code-review:code-review";
export const FAILOVER_CHECK_NAME = "AI Review Failover";
export const STATE_MARKER_PREFIX = "<!-- ai-review-failover:v1 ";
export const STATE_MARKER_SUFFIX = " -->";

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
  "Bash(gh pr diff *)",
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
  blockSeverities: ["critical", "high", "medium"],
});

const SECRET_PATTERNS = [
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{12,}/g,
  /\bgithub_pat_[A-Za-z0-9_]{16,}/g,
  /\bsk-ant-[A-Za-z0-9_-]{12,}/g,
  /\bsk-[A-Za-z0-9]{16,}/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}/g,
  /(Authorization\s*:\s*Bearer\s+)[^\s"']+/gi,
  /(CLAUDE_CODE_OAUTH_TOKEN|ANTHROPIC_API_KEY|GITHUB_TOKEN|GH_TOKEN)=[^\s"']+/gi,
];

export function redactSecrets(input) {
  let out = String(input ?? "");
  for (const re of SECRET_PATTERNS) {
    out = out.replace(re, (_, prefix) => (prefix ? `${prefix}[REDACTED]` : "[REDACTED]"));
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

const isCodeRabbitActor = (login) => /^coderabbit(?:ai)?(?:\[bot\])?$/i.test(String(login ?? "").trim());
const isCodeRabbitCheckName = (name) => /^coderabbit$/i.test(String(name ?? "").trim());

const RATE_LIMIT_RE = /\b(rate[ -]?limit(?:ed)?|review limit reached|exceeded (?:the )?(?:hourly|review) limit|allowance(?: is)? exhausted|usage limit)\b/i;
const PROVIDER_FAIL_RE = /\b(review failed|summary could not be published|review state could not be read|internal error occurred during review|failed to post review comments|github review submission failed|github rate limit blocked review|github unavailable during review post|review not published)\b/i;
const SKIPPED_RE = /\b(review skipped|review paused|too many files to review|incremental review skipped)\b/i;
const NO_FILES_RE = /\b(no files to review|no reviewable changes|pull request review passed)\b/i;
const COMPLETED_RE = /\b(finished|review completed|review approved|prior review carried forward)\b/i;
const PENDING_RE = /\b(review queued|review in progress)\b/i;
const CANCELLED_RE = /\b(review cancelled|review publication stopped)\b/i;

function tsMs(iso) {
  const t = Date.parse(String(iso ?? ""));
  return Number.isFinite(t) ? t : 0;
}

function latestByTime(items, field = "updated_at") {
  if (!Array.isArray(items) || items.length === 0) return null;
  return [...items].sort((a, b) => (tsMs(b[field]) || tsMs(b.created_at) || Number(b.id || 0)) - (tsMs(a[field]) || tsMs(a.created_at) || Number(a.id || 0)))[0];
}

/**
 * Inspect GitHub PR + commit signals strictly bound to expectedHeadSha.
 * Never trusts check conclusion "success"/"neutral" alone without inspecting
 * check output title/summary, commit status description, and CodeRabbit PR comments.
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
    (c) => (!c.head_sha || c.head_sha === expectedSha) && (isCodeRabbitCheckName(c.name) || isCodeRabbitActor(c.app?.slug)),
  );
  const statuses = (snapshot.statuses ?? []).filter((s) => (!s.sha || s.sha === expectedSha) && isCodeRabbitCheckName(s.context));

  const headCommitMs = tsMs(pr.headCommittedAt || pr.pushedAt || pr.updatedAt);
  const shortSha = expectedSha.slice(0, 7);
  const botComments = (snapshot.comments ?? []).filter((c) => {
    if (!isCodeRabbitActor(c.user?.login ?? c.author?.login)) return false;
    const body = String(c.body ?? "");
    if (body.includes(expectedSha) || (shortSha && body.includes(shortSha))) return true;
    const cTime = tsMs(c.created_at ?? c.createdAt);
    if (!headCommitMs || !cTime) return true;
    return cTime >= headCommitMs - 5_000;
  });
  const botReviews = (snapshot.reviews ?? []).filter(
    (r) => isCodeRabbitActor(r.user?.login ?? r.author?.login) && (!r.commit_id || r.commit_id === expectedSha),
  );

  const check = latestByTime(checkRuns, "completed_at") || latestByTime(checkRuns, "started_at");
  const status = latestByTime(statuses, "updated_at");
  const latestComment = latestByTime(botComments, "created_at");

  const commentText = botComments.map((c) => c.body ?? "").join("\n");
  const checkText = [check?.output?.title, check?.output?.summary, check?.output?.text].filter(Boolean).join("\n");
  const statusText = [status?.description, status?.state].filter(Boolean).join("\n");

  // 1. Explicit rate-limit detection always wins — even if GitHub shows check "neutral" or "success".
  if (RATE_LIMIT_RE.test(checkText) || RATE_LIMIT_RE.test(statusText) || RATE_LIMIT_RE.test(commentText)) {
    return {
      state: CODERABBIT_STATES.RATE_LIMITED,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: true,
      retryPrimary: false,
      reason: "CodeRabbit reported an explicit rate limit",
      evidence: (check?.output?.title || status?.description || latestComment?.body || "rate limit").slice(0, 200),
    };
  }

  // 2. Active pending check or commit status — check for completion timeout.
  const isCheckPending = check && check.status !== "completed";
  const isStatusPending = !check && status && status.state === "pending";
  if (isCheckPending || isStatusPending) {
    const startedMs = tsMs(check?.started_at || status?.created_at || headCommitMs) || nowMs;
    const elapsedMs = Math.max(0, nowMs - startedMs);
    if (elapsedMs >= cfg.completionTimeoutMs) {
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
  if (
    PROVIDER_FAIL_RE.test(checkText) ||
    PROVIDER_FAIL_RE.test(statusText) ||
    (check && ["failure", "timed_out", "action_required", "startup_failure", "stale"].includes(check.conclusion)) ||
    (status && ["failure", "error"].includes(status.state))
  ) {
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

  // 5. No-files-to-review vs skipped/paused.
  if (NO_FILES_RE.test(checkText) || NO_FILES_RE.test(statusText)) {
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

  if (SKIPPED_RE.test(checkText) || SKIPPED_RE.test(statusText) || SKIPPED_RE.test(commentText) || check?.conclusion === "skipped") {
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

  // 6. Verified completion (either check run finished cleanly, status succeeded with completed text, or bot review exists on headSha).
  const checkCompletedClean =
    check &&
    check.status === "completed" &&
    check.conclusion === "success" &&
    (!check.output?.title || COMPLETED_RE.test(check.output.title) || !PENDING_RE.test(check.output.title));
  const statusCompletedClean =
    !check && status && status.state === "success" && (COMPLETED_RE.test(statusText) || botReviews.length > 0);

  if (checkCompletedClean || statusCompletedClean || botReviews.length > 0) {
    return {
      state: CODERABBIT_STATES.PASSED,
      eligible: true,
      headSha: expectedSha,
      shouldInvokeClaude: false,
      retryPrimary: false,
      reason: "CodeRabbit completed review for the current head SHA",
      evidence: check?.output?.title || status?.description || `reviews=${botReviews.length}`,
    };
  }

  // 7. Never started: wait inside startTimeoutMs before treating as confirmed timeout.
  const pushMs = headCommitMs || tsMs(pr.createdAt) || nowMs;
  const sincePushMs = Math.max(0, nowMs - pushMs);
  if (sincePushMs >= cfg.startTimeoutMs) {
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
    (c) => isCodeRabbitActor(c.user?.login ?? c.author?.login) && (!c.commit_id || !expectedHeadSha || c.commit_id === expectedHeadSha),
  );
  for (const c of inlineComments) {
    const f = normalizeFinding(
      {
        severity: /\b(critical|security)\b/i.test(c.body) ? "critical" : /\bmajor|bug\b/i.test(c.body) ? "high" : "medium",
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
    (r) => isCodeRabbitActor(r.user?.login ?? r.author?.login) && (!r.commit_id || r.commit_id === expectedHeadSha),
  );
  for (const r of reviews) {
    if (/CHANGES_REQUESTED/i.test(r.state) && rawFindings.length === 0 && r.body) {
      const f = normalizeFinding(
        {
          severity: "high",
          confidence: "high",
          file: "PR_REVIEW_SUMMARY",
          line: 1,
          explanation: r.body,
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

function extractMessagesFromClaudePayload(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    if (Array.isArray(payload.messages)) return payload.messages;
    return [payload];
  }
  return [];
}

function parseJsonFindingsFromText(text, expectedHeadSha) {
  const trimmed = String(text ?? "").trim();
  const candidates = [];
  const fence = trimmed.match(/```json\s*([\s\S]*?)```/i);
  if (fence) candidates.push(fence[1]);
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) candidates.push(trimmed);
  const trailingObj = trimmed.match(/(\{[\s\S]*"findings"\s*:[\s\S]*\})\s*$/);
  if (trailingObj) candidates.push(trailingObj[1]);

  for (const raw of candidates) {
    try {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.findings) ? parsed.findings : null;
      if (list) {
        return {
          structured: true,
          verdict: parsed?.verdict ?? null,
          findings: deduplicateFindings(
            list.map((item) => normalizeFinding({ ...item, provider: "claude-code-plugin", headSha: item.headSha || expectedHeadSha }, { expectedHeadSha })),
          ),
        };
      }
    } catch {
      // fall through to markdown / text checks
    }
  }
  return { structured: false, verdict: null, findings: [] };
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

  const exitCode = Number.isInteger(claudeResult.exitCode) ? claudeResult.exitCode : 0;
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

  const combinedText = [
    claudeResult.stderr,
    claudeResult.stdout,
    resultMsg?.result,
    ...(Array.isArray(resultMsg?.errors) ? resultMsg.errors : []),
    ...retryErrors,
  ]
    .filter(Boolean)
    .join("\n");

  if (USAGE_EXHAUSTED_RE.test(combinedText) || retryErrors.some((e) => e === "rate_limit" || e === "billing_error")) {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_usage_exhausted",
      detail: "Claude subscription or usage quota is exhausted",
      findings: [],
    };
  }

  if (AUTH_ERROR_RE.test(combinedText) || retryErrors.some((e) => ["authentication_failed", "oauth_org_not_allowed", "account_on_hold"].includes(e))) {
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

  if (exitCode !== 0 || !resultMsg || resultMsg.is_error === true || resultMsg.subtype !== "success") {
    return {
      ok: false,
      status: REVIEW_STATUS.BLOCKED,
      reason: "claude_invalid_review_output",
      detail: `Claude execution failed (exitCode=${exitCode}, subtype=${resultMsg?.subtype ?? "missing"}, is_error=${Boolean(resultMsg?.is_error)})`,
      findings: [],
    };
  }

  const resultText = String(resultMsg.result ?? "").trim();
  const isFallbackActor = (login) => {
    const actor = String(login ?? "").trim();
    return Boolean(actor) && !isCodeRabbitActor(actor) && /(?:claude|github-actions\[bot\])/i.test(actor);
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

  const jsonParsed = parseJsonFindingsFromText(resultText, expectedHeadSha);
  let findings = jsonParsed.findings;

  if (!jsonParsed.structured && findings.length === 0) {
    if (prInlineComments.length > 0) {
      findings = deduplicateFindings(
        prInlineComments.map((c) =>
          normalizeFinding(
            {
              severity: /\bcritical|security\b/i.test(c.body) ? "critical" : "high",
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

  const explicitlyClean =
    CLEAN_PLUGIN_RE.test(resultText) ||
    /\bno (?:high-signal )?issues found\b/i.test(resultText) ||
    (jsonParsed.structured && jsonParsed.findings.length === 0 && String(jsonParsed.verdict || "").toLowerCase() === "passed");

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

export function parseFailoverStateMarker(comments = []) {
  const markers = [];
  for (const c of comments) {
    const body = String(c?.body ?? "");
    const start = body.indexOf(STATE_MARKER_PREFIX);
    if (start < 0) continue;
    const end = body.indexOf(STATE_MARKER_SUFFIX, start + STATE_MARKER_PREFIX.length);
    if (end < 0) continue;
    try {
      const parsed = JSON.parse(body.slice(start + STATE_MARKER_PREFIX.length, end));
      markers.push({ commentId: c.id ?? null, createdAt: c.created_at ?? null, ...parsed });
    } catch {
      // ignore corrupted historical marker
    }
  }
  return latestByTime(markers, "updatedAt") || markers.at(-1) || null;
}

export function formatFailoverStateMarker(state) {
  const payload = {
    headSha: state.headSha,
    status: state.status,
    provider: state.provider,
    reason: state.reason,
    terminal: Boolean(state.terminal),
    findingsCount: Number(state.findingsCount ?? 0),
    updatedAt: state.updatedAt || new Date().toISOString(),
  };
  return `${STATE_MARKER_PREFIX}${JSON.stringify(payload)}${STATE_MARKER_SUFFIX}`;
}

export function computeMergeGateVerdict(status, findings = [], options = {}) {
  const blockSeverities = new Set(options.blockSeverities ?? DEFAULT_CONFIG.blockSeverities);
  const blockingFindings = findings.filter((f) => blockSeverities.has(f.severity));
  if (status === REVIEW_STATUS.PASSED && blockingFindings.length === 0) {
    return { mergeEligible: true, checkConclusion: "success", summaryState: REVIEW_STATUS.PASSED };
  }
  if (status === REVIEW_STATUS.INELIGIBLE) {
    return { mergeEligible: true, checkConclusion: "skipped", summaryState: REVIEW_STATUS.INELIGIBLE };
  }
  if (status === REVIEW_STATUS.PENDING) {
    return { mergeEligible: false, checkConclusion: "neutral", summaryState: REVIEW_STATUS.PENDING };
  }
  if (status === REVIEW_STATUS.CHANGES_REQUESTED || blockingFindings.length > 0) {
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

  // Idempotency: preserve terminal decision for the exact same headSha across duplicate webhooks.
  if (
    priorState &&
    !stalePriorState &&
    priorState.headSha === primary.headSha &&
    priorState.terminal === true &&
    !options.forceReevaluate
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

  return {
    action: primary.shouldInvokeClaude ? "INVOKE_CLAUDE" : "PRIMARY_TERMINAL_NO_FALLBACK",
    status: primary.shouldInvokeClaude ? REVIEW_STATUS.PENDING : REVIEW_STATUS.PASSED,
    primary,
    duplicateEvent: false,
    stalePriorState,
    shouldInvokeClaude: primary.shouldInvokeClaude,
    findings: [],
  };
}

export function buildReviewStatusComment({ headSha, status, provider, reason, findings = [], gate }) {
  const lines = [
    formatFailoverStateMarker({
      headSha,
      status,
      provider,
      reason,
      terminal: status !== REVIEW_STATUS.PENDING,
      findingsCount: findings.length,
    }),
    `### AI Review Failover Status: \`${status}\``,
    "",
    `- **Head SHA:** \`${headSha}\``,
    `- **Active reviewer:** ${provider}`,
    `- **Reason:** ${reason}`,
    `- **Merge gate:** ${gate.mergeEligible ? "ELIGIBLE" : "BLOCKED"} (\`${gate.checkConclusion}\`)`,
  ];
  if (findings.length > 0) {
    lines.push("", `#### Actionable findings (${findings.length})`, "");
    for (const f of findings.slice(0, 20)) {
      lines.push(`- **[${f.severity.toUpperCase()}]** \`${f.file}:${f.line}\` — ${f.explanation.split("\n")[0]} (confidence: ${f.confidence})`);
    }
  } else if (status === REVIEW_STATUS.BLOCKED) {
    lines.push(
      "",
      "> Review could not complete on either automated provider. CI checks continue, merge protections remain enforced, and owner/human review or post-renewal rerun is required.",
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
  let priorState = parseFailoverStateMarker(snapshot.comments);
  let evaluation = evaluateFailover({ snapshot, priorState, options: { ...cfg, nowMs: getNowMs() } });

  let polls = 0;
  while (evaluation.action === "WAIT_PRIMARY" && cfg.wait && polls < cfg.maxPolls) {
    polls++;
    log("primary_pending_poll", { headSha: evaluation.primary.headSha, poll: polls });
    await sleep(cfg.pollIntervalMs);
    snapshot = await deps.github.getPrSnapshot();
    priorState = parseFailoverStateMarker(snapshot.comments);
    evaluation = evaluateFailover({ snapshot, priorState, options: { ...cfg, nowMs: getNowMs() } });
  }

  if (evaluation.duplicateEvent) {
    log("duplicate_event_ignored", { headSha: evaluation.primary.headSha, status: evaluation.status });
    return {
      status: evaluation.status,
      provider: evaluation.preservedState?.provider ?? "cached",
      headSha: evaluation.primary.headSha,
      duplicateEvent: true,
      claudeInvoked: false,
      findings: [],
      gate: computeMergeGateVerdict(evaluation.status, [], cfg),
    };
  }

  if (!evaluation.shouldInvokeClaude) {
    const gate = computeMergeGateVerdict(evaluation.status, evaluation.findings, cfg);
    if (deps.github.publishResult && evaluation.status !== REVIEW_STATUS.INELIGIBLE && evaluation.status !== REVIEW_STATUS.STALE_HEAD) {
      await deps.github.publishResult({
        headSha: evaluation.primary.headSha,
        status: evaluation.status,
        provider: "coderabbit",
        reason: evaluation.primary.reason,
        findings: evaluation.findings,
        gate,
      });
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
    };
  }

  const authCheck = (deps.checkAuth ?? defaultAuthCheck)(deps.env ?? process.env, cfg);
  if (!authCheck.ok) {
    const gate = computeMergeGateVerdict(REVIEW_STATUS.BLOCKED, [], cfg);
    if (deps.github.publishResult) {
      await deps.github.publishResult({
        headSha: evaluation.primary.headSha,
        status: REVIEW_STATUS.BLOCKED,
        provider: "none",
        reason: `${evaluation.primary.reason}; ${authCheck.detail}`,
        findings: [],
        gate,
      });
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
    };
  }

  let claudeOutcome = null;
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
    claudeOutcome = detectClaudeOutcome(rawRun, evaluation.primary.headSha, snapshot);
    if (claudeOutcome.ok) break;
    // Never retry exhausted quota, auth failures, or plugin errors.
    if (["claude_usage_exhausted", "claude_auth_unavailable", "claude_plugin_error"].includes(claudeOutcome.reason)) break;
    if (!rawRun?.transientError) break;
  }

  const gate = computeMergeGateVerdict(claudeOutcome.status, claudeOutcome.findings, cfg);
  if (deps.github.publishResult) {
    await deps.github.publishResult({
      headSha: evaluation.primary.headSha,
      status: claudeOutcome.status,
      provider: claudeOutcome.ok ? `claude-code (${OFFICIAL_PLUGIN_ID})` : "none",
      reason: `${evaluation.primary.reason}; ${claudeOutcome.detail}`,
      findings: claudeOutcome.findings,
      gate,
    });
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
  };
}

export function buildLocalClaudeArgs({ repo, prNumber, headSha, pluginDir = null, commentOnPr = false }) {
  const prompt = commentOnPr
    ? `${OFFICIAL_PLUGIN_COMMAND} --comment ${repo}/pull/${prNumber}`
    : `${OFFICIAL_PLUGIN_COMMAND} ${repo}/pull/${prNumber}`;
  const systemAppend = [
    `PR head commit SHA is ${headSha}.`,
    "You are an independent read-only code reviewer.",
    "Never modify source files, never commit, never push, and never merge PRs.",
    `If Claude previously commented on an older commit SHA on this PR, do NOT skip reviewing ${headSha}.`,
    "Inspect correctness, security/authz, data integrity/migrations, concurrency, error handling, performance, architecture, regression risk, test coverage, and repo conventions.",
    "Include severity, confidence, file, line, technical explanation, supporting evidence, reproduction/validation, and recommended fix for every finding.",
  ].join(" ");

  // Never pass --bare when authenticating with subscription OAuth (CLAUDE_CODE_OAUTH_TOKEN / ~/.claude/.credentials.json).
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
    DEFAULT_DISALLOWED_TOOLS.join(","),
    "--append-system-prompt",
    systemAppend,
  ];
  if (pluginDir) args.push("--plugin-dir", pluginDir);
  return args;
}

function createGitHubApiAdapter({ repo, prNumber, headSha, token, apiBase = process.env.GITHUB_API_URL || "https://api.github.com", dryRun = false }) {
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "software-factory-review-failover",
  };
  async function ghJson(urlPath, init = {}) {
    const res = await fetch(`${apiBase}${urlPath}`, { ...init, headers: { ...headers, ...(init.headers || {}) } });
    if (!res.ok) throw new Error(`GitHub API ${init.method || "GET"} ${urlPath} failed with ${res.status}`);
    return res.json();
  }
  return {
    async getPrSnapshot() {
      const pr = await ghJson(`/repos/${repo}/pulls/${prNumber}`);
      const sha = headSha || pr.head.sha;
      const [checksData, statusData, comments, reviews, reviewComments] = await Promise.all([
        ghJson(`/repos/${repo}/commits/${sha}/check-runs?per_page=100`),
        ghJson(`/repos/${repo}/commits/${sha}/status`),
        ghJson(`/repos/${repo}/issues/${prNumber}/comments?per_page=100`),
        ghJson(`/repos/${repo}/pulls/${prNumber}/reviews?per_page=100`),
        ghJson(`/repos/${repo}/pulls/${prNumber}/comments?per_page=100`),
      ]);
      const checkRuns = checksData.check_runs ?? [];
      const checkStarts = checkRuns.map((c) => tsMs(c.started_at || c.completed_at)).filter(Boolean);
      const earliestCheckIso = checkStarts.length ? new Date(Math.min(...checkStarts)).toISOString() : null;
      return {
        pullRequest: {
          repo,
          number: pr.number,
          state: pr.state,
          draft: Boolean(pr.draft),
          headSha: pr.head.sha,
          headCommittedAt: earliestCheckIso || pr.updated_at,
          createdAt: pr.created_at,
          updatedAt: pr.updated_at,
        },
        checkRuns,
        statuses: statusData.statuses ?? [],
        comments,
        reviews,
        reviewComments,
      };
    },
    async publishResult({ headSha: sha, status, provider, reason, findings, gate }) {
      const body = buildReviewStatusComment({ headSha: sha, status, provider, reason, findings, gate });
      if (dryRun) {
        logStructured("dry_run_publish", { headSha: sha, status, provider, conclusion: gate.checkConclusion });
        return;
      }
      await ghJson(`/repos/${repo}/check-runs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: FAILOVER_CHECK_NAME,
          head_sha: sha,
          status: status === REVIEW_STATUS.PENDING ? "in_progress" : "completed",
          conclusion: status === REVIEW_STATUS.PENDING ? undefined : gate.checkConclusion,
          output: {
            title: `${status} (${provider})`,
            summary: body.slice(0, 65_000),
          },
        }),
      });
      const existingComments = await ghJson(`/repos/${repo}/issues/${prNumber}/comments?per_page=100`);
      const existingMarker = existingComments.find((c) => String(c.body || "").includes(STATE_MARKER_PREFIX));
      if (existingMarker) {
        await ghJson(`/repos/${repo}/issues/comments/${existingMarker.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body }),
        });
      } else {
        await ghJson(`/repos/${repo}/issues/${prNumber}/comments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body }),
        });
      }
    },
  };
}

function createLocalClaudeRunner({ commentOnPr = false, pluginDir = null, env = process.env } = {}) {
  return {
    async runReview({ repo, prNumber, headSha, timeoutMs }) {
      const args = buildLocalClaudeArgs({ repo, prNumber, headSha, pluginDir, commentOnPr });
      const childEnv = { ...env };
      delete childEnv.ANTHROPIC_API_KEY;
      const res = spawnSync("claude", args, {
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

function parseCliArgs(argv) {
  const opts = { wait: false, dryRun: false, commentOnPr: false, mode: "evaluate-primary" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--wait") opts.wait = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--comment") opts.commentOnPr = true;
    else if (a === "--mode" && argv[i + 1]) opts.mode = argv[++i];
    else if (a === "--repo" && argv[i + 1]) opts.repo = argv[++i];
    else if (a === "--pr" && argv[i + 1]) opts.prNumber = Number(argv[++i]);
    else if (a === "--head-sha" && argv[i + 1]) opts.headSha = argv[++i];
    else if (a === "--execution-file" && argv[i + 1]) opts.executionFile = argv[++i];
    else if (a === "--forced-status" && argv[i + 1]) opts.forcedStatus = argv[++i];
    else if (a === "--forced-reason" && argv[i + 1]) opts.forcedReason = argv[++i];
    else if (a === "--plugin-dir" && argv[i + 1]) opts.pluginDir = argv[++i];
  }
  return opts;
}

function writeGithubOutput(key, val) {
  if (!process.env.GITHUB_OUTPUT) return;
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${val}\n`);
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const repo = opts.repo || process.env.GITHUB_REPOSITORY;
  const prNumber = opts.prNumber || Number(process.env.PR_NUMBER);
  const headSha = opts.headSha || process.env.HEAD_SHA;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

  if (!repo || !prNumber || (!token && !opts.dryRun)) {
    console.error("usage: review-failover.mjs --repo <owner/repo> --pr <number> [--head-sha <sha>] [--mode evaluate-primary|run-local|finalize-fallback]");
    process.exit(2);
  }

  const github = createGitHubApiAdapter({ repo, prNumber, headSha, token: token || "dry-run", dryRun: opts.dryRun });

  if (opts.mode === "evaluate-primary") {
    const snapshot = await github.getPrSnapshot();
    const prior = parseFailoverStateMarker(snapshot.comments);
    let evalRes = evaluateFailover({ snapshot, priorState: prior, options: { expectedHeadSha: headSha } });
    let polls = 0;
    while (evalRes.action === "WAIT_PRIMARY" && opts.wait && polls < DEFAULT_CONFIG.maxPolls) {
      polls++;
      await new Promise((r) => setTimeout(r, DEFAULT_CONFIG.pollIntervalMs));
      const nextSnap = await github.getPrSnapshot();
      evalRes = evaluateFailover({ snapshot: nextSnap, priorState: parseFailoverStateMarker(nextSnap.comments), options: { expectedHeadSha: headSha } });
    }
    writeGithubOutput("needs_fallback", String(evalRes.shouldInvokeClaude));
    writeGithubOutput("primary_state", evalRes.primary.state);
    writeGithubOutput("review_status", evalRes.status);
    writeGithubOutput("duplicate_event", String(evalRes.duplicateEvent));
    if (!evalRes.shouldInvokeClaude && !evalRes.duplicateEvent && evalRes.status !== REVIEW_STATUS.INELIGIBLE && evalRes.status !== REVIEW_STATUS.STALE_HEAD) {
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
    const snapshot = await github.getPrSnapshot();
    const sha = headSha || snapshot.pullRequest.headSha;
    let outcome;
    if (opts.forcedStatus === "blocked") {
      outcome = { ok: false, status: REVIEW_STATUS.BLOCKED, reason: opts.forcedReason || "claude_auth_unavailable", detail: opts.forcedReason || "Claude authentication unavailable", findings: [] };
    } else if (!opts.executionFile || !fs.existsSync(opts.executionFile)) {
      outcome = { ok: false, status: REVIEW_STATUS.BLOCKED, reason: "claude_invalid_review_output", detail: "Claude execution output file missing", findings: [] };
    } else {
      const rawJson = fs.readFileSync(opts.executionFile, "utf8");
      outcome = detectClaudeOutcome({ exitCode: Number(process.env.CLAUDE_EXIT_CODE || 0), rawJson }, sha, snapshot);
    }
    const gate = computeMergeGateVerdict(outcome.status, outcome.findings);
    await github.publishResult({
      headSha: sha,
      status: outcome.status,
      provider: outcome.ok ? `claude-code (${OFFICIAL_PLUGIN_ID})` : "none",
      reason: outcome.detail,
      findings: outcome.findings,
      gate,
    });
    writeGithubOutput("review_status", outcome.status);
    writeGithubOutput("merge_eligible", String(gate.mergeEligible));
    if (!gate.mergeEligible) process.exit(1);
    return;
  }

  if (opts.mode === "run-local") {
    const localSession = fs.existsSync(path.join(process.env.USERPROFILE || process.env.HOME || "", ".claude", ".credentials.json"));
    const result = await orchestrateReview(
      {
        github,
        claudeRunner: createLocalClaudeRunner({ commentOnPr: opts.commentOnPr, pluginDir: opts.pluginDir }),
      },
      { wait: opts.wait, expectedHeadSha: headSha, hasLocalSession: localSession },
    );
    logStructured("run_local_complete", { status: result.status, mergeEligible: result.gate.mergeEligible, headSha: result.headSha });
    if (!result.gate.mergeEligible) process.exit(1);
    return;
  }

  console.error(`Unknown mode: ${opts.mode}`);
  process.exit(2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    logStructured("fatal_error", { error: err?.message || String(err) });
    process.exit(1);
  });
}
