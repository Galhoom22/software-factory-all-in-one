#!/usr/bin/env node
/**
 * Deterministic mocked integration & unit tests for review-failover.mjs.
 * Covers all 9 required scenarios plus security & CodeRabbit regression fixes
 * without calling live Claude or CodeRabbit APIs.
 */
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  CODERABBIT_STATES,
  DEFAULT_DISALLOWED_TOOLS,
  FAILOVER_CHECK_NAME,
  OFFICIAL_PLUGIN_COMMAND,
  OFFICIAL_PLUGIN_ID,
  REVIEW_STATUS,
  VERDICT_SCHEMA,
  buildLocalClaudeArgs,
  combineSharedHeadStatusState,
  computeMergeGateVerdict,
  detectClaudeOutcome,
  deduplicateFindings,
  evaluateFailover,
  formatFailoverStateMarker,
  inspectCodeRabbitStatus,
  isSameGitHubApiTarget,
  orchestrateReview,
  parseCodeRabbitFindings,
  parseFailoverStateMarker,
  redactSecrets,
  bundleMatchesPublishTarget,
  clearFirstObservationTimes,
  isTrustedFailoverWorkflow,
  pullRequestModifiedFailover,
  sharedHeadStateExcludingSelf,
  headShaIsShared,
  pullRequestSharesEligibleHead,
  sanitizeClaudeExecutionPayload,
  verifyLocalReviewCheckout,
  createLocalClaudeRunner,
  statusWriteMatchesMarker,
  TRUSTED_FAILOVER_WORKFLOW_PATH,
  withShaPublishLock,
  ownedCommitStatusMatches,
  parseTrustedDispatchPrNumber,
} from "./review-failover.mjs";

// Every run has its own lock folder, so two runs on one machine never wait for each other.
const runLockDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-run-locks-"));
process.env.REVIEW_FAILOVER_LOCK_DIR = runLockDir;
test.after(() => fs.rmSync(runLockDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));

const SHA_A = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SHA_B = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

function resolveReviewFailoverActionsDir(scriptDir, env = process.env) {
  const fromEnv = String(env.REVIEW_FAILOVER_ACTIONS_DIR || "").trim();
  if (fromEnv) return fromEnv;
  const candidates = [
    path.join(scriptDir, "..", "github-actions"),
    path.join(scriptDir, "..", ".github", "workflows"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "review-failover.yml")) && fs.existsSync(path.join(dir, "review-failover-publish.yml"))) return dir;
  }
  return candidates[0];
}

const CR_APP = { slug: "coderabbitai" };

function baseSnapshot(overrides = {}) {
  return {
    pullRequest: {
      repo: "example-org/example-repo",
      number: 42,
      state: "open",
      draft: false,
      headSha: SHA_A,
      headCommittedAt: "2026-12-04T10:00:00Z",
      createdAt: "2026-12-04T09:00:00Z",
      updatedAt: "2026-12-04T10:00:00Z",
      ...(overrides.pullRequest || {}),
    },
    checkRuns: overrides.checkRuns ?? [],
    statuses: overrides.statuses ?? [],
    comments: overrides.comments ?? [],
    reviews: overrides.reviews ?? [],
    reviewComments: overrides.reviewComments ?? [],
  };
}

function makeDeps(snapshot, { claudeRunImpl, hasAuth = true, nowMs = Date.parse("2026-12-04T10:02:00Z") } = {}) {
  const published = [];
  let claudeCalls = 0;
  return {
    published,
    getClaudeCalls: () => claudeCalls,
    deps: {
      env: hasAuth ? { CLAUDE_CODE_OAUTH_TOKEN: "oauth-ok" } : {},
      now: () => nowMs,
      sleep: async () => {},
      log: () => {},
      github: {
        getPrSnapshot: async () => snapshot,
        publishResult: async (payload) => {
          published.push(payload);
        },
      },
      claudeRunner: {
        runReview: async (req) => {
          claudeCalls++;
          if (!claudeRunImpl) throw new Error("Unexpected Claude invocation");
          return claudeRunImpl(req);
        },
      },
    },
  };
}

test("1. CodeRabbit success -> Claude not invoked; findings collected", async () => {
  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Finished" }, completed_at: "2026-12-04T10:01:00Z" }],
    reviewComments: [{ user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, path: "src/app.js", line: 12, body: "Major: Null check missing" }],
  });
  const harness = makeDeps(snap);
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_A });
  assert.equal(harness.getClaudeCalls(), 0);
  assert.equal(res.claudeInvoked, false);
  assert.equal(res.provider, "coderabbit");
  assert.equal(res.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(res.findings.length, 1);
  assert.equal(res.gate.mergeEligible, false);
});

test("2. CodeRabbit rate limit (even with neutral/success check conclusion) -> Claude invoked once", async () => {
  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" }, completed_at: "2026-12-04T10:01:00Z" }],
    comments: [{ id: 1, user: { login: "coderabbitai[bot]", type: "Bot" }, created_at: "2026-12-04T10:01:00Z", body: "Rate limit exceeded. Try again later." }],
  });
  const harness = makeDeps(snap, {
    claudeRunImpl: async (req) => {
      assert.equal(req.plugin, OFFICIAL_PLUGIN_ID);
      assert.equal(req.command, OFFICIAL_PLUGIN_COMMAND);
      assert.equal(req.headSha, SHA_A);
      return {
        exitCode: 0,
        payload: [
          { type: "system", subtype: "init", session_id: "sess-1" },
          { type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." },
        ],
      };
    },
  });
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_A });
  assert.equal(harness.getClaudeCalls(), 1);
  assert.equal(res.claudeInvoked, true);
  assert.equal(res.status, REVIEW_STATUS.PASSED);
  assert.equal(res.gate.mergeEligible, true);
});

test("3. CodeRabbit timeout -> Claude invoked", async () => {
  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "in_progress", started_at: "2026-12-04T10:00:00Z", output: { title: "Review in progress" } }],
  });
  const harness = makeDeps(snap, {
    nowMs: Date.parse("2026-12-04T10:20:00Z"),
    claudeRunImpl: async () => ({
      exitCode: 0,
      payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }],
    }),
  });
  const primary = inspectCodeRabbitStatus(snap, { expectedHeadSha: SHA_A, nowMs: Date.parse("2026-12-04T10:20:00Z"), completionTimeoutMs: 15 * 60_000 });
  assert.equal(primary.state, CODERABBIT_STATES.PROVIDER_FAILURE);
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_A, nowMs: Date.parse("2026-12-04T10:20:00Z"), completionTimeoutMs: 15 * 60_000 });
  assert.equal(harness.getClaudeCalls(), 1);
  assert.equal(res.status, REVIEW_STATUS.PASSED);
});

test("4. Claude usage exhausted -> Review BLOCKED without retries", async () => {
  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
  });
  const harness = makeDeps(snap, {
    claudeRunImpl: async () => ({
      exitCode: 1,
      transientError: true,
      payload: [
        { type: "system", subtype: "api_retry", error: "rate_limit" },
        { type: "result", subtype: "error_during_execution", is_error: true, errors: ["You've hit your weekly limit · resets Mon 12:00am"] },
      ],
    }),
  });
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_A, maxTransientRetries: 2 });
  assert.equal(harness.getClaudeCalls(), 1);
  assert.equal(res.status, REVIEW_STATUS.BLOCKED);
  assert.equal(res.reason, "claude_usage_exhausted");
  assert.equal(res.gate.mergeEligible, false);
  assert.equal(res.gate.checkConclusion, "failure");
});

test("5. New PR commit (SHA A -> SHA B) -> previous review invalidated; new review runs", async () => {
  const priorComment = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "claude-code",
    reason: "clean",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const snap = baseSnapshot({
    pullRequest: { headSha: SHA_B, headCommittedAt: "2026-12-04T10:10:00Z" },
    comments: [{ id: 10, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: priorComment }],
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_B, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
  });
  const harness = makeDeps(snap, {
    claudeRunImpl: async (req) => {
      assert.equal(req.headSha, SHA_B);
      return {
        exitCode: 0,
        payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }],
      };
    },
  });
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_B });
  assert.equal(res.stalePriorState, true);
  assert.equal(harness.getClaudeCalls(), 1);
  assert.equal(res.headSha, SHA_B);
});

test("6. Duplicate webhook/workflow event for same SHA -> no duplicate review", async () => {
  const currentMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "claude-code (code-review@claude-plugins-official)",
    reason: "clean",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const snap = baseSnapshot({
    comments: [{ id: 11, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: currentMarker }],
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
  });
  const harness = makeDeps(snap);
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_A });
  assert.equal(res.duplicateEvent, true);
  assert.equal(harness.getClaudeCalls(), 0);
  assert.equal(res.status, REVIEW_STATUS.PASSED);
  assert.equal(res.gate.mergeEligible, true);
});

test("7. Both providers unavailable (CodeRabbit failed + missing Claude OAuth) -> merge remains BLOCKED", async () => {
  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "failure", output: { title: "Review failed" } }],
  });
  const harness = makeDeps(snap, { hasAuth: false });
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_A });
  assert.equal(harness.getClaudeCalls(), 0);
  assert.equal(res.status, REVIEW_STATUS.BLOCKED);
  assert.equal(res.gate.mergeEligible, false);
  assert.equal(res.gate.checkConclusion, "failure");
  assert.equal(harness.published.at(-1).status, REVIEW_STATUS.BLOCKED);
});

test("8. Successful fallback -> structured findings normalized, deduplicated, and published", async () => {
  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
  });
  const harness = makeDeps(snap, {
    claudeRunImpl: async () => ({
      exitCode: 0,
      payload: [
        { type: "system", subtype: "init", session_id: "sess-2" },
        {
          type: "result",
          subtype: "success",
          is_error: false,
          result: JSON.stringify({
            verdict: "changes_requested",
            findings: [
              {
                severity: "critical",
                confidence: 0.96,
                file: "src/auth.js",
                line: 44,
                explanation: "Missing ownership authorization check on delete",
                evidence: "DELETE route reads record without verifying user_id",
                reproductionOrValidation: "Call DELETE /items/2 as user B -> receives 200 instead of 403",
                recommendedFix: "Enforce policy check before deleting record",
              },
              {
                severity: "critical",
                confidence: 0.92,
                file: "src/auth.js",
                line: 44,
                explanation: "Missing ownership authorization check on delete",
                evidence: "Second independent agent confirmed missing policy",
                reproductionOrValidation: "Feature test user B -> 200",
                recommendedFix: "Enforce policy check",
              },
            ],
          }),
        },
      ],
    }),
  });
  const res = await orchestrateReview(harness.deps, { expectedHeadSha: SHA_A });
  assert.equal(res.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(res.findings.length, 1);
  assert.equal(res.findings[0].independentEvidence.length, 2);
  assert.equal(res.gate.mergeEligible, false);
  assert.equal(harness.published.length, 1);
  assert.equal(harness.published[0].findings[0].headSha, SHA_A);
});

test("9. Invalid review output (or plugin skip on new commit) -> Review BLOCKED, never marked successful", async () => {
  const emptyOutcome = detectClaudeOutcome({ exitCode: 0, rawJson: "{bad json" }, SHA_A);
  assert.equal(emptyOutcome.ok, false);
  assert.equal(emptyOutcome.status, REVIEW_STATUS.BLOCKED);

  const skippedOnNewSha = detectClaudeOutcome(
    {
      exitCode: 0,
      payload: [{ type: "result", subtype: "success", is_error: false, result: "Claude has already commented on this PR; stopping." }],
    },
    SHA_B,
    baseSnapshot({ pullRequest: { headSha: SHA_B } }),
  );
  assert.equal(skippedOnNewSha.ok, false);
  assert.equal(skippedOnNewSha.status, REVIEW_STATUS.BLOCKED);
});

test("Pending CodeRabbit review does not invoke Claude; closed/draft PRs are ineligible", async () => {
  const pendingSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "in_progress", started_at: "2026-12-04T10:01:00Z", output: { title: "Review in progress" } }],
  });
  const pendingHarness = makeDeps(pendingSnap, { nowMs: Date.parse("2026-12-04T10:02:00Z") });
  const pendingRes = await orchestrateReview(pendingHarness.deps, { expectedHeadSha: SHA_A });
  assert.equal(pendingHarness.getClaudeCalls(), 0);
  assert.equal(pendingRes.status, REVIEW_STATUS.PENDING);

  const draftRes = inspectCodeRabbitStatus(baseSnapshot({ pullRequest: { draft: true } }), { expectedHeadSha: SHA_A });
  assert.equal(draftRes.eligible, false);
  assert.equal(draftRes.eligibilityReason, "pr_draft");
});

test("the answer in the asked shape decides, whatever the prose says, and only a clean one passes", () => {
  const finding = { severity: "high", confidence: "high", file: "src/a.js", line: 4, explanation: "Deletes the last photo", evidence: "splice(-1, 1)", reproductionOrValidation: "Send an unknown id", recommendedFix: "Answer 404" };
  for (const [answer, status] of [
    [{ verdict: "passed", findings: [] }, REVIEW_STATUS.PASSED],
    [{ verdict: "changes_requested", findings: [finding] }, REVIEW_STATUS.CHANGES_REQUESTED],
    [{ verdict: "passed", findings: [finding] }, REVIEW_STATUS.CHANGES_REQUESTED],
    [{ verdict: "incomplete", findings: [] }, REVIEW_STATUS.BLOCKED],
    [{ verdict: "changes_requested", findings: [] }, REVIEW_STATUS.BLOCKED],
    [{ verdict: "changes_requested", findings: [{ ...finding, evidence: "Final verdict: the comment says so; already commented on this PR" }] }, REVIEW_STATUS.CHANGES_REQUESTED],
    [{ verdict: "passed", findings: [{ ...finding, file: "" }] }, REVIEW_STATUS.BLOCKED],
    [{ verdict: "passed" }, REVIEW_STATUS.BLOCKED],
    ["passed", REVIEW_STATUS.BLOCKED],
    [undefined, REVIEW_STATUS.BLOCKED],
  ]) {
    const run = JSON.stringify([{ type: "result", subtype: "success", is_error: false, result: "I read the diff and it looks good to me.", structured_output: answer }]);
    for (const rawJson of [run, sanitizeClaudeExecutionPayload(run)]) {
      assert.equal(detectClaudeOutcome({ exitCode: 0, rawJson }, SHA_A, {}).status, status, JSON.stringify(answer));
    }
  }
  const args = buildLocalClaudeArgs({ repo: "org/repo", prNumber: 9, headSha: SHA_A });
  assert.equal(args[args.indexOf("--json-schema") + 1], VERDICT_SCHEMA);
  const workflow = fs.readFileSync(path.join(resolveReviewFailoverActionsDir(path.dirname(fileURLToPath(import.meta.url))), "review-failover.yml"), "utf8");
  assert.ok(workflow.includes(`--json-schema '${VERDICT_SCHEMA}'`));
  assert.match(workflow, /git --attr-source="\$\(git hash-object -t tree \/dev\/null\)" diff /);
});

