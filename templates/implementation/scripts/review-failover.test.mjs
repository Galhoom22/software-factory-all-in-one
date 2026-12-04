#!/usr/bin/env node
/**
 * Deterministic mocked integration & unit tests for review-failover.mjs.
 * Covers all 9 required scenarios without calling live Claude or CodeRabbit APIs.
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  CODERABBIT_STATES,
  DEFAULT_DISALLOWED_TOOLS,
  OFFICIAL_PLUGIN_COMMAND,
  OFFICIAL_PLUGIN_ID,
  REVIEW_STATUS,
  buildLocalClaudeArgs,
  detectClaudeOutcome,
  deduplicateFindings,
  formatFailoverStateMarker,
  inspectCodeRabbitStatus,
  orchestrateReview,
  redactSecrets,
} from "./review-failover.mjs";

const SHA_A = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SHA_B = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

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
      env: hasAuth ? { CLAUDE_CODE_OAUTH_TOKEN: "oauth-test-placeholder" } : {},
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "success", output: { title: "Finished" }, completed_at: "2026-12-04T10:01:00Z" }],
    reviewComments: [{ user: { login: "coderabbitai[bot]" }, commit_id: SHA_A, path: "src/app.js", line: 12, body: "Major: Null check missing" }],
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" }, completed_at: "2026-12-04T10:01:00Z" }],
    comments: [{ id: 1, user: { login: "coderabbitai[bot]" }, created_at: "2026-12-04T10:01:00Z", body: "Rate limit exceeded. Try again later." }],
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "in_progress", started_at: "2026-12-04T10:00:00Z", output: { title: "Review in progress" } }],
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
  });
  const harness = makeDeps(snap, {
    claudeRunImpl: async () => ({
      exitCode: 1,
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_B, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "failure", output: { title: "Review failed" } }],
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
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
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "in_progress", started_at: "2026-12-04T10:01:00Z", output: { title: "Review in progress" } }],
  });
  const pendingHarness = makeDeps(pendingSnap, { nowMs: Date.parse("2026-12-04T10:02:00Z") });
  const pendingRes = await orchestrateReview(pendingHarness.deps, { expectedHeadSha: SHA_A });
  assert.equal(pendingHarness.getClaudeCalls(), 0);
  assert.equal(pendingRes.status, REVIEW_STATUS.PENDING);

  const draftRes = inspectCodeRabbitStatus(baseSnapshot({ pullRequest: { draft: true } }), { expectedHeadSha: SHA_A });
  assert.equal(draftRes.eligible, false);
  assert.equal(draftRes.eligibilityReason, "pr_draft");
});

test("Security invariants: no --bare in OAuth local CLI args, read-only disallowed tools, secret redaction, API billing blocked", async () => {
  const args = buildLocalClaudeArgs({ repo: "org/repo", prNumber: 9, headSha: SHA_A, commentOnPr: true });
  assert.ok(!args.includes("--bare"), "OAuth sessions must not pass --bare");
  assert.ok(args.includes("--disallowedTools"));
  assert.ok(args[args.indexOf("--disallowedTools") + 1].includes("Edit"));
  assert.ok(DEFAULT_DISALLOWED_TOOLS.includes("Bash(gh pr merge:*)"));

  const fakeGh = "ghp_" + "A".repeat(24);
  const fakeAnt = "sk-" + "ant-api03-" + "B".repeat(20);
  const redacted = redactSecrets(`auth ${fakeGh} and ${fakeAnt}`);
  assert.ok(!redacted.includes(fakeGh));
  assert.ok(!redacted.includes(fakeAnt));

  const snap = baseSnapshot({
    checkRuns: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }],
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

test("CLI integration via HTTP mock GitHub API exercises evaluate-primary and finalize-fallback end-to-end", async () => {
  const postedChecks = [];
  const postedComments = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => { body += c; });
    req.on("end", () => {
      res.setHeader("Content-Type", "application/json");
      if (req.method === "GET" && req.url === "/repos/org/app/pulls/7") {
        res.end(JSON.stringify({ number: 7, state: "open", draft: false, head: { sha: SHA_A }, created_at: "2026-12-04T10:00:00Z", updated_at: "2026-12-04T10:00:00Z" }));
      } else if (req.method === "GET" && req.url.includes("/check-runs")) {
        res.end(JSON.stringify({ check_runs: [{ name: "CodeRabbit", head_sha: SHA_A, status: "completed", conclusion: "neutral", output: { title: "Review rate limited" } }] }));
      } else if (req.method === "GET" && req.url.endsWith("/status")) {
        res.end(JSON.stringify({ statuses: [] }));
      } else if (req.method === "GET" && req.url.includes("/issues/7/comments")) {
        res.end(JSON.stringify([]));
      } else if (req.method === "GET" && req.url.includes("/pulls/7/reviews")) {
        res.end(JSON.stringify([]));
      } else if (req.method === "GET" && req.url.includes("/pulls/7/comments")) {
        res.end(JSON.stringify([]));
      } else if (req.method === "POST" && req.url === "/repos/org/app/check-runs") {
        postedChecks.push(JSON.parse(body));
        res.end(JSON.stringify({ id: 1 }));
      } else if (req.method === "POST" && req.url === "/repos/org/app/issues/7/comments") {
        postedComments.push(JSON.parse(body));
        res.end(JSON.stringify({ id: 2 }));
      } else {
        res.statusCode = 404;
        res.end("{}");
      }
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const apiUrl = `http://127.0.0.1:${port}`;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rf-cli-"));
  const ghOut = path.join(tmpDir, "github_output.txt");
  const execPass = path.join(tmpDir, "exec-pass.json");
  const execQuota = path.join(tmpDir, "exec-quota.json");
  fs.writeFileSync(execPass, JSON.stringify([{ type: "system", subtype: "init", session_id: "s1" }, { type: "result", subtype: "success", is_error: false, result: "No issues found. Checked for bugs and CLAUDE.md compliance." }]));
  fs.writeFileSync(execQuota, JSON.stringify([{ type: "result", subtype: "error_during_execution", is_error: true, errors: ["You've hit your weekly limit"] }]));
  const scriptPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "review-failover.mjs");
  const runCli = (args, extraEnv = {}) =>
    new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [scriptPath, ...args], { env: { ...process.env, ...extraEnv } });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => { stdout += d; });
      child.stderr.on("data", (d) => { stderr += d; });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stdout, stderr }));
    });

  try {
    const evalRun = await runCli(["--mode", "evaluate-primary", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
    });
    assert.equal(evalRun.status, 0);
    const outText = fs.readFileSync(ghOut, "utf8");
    assert.match(outText, /needs_fallback=true/);
    assert.match(outText, /primary_state=RATE_LIMITED/);

    const passRun = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A, "--execution-file", execPass], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
    });
    assert.equal(passRun.status, 0);
    assert.equal(postedChecks.at(-1).conclusion, "success");

    const blockedRun = await runCli(["--mode", "finalize-fallback", "--repo", "org/app", "--pr", "7", "--head-sha", SHA_A, "--execution-file", execQuota], {
      GITHUB_API_URL: apiUrl,
      GITHUB_TOKEN: "test-tok",
      GITHUB_OUTPUT: ghOut,
      CLAUDE_EXIT_CODE: "1",
    });
    assert.equal(blockedRun.status, 1);
    assert.equal(postedChecks.at(-1).conclusion, "failure");
    assert.match(postedComments.at(-1).body, /AI Review Failover Status: `BLOCKED`/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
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
        user: { login: "coderabbitai[bot]" },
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
      result: 'Reviewed diff.\n{"verdict":"changes_requested","findings":[{"severity":"high","confidence":"high","file":"src/auth.ts","line":18,"explanation":"Missing tenant check","evidence":"line 18 queries without orgId","reproductionOrValidation":"call GET /api/items with foreign id","recommendedFix":"scope query by orgId"}]}',
    }),
  ].join("\n");
  const outcome = detectClaudeOutcome({ exitCode: 0, rawJson: ndjsonRaw }, SHA_B, {});
  assert.equal(outcome.ok, true);
  assert.equal(outcome.status, REVIEW_STATUS.CHANGES_REQUESTED);
  assert.equal(outcome.findings.length, 1);
  assert.equal(outcome.findings[0].file, "src/auth.ts");
});
