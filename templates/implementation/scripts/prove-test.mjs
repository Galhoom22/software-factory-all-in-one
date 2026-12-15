#!/usr/bin/env node
/**
 * Negative-test proof: a new test must FAIL when the non-test part of the change is removed.
 * A test that still passes without the fix proves nothing and misleads the reviewer.
 *
 *   node scripts/prove-test.mjs <base-ref> [--test-path <path>]... -- <focused test command...>
 *
 * Runs the command with the fix (it must pass, or the command itself is broken), reverses the
 * non-test hunks of <base-ref>...HEAD, runs it again (it must fail), then re-applies them (also
 * on error or Ctrl+C). Refuses a dirty tree, untracked files included, so it can never hide or
 * overwrite uncommitted work. Without --test-path, common test locations are detected.
 * Exit 0 PROVEN · 1 FAILED (test passed without the fix) · 2 MISCONFIGURED (incl. interrupted).
 * Run by the reviewer (not the builder) on a committed branch — 07-judgment/verification-engineering.md.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const USAGE = "usage: prove-test.mjs <base-ref> [--test-path <path>]... -- <test command...>";
const TEST_PATH = /(^|\/)(tests?|spec|__tests__)\/|\.(test|spec)\.[^/]+$|(^|\/)(test|spec)_[^/]+$|_(test|spec)\.[^/]+$|Test\.php$/;

function verdict(status, detail, code) {
  console.log(`PROOF: status=${status} ${detail}`);
  process.exit(code);
}
const misconfigured = (reason) => verdict("MISCONFIGURED", `reason=${reason}`, 2);
const git = (args, opts = {}) => spawnSync("git", args, { encoding: "utf8", ...opts });

const args = process.argv.slice(2);
const sep = args.indexOf("--");
if (sep < 1 || sep === args.length - 1) {
  console.error(USAGE);
  process.exit(2);
}
const [base, ...opts] = args.slice(0, sep);
const command = args.slice(sep + 1);
const testPaths = [];
for (let i = 0; i < opts.length; i += 2) {
  if (opts[i] !== "--test-path" || !opts[i + 1]) {
    console.error(USAGE);
    process.exit(2);
  }
  testPaths.push(opts[i + 1].replace(/\\/g, "/").replace(/\/$/, ""));
}

const top = git(["rev-parse", "--show-toplevel"]);
if (top.status !== 0) misconfigured("not-a-git-repository");
process.chdir(top.stdout.trim());
if (git(["rev-parse", "--verify", "--quiet", `${base}^{commit}`]).status !== 0) misconfigured(`invalid-base-ref base=${base}`);
if (git(["status", "--porcelain", "--untracked-files=all"]).stdout.trim()) misconfigured("working-tree-not-clean");

const isTest = (file) => (testPaths.length ? testPaths.some((t) => file === t || file.startsWith(`${t}/`)) : TEST_PATH.test(file));
const changed = git(["diff", "--name-only", "-z", `${base}...HEAD`]).stdout.split("\0").filter(Boolean);
const nonTest = changed.filter((f) => !isTest(f));
if (!changed.some(isTest)) misconfigured("no-test-change");
if (!nonTest.length) misconfigured("no-non-test-change");

const patch = git(["diff", "--binary", `${base}...HEAD`, "--", ...nonTest], { encoding: "buffer", maxBuffer: 1 << 30 }).stdout;
if (!patch.length) misconfigured("empty-revert-patch");
const patchFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "prove-test-")), "fix.patch");
fs.writeFileSync(patchFile, patch);

let reverted = false;
function restore() {
  if (!reverted) return;
  if (git(["apply", patchFile]).status !== 0) {
    console.error(`PROOF: restore failed; the fix patch is kept at ${patchFile} (git apply it)`);
    process.exit(2);
  }
  reverted = false;
}
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { restore(); process.exit(2); });

// shell on Windows so npm/npx/composer .cmd shims resolve; quote so a path with spaces stays one argument.
// The command comes from the reviewer, not from the diff.
const shell = process.platform === "win32";
// Windows argv rules: backslashes before a quote, and trailing ones before the closing quote, are doubled.
const quote = (a) => (shell && /[\s"]/.test(a) ? `"${a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1")}"` : a);
const runTest = () => spawnSync(quote(command[0]), command.slice(1).map(quote), { stdio: "inherit", shell });
// 130/143 = a runner that caught Ctrl+C / SIGTERM and exited 128+signal: not a test result.
const interrupted = (r) => r.error || r.signal || r.status === null || r.status === 130 || r.status === 143;

// Fail closed: a command that is missing, mistyped or broken also exits non-zero, which would read as PROVEN.
// So the test must first pass WITH the fix; only then does a failure without it mean something.
const withFix = runTest();
if (interrupted(withFix)) misconfigured(`test-command-did-not-run cmd=${command[0]}`);
if (withFix.status !== 0) misconfigured(`test-fails-with-fix test_exit=${withFix.status}`);

if (git(["apply", "-R", patchFile]).status !== 0) misconfigured("revert-did-not-apply");
reverted = true;
let run;
try {
  run = runTest();
} finally {
  restore();
}
fs.rmSync(path.dirname(patchFile), { recursive: true, force: true });

if (interrupted(run)) misconfigured("test-run-interrupted");
if (run.status === 0) verdict("FAILED", "reason=test-passed-without-fix", 1);
verdict("PROVEN", `test_exit=${run.status}`, 0);