test("Security invariants: no --bare in OAuth local CLI args, read-only disallowed tools, secret redaction, API billing blocked", async () => {
  const args = buildLocalClaudeArgs({ repo: "org/repo", prNumber: 9, headSha: SHA_A, commentOnPr: true });
  assert.ok(!args.includes("--bare"), "OAuth sessions must not pass --bare");
  assert.ok(args.includes("--disallowedTools"));
  assert.ok(args[args.indexOf("--disallowedTools") + 1].includes("Edit"));
  assert.ok(args[args.indexOf("--disallowedTools") + 1].includes("Bash(gh pr diff:*)"));
  assert.ok(!args[args.indexOf("--allowedTools") + 1].includes("gh pr diff"));
  assert.ok(DEFAULT_DISALLOWED_TOOLS.includes("Bash(gh pr merge:*)"));

  const fakeGh = "ghp_" + "A".repeat(24);
  const fakeAnt = "sk-" + "ant-api03-" + "B".repeat(20);
  const redacted = redactSecrets(`auth ${fakeGh} and ${fakeAnt}`);
  assert.ok(!redacted.includes(fakeGh));
  assert.ok(!redacted.includes(fakeAnt));
  assert.equal(redacted, "auth [REDACTED] and [REDACTED]");
  for (const token of [["ghs", "123456", "eyJhbGciOi.eyJpc3Mi_x.c2ln-bmF0"].join("_"), ["sk", "proj", "C".repeat(20)].join("-")]) assert.equal(redactSecrets(`with ${token} in it`), "with [REDACTED] in it");
  assert.equal(redactSecrets("GITHUB_TOKEN=secretvalue Authorization: Bearer abc"), "GITHUB_TOKEN=[REDACTED] Authorization: Bearer [REDACTED]");

  // A misspelled or cut-off option stops before anything runs.
  const script = fileURLToPath(new URL("./review-failover.mjs", import.meta.url));
  for (const [flags, says] of [[["--dryrun"], /unknown option --dryrun/], [["constructor"], /unknown option constructor/], [["--mode", "sanitize-execution", "--execution-file", "toString"], /existing --execution-file/], [["--mode", "sanitize-execution", "--execution-file", "run.json", "--sanitized-output"], /--sanitized-output needs a value/], [["--repo", "--pr", "1"], /--repo needs a value/]]) {
    const refused = spawnSync(process.execPath, [script, ...flags], { encoding: "utf8" });
    assert.equal(refused.status, 2);
    assert.match(refused.stderr, says);
  }

  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
  });
  const billingBlocked = await orchestrateReview(
    {
      env: { ANTHROPIC_API_KEY: fakeAnt, CLAUDE_CODE_OAUTH_TOKEN: "oauth-ok" },
      log: () => {},
      github: { getPrSnapshot: async () => snap, publishResult: async () => {} },
      claudeRunner: { runReview: async () => { throw new Error("must not run with API key"); } },
    },
    { expectedHeadSha: SHA_A },
  );
  assert.equal(billingBlocked.status, REVIEW_STATUS.BLOCKED);
  assert.equal(billingBlocked.reason, "anthropic_api_billing_forbidden");
});

test("deduplicateFindings preserves distinct lines and distinct issues", () => {
  const items = deduplicateFindings([
    { severity: "high", confidence: "high", file: "a.ts", line: 10, explanation: "Missing validation", evidence: "e1", reproductionOrValidation: "r1", recommendedFix: "f1", headSha: SHA_A, provider: "coderabbit" },
    { severity: "high", confidence: "high", file: "a.ts", line: 25, explanation: "Missing validation", evidence: "e2", reproductionOrValidation: "r2", recommendedFix: "f2", headSha: SHA_A, provider: "claude-code-plugin" },
  ]);
  assert.equal(items.length, 2);
});

test("CLI integration via HTTP mock GitHub API exercises pagination, commit statuses, shared-head isolation, defer-publish, comment reconcile, evaluate-primary, and finalize-fallback", async () => {
  const postedStatuses = [];
  const postedComments = [];
  const patchedComments = [];
  let openPulls = [{ number: 7, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }];
  let siblingComments = [];
  let commentIdSeq = 200;
  let prGetCalls = 0;
  let injectEvilPaginationOnce = false;
  let primaryMode = "rate_limited";
  let prCreatedAt = "2026-12-04T10:00:00Z";
  let lateSiblingReads = 0;
  let serverPort = 0;
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => { body += c; });
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");
      if (req.method === "GET" && req.url === "/user") {
        // Simulate GitHub Actions installation token (403 on /user); github-actions[bot] remains trusted.
        res.statusCode = 403;
        res.end(JSON.stringify({ message: "Resource not accessible by integration" }));
      } else if (req.method === "GET" && req.url === "/repos/org/app/pulls?state=open&per_page=100") {
        res.end(JSON.stringify(openPulls));
      } else if (req.method === "GET" && (req.url === "/repos/org/app/pulls/7" || req.url === "/repos/org/app/pulls/8")) {
        const prNum = Number(req.url.split("/").pop());
        if (prNum === 7) {
          prGetCalls++;
          if (prGetCalls === 1) {
            // Exercise bounded GET retry on transient 502.
            res.statusCode = 502;
            res.end(JSON.stringify({ message: "Bad Gateway" }));
            return;
          }
        }
        res.end(JSON.stringify({ number: prNum, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } }, created_at: prCreatedAt, updated_at: "2026-12-04T10:00:00Z" }));
      } else if (req.method === "GET" && req.url.includes("/check-runs")) {
        if (primaryMode === "complete") {
          res.end(JSON.stringify({ check_runs: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Finished" }, completed_at: "2026-12-04T10:01:00Z" }] }));
        } else if (primaryMode === "unrelated_yesterday") {
          res.end(JSON.stringify({ check_runs: [{ name: "build", app: { slug: "github-actions" }, head_sha: SHA_A, status: "completed", conclusion: "success", started_at: new Date(Date.now() - 25 * 3600_000).toISOString(), output: { title: "Build passed" } }] }));
        } else {
          res.end(JSON.stringify({ check_runs: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }] }));
        }
      } else if (req.method === "GET" && req.url.includes(`/commits/${SHA_B}/statuses`)) {
        res.end(JSON.stringify([{ context: FAILOVER_CHECK_NAME, state: "success", updated_at: "2026-12-04T10:05:00Z", sha: SHA_B }]));
      } else if (req.method === "GET" && req.url.includes(`/commits/${SHA_A}/statuses`)) {
        res.end(JSON.stringify(postedStatuses.slice().reverse()));
      } else if (req.method === "GET" && req.url === "/repos/org/app/issues/7/comments?per_page=100") {
        if (injectEvilPaginationOnce) {
          injectEvilPaginationOnce = false;
          res.setHeader("Link", `<http://127.0.0.1:${serverPort}9/repos/org/app/issues/7/comments?page=2>; rel="next"`);
        } else {
          res.setHeader("Link", `<http://127.0.0.1:${serverPort}/repos/org/app/issues/7/comments?page=2>; rel="next"`);
        }
        res.end(JSON.stringify([{ id: 199, user: { login: "contributor" }, body: "First comment page" }]));
      } else if (req.method === "GET" && req.url === "/repos/org/app/issues/7/comments?page=2") {
        res.end(JSON.stringify(postedComments));
      } else if (req.method === "GET" && req.url === "/repos/org/app/issues/8/comments?per_page=100") {
        res.end(JSON.stringify(siblingComments));
      } else if (req.method === "GET" && req.url === "/repos/org/app/issues/10/comments?per_page=100") {
        lateSiblingReads++;
        if (lateSiblingReads === 1) {
          res.end(JSON.stringify([]));
        } else {
          res.end(JSON.stringify([{ id: 300, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: formatFailoverStateMarker({ headSha: SHA_A, status: REVIEW_STATUS.PASSED, provider: "claude-code (code-review@claude-plugins-official)", reason: "clean", terminal: true, findingsCount: 0, updatedAt: "2026-12-04T10:05:00Z" }) }]));
        }
      } else if (req.method === "GET" && req.url.includes("/reviews")) {
        res.end(JSON.stringify([]));
      } else if (req.method === "GET" && req.url.includes("/comments")) {
        res.end(JSON.stringify([]));
      } else if (req.method === "POST" && req.url === `/repos/org/app/statuses/${SHA_A}`) {
        postedStatuses.push({ ...JSON.parse(body), creator: { login: "github-actions[bot]" } });
        res.end(JSON.stringify({ id: postedStatuses.length }));
      } else if (req.method === "POST" && req.url === "/repos/org/app/issues/7/comments") {
        const created = { id: ++commentIdSeq, user: { login: "github-actions[bot]" }, body: JSON.parse(body).body };
        postedComments.push(created);
        res.end(JSON.stringify(created));
      } else if (req.method === "POST" && req.url === "/repos/org/app/issues/8/comments") {
        const created = { id: ++commentIdSeq, user: { login: "github-actions[bot]" }, body: JSON.parse(body).body };
        siblingComments.push(created);
        res.end(JSON.stringify(created));
      } else if (req.method === "PATCH" && req.url.startsWith("/repos/org/app/issues/comments/")) {
        const patched = { id: Number(req.url.split("/").pop()), body: JSON.parse(body).body };
        patchedComments.push(patched);
        const idx = postedComments.findIndex((c) => c.id === patched.id);
        if (idx >= 0) postedComments[idx] = { ...postedComments[idx], body: patched.body };
        res.end(JSON.stringify(patched));
      } else {
        res.statusCode = 404;
        res.end("{}");
      }
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  serverPort = server.address().port;
  const apiUrl = `http://127.0.0.1:${serverPort}`;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-cli-"));
  const ghOut = path.join(tmpDir, "github_output.txt");
  const execPass = path.join(tmpDir, "exec-pass.json");
  const execQuota = path.join(tmpDir, "exec-quota.json");
  fs.writeFileSync(execPass, JSON.stringify([{ type: "system", subtype: "init", session_id: "s1" }, { type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }]));
  fs.writeFileSync(execQuota, JSON.stringify([{ type: "result", subtype: "error_during_execution", is_error: true, errors: ["You've hit your weekly limit"] }]));
  const scriptPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "review-failover.mjs");
  const runCli = (args, extraEnv = {}) =>
    new Promise((resolve, reject) => {
      const childEnv = { ...process.env };
      delete childEnv.RECOVER_BLOCKED;
      delete childEnv.FORCE_REEVALUATE;
      delete childEnv.CLAUDE_EXIT_CODE;
      const child = spawn(process.execPath, [scriptPath, ...args], { env: { ...childEnv, ...extraEnv } });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => { stdout += d; });
      child.stderr.on("data", (d) => { stderr += d; });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stdout, stderr }));
    });

  try {
    const evalDefer = await runCli(["--mode", "evaluate-primary", "--defer-publish", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
    });
    assert.equal(evalDefer.status, 0);
    assert.equal(postedStatuses.length, 0);
    assert.equal(postedComments.length, 0);

    const evalRun = await runCli(["--mode", "evaluate-primary", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
    });
    // Without --defer-publish and no fallback available in this context, a fallback decision fails closed as BLOCKED.
    assert.equal(evalRun.status, 1);
    assert.equal(postedStatuses.at(-1).state, "failure");
    assert.match(postedStatuses.at(-1).description, /BLOCKED/);
    assert.ok(prGetCalls >= 2, "GET /pulls/7 should retry once after 502 and succeed");
    const outText = fs.readFileSync(ghOut, "utf8");
    assert.match(outText, /needs_fallback=true/);
    assert.match(outText, /primary_state=RATE_LIMITED/);

    // Draft sibling PR sharing SHA_A does not hold ready PR #7 pending.
    openPulls = [
      { number: 7, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } },
      { number: 9, state: "open", draft: true, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } },
    ];
    const passRun = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A, "--execution-file", execPass], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
      CLAUDE_EXIT_CODE: "0",
    });
    assert.equal(passRun.status, 0);
    assert.equal(postedStatuses.at(-1).context, FAILOVER_CHECK_NAME);
    assert.equal(postedStatuses.at(-1).state, "success");
    assert.equal(postedComments.length, 1);
    openPulls = [{ number: 7, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }];

    // A clean review whose exit code nobody recorded does not pass.
    const unknownExit = await runCli(["--mode", "finalize-fallback", "--dry-run", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A, "--execution-file", execPass], { GITHUB_API_URL: apiUrl, GITHUB_TOKEN: "test-tok" });
    assert.equal(unknownExit.status, 1);

    // Rerunning finalize-fallback patches the owned comment on page 2 rather than posting a duplicate comment.
    const blockedRun = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A, "--execution-file", execQuota], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
      CLAUDE_EXIT_CODE: "1",
    });
    assert.equal(blockedRun.status, 1);
    assert.equal(postedStatuses.at(-1).state, "failure");
    assert.equal(postedComments.length, 1);
    assert.equal(patchedComments.length, 2);
    assert.match(patchedComments.at(-1).body, /AI Review Failover Status: `BLOCKED`/);

    // Sibling PR #8 sharing SHA_A passes, yet shared commit status remains failure while PR #7 is BLOCKED.
    openPulls = [
      { number: 7, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } },
      { number: 8, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } },
    ];
    const siblingPass = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "8", "--head-sha", SHA_A, "--execution-file", execPass], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
      CLAUDE_EXIT_CODE: "0",
    });
    // Own review passes but the aggregate merge gate is held by the blocked sibling: exit code reflects the aggregate.
    assert.equal(siblingPass.status, 1);
    assert.equal(postedStatuses.at(-1).state, "failure");
    assert.match(postedStatuses.at(-1).description, /Held by PR #7/);
    openPulls = [{ number: 7, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }];

    // Duplicate-event status reconciliation repairs missing commit status without wiping the existing comment.
    const commentsBeforeReconcile = patchedComments.length;
    postedStatuses.length = 0;
    const reconcileRun = await runCli(["--mode", "evaluate-primary", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
    });
    assert.equal(reconcileRun.status, 1);
    assert.equal(postedStatuses.length, 1);
    assert.equal(postedStatuses.at(-1).state, "failure");
    assert.equal(patchedComments.length, commentsBeforeReconcile);

    // Explicit RECOVER_BLOCKED=true via CLI reopens a previously BLOCKED SHA for evaluation.
    const recoverOut = path.join(tmpDir, "recover_out.txt");
    const recoverRun = await runCli(["--mode", "evaluate-primary", "--defer-publish", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: recoverOut,
      RECOVER_BLOCKED: "true",
    });
    assert.equal(recoverRun.status, 0);
    const recoverText = fs.readFileSync(recoverOut, "utf8");
    assert.match(recoverText, /needs_fallback=true/);
    assert.match(recoverText, /duplicate_event=false/);

    // Reject --dry-run combined with --comment so dry runs cannot trigger GitHub PR comments.
    const unsafeDryRun = await runCli(["--mode", "run-local", "--repo", "org/app", "--pr", "7", "--dry-run", "--comment"], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
    });
    assert.equal(unsafeDryRun.status, 2);

    // Reject invalid or noncanonical CLI inputs with usage exit code 2 before calling GitHub.
    const invalidRepo = await runCli(["--mode", "evaluate-primary", "--repo", "org/..", "--pr", "7", "--dry-run"]);
    const invalidPr = await runCli(["--mode", "evaluate-primary", "--repo", "org/app", "--pr", "0", "--dry-run"]);
    const nonCanonicalPr = await runCli(["--mode", "evaluate-primary", "--repo", "org/app", "--pr", "007", "--dry-run"]);
    const invalidSha = await runCli(["--mode", "evaluate-primary", "--repo", "org/app", "--pr", "7", "--head-sha", "not-a-sha", "--dry-run"]);
    const invalidMode = await runCli(["--mode", "bogus", "--repo", "org/app", "--pr", "7", "--dry-run"]);
    assert.equal(invalidRepo.status, 2);
    assert.equal(invalidPr.status, 2);
    assert.equal(nonCanonicalPr.status, 2);
    assert.equal(invalidSha.status, 2);
    assert.equal(invalidMode.status, 2);

    // An unrelated check from yesterday must not mark a fresh PR head as timed out immediately.
    // (Clear earlier terminal markers so the fresh head is evaluated without preserved state.)
    postedComments.length = 0;
    patchedComments.length = 0;
    postedStatuses.length = 0;
    siblingComments.length = 0;
    primaryMode = "unrelated_yesterday";
    prCreatedAt = new Date(Date.now() - 60_000).toISOString();
    const freshOut = path.join(tmpDir, "fresh_out.txt");
    const freshRun = await runCli(["--mode", "evaluate-primary", "--defer-publish", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: freshOut,
    });
    assert.equal(freshRun.status, 0);
    const freshText = fs.readFileSync(freshOut, "utf8");
    assert.match(freshText, /needs_fallback=false/);
    assert.match(freshText, /primary_state=PENDING/);
    primaryMode = "rate_limited";
    prCreatedAt = "2026-12-04T10:00:00Z";

    // A sibling marker appearing between the first aggregate read and the status post is re-read and re-posted.
    openPulls = [
      { number: 7, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } },
      { number: 10, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } },
    ];
    lateSiblingReads = 0;
    const statusesBeforeLate = postedStatuses.length;
    const lateRun = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A, "--execution-file", execPass], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
      CLAUDE_EXIT_CODE: "0",
    });
    assert.equal(lateRun.status, 0);
    assert.equal(postedStatuses.length, statusesBeforeLate + 2);
    assert.equal(postedStatuses.at(-2).state, "pending");
    assert.equal(postedStatuses.at(-1).state, "success");
    openPulls = [{ number: 7, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }];

    // A completed primary on the fresh finalize snapshot wins over the fallback outcome.
    primaryMode = "complete";
    const primaryWinsOut = path.join(tmpDir, "primary_wins_out.txt");
    const primaryWinsRun = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A, "--execution-file", execPass], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: primaryWinsOut,
      CLAUDE_EXIT_CODE: "0",
    });
    assert.equal(primaryWinsRun.status, 0);
    assert.equal(postedStatuses.at(-1).state, "success");
    assert.match(postedComments.at(-1).body, /Active reviewer:.*coderabbit/);
    assert.match(fs.readFileSync(primaryWinsOut, "utf8"), /review_status=PASSED/);
    primaryMode = "rate_limited";

    // Reject finalize-fallback when live PR head moved past expected SHA.
    const commentsBeforeStale = postedComments.length;
    const patchedBeforeStale = patchedComments.length;
    const statusesBeforeStale = postedStatuses.length;
    const staleOut = path.join(tmpDir, "stale_out.txt");
    const staleFinalize = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_B, "--execution-file", execPass], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: staleOut,
      CLAUDE_EXIT_CODE: "0",
    });
    assert.equal(staleFinalize.status, 1);
    assert.match(fs.readFileSync(staleOut, "utf8"), /review_status=STALE_HEAD/);
    assert.equal(postedComments.length, commentsBeforeStale);
    assert.equal(patchedComments.length, patchedBeforeStale);
    assert.equal(postedStatuses.length, statusesBeforeStale);

    // Reject pagination Link header targeting a different origin/port prefix.
    injectEvilPaginationOnce = true;
    const evilLinkRun = await runCli(["--mode", "evaluate-primary", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
    });
    assert.equal(evilLinkRun.status, 1);
    assert.match(evilLinkRun.stderr, /Refusing external GitHub pagination target/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    server.closeAllConnections?.();
    server.close();
  }
});

test("Hardening: SHA-matched CodeRabbit rate-limit survives newer updatedAt, and NDJSON + trailing JSON parse cleanly", () => {
  const rateLimitedSnap = {
    pullRequest: {
      repo: "org/app",
      number: 9,
      state: "open",
      draft: false,
      headSha: SHA_B,
      updatedAt: "2026-12-04T12:15:00Z",
    },
    checkRuns: [],
    statuses: [],
    comments: [
      {
        id: 50,
        user: { login: "coderabbitai[bot]", type: "Bot" },
        created_at: "2026-12-04T12:01:00Z",
        body: `Review limit reached for commit ${SHA_B.slice(0, 7)}.`,
      },
    ],
  };
  const primary = inspectCodeRabbitStatus(rateLimitedSnap, { nowMs: Date.parse("2026-12-04T12:16:00Z") });
  assert.equal(primary.state, CODERABBIT_STATES.RATE_LIMITED);
  assert.equal(primary.shouldInvokeClaude, true);

  const ndjsonRaw = [
    JSON.stringify({ type: "system", subtype: "init", session_id: "nd-1" }),
    JSON.stringify({
      type: "result",
      subtype: "success",
      is_error: false,
      result: 'Reviewed diff {value} and unbalanced { or "stray quote.\n{"verdict":"changes_requested","findings":[{"severity":"high","confidence":"high","file":"src/auth.ts","line":18,"explanation":"Missing tenant check","evidence":"line 18 queries without orgId","reproductionOrValidation":"call GET /api/items with foreign id","recommendedFix":"scope query by orgId"}]}',
    }),
  ].join("\n");
  const outcome = detectClaudeOutcome({ exitCode: 0, rawJson: ndjsonRaw }, SHA_B, {});
  assert.equal(outcome.ok, true);
  assert.equal(outcome.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(outcome.findings.length, 1);
  assert.equal(outcome.findings[0].file, "src/auth.ts");
});

test("Security & reliability regressions: origin pinning, negated clean phrase blocked, multi-fence latest JSON, same-second status tie-break", async () => {
  // 1. Pagination origin pinning blocks host/port/path prefix bypasses and permits GHE subpaths.
  assert.equal(isSameGitHubApiTarget("https://api.github.com/repos/a/b?page=2", "https://api.github.com"), true);
  assert.equal(isSameGitHubApiTarget("https://api.github.com.evil.com/repos/a/b", "https://api.github.com"), false);
  assert.equal(isSameGitHubApiTarget("http://127.0.0.1:40009/repos/a/b", "http://127.0.0.1:4000"), false);
  assert.equal(isSameGitHubApiTarget("https://ghe.example.com/api/v3/repos/a/b", "https://ghe.example.com/api/v3/"), true);
  assert.equal(isSameGitHubApiTarget("https://ghe.example.com/api/v3-evil/repos/a/b", "https://ghe.example.com/api/v3"), false);

  // 2. Negated or incomplete clean phrases must fail closed (BLOCKED).
  for (const unsafeText of [
    "I cannot confirm no issues found because the diff did not load.",
    "Unable to review this commit; no issues found yet.",
    "Could not verify changes. No issues found. Checked for bugs and CLAUDE.md compliance.",
  ]) {
    const blocked = detectClaudeOutcome(
      { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: unsafeText }] },
      SHA_A,
      {},
    );
    assert.equal(blocked.ok, false, `Expected BLOCKED for: ${unsafeText}`);
    assert.equal(blocked.status, REVIEW_STATUS.BLOCKED);
  }

  // 3. Multiple ```json fences: earlier example fence must not shadow the final review verdict fence.
  const multiFenceResult = [
    "Example schema:",
    "```json",
    '{"sample": true}',
    "```",
    "Final review:",
    "```json",
    JSON.stringify({
      verdict: "changes_requested",
      findings: [{ severity: "high", confidence: "high", file: "src/pay.ts", line: 33, explanation: "Missing idempotency key check" }],
    }),
    "```",
  ].join("\n");
  const multiParsed = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: multiFenceResult }] },
    SHA_A,
    {},
  );
  assert.equal(multiParsed.ok, true);
  assert.equal(multiParsed.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(multiParsed.findings[0].file, "src/pay.ts");

  // 4. Duplicate-event reconciliation uses newest commit status even when older failure appears first or shares second timestamp.
  const marker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "claude-code (code-review@claude-plugins-official)",
    reason: "clean",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const unorderedSnap = baseSnapshot({
    comments: [{ id: 12, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: marker }],
    statuses: [
      { id: 100, context: FAILOVER_CHECK_NAME, state: "failure", updated_at: "2026-12-04T10:04:00Z" },
      { id: 101, context: FAILOVER_CHECK_NAME, state: "success", updated_at: "2026-12-04T10:04:00Z" },
    ],
  });
  const unorderedHarness = makeDeps(unorderedSnap);
  const freshNow = Date.parse("2026-12-04T10:06:00Z");
  const dupOk = await orchestrateReview(unorderedHarness.deps, { expectedHeadSha: SHA_A, nowMs: freshNow });
  assert.equal(dupOk.duplicateEvent, true);
  assert.equal(unorderedHarness.published.length, 0);
  const week = 7 * 24 * 60 * 60 * 1000;
  const statusAt = Date.parse("2026-12-04T10:04:00Z");
  assert.equal(ownedCommitStatusMatches({ state: "success", updated_at: "2026-12-04T10:04:00Z" }, "success", freshNow), true);
  assert.equal(ownedCommitStatusMatches({ state: "success", updated_at: "2026-12-04T10:04:00Z" }, "success", statusAt + week), true);
  assert.equal(ownedCommitStatusMatches({ state: "success", updated_at: "2026-12-04T10:04:00Z" }, "success", statusAt + week + 1), false);
  assert.equal(ownedCommitStatusMatches({ state: "success" }, "success", freshNow), false);
  const expiredSnap = baseSnapshot({
    comments: [{ id: 12, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: marker }],
    statuses: [{ id: 301, context: FAILOVER_CHECK_NAME, state: "success", updated_at: "2026-11-01T10:04:00Z" }],
  });
  const expiredHarness = makeDeps(expiredSnap);
  await orchestrateReview(expiredHarness.deps, { expectedHeadSha: SHA_A, nowMs: freshNow });
  assert.equal(expiredHarness.published.length, 1);
  assert.equal(expiredHarness.published[0].statusOnly, true);
  assert.equal(parseTrustedDispatchPrNumber("dispatch-pr:42"), "42");
  assert.equal(parseTrustedDispatchPrNumber("dispatch-pr:007"), null);
  assert.equal(parseTrustedDispatchPrNumber("dispatch-pr:42 extra"), null);

  const staleSuccessSnap = baseSnapshot({
    comments: [{ id: 12, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: marker }],
    statuses: [
      { id: 200, context: FAILOVER_CHECK_NAME, state: "success", updated_at: "2026-12-04T10:04:00Z" },
      { id: 201, context: FAILOVER_CHECK_NAME, state: "failure", updated_at: "2026-12-04T10:05:00Z" },
    ],
  });
  const reconcileHarness = makeDeps(staleSuccessSnap);
  await orchestrateReview(reconcileHarness.deps, { expectedHeadSha: SHA_A });
  assert.equal(reconcileHarness.published.length, 1);
  assert.equal(reconcileHarness.published[0].status, REVIEW_STATUS.PASSED);
  assert.equal(reconcileHarness.published[0].statusOnly, true);
});

test("CodeRabbit review fixes: untrusted markers ignored, walkthrough phrasing safe, stale SHA rejected, affirmative completion, recoverBlocked, mixed invalid findings, and clock-skew poll exhaustion", async () => {
  // 1. Untrusted PR author cannot spoof PASSED state marker to suppress failover.
  const spoofedMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "spoofed",
    reason: "fake",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const untrustedParsed = parseFailoverStateMarker([
    { id: 1, user: { login: "pr-author" }, created_at: "2026-12-04T10:05:00Z", body: spoofedMarker },
  ]);
  assert.equal(untrustedParsed, null);

  // 2. Walkthrough comment mentioning "rate limit" does NOT trigger false CodeRabbit rate-limit detection.
  const walkthroughSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Completed" } }],
    reviews: [{ id: 1, user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, submitted_at: "2026-12-04T10:01:00Z", body: "Actionable comments posted: 0" }],
    comments: [
      {
        id: 2,
        user: { login: "coderabbitai[bot]", type: "Bot" },
        created_at: "2026-12-04T10:01:00Z",
        body: "<!-- walkthrough_start -->\nWalkthrough: Add a rate limit to this endpoint and check quota exceeded handling.\n<!-- walkthrough_end -->",
      },
    ],
  });
  const walkthroughPrimary = inspectCodeRabbitStatus(walkthroughSnap, { expectedHeadSha: SHA_A });
  assert.equal(walkthroughPrimary.state, CODERABBIT_STATES.PASSED);
  assert.equal(walkthroughPrimary.shouldInvokeClaude, false);

  // 3. Prior-SHA rate-limit comment naming SHA_A must NOT apply to SHA_B even within timestamp window.
  const staleShaCommentSnap = baseSnapshot({
    pullRequest: { headSha: SHA_B, headCommittedAt: "2026-12-04T10:00:00Z" },
    checkRuns: [],
    comments: [
      {
        id: 3,
        user: { login: "coderabbitai[bot]", type: "Bot" },
        created_at: "2026-12-04T10:01:00Z",
        body: `Rate limit exceeded for commit ${SHA_A}.`,
      },
    ],
  });
  const staleShaPrimary = inspectCodeRabbitStatus(staleShaCommentSnap, { expectedHeadSha: SHA_B, nowMs: Date.parse("2026-12-04T10:02:00Z") });
  assert.equal(staleShaPrimary.state, CODERABBIT_STATES.PENDING);

  // 4. Success conclusion with neutral awaiting-reviewer title and no bot review must remain PENDING, never false PASSED.
  const awaitingSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Awaiting reviewer assignment" } }],
  });
  assert.equal(inspectCodeRabbitStatus(awaitingSnap, { expectedHeadSha: SHA_A, nowMs: Date.parse("2026-12-04T10:01:00Z") }).state, CODERABBIT_STATES.PENDING);

  // 5. Skipped PR with triggerFallbackOnSkipped: false must fail closed (BLOCKED), never PASSED.
  const skippedSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "skipped", output: { title: "Review skipped by auto-review config" } }],
  });
  const skippedEval = evaluateFailover({ snapshot: skippedSnap, options: { expectedHeadSha: SHA_A, triggerFallbackOnSkipped: false } });
  assert.equal(skippedEval.status, REVIEW_STATUS.BLOCKED);
  assert.equal(skippedEval.shouldInvokeClaude, false);

  // 6. Structured JSON listing any unparseable/wrong-SHA finding fails closed (BLOCKED), even alongside valid low findings.
  const droppedFindings = detectClaudeOutcome(
    {
      exitCode: 0,
      payload: [{
        type: "result",
        subtype: "success",
        is_error: false,
        result: JSON.stringify({
          verdict: "changes_requested",
          findings: [
            { severity: "low", file: "src/ok.ts", line: 3, explanation: "Minor naming note" },
            { explanation: "missing file and line" },
          ],
        }),
      }],
    },
    SHA_A,
    {},
  );
  assert.equal(droppedFindings.ok, false);
  assert.equal(droppedFindings.status, REVIEW_STATUS.BLOCKED);

  // A finding of any severity keeps the gate closed.
  for (const severity of ["critical", "info"]) assert.equal(computeMergeGateVerdict(REVIEW_STATUS.PASSED, [{ severity }]).mergeEligible, false);
  assert.equal(computeMergeGateVerdict(REVIEW_STATUS.PASSED).mergeEligible, true);

  // 7. recoverBlocked allows rerunning previously BLOCKED SHA (e.g. post-renewal workflow_dispatch) while normal duplicates preserve BLOCKED.
  const blockedMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.BLOCKED,
    provider: "none",
    reason: "claude_usage_exhausted",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const rateLimitedSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
    comments: [{ id: 8, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: blockedMarker }],
  });
  assert.equal(evaluateFailover({ snapshot: rateLimitedSnap, priorState: parseFailoverStateMarker(rateLimitedSnap.comments), options: { expectedHeadSha: SHA_A } }).duplicateEvent, true);
  const recovered = evaluateFailover({
    snapshot: rateLimitedSnap,
    priorState: parseFailoverStateMarker(rateLimitedSnap.comments),
    options: { expectedHeadSha: SHA_A, recoverBlocked: true },
  });
  assert.equal(recovered.duplicateEvent, false);
  assert.equal(recovered.shouldInvokeClaude, true);

  // 8. Polling exhaustion transitions WAIT_PRIMARY into timeout fallback + live SHA drift aborts without publishing stale review.
  let snapshotCall = 0;
  let publishedAfterDrift = 0;
  const driftSnapA = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "in_progress", started_at: "2026-12-04T10:00:00Z", output: { title: "Review in progress" } }],
  });
  const driftSnapB = baseSnapshot({ pullRequest: { headSha: SHA_B } });
  const driftRes = await orchestrateReview(
    {
      env: { CLAUDE_CODE_OAUTH_TOKEN: "oauth-ok" },
      now: () => Date.parse("2026-12-04T10:01:00Z"),
      sleep: async () => {},
      log: () => {},
      github: {
        getPrSnapshot: async () => (++snapshotCall >= 3 ? driftSnapB : driftSnapA),
        publishResult: async () => { publishedAfterDrift++; },
      },
      claudeRunner: {
        runReview: async () => ({
          exitCode: 0,
          payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }],
        }),
      },
    },
    { wait: true, maxPolls: 1, pollIntervalMs: 1, completionTimeoutMs: 15 * 60_000, expectedHeadSha: SHA_A },
  );
  assert.equal(driftRes.status, REVIEW_STATUS.STALE_HEAD);
  assert.equal(driftRes.claudeInvoked, true);
  assert.equal(publishedAfterDrift, 0);

  // 9. Clock-skewed started_at in the future still completes via fallback once polling is exhausted.
  const skewedSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "in_progress", started_at: "2026-12-04T12:00:00Z", output: { title: "Review in progress" } }],
  });
  const skewedHarness = makeDeps(skewedSnap, {
    nowMs: Date.parse("2026-12-04T10:01:00Z"),
    claudeRunImpl: async () => ({
      exitCode: 0,
      payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }],
    }),
  });
  const skewedRes = await orchestrateReview(skewedHarness.deps, {
    wait: true,
    maxPolls: 1,
    pollIntervalMs: 1,
    completionTimeoutMs: 15 * 60_000,
    expectedHeadSha: SHA_A,
  });
  assert.equal(skewedHarness.getClaudeCalls(), 1);
  assert.equal(skewedRes.status, REVIEW_STATUS.PASSED);
});

test("PR #88 review fixes: CodeRabbit publisher verification, queued headCommitMs timeout, No files to review skipped, mixed JSON order, auth prose, and shared-head status aggregation", () => {
  // 1. Spoofed CodeRabbit check run (wrong app) and commit status (wrong creator) are rejected.
  const spoofedSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: { slug: "github-actions" }, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Review completed" } }],
    statuses: [{ context: "CodeRabbit", creator: { login: "contributor" }, sha: SHA_A, state: "success", description: "Review completed", updated_at: "2026-12-04T10:01:00Z" }],
  });
  const spoofedEval = inspectCodeRabbitStatus(spoofedSnap, { expectedHeadSha: SHA_A, nowMs: Date.parse("2026-12-04T10:02:00Z") });
  assert.equal(spoofedEval.state, CODERABBIT_STATES.PENDING);

  // Valid CodeRabbit commit status creator is still accepted when checkRuns is absent.
  const validStatusSnap = baseSnapshot({
    statuses: [{ context: "CodeRabbit", creator: { login: "coderabbitai[bot]", type: "Bot" }, sha: SHA_A, state: "success", description: "Review completed", updated_at: "2026-12-04T10:01:00Z" }],
  });
  assert.equal(inspectCodeRabbitStatus(validStatusSnap, { expectedHeadSha: SHA_A }).state, CODERABBIT_STATES.PASSED);

  // 2. Queued check missing started_at falls back to headCommitMs epoch instead of nowMs.
  const queuedSnap = baseSnapshot({
    pullRequest: { headCommittedAt: "2026-12-04T09:30:00Z" },
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "queued", output: { title: "Review queued" } }],
  });
  const queuedTimedOut = inspectCodeRabbitStatus(queuedSnap, {
    expectedHeadSha: SHA_A,
    nowMs: Date.parse("2026-12-04T09:50:00Z"),
    completionTimeoutMs: 15 * 60_000,
  });
  assert.equal(queuedTimedOut.state, CODERABBIT_STATES.PROVIDER_FAILURE);
  assert.equal(queuedTimedOut.shouldInvokeClaude, true);

  // 3. "No files to review" routes to SKIPPED_UNREVIEWED (triggers Claude), never PASSED.
  const noFilesSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "No files to review" } }],
  });
  const noFilesPrimary = inspectCodeRabbitStatus(noFilesSnap, { expectedHeadSha: SHA_A });
  assert.equal(noFilesPrimary.state, CODERABBIT_STATES.SKIPPED_UNREVIEWED);
  assert.equal(noFilesPrimary.shouldInvokeClaude, true);

  // 4. Final unfenced JSON verdict beats an earlier fenced clean example.
  const mixedFormatResult = [
    "Example clean response:",
    "```json",
    JSON.stringify({ verdict: "passed", findings: [] }),
    "```",
    "Actual review findings:",
    JSON.stringify({
      verdict: "changes_requested",
      findings: [{ severity: "high", confidence: "high", file: "src/routes.ts", line: 19, explanation: "Missing auth middleware" }],
    }),
  ].join("\n");
  const mixedParsed = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: mixedFormatResult }] },
    SHA_A,
    {},
  );
  assert.equal(mixedParsed.ok, true);
  assert.equal(mixedParsed.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(mixedParsed.findings[0].file, "src/routes.ts");

  // 5. Review prose mentioning CLAUDE_CODE_OAUTH_TOKEN or rate limits does not discard findings.
  const proseMentionOutcome = detectClaudeOutcome(
    {
      exitCode: 0,
      payload: [{
        type: "result",
        subtype: "success",
        is_error: false,
        result: JSON.stringify({
          verdict: "changes_requested",
          findings: [{
            severity: "critical",
            confidence: "high",
            file: "src/logger.ts",
            line: 12,
            explanation: "Logs CLAUDE_CODE_OAUTH_TOKEN when rate limit reached occurs",
          }],
        }),
      }],
    },
    SHA_A,
    {},
  );
  assert.equal(proseMentionOutcome.ok, true);
  assert.equal(proseMentionOutcome.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(proseMentionOutcome.findings.length, 1);

  const realAuthError = detectClaudeOutcome(
    { exitCode: 1, stderr: "Invalid auth token", payload: [{ type: "result", subtype: "error_during_execution", is_error: true, errors: ["authentication_failed"] }] },
    SHA_A,
    {},
  );
  assert.equal(realAuthError.ok, false);
  assert.equal(realAuthError.reason, "claude_auth_unavailable");

  // 6. Shared head SHA status aggregation never lets passing PR clear blocking sibling PR.
  const agg = combineSharedHeadStatusState("success", [
    { prNumber: 7, headSha: SHA_A, marker: { headSha: SHA_A, status: REVIEW_STATUS.BLOCKED, terminal: true } },
    { prNumber: 9, headSha: SHA_A, marker: { headSha: SHA_A, status: REVIEW_STATUS.PASSED, terminal: true } },
  ]);
  assert.equal(agg.state, "failure");
  assert.equal(agg.blockingSibling, 7);
});

test("PR #90 review fixes: malformed final verdict fails closed instead of accepting an earlier example", () => {
  const exampleFence = ["Example clean response:", "```json", JSON.stringify({ verdict: "passed", findings: [] }), "```"].join("\n");
  const blockedFinal = [exampleFence, "Final review:", JSON.stringify({ verdict: "blocked" })].join("\n");
  const blockedOutcome = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: blockedFinal }] },
    SHA_A,
    {},
  );
  assert.equal(blockedOutcome.ok, false);
  assert.equal(blockedOutcome.status, REVIEW_STATUS.BLOCKED);

  const barePassedFinal = [exampleFence, "Final review:", JSON.stringify({ verdict: "passed" })].join("\n");
  const barePassedOutcome = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: barePassedFinal }] },
    SHA_A,
    {},
  );
  assert.equal(barePassedOutcome.ok, false);
  assert.equal(barePassedOutcome.status, REVIEW_STATUS.BLOCKED);

  const validFinal = [exampleFence, "Final review:", JSON.stringify({ verdict: "passed", findings: [] })].join("\n");
  const validOutcome = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: validFinal }] },
    SHA_A,
    {},
  );
  assert.equal(validOutcome.ok, true);
  assert.equal(validOutcome.status, REVIEW_STATUS.PASSED);

  const unlabeledTruncation = [exampleFence, "Final review:", '{"findings":['].join("\n");
  const unlabeledTruncationOutcome = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: unlabeledTruncation }] },
    SHA_A,
    {},
  );
  assert.equal(unlabeledTruncationOutcome.ok, false);
  assert.equal(unlabeledTruncationOutcome.status, REVIEW_STATUS.BLOCKED);

  const missingExit = detectClaudeOutcome(
    { payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }] },
    SHA_A,
    {},
  );
  assert.equal(missingExit.status, REVIEW_STATUS.BLOCKED);
  const unknownExit = detectClaudeOutcome(
    { exitCode: Number("unknown"), payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }] },
    SHA_A,
    {},
  );
  assert.equal(unknownExit.ok, false);
  assert.equal(unknownExit.status, REVIEW_STATUS.BLOCKED);
  const zeroExit = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }] },
    SHA_A,
    {},
  );
  assert.equal(zeroExit.status, REVIEW_STATUS.PASSED);
});

test("PR #93 review fixes: bot identity, observation clock, clean verdict, bundle binding, and publish lock", async () => {
  const now = Date.parse("2026-12-04T10:02:00Z");
  const humanBot = baseSnapshot({
    reviews: [{ id: 1, user: { login: "coderabbitai[bot]", type: "User" }, commit_id: SHA_A, submitted_at: "2026-12-04T10:01:00Z", state: "COMMENTED", body: "Actionable comments posted: 0" }],
  });
  assert.notEqual(inspectCodeRabbitStatus(humanBot, { expectedHeadSha: SHA_A, nowMs: now }).state, CODERABBIT_STATES.PASSED);
  const appCheck = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: { slug: "coderabbitai" }, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Review completed" }, completed_at: "2026-12-04T10:01:00Z" }],
  });
  assert.equal(inspectCodeRabbitStatus(appCheck, { expectedHeadSha: SHA_A, nowMs: now }).state, CODERABBIT_STATES.PASSED);

  clearFirstObservationTimes();
  const unqualified = baseSnapshot({
    pullRequest: { number: 77, headCommittedAt: null },
    comments: [{ id: 1, user: { login: "coderabbitai[bot]", type: "Bot" }, created_at: "2026-12-04T10:01:00Z", body: "Review skipped" }],
  });
  const unqualifiedStatus = inspectCodeRabbitStatus(unqualified, { expectedHeadSha: SHA_A, nowMs: now });
  assert.notEqual(unqualifiedStatus.state, CODERABBIT_STATES.SKIPPED_UNREVIEWED);
  const named = baseSnapshot({
    pullRequest: { number: 78, headCommittedAt: null },
    comments: [{ id: 2, user: { login: "coderabbitai[bot]", type: "Bot" }, created_at: "2026-12-04T10:01:00Z", body: `Review skipped ${SHA_A}` }],
  });
  const namedStatus = inspectCodeRabbitStatus(named, { expectedHeadSha: SHA_A, nowMs: now });
  assert.equal(namedStatus.state, CODERABBIT_STATES.SKIPPED_UNREVIEWED);
  assert.equal(namedStatus.shouldInvokeClaude, true);

  const noFiles = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: { slug: "coderabbitai" }, head_sha: SHA_A, status: "completed", conclusion: "skipped", output: { title: "No reviewable changes" }, completed_at: "2026-12-04T10:01:00Z" }],
  });
  const noFilesStatus = inspectCodeRabbitStatus(noFiles, { expectedHeadSha: SHA_A, nowMs: now });
  assert.equal(noFilesStatus.state, CODERABBIT_STATES.NO_REVIEWABLE_FILES);
  assert.equal(noFilesStatus.shouldInvokeClaude, false);

  clearFirstObservationTimes();
  const waiting = baseSnapshot({ pullRequest: { number: 79, headSha: SHA_A, headCommittedAt: null } });
  const firstWait = inspectCodeRabbitStatus(waiting, { expectedHeadSha: SHA_A, nowMs: now, startTimeoutMs: 1_000 });
  assert.equal(firstWait.state, CODERABBIT_STATES.PENDING);
  assert.equal(firstWait.shouldInvokeClaude, false);
  const expired = inspectCodeRabbitStatus(waiting, { expectedHeadSha: SHA_A, nowMs: now + 1_000, startTimeoutMs: 1_000 });
  assert.equal(expired.state, CODERABBIT_STATES.MISSING);
  const reset = baseSnapshot({ pullRequest: { number: 79, headSha: SHA_B, headCommittedAt: null } });
  const afterMove = inspectCodeRabbitStatus(reset, { expectedHeadSha: SHA_B, nowMs: now + 1_000, startTimeoutMs: 1_000 });
  assert.equal(afterMove.state, CODERABBIT_STATES.PENDING);

  const exampleFence = ["Example clean response:", "```json", JSON.stringify({ verdict: "passed", findings: [] }), "```"].join("\n");
  const truncated = [exampleFence, "Final verdict:", '{"verdict":"passed","findings":['].join("\n");
  const truncatedOutcome = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: truncated }] },
    SHA_A,
    {},
  );
  assert.equal(truncatedOutcome.status, REVIEW_STATUS.BLOCKED);
  const unlabeled = '{"verdict":"passed"';
  const unlabeledOutcome = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: unlabeled }] },
    SHA_A,
    {},
  );
  assert.equal(unlabeledOutcome.status, REVIEW_STATUS.BLOCKED);
  const quoted = 'The previous review said "No issues found." Review still pending.';
  const quotedOutcome = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: quoted }] },
    SHA_A,
    {},
  );
  assert.equal(quotedOutcome.status, REVIEW_STATUS.BLOCKED);
  const clean = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }] },
    SHA_A,
    {},
  );
  assert.equal(clean.status, REVIEW_STATUS.PASSED);

  assert.equal(pullRequestModifiedFailover([{ filename: "README.md" }], false), true);
  assert.equal(pullRequestModifiedFailover([{ filename: "README.md" }], true), false);
  assert.equal(pullRequestModifiedFailover([{ filename: ".github/workflows/review-failover.yml" }], true), true);
  const workflow = { id: 42, path: TRUSTED_FAILOVER_WORKFLOW_PATH };
  assert.equal(isTrustedFailoverWorkflow(TRUSTED_FAILOVER_WORKFLOW_PATH, "42", workflow), true);
  assert.equal(isTrustedFailoverWorkflow(".github/workflows/other.yml", "42", workflow), false);
  assert.equal(isTrustedFailoverWorkflow(TRUSTED_FAILOVER_WORKFLOW_PATH, "7", workflow), false);
  assert.equal(bundleMatchesPublishTarget({ pr_number: 42, head_sha: SHA_A }, { prNumber: 42, headSha: SHA_A }), true);
  assert.equal(bundleMatchesPublishTarget({ pr_number: 9, head_sha: SHA_A }, { prNumber: 42, headSha: SHA_A }), false);
  assert.equal(bundleMatchesPublishTarget({ pr_number: 42, head_sha: SHA_B }, { prNumber: 42, headSha: SHA_A }), false);
  assert.equal(statusWriteMatchesMarker(null, SHA_A, REVIEW_STATUS.PASSED), true);
  assert.equal(statusWriteMatchesMarker({ headSha: SHA_B, status: REVIEW_STATUS.BLOCKED }, SHA_A, REVIEW_STATUS.PASSED), true);
  assert.equal(statusWriteMatchesMarker({ headSha: SHA_A, status: REVIEW_STATUS.PASSED }, SHA_A, REVIEW_STATUS.PASSED), true);
  assert.equal(statusWriteMatchesMarker({ headSha: SHA_A, status: REVIEW_STATUS.BLOCKED }, SHA_A, REVIEW_STATUS.PASSED), false);
  assert.equal(sharedHeadStateExcludingSelf([]).state, "pending");
  assert.equal(
    sharedHeadStateExcludingSelf([{ prNumber: 9, headSha: SHA_A, marker: { headSha: SHA_A, status: REVIEW_STATUS.BLOCKED, terminal: true } }]).state,
    "failure",
  );

  const lockDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-lock-"));
  const lockPathFor = (key) => {
    const digest = crypto.createHash("sha256").update(String(key)).digest("hex").slice(0, 32);
    return path.join(lockDir, `${digest}.lock`);
  };
  const liveKey = "live-owner";
  const livePath = lockPathFor(liveKey);
  fs.writeFileSync(livePath, `${process.pid}:aaaa\n`);
  const old = new Date(Date.now() - 48 * 60 * 60 * 1000);
  fs.utimesSync(livePath, old, old);
  await assert.rejects(() => withShaPublishLock(liveKey, async () => {}, { lockDir, timeoutMs: 80, pollMs: 20 }));
  assert.equal(fs.readFileSync(livePath, "utf8").trim(), `${process.pid}:aaaa`);

  const deadKey = "dead-owner";
  fs.writeFileSync(lockPathFor(deadKey), "2147483646:deadbeef\n");
  let tookDead = false;
  await withShaPublishLock(deadKey, async () => {
    tookDead = true;
  }, { lockDir, timeoutMs: 2_000, pollMs: 20 });
  assert.equal(tookDead, true);

  const incompleteKey = "incomplete-owner";
  const incompletePath = lockPathFor(incompleteKey);
  fs.writeFileSync(incompletePath, "");
  await assert.rejects(() => withShaPublishLock(incompleteKey, async () => {}, { lockDir, timeoutMs: 80, pollMs: 20 }));
  assert.equal(fs.readFileSync(incompletePath, "utf8"), "");

  const swapKey = "swapped-owner";
  await withShaPublishLock(swapKey, async () => {
    fs.writeFileSync(lockPathFor(swapKey), "2147483646:other\n");
  }, { lockDir, timeoutMs: 2_000 });
  assert.equal(fs.existsSync(lockPathFor(swapKey)), true);

  // Windows refuses a name that is still being deleted: wait for it, but never past the deadline.
  const realLink = fs.linkSync;
  let refusals = 0;
  try {
    fs.linkSync = (...args) => {
      if (refusals++ < 2) throw Object.assign(new Error("operation not permitted"), { code: "EPERM" });
      return realLink(...args);
    };
    assert.equal(await withShaPublishLock("refused-twice", async () => "ran", { lockDir, timeoutMs: 2_000, pollMs: 5 }), "ran");
    fs.linkSync = () => {
      throw Object.assign(new Error("operation not permitted"), { code: "EPERM" });
    };
    await assert.rejects(
      () => withShaPublishLock("always-refused", async () => {}, { lockDir, timeoutMs: 80, pollMs: 20 }),
      (err) => /Timed out waiting/.test(err.message) && err.cause?.code === "EPERM",
    );
  } finally {
    fs.linkSync = realLink;
  }

  const passedSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: { slug: "coderabbitai" }, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Review completed" }, completed_at: "2026-12-04T10:01:00Z" }],
  });
  const harness = makeDeps(passedSnap);
  harness.deps.github.publishResult = async () => ({ mergeEligible: false, skipped: false });
  const aggregate = await orchestrateReview(harness.deps);
  assert.equal(aggregate.status, REVIEW_STATUS.PASSED);
  assert.equal(aggregate.gate.mergeEligible, true);
  assert.equal(aggregate.mergeEligible, false);
  fs.rmSync(lockDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

test("dispatch publication resolves the run title when the handoff bundle is missing", async () => {
  const writes = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");
      const url = req.url || "";
      if (req.method === "GET" && url === "/user") {
        res.statusCode = 403;
        res.end("{}");
      } else if (req.method === "GET" && url === "/repos/org/app/actions/workflows/review-failover.yml") {
        res.end(JSON.stringify({ id: 42, path: TRUSTED_FAILOVER_WORKFLOW_PATH }));
      } else if (req.method === "GET" && url === "/repos/org/app/pulls/7") {
        res.end(JSON.stringify({
          number: 7,
          state: "open",
          draft: false,
          head: { sha: SHA_A, repo: { id: 1 } },
          base: { repo: { id: 1 } },
          created_at: "2026-12-04T10:00:00Z",
          updated_at: "2026-12-04T10:00:00Z",
        }));
      } else if (req.method === "GET" && url === "/repos/org/app/pulls?state=open&per_page=100") {
        res.end(JSON.stringify([{ number: 7, draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }]));
      } else if (req.method === "GET" && url.includes("/check-runs")) {
        res.end(JSON.stringify({
          check_runs: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
        }));
      } else if (req.method === "GET" && (url.includes("/statuses") || url.includes("/comments") || url.includes("/reviews"))) {
        res.end("[]");
      } else if (req.method === "POST" && (url === `/repos/org/app/statuses/${SHA_A}` || url === "/repos/org/app/issues/7/comments")) {
        writes.push({ url, body: JSON.parse(body) });
        res.end(JSON.stringify({ id: writes.length }));
      } else {
        res.statusCode = 404;
        res.end("{}");
      }
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const apiUrl = `http://127.0.0.1:${server.address().port}`;
  const bundleDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-dispatch-"));
  fs.writeFileSync(path.join(bundleDir, "meta.json"), JSON.stringify({ pr_number: "9", head_sha: SHA_B }));
  const scriptPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "review-failover.mjs");
  const runCli = (args) =>
    new Promise((resolve, reject) => {
      const childEnv = { ...process.env, GITHUB_API_URL: apiUrl, GITHUB_TOKEN: "test-tok" };
      delete childEnv.HEAD_SHA;
      delete childEnv.PR_NUMBER;
      delete childEnv.WORKFLOW_RUN_DISPLAY_TITLE;
      const child = spawn(process.execPath, [scriptPath, ...args], { env: childEnv });
      let stderr = "";
      child.stderr.on("data", (chunk) => {
        stderr += chunk;
      });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stderr }));
    });
  const common = [
    "--mode", "publish-workflow-run",
    "--repo", "org/app",
    "--bundle-dir", bundleDir,
    "--download-outcome", "failure",
    "--workflow-run-event", "workflow_dispatch",
    "--workflow-run-head-branch", "main",
    "--default-branch", "main",
    "--workflow-run-path", TRUSTED_FAILOVER_WORKFLOW_PATH,
    "--workflow-run-workflow-id", "42",
  ];
  try {
    const unresolved = await runCli([...common, "--workflow-run-display-title", "not-a-target"]);
    assert.equal(unresolved.status, 1);
    assert.match(unresolved.stderr, /target resolution failed/);
    assert.equal(writes.length, 0);

    const published = await runCli([...common, "--workflow-run-display-title", "dispatch-pr:7"]);
    assert.equal(published.status, 1);
    assert.match(published.stderr, /evaluated head SHA is unavailable|not publishing a terminal verdict/);
    assert.equal(writes.length, 0);
  } finally {
    fs.rmSync(bundleDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    server.closeAllConnections?.();
    server.close();
  }
});

test("PR #95 review fixes: shared evidence, final section, sibling block, inventory, checkout, and prepared diff", async () => {
  const finishedCheck = [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Review completed" } }];
  const checkOnly = baseSnapshot({ checkRuns: finishedCheck });
  assert.notEqual(inspectCodeRabbitStatus(checkOnly, { expectedHeadSha: SHA_A, sharedHead: true }).state, CODERABBIT_STATES.PASSED);
  assert.equal(inspectCodeRabbitStatus(checkOnly, { expectedHeadSha: SHA_A }).state, CODERABBIT_STATES.PASSED);
  const reviewed = baseSnapshot({
    checkRuns: finishedCheck,
    reviews: [{ user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, state: "COMMENTED", submitted_at: "2026-12-04T10:01:00Z" }],
  });
  assert.equal(inspectCodeRabbitStatus(reviewed, { expectedHeadSha: SHA_A, sharedHead: true }).state, CODERABBIT_STATES.PASSED);

  const example = ["```json", JSON.stringify({ verdict: "passed", findings: [] }), "```"].join("\n");
  const pendingFinal = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: `${example}\nFinal review:\nReview still pending.` }] },
    SHA_A,
    {},
  );
  assert.equal(pendingFinal.status, REVIEW_STATUS.BLOCKED);
  const cleanFinal = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: `${example}\nFinal verdict:\nNo issues found. Checked for bugs and CLAUDE.md compliance.` }] },
    SHA_A,
    {},
  );
  assert.equal(cleanFinal.status, REVIEW_STATUS.PASSED);
  const nestedBlocked = detectClaudeOutcome(
    {
      exitCode: 0,
      payload: [{
        type: "result",
        subtype: "success",
        is_error: false,
        result: `${example}\n${JSON.stringify({ verdict: "blocked", details: { reason: "diff unavailable" } })}`,
      }],
    },
    SHA_A,
    {},
  );
  assert.equal(nestedBlocked.status, REVIEW_STATUS.BLOCKED);
  const nestedValid = detectClaudeOutcome(
    {
      exitCode: 0,
      payload: [{
        type: "result",
        subtype: "success",
        is_error: false,
        result: JSON.stringify({ verdict: "changes_requested", findings: [{ severity: "high", confidence: "high", file: "src/app.js", line: 4, explanation: "Missing check", evidence: "line 4", reproductionOrValidation: "call it", recommendedFix: "add the check" }], details: { reason: "kept" } }),
      }],
    },
    SHA_A,
    {},
  );
  assert.equal(nestedValid.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(nestedValid.findings.length, 1);

  const blockedMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.BLOCKED,
    provider: "none",
    reason: "claude_usage_exhausted",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const finishedSnap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Finished" } }],
    comments: [{ id: 11, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: blockedMarker }],
  });
  const replaced = evaluateFailover({
    snapshot: finishedSnap,
    priorState: parseFailoverStateMarker(finishedSnap.comments),
    options: { expectedHeadSha: SHA_A },
  });
  assert.equal(replaced.duplicateEvent, false);
  assert.equal(replaced.action, "COMPLETE_PRIMARY");
  assert.equal(replaced.status, REVIEW_STATUS.PASSED);

  const incomplete = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Finished" } }],
  });
  incomplete.reviewCommentsComplete = false;
  const held = evaluateFailover({ snapshot: incomplete, options: { expectedHeadSha: SHA_A } });
  assert.equal(held.action, "INVENTORY_INCOMPLETE");
  assert.equal(held.status, REVIEW_STATUS.PENDING);
  assert.equal(held.shouldInvokeClaude, false);
  assert.equal(evaluateFailover({ snapshot: baseSnapshot({ checkRuns: incomplete.checkRuns }), options: { expectedHeadSha: SHA_A } }).status, REVIEW_STATUS.PASSED);

  assert.equal(sharedHeadStateExcludingSelf([
    { prNumber: 2, headSha: SHA_A, marker: { headSha: SHA_A, status: REVIEW_STATUS.PASSED, terminal: true } },
  ]).state, "success");
  assert.equal(sharedHeadStateExcludingSelf([
    { prNumber: 2, headSha: SHA_A, marker: { headSha: SHA_A, status: REVIEW_STATUS.PASSED, terminal: true } },
    { prNumber: 3, headSha: SHA_A, marker: null },
  ]).state, "pending");
  assert.equal(headShaIsShared([{ head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }, { head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }], SHA_A), true);
  assert.equal(headShaIsShared([{ head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }], SHA_A), false);

  const calls = [];
  const exec = (cmd, args) => {
    calls.push(cmd);
    if (cmd === "git" && args[0] === "rev-parse") return { status: 0, stdout: `${SHA_B}\n` };
    if (cmd === "git" && args[0] === "status") return { status: 0, stdout: "" };
    if (cmd === "git") return { status: 0, stdout: "https://github.com/org/app.git\n" };
    return { status: 0, stdout: "2.1.259\n", stderr: "" };
  };
  const mismatch = verifyLocalReviewCheckout({ repo: "org/app", headSha: SHA_A, cwd: "E:/unused", exec });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.reason, "head_mismatch");
  const dirty = verifyLocalReviewCheckout({
    repo: "org/app",
    headSha: SHA_A,
    cwd: "E:/unused",
    exec: (cmd, args) => {
      if (cmd === "git" && args[0] === "rev-parse") return { status: 0, stdout: `${SHA_A}\n` };
      if (cmd === "git" && args[0] === "status") return { status: 0, stdout: " M file\n" };
      return { status: 0, stdout: "" };
    },
  });
  assert.equal(dirty.reason, "dirty_tree");
  calls.length = 0;
  const runner = createLocalClaudeRunner({
    cwd: "E:/unused",
    exec: (cmd, args) => {
      calls.push(cmd);
      if (cmd !== "git") return { status: 0, stdout: "2.1.259\n", stderr: "" };
      if (args[0] === "rev-parse") return { status: 0, stdout: `${SHA_A}\n` };
      if (args[0] === "status") return { status: 0, stdout: "" };
      return { status: 0, stdout: "git@github.com:org/app.git\n" };
    },
  });
  const refused = await runner.runReview({ repo: "org/app", prNumber: 7, headSha: SHA_B });
  assert.equal(refused.exitCode, 1);
  assert.match(refused.stderr, /head_mismatch/);
  assert.equal(calls.includes("claude"), false);
  calls.length = 0;
  const allowed = await runner.runReview({ repo: "org/app", prNumber: 7, headSha: SHA_A });
  assert.equal(calls.filter((cmd) => cmd === "claude").length, 2);
  assert.equal(allowed.exitCode, 0);

  const actionsDir = resolveReviewFailoverActionsDir(path.dirname(fileURLToPath(import.meta.url)));
  const reviewYml = fs.readFileSync(path.join(actionsDir, "review-failover.yml"), "utf8");
  const publishYml = fs.readFileSync(path.join(actionsDir, "review-failover-publish.yml"), "utf8");
  assert.match(reviewYml, /\.review-failover-prepared\.diff/);
  assert.match(reviewYml, /previous_head_sha/);
  assert.match(reviewYml, /Bash\(gh pr diff:\*\)/);
  assert.match(publishYml, /needs\.resolve-lock\.outputs\.lock_key/);
  assert.match(publishYml, /--publish-lock-sha/);
  // Seen live: the event of a requested run holds the workflow's name instead of the run's title.
  assert.doesNotMatch(publishYml, /github\.event\.workflow_run\.display_title/);
  assert.match(reviewYml, /git merge-base/);
  // Seen live: GitHub refuses `bearer` over git, and the run then blamed a token that was there.
  assert.doesNotMatch(reviewYml, /AUTHORIZATION: bearer/i);
  assert.match(reviewYml, /'x-access-token:%s' "\$TOKEN" \| base64 -w0/);
  const fallbackSteps = reviewYml.slice(reviewYml.indexOf("  claude_fallback:"));
  const [auth, checkout] = ["id: auth", " uses: actions/checkout"].map((step) => fallbackSteps.indexOf(step));
  assert.ok(auth >= 0 && auth < checkout);
  // The plugin runs beside the token, so it comes from a fixed commit and never from a live marketplace.
  assert.match(reviewYml, /repository: anthropics\/claude-plugins-official\n +ref: [0-9a-f]{40} /);
  assert.match(reviewYml, /--plugin-dir \$\{\{ github\.workspace \}\}\/\.review-failover-plugin\/plugins\/code-review/);
  assert.doesNotMatch(reviewYml, /^ *plugin_marketplaces:|^ *plugins:/m);
  assert.match(reviewYml, /sanitize-execution/);
  assert.match(reviewYml, /\.review-failover-sanitized-execution\.json/);
  const sanitizedAt = reviewYml.indexOf("path: .review-failover-sanitized-execution.json");
  assert.notEqual(sanitizedAt, -1);
  assert.match(reviewYml.slice(sanitizedAt, sanitizedAt + 160), /include-hidden-files: true/);
  assert.match(publishYml, /id: verdict/);
  assert.match(publishYml, /reconcile-former-head/);
  assert.match(publishYml, /continue-on-error: true/);
  assert.match(publishYml, /report-publish-result/);
  assert.match(publishYml, /ai-review-failover-publish-\$\{\{ needs\.publish\.outputs\.former_head_sha \}\}/);
  assert.doesNotMatch(reviewYml, /path: \$\{\{ steps\.claude\.outputs\.execution_file \}\}/);
  assert.match(publishYml, /types: \[requested, completed\]/);
  assert.doesNotMatch(reviewYml, /: (?:(?:omitted|compressed|elided) \d+ lines?|\d+ lines? (?:omitted|compressed|elided))\b|\.yml \[\d+L\]/);
  assert.doesNotMatch(publishYml, /: (?:(?:omitted|compressed|elided) \d+ lines?|\d+ lines? (?:omitted|compressed|elided))\b|\.yml \[\d+L\]/);
});

test("dispatch publication does not attach an unknown or moved SHA to the live head", async () => {
  const writes = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");
      const url = req.url || "";
      if (req.method === "GET" && url === "/user") {
        res.statusCode = 403;
        res.end("{}");
      } else if (req.method === "GET" && url === "/repos/org/app/actions/workflows/review-failover.yml") {
        res.end(JSON.stringify({ id: 42, path: TRUSTED_FAILOVER_WORKFLOW_PATH }));
      } else if (req.method === "GET" && url === "/repos/org/app/pulls/7") {
        res.end(JSON.stringify({
          number: 7,
          state: "open",
          draft: false,
          head: { sha: SHA_A, repo: { id: 1 } },
          base: { repo: { id: 1 } },
          created_at: "2026-12-04T10:00:00Z",
          updated_at: "2026-12-04T10:00:00Z",
        }));
      } else if (req.method === "POST") {
        writes.push({ url, body: JSON.parse(body) });
        res.end(JSON.stringify({ id: writes.length }));
      } else {
        res.end("[]");
      }
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const apiUrl = `http://127.0.0.1:${server.address().port}`;
  const bundleDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-dispatch-moved-"));
  fs.writeFileSync(path.join(bundleDir, "meta.json"), JSON.stringify({ pr_number: "7", head_sha: SHA_B }));
  const scriptPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "review-failover.mjs");
  const runCli = (args) =>
    new Promise((resolve, reject) => {
      const childEnv = { ...process.env, GITHUB_API_URL: apiUrl, GITHUB_TOKEN: "test-tok" };
      delete childEnv.HEAD_SHA;
      delete childEnv.PR_NUMBER;
      delete childEnv.WORKFLOW_RUN_DISPLAY_TITLE;
      const child = spawn(process.execPath, [scriptPath, ...args], { env: childEnv });
      let stderr = "";
      child.stderr.on("data", (chunk) => {
        stderr += chunk;
      });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stderr }));
    });
  const args = [
    "--mode", "publish-workflow-run",
    "--repo", "org/app",
    "--bundle-dir", bundleDir,
    "--download-outcome", "success",
    "--workflow-run-event", "workflow_dispatch",
    "--workflow-run-head-branch", "main",
    "--default-branch", "main",
    "--workflow-run-path", TRUSTED_FAILOVER_WORKFLOW_PATH,
    "--workflow-run-workflow-id", "42",
    "--workflow-run-display-title", "dispatch-pr:7",
  ];
  try {
    const moved = await runCli(args);
    assert.equal(moved.status, 0);
    assert.match(moved.stderr, /does not match the live head/);
    assert.equal(writes.length, 0);
    fs.writeFileSync(path.join(bundleDir, "meta.json"), JSON.stringify({ pr_number: "7", head_sha: SHA_A }));
    const lockMismatch = await runCli([...args, "--publish-lock-sha", SHA_B]);
    assert.equal(lockMismatch.status, 0);
    assert.match(lockMismatch.stderr, /lock SHA differs from the evaluated SHA/);
    assert.doesNotMatch(lockMismatch.stderr, /does not match the live head/);
    assert.equal(writes.length, 0);
  } finally {
    fs.rmSync(bundleDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    server.closeAllConnections?.();
    server.close();
  }
});

test("a sibling pending primary is not terminal-blocked, and the previous head is recomputed", async () => {
  const writes = [];
  const passedMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "coderabbit",
    reason: "Finished",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const pulls = {
    7: { number: 7, state: "open", draft: false, head: { sha: SHA_B, repo: { id: 1 } }, base: { repo: { id: 1 } }, created_at: "2026-12-04T10:00:00Z", updated_at: "2026-12-04T10:00:00Z" },
    8: { number: 8, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } }, created_at: "2026-12-04T09:00:00Z", updated_at: "2026-12-04T09:00:00Z" },
    9: { number: 9, state: "open", draft: false, head: { sha: SHA_B, repo: { id: 1 } }, base: { repo: { id: 1 } }, created_at: "2026-12-04T10:00:00Z", updated_at: "2026-12-04T10:00:00Z" },
  };
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");
      const url = req.url || "";
      if (req.method === "POST") {
        writes.push({ url, body: JSON.parse(body) });
        res.end(JSON.stringify({ id: writes.length }));
        return;
      }
      if (url === "/user") {
        res.statusCode = 403;
        res.end("{}");
        return;
      }
      if (url === "/repos/org/app/actions/workflows/review-failover.yml") {
        res.end(JSON.stringify({ id: 42, path: TRUSTED_FAILOVER_WORKFLOW_PATH }));
        return;
      }
      if (url.startsWith("/repos/org/app/pulls?") || url === "/repos/org/app/pulls?state=open&per_page=100") {
        res.end(JSON.stringify([pulls[7], pulls[9], pulls[8]]));
        return;
      }
      const pull = url.match(/^\/repos\/org\/app\/pulls\/(7|8|9)$/);
      if (pull) {
        res.end(JSON.stringify(pulls[Number(pull[1])]));
        return;
      }
      if (url.includes("/commits/") && url.includes("/check-runs")) {
        const sha = url.includes(SHA_B) ? SHA_B : SHA_A;
        res.end(JSON.stringify({
          check_runs: [{ name: "CodeRabbit", app: CR_APP, head_sha: sha, status: "in_progress", started_at: "2026-12-04T10:00:00Z", output: { title: "Review in progress" } }],
        }));
        return;
      }
      if (url.includes("/issues/8/comments")) {
        res.end(JSON.stringify([{ id: 8, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: passedMarker }]));
        return;
      }
      res.end("[]");
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const apiUrl = `http://127.0.0.1:${server.address().port}`;
  const bundleDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-sibling-"));
  fs.writeFileSync(path.join(bundleDir, "meta.json"), JSON.stringify({
    pr_number: "7",
    head_sha: SHA_B,
    previous_head_sha: SHA_A,
    needs_fallback: true,
    has_oauth: true,
    claude_exit_code: 0,
  }));
  fs.writeFileSync(path.join(bundleDir, "execution.json"), JSON.stringify([
    { type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." },
  ]));
  const scriptPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "review-failover.mjs");
  try {
    const result = await new Promise((resolve, reject) => {
      const childEnv = {
        ...process.env,
        GITHUB_API_URL: apiUrl,
        GITHUB_TOKEN: "test-tok",
        FAILOVER_MAX_POLLS: "0",
        FAILOVER_POLL_INTERVAL_MS: "0",
      };
      delete childEnv.HEAD_SHA;
      delete childEnv.PR_NUMBER;
      const child = spawn(process.execPath, [
        scriptPath,
        "--mode", "publish-workflow-run",
        "--repo", "org/app",
        "--bundle-dir", bundleDir,
        "--download-outcome", "success",
        "--workflow-run-event", "pull_request",
        "--workflow-run-head-sha", SHA_B,
        "--workflow-run-pr-number", "7",
        "--publish-lock-sha", SHA_B,
        "--workflow-run-action", "completed",
        "--workflow-run-path", TRUSTED_FAILOVER_WORKFLOW_PATH,
        "--workflow-run-workflow-id", "42",
      ], { env: childEnv });
      let stderr = "";
      child.stderr.on("data", (chunk) => {
        stderr += chunk;
      });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stderr }));
    });
    assert.equal(writes.filter((entry) => entry.url.includes("/issues/9/comments")).length, 0);
    assert.equal(writes.some((entry) => String(entry.body?.body ?? "").includes("BLOCKED") && entry.url.includes("/9/")), false);
    const shaBStatuses = writes.filter((entry) => entry.url === `/repos/org/app/statuses/${SHA_B}`);
    assert.equal(shaBStatuses.at(-1)?.body?.state, "pending");
    assert.equal(writes.filter((entry) => entry.url === `/repos/org/app/statuses/${SHA_A}`).length, 0);
    assert.doesNotMatch(result.stderr, /fatal_error/);
    assert.notEqual(result.status, null);
    const recompute = await new Promise((resolve, reject) => {
      const childEnv = { ...process.env, GITHUB_API_URL: apiUrl, GITHUB_TOKEN: "test-tok" };
      delete childEnv.HEAD_SHA;
      delete childEnv.PR_NUMBER;
      const child = spawn(process.execPath, [
        scriptPath,
        "--mode", "recompute-former-head",
        "--repo", "org/app",
        "--pr", "7",
        "--head-sha", SHA_A,
        "--publish-lock-sha", SHA_A,
      ], { env: childEnv });
      let stderr = "";
      child.stderr.on("data", (chunk) => {
        stderr += chunk;
      });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stderr }));
    });
    const former = writes.filter((entry) => entry.url === `/repos/org/app/statuses/${SHA_A}`);
    assert.equal(former.some((entry) => entry.body.state === "success" && /Reconciled success/.test(entry.body.description)), true);
    assert.equal(recompute.status, 0, recompute.stderr);
  } finally {
    fs.rmSync(bundleDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    server.closeAllConnections?.();
    server.close();
  }
});

test("PR #96 review fixes: shared no-files, contradictory final, unfinished JSON, Claude supersede, fork eligibility, sanitized verdict", () => {
  const noFiles = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "skipped", output: { title: "No reviewable changes" } }],
  });
  assert.equal(inspectCodeRabbitStatus(noFiles, { expectedHeadSha: SHA_A }).state, CODERABBIT_STATES.NO_REVIEWABLE_FILES);
  assert.notEqual(inspectCodeRabbitStatus(noFiles, { expectedHeadSha: SHA_A, sharedHead: true }).state, CODERABBIT_STATES.NO_REVIEWABLE_FILES);
  const evidenced = baseSnapshot({
    checkRuns: noFiles.checkRuns,
    reviews: [{ user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, state: "COMMENTED", submitted_at: "2026-12-04T10:01:00Z" }],
  });
  assert.equal(inspectCodeRabbitStatus(evidenced, { expectedHeadSha: SHA_A, sharedHead: true }).state, CODERABBIT_STATES.NO_REVIEWABLE_FILES);

  const mixedFinal = detectClaudeOutcome(
    {
      exitCode: 0,
      payload: [{ type: "result", subtype: "success", is_error: false, result: `Final review:\n${JSON.stringify({ verdict: "blocked", findings: [] })}\nNo issues found.` }],
    },
    SHA_A,
    {},
  );
  assert.equal(mixedFinal.status, REVIEW_STATUS.BLOCKED);
  const cleanSection = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: "Final review:\nNo issues found." }] },
    SHA_A,
    {},
  );
  assert.equal(cleanSection.status, REVIEW_STATUS.PASSED);

  const example = JSON.stringify({ verdict: "passed", findings: [] });
  const unfinished = detectClaudeOutcome(
    { exitCode: 0, payload: [{ type: "result", subtype: "success", is_error: false, result: `${example}\n{"findings":[` }] },
    SHA_A,
    {},
  );
  assert.equal(unfinished.status, REVIEW_STATUS.BLOCKED);
  const completeAfter = detectClaudeOutcome(
    {
      exitCode: 0,
      payload: [{
        type: "result",
        subtype: "success",
        is_error: false,
        result: `${example}\n${JSON.stringify({ verdict: "changes_requested", findings: [{ severity: "high", confidence: "high", file: "src/app.js", line: 4, explanation: "Missing check" }] })}`,
      }],
    },
    SHA_A,
    {},
  );
  assert.equal(completeAfter.status, REVIEW_STATUS.CHANGES_REQUESTED);

  const claudeMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "claude-code (code-review@claude-plugins-official)",
    reason: "clean",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const claudeComment = [{ id: 11, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: claudeMarker }];
  const superseded = evaluateFailover({
    snapshot: baseSnapshot({
      checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Review completed" } }],
      comments: claudeComment,
      reviewComments: [{ user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, path: "src/app.js", line: 4, body: "bug: missing check" }],
    }),
    priorState: parseFailoverStateMarker(claudeComment),
    options: { expectedHeadSha: SHA_A },
  });
  assert.equal(superseded.duplicateEvent, false);
  assert.equal(superseded.action, "COMPLETE_PRIMARY");
  assert.equal(superseded.status, REVIEW_STATUS.CHANGES_REQUESTED);

  const primaryMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "coderabbit",
    reason: "Finished",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const primaryComment = [{ id: 12, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: primaryMarker }];
  const preserved = evaluateFailover({
    snapshot: baseSnapshot({
      checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Review completed" } }],
      comments: primaryComment,
    }),
    priorState: parseFailoverStateMarker(primaryComment),
    options: { expectedHeadSha: SHA_A },
  });
  assert.equal(preserved.duplicateEvent, true);
  assert.equal(preserved.action, "PRESERVE_EXISTING");

  assert.equal(pullRequestSharesEligibleHead({ draft: false, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }, SHA_A), true);
  assert.equal(pullRequestSharesEligibleHead({ draft: true, head: { sha: SHA_A, repo: { id: 1 } }, base: { repo: { id: 1 } } }, SHA_A), false);
  assert.equal(pullRequestSharesEligibleHead({ draft: false, head: { sha: SHA_A, repo: { id: 2 } }, base: { repo: { id: 1 } } }, SHA_A), false);
  assert.equal(pullRequestSharesEligibleHead({ draft: false, head: { sha: SHA_B, repo: { id: 1 } }, base: { repo: { id: 1 } } }, SHA_A), false);

  const raw = JSON.stringify([
    { type: "user", message: { content: "SECRET_TOKEN=supersecretvalue" } },
    { type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." },
  ]);
  const sanitized = sanitizeClaudeExecutionPayload(raw);
  assert.equal(sanitized.includes("SECRET_TOKEN"), false);
  assert.equal(sanitized.includes("supersecretvalue"), false);
  assert.equal(detectClaudeOutcome({ exitCode: 0, rawJson: sanitized }, SHA_A, {}).status, REVIEW_STATUS.PASSED);
  const bare = JSON.stringify({ subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." });
  assert.equal(detectClaudeOutcome({ exitCode: 0, rawJson: sanitizeClaudeExecutionPayload(bare) }, SHA_A, {}).status, REVIEW_STATUS.PASSED);
  const limited = sanitizeClaudeExecutionPayload(JSON.stringify([
    { type: "result", subtype: "error", is_error: true, result: "hit your session limit while reading sk-ant-secretvalue" },
  ]));
  assert.equal(limited.includes("sk-ant"), false);
  assert.equal(detectClaudeOutcome({ exitCode: 1, rawJson: limited }, SHA_A, {}).reason, "claude_usage_exhausted");

  const olderFailure = baseSnapshot({
    statuses: [{ context: "CodeRabbit", state: "failure", description: "Review failed", created_at: "2026-12-04T10:00:00Z", updated_at: "2026-12-04T10:00:00Z", creator: { login: "coderabbitai[bot]", type: "Bot" } }],
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", completed_at: "2026-12-04T10:10:00Z", output: { title: "Review completed" } }],
  });
  assert.equal(inspectCodeRabbitStatus(olderFailure, { expectedHeadSha: SHA_A }).state, CODERABBIT_STATES.PASSED);
  const newerFailure = baseSnapshot({
    statuses: [{ context: "CodeRabbit", state: "failure", description: "Review failed", created_at: "2026-12-04T10:10:00Z", updated_at: "2026-12-04T10:10:00Z", creator: { login: "coderabbitai[bot]", type: "Bot" } }],
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", completed_at: "2026-12-04T10:00:00Z", output: { title: "Review completed" } }],
  });
  assert.equal(inspectCodeRabbitStatus(newerFailure, { expectedHeadSha: SHA_A }).state, CODERABBIT_STATES.PROVIDER_FAILURE);
  const unstampedFailure = baseSnapshot({
    statuses: [{ context: "CodeRabbit", state: "failure", description: "Review failed", creator: { login: "coderabbitai[bot]", type: "Bot" } }],
    checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", completed_at: "2026-12-04T10:10:00Z", output: { title: "Review completed" } }],
  });
  assert.equal(inspectCodeRabbitStatus(unstampedFailure, { expectedHeadSha: SHA_A }).state, CODERABBIT_STATES.PROVIDER_FAILURE);

  const emptyChanges = parseCodeRabbitFindings(baseSnapshot({
    reviews: [{ user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, state: "CHANGES_REQUESTED", body: "" }],
  }), SHA_A);
  assert.equal(emptyChanges.length, 1);
  const emptyComment = parseCodeRabbitFindings(baseSnapshot({
    reviews: [{ user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, state: "COMMENTED", body: "" }],
  }), SHA_A);
  assert.equal(emptyComment.length, 0);

  const incompleteSanitized = sanitizeClaudeExecutionPayload(JSON.stringify([
    { type: "result", subtype: "success", is_error: false, result: `${JSON.stringify({ verdict: "passed", findings: [] })}\nunable to review the diff` },
  ]));
  assert.equal(detectClaudeOutcome({ exitCode: 0, rawJson: incompleteSanitized }, SHA_A, {}).status, REVIEW_STATUS.BLOCKED);
  const cleanStructured = sanitizeClaudeExecutionPayload(JSON.stringify([
    { type: "result", subtype: "success", is_error: false, result: JSON.stringify({ verdict: "passed", findings: [] }) },
  ]));
  assert.equal(detectClaudeOutcome({ exitCode: 0, rawJson: cleanStructured }, SHA_A, {}).status, REVIEW_STATUS.PASSED);
  const otherHead = "c".repeat(40);
  const keptHead = sanitizeClaudeExecutionPayload(JSON.stringify([
    { type: "result", subtype: "success", is_error: false, result: JSON.stringify({ verdict: "changes_requested", findings: [{ severity: "high", confidence: "high", file: "src/app.js", line: 4, headSha: otherHead, explanation: "Missing null check" }] }) },
  ]));
  assert.equal(keptHead.includes(otherHead), true);
  assert.equal(detectClaudeOutcome({ exitCode: 0, rawJson: keptHead }, SHA_A, {}).status, REVIEW_STATUS.BLOCKED);
  const proseSanitized = sanitizeClaudeExecutionPayload(JSON.stringify([
    { type: "result", subtype: "success", is_error: false, result: "### High\nFile: `src/app.js:4`\nMissing null check" },
  ]));
  assert.equal(detectClaudeOutcome({ exitCode: 0, rawJson: proseSanitized }, SHA_A, {}).status, REVIEW_STATUS.CHANGES_REQUESTED);

  const republished = evaluateFailover({
    snapshot: baseSnapshot({
      checkRuns: [{ name: "CodeRabbit", app: CR_APP, head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Review completed" } }],
      comments: primaryComment,
      reviewComments: [{ user: { login: "coderabbitai[bot]", type: "Bot" }, commit_id: SHA_A, path: "src/app.js", line: 4, body: "bug: missing check" }],
    }),
    priorState: parseFailoverStateMarker(primaryComment),
    options: { expectedHeadSha: SHA_A, forceReevaluate: true },
  });
  assert.equal(republished.action, "COMPLETE_PRIMARY");
  assert.equal(republished.status, REVIEW_STATUS.CHANGES_REQUESTED);


  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const productRoot = fs.mkdtempSync(path.join(os.tmpdir(), "rf-actions-"));
  const productScripts = path.join(productRoot, "scripts");
  const productWorkflows = path.join(productRoot, ".github", "workflows");
  fs.mkdirSync(productScripts, { recursive: true });
  fs.mkdirSync(productWorkflows, { recursive: true });
  fs.writeFileSync(path.join(productWorkflows, "review-failover.yml"), "name: AI Review Failover\n");
  fs.writeFileSync(path.join(productWorkflows, "review-failover-publish.yml"), "name: AI Review Failover Publish\n");
  try {
    assert.equal(resolveReviewFailoverActionsDir(productScripts, {}), productWorkflows);
    assert.equal(resolveReviewFailoverActionsDir(scriptDir, { REVIEW_FAILOVER_ACTIONS_DIR: productWorkflows }), productWorkflows);
    assert.ok(["github-actions", "workflows"].includes(path.basename(resolveReviewFailoverActionsDir(scriptDir, {})))); // in the kit, or installed in a repository
  } finally {
    fs.rmSync(productRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});

test("dead-owner reclaim does not let a second waiter delete the replacement lock", async () => {
  const lockDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-reclaim-"));
  const key = "reclaim-race";
  const digest = crypto.createHash("sha256").update(key).digest("hex").slice(0, 32);
  fs.writeFileSync(path.join(lockDir, `${digest}.lock`), "2147483646:deadbeef\n");
  const workerPath = path.join(lockDir, "worker.mjs");
  const moduleUrl = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), "review-failover.mjs")).href;
  fs.writeFileSync(workerPath, `
    import { withShaPublishLock } from ${JSON.stringify(moduleUrl)};
    import fs from "node:fs";
    const [lockDir, key] = process.argv.slice(2);
    const flag = lockDir + "/inside";
    await withShaPublishLock(key, async () => {
      if (fs.existsSync(flag)) {
        console.error("OVERLAP");
        process.exit(2);
      }
      fs.writeFileSync(flag, String(process.pid));
      await new Promise((resolve) => setTimeout(resolve, 200));
      fs.unlinkSync(flag);
    }, { lockDir, timeoutMs: 8000, pollMs: 5 });
  `);
  const run = () => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [workerPath, lockDir, key], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (chunk) => {
      err += chunk;
    });
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, err }));
  });
  try {
    const [first, second] = await Promise.all([run(), run()]);
    assert.equal(first.status, 0, first.err);
    assert.equal(second.status, 0, second.err);
  } finally {
    fs.rmSync(lockDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});
test("PR #96 races: former-head reread excludes forks, and a stale run rolls back its marker", async () => {
  const scriptPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "review-failover.mjs");
  const passedMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.PASSED,
    provider: "coderabbit",
    reason: "Finished",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:05:00Z",
  });
  const blockedMarker = formatFailoverStateMarker({
    headSha: SHA_A,
    status: REVIEW_STATUS.BLOCKED,
    provider: "coderabbit",
    reason: "Review failed",
    terminal: true,
    findingsCount: 0,
    updatedAt: "2026-12-04T10:04:00Z",
  });
  const sameRepo = (number, sha) => ({
    number,
    state: "open",
    draft: false,
    head: { sha, repo: { id: 1 } },
    base: { repo: { id: 1 } },
    created_at: "2026-12-04T10:00:00Z",
    updated_at: "2026-12-04T10:00:00Z",
  });

  async function publish(server, args, env = {}) {
    const apiUrl = `http://127.0.0.1:${server.address().port}`;
    return new Promise((resolve, reject) => {
      const childEnv = { ...process.env, GITHUB_API_URL: apiUrl, GITHUB_TOKEN: "test-tok", ...env };
      delete childEnv.HEAD_SHA;
      delete childEnv.PR_NUMBER;
      const child = spawn(process.execPath, [scriptPath, ...args], { env: childEnv });
      let stderr = "";
      child.stderr.on("data", (chunk) => {
        stderr += chunk;
      });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stderr }));
    });
  }

  const formerWrites = [];
  let formerPosted = false;
  const latePr = sameRepo(10, SHA_A);
  const formerServer = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");
      const url = req.url || "";
      if (req.method === "POST") {
        const parsed = JSON.parse(body);
        formerWrites.push({ url, body: parsed });
        if (url === `/repos/org/app/statuses/${SHA_A}`) formerPosted = true;
        res.end(JSON.stringify({ id: formerWrites.length }));
        return;
      }
      if (url === "/user") {
        res.statusCode = 403;
        res.end("{}");
        return;
      }
      if (url === "/repos/org/app/actions/workflows/review-failover.yml") {
        res.end(JSON.stringify({ id: 42, path: TRUSTED_FAILOVER_WORKFLOW_PATH }));
        return;
      }
      if (url.startsWith("/repos/org/app/pulls?")) {
        const open = [
          sameRepo(7, SHA_B),
          sameRepo(8, SHA_A),
          { number: 11, state: "open", draft: false, head: { sha: SHA_A, repo: { id: 9 } }, base: { repo: { id: 1 } } },
        ];
        if (formerPosted) open.push(latePr);
        res.end(JSON.stringify(open));
        return;
      }
      const pull = url.match(/^\/repos\/org\/app\/pulls\/(7|8|10|11)$/);
      if (pull) {
        const number = Number(pull[1]);
        const sha = number === 7 ? SHA_B : SHA_A;
        const repoId = number === 11 ? 9 : 1;
        res.end(JSON.stringify({
          number,
          state: "open",
          draft: false,
          head: { sha, repo: { id: repoId } },
          base: { repo: { id: 1 } },
          created_at: "2026-12-04T10:00:00Z",
          updated_at: "2026-12-04T10:00:00Z",
        }));
        return;
      }
      if (url.includes("/commits/") && url.includes("/check-runs")) {
        res.end(JSON.stringify({
          check_runs: [{
            name: "CodeRabbit",
            app: CR_APP,
            head_sha: SHA_B,
            status: "completed",
            conclusion: "success",
            completed_at: "2026-12-04T10:06:00Z",
            output: { title: "Review completed" },
          }],
        }));
        return;
      }
      if (url.includes("/issues/8/comments")) {
        res.end(JSON.stringify([{ id: 8, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: passedMarker }]));
        return;
      }
      res.end("[]");
    });
  });

  const markerWrites = [];
  let markerPullReads = 0;
  const markerServer = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");
      const url = req.url || "";
      if (req.method === "POST" || req.method === "PATCH") {
        markerWrites.push({ method: req.method, url, body: JSON.parse(body) });
        res.end(JSON.stringify({ id: 70 }));
        return;
      }
      if (url === "/user") {
        res.statusCode = 403;
        res.end("{}");
        return;
      }
      if (url === "/repos/org/app/actions/workflows/review-failover.yml") {
        res.end(JSON.stringify({ id: 42, path: TRUSTED_FAILOVER_WORKFLOW_PATH }));
        return;
      }
      if (url.startsWith("/repos/org/app/pulls?")) {
        res.end(JSON.stringify([sameRepo(7, SHA_A)]));
        return;
      }
      if (url === "/repos/org/app/pulls/7") {
        markerPullReads += 1;
        const sha = markerPullReads <= 3 ? SHA_A : SHA_B;
        res.end(JSON.stringify(sameRepo(7, sha)));
        return;
      }
      if (url.includes("/commits/") && url.includes("/check-runs")) {
        res.end(JSON.stringify({
          check_runs: [{
            name: "CodeRabbit",
            app: CR_APP,
            head_sha: SHA_A,
            status: "completed",
            conclusion: "success",
            completed_at: "2026-12-04T10:06:00Z",
            output: { title: "Review completed" },
          }],
        }));
        return;
      }
      if (url.includes("/issues/7/comments")) {
        res.end(JSON.stringify([{ id: 70, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:04:00Z", body: blockedMarker }]));
        return;
      }
      res.end("[]");
    });
  });

  await new Promise((resolve) => formerServer.listen(0, "127.0.0.1", resolve));
  await new Promise((resolve) => markerServer.listen(0, "127.0.0.1", resolve));
  const bundleDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-former-"));
  fs.writeFileSync(path.join(bundleDir, "meta.json"), JSON.stringify({
    pr_number: "7",
    head_sha: SHA_B,
    previous_head_sha: SHA_A,
    needs_fallback: false,
  }));
  const publishArgs = [
    "--mode", "publish-workflow-run",
    "--repo", "org/app",
    "--download-outcome", "success",
    "--workflow-run-event", "pull_request",
    "--workflow-run-action", "completed",
    "--workflow-run-path", TRUSTED_FAILOVER_WORKFLOW_PATH,
    "--workflow-run-workflow-id", "42",
  ];
  try {
    const former = await publish(formerServer, [
      ...publishArgs,
      "--bundle-dir", bundleDir,
      "--workflow-run-head-sha", SHA_B,
      "--workflow-run-pr-number", "7",
      "--publish-lock-sha", SHA_B,
    ]);
    const duringPublish = formerWrites.filter((entry) => entry.url === `/repos/org/app/statuses/${SHA_A}`);
    assert.equal(former.status, 0, former.stderr);
    assert.equal(duringPublish.length, 0);
    const reconciled = await publish(formerServer, [
      "--mode", "recompute-former-head",
      "--repo", "org/app",
      "--pr", "7",
      "--head-sha", SHA_A,
      "--publish-lock-sha", SHA_A,
    ]);
    const formerStatuses = formerWrites.filter((entry) => entry.url === `/repos/org/app/statuses/${SHA_A}`);
    assert.equal(reconciled.status, 0, reconciled.stderr);
    assert.equal(formerStatuses[0]?.body?.state, "success");
    assert.equal(formerStatuses.at(-1)?.body?.state, "pending");
    assert.ok(formerStatuses.length >= 2);

    const pendingWrites = [];
    const pendingServer = http.createServer((req, res) => {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        res.setHeader("Content-Type", "application/json");
        const url = req.url || "";
        if (req.method === "POST") {
          pendingWrites.push(JSON.parse(body));
          res.end(JSON.stringify({ id: pendingWrites.length }));
          return;
        }
        if (url === "/user") {
          res.statusCode = 403;
          res.end("{}");
          return;
        }
        if (url === "/repos/org/app/actions/workflows/review-failover.yml") {
          res.end(JSON.stringify({ id: 42, path: TRUSTED_FAILOVER_WORKFLOW_PATH }));
          return;
        }
        if (url.startsWith("/repos/org/app/pulls?")) {
          res.end(JSON.stringify([sameRepo(8, SHA_A)]));
          return;
        }
        if (url === "/repos/org/app/pulls/8") {
          res.end(JSON.stringify(sameRepo(8, SHA_A)));
          return;
        }
        if (url.includes("/issues/8/comments")) {
          res.end(JSON.stringify([{ id: 8, user: { login: "github-actions[bot]" }, created_at: "2026-12-04T10:05:00Z", body: passedMarker }]));
          return;
        }
        if (url.includes("/commits/") && url.includes("/statuses")) {
          res.end(JSON.stringify([{ context: FAILOVER_CHECK_NAME, state: "pending", created_at: "2099-01-01T00:00:00Z", updated_at: "2099-01-01T00:00:00Z" }]));
          return;
        }
        res.end("[]");
      });
    });
    await new Promise((resolve) => pendingServer.listen(0, "127.0.0.1", resolve));
    try {
      const guarded = await publish(pendingServer, [
        "--mode", "recompute-former-head",
        "--repo", "org/app",
        "--pr", "8",
        "--head-sha", SHA_A,
        "--publish-lock-sha", SHA_A,
      ]);
      assert.equal(guarded.status, 0, guarded.stderr);
      assert.ok(pendingWrites.length >= 1);
      assert.equal(pendingWrites.every((entry) => entry.state === "pending"), true);
    } finally {
      pendingServer.closeAllConnections?.();
      pendingServer.close();
    }


    const stale = await publish(markerServer, [
      ...publishArgs,
      "--download-outcome", "failure",
      "--workflow-run-head-sha", SHA_A,
      "--workflow-run-pr-number", "7",
      "--publish-lock-sha", SHA_A,
    ]);
    const markerEdits = markerWrites.filter((entry) => entry.url === "/repos/org/app/issues/comments/70");
    assert.match(stale.stderr, /marker_update_rolled_back_stale_head/);
    assert.equal(stale.status, 1);
    assert.ok(markerEdits.length >= 2, `pull reads ${markerPullReads}`);
    assert.match(markerEdits[0].body.body, /PASSED/);
    assert.equal(markerEdits.at(-1).body.body, blockedMarker);
  } finally {
    fs.rmSync(bundleDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    formerServer.closeAllConnections?.();
    markerServer.closeAllConnections?.();
    formerServer.close();
    markerServer.close();
  }
});
