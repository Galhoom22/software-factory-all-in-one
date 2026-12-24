#!/usr/bin/env node
/**
 * Negative-test proof: a new test must FAIL when the non-test part of the change is removed.
 * A test that still passes without the fix proves nothing and misleads the reviewer.
 *
 *   node scripts/prove-test.mjs <base-ref> [--test-path <path>]... [--expect <text>] -- <focused test command...>
 *
 * Runs the command with the fix (it must pass, or the command itself is broken), reverses the
 * non-test hunks of <base-ref>...HEAD, runs it again (it must fail on an assertion: a test that
 * could not load has proved nothing). Then it takes the changed tests away too and runs once more: a failed
 * assertion that is also there without them, or that the passing run prints too, comes from something else.
 * Everything is put back at the end (also on error or Ctrl+C).
 * --expect asks for more: the failure must also print this text, and the passing run must not. It never
 * replaces the failed assertion. A runner whose assertions are not recognised here gives no proof: use one
 * of the assertion libraries listed under ASSERTION, or judge that run yourself. When the
 * fix adds the module itself, commit an empty version of it first (same exports, no behaviour) and pass
 * that commit as <base-ref>. Refuses a dirty tree, untracked files included, so it can never hide or
 * overwrite uncommitted work. Without --test-path, common test locations are detected.
 * Exit 0 PROVEN · 1 FAILED (test passed without the fix) · 2 MISCONFIGURED (incl. interrupted).
 * --self-test checks how runner outputs are read.
 * Run by the reviewer (not the builder) on a committed branch — 07-judgment/verification-engineering.md.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const USAGE = "usage: prove-test.mjs <base-ref> [--test-path <path>]... [--expect <text>] -- <test command...>";
// How runners report a test that never ran, and an assertion that failed. Both read the runner's own lines, not a word
// that a message or a printed source line happens to hold: "panic", "ReferenceError" and "--- FAIL" alone prove nothing.
const NOT_LOADED = new RegExp([
  String.raw`^\W*(?:E\s+)?(?:Uncaught )?(?:[\w.]+\.)?(?:SyntaxError|ImportError|ModuleNotFoundError|TS\w*Error)\b(?: \[\w+\])?:`,
  String.raw`^\W*(?:E\s+)?(?:\w*Error(?: \[\w+\])?: )?Cannot find (?:module|package)\b`,
  String.raw`^\W*(?:Uncaught )?TypeError: .* is not a (?:function|constructor)\b`,
  String.raw`^.{0,40}\bError: (?:Class "[^"]+" not found|Call to undefined (?:function|method))`,
  String.raw`^\W*(?:ERROR collecting|Test suite failed to run|[Nn]o tests? (?:found|ran|executed|to run|files found))\b`,
  String.raw`\berror (?:TS|CS)\d+:|^error\[E\d+\]|\[build failed\]|:\d+:\d+: undefined: \w|\berror: cannot find symbol|^\W*Compilation failed`,
].join("|"), "m");
/** Go prints t.Log, t.Fatal and t.Error alike, so only a message that compares two values shows a failed assertion. The text of one message, not of the next. */
const GO_TEXT = String.raw`(?:(?!_test\.go:\d|\n\S)[\s\S]){0,300}?`;
const ASSERTION = new RegExp([
  // Never behind another error's name: "Error: AssertionError: …" only quotes one.
  String.raw`(?<!\b\w*(?:Error|Exception): .*)\bAssertion(?:Failed)?(?:Error|Exception)\b(?: \[\w+\])?(?::|'|\s*$)`,
  String.raw`^\W*(?:\d+\) )?Failed asserting\b|\bassertion failed: |\bassertion [\x60'"].*[\x60'"] failed\b|\bAssert\.\w+\(\) Failure`,
  String.raw`^E\s+assert\b|^FAILED .* - assert\b`,
  String.raw`\bexpect\((?:received|element|locator|page|string|jest\.fn\(\))\)\.[\s\S]{0,600}?^\W*Received\b`,
  // A comparison counts only in the shape a runner prints it: Go's file:line, RSpec's block, "Expected:" over "Actual:".
  String.raw`^\s+\S+_test\.go:\d+: ${GO_TEXT}(?:\bgot\b${GO_TEXT}\b(?:want|expected)|\b(?:want|expected)\b${GO_TEXT}\b(?:got|actual)\b|\S = \S${GO_TEXT}\bwant\b|[\d"'\]] != [\d"'\[-])`,
  String.raw`Failure\/Error:[\s\S]{0,800}?^\s*expected\b.*\s+got\b|^\s*Expected: .*\r?\n\s*(?:Actual|But was): `,
  String.raw`\bXCTAssert\w* failed|^\s*Error Trace:[\s\S]{0,2000}?^\s*Error:\s+\S`,
].join("|"), "im");
/** Every failed assertion of a run, by its own lines, with how often it is there. Times and line numbers differ from run to run and say nothing. */
function assertionsIn(output) {
  const found = new Map();
  for (const m of output.matchAll(new RegExp(ASSERTION, "gim"))) {
    const start = output.lastIndexOf("\n", m.index) + 1;
    const end = output.indexOf("\n", m.index + m[0].length);
    const lines = output.slice(start, end < 0 ? undefined : end).replace(/\b\d+(?:\.\d+)? ?m?s\b|(?<=\.\w+):\d+(?::\d+)?/g, "").trim();
    found.set(lines, (found.get(lines) ?? 0) + 1);
  }
  return found;
}
/** The first failed assertion of a run that the other runs do not hold as often. */
const onlyIn = (output, ...others) => {
  const elsewhere = others.map(assertionsIn);
  return [...assertionsIn(output)].find(([lines, count]) => elsewhere.every((run) => (run.get(lines) ?? 0) < count))?.[0];
};
/** A Go test that crashed: its log lines look like the lines of a failed assertion. */
const CRASHED = /^panic: /m;
const TEST_PATH = /(^|\/)(tests?|spec|__tests__)\/|\.(test|spec)\.[^/]+$|(^|\/)(test|spec)_[^/]+$|_(test|spec)\.[^/]+$|Test\.php$/;

function verdict(status, detail, code) {
  console.log(`PROOF: status=${status} ${detail}`);
  process.exit(code);
}
const misconfigured = (reason) => verdict("MISCONFIGURED", `reason=${reason}`, 2);
const git = (args, opts = {}) => spawnSync("git", args, { encoding: "utf8", maxBuffer: 1 << 30, ...opts });
/** A patch git can apply, whatever diff tool, colours and prefixes the reviewer's own settings ask for. A rename is a file gone and a file new. */
const DIFF = ["diff", "--no-ext-diff", "--no-textconv", "--no-color", "--no-renames", "--src-prefix=a/", "--dst-prefix=b/"];
const APPLY = ["apply", "--whitespace=nowarn"];

const args = process.argv.slice(2);
if (args.join() === "--self-test") {
  // What real runners print: a failed assertion, a test that never loaded, and a crash that proves nothing.
  const cases = [
    ["none", "--- FAIL: TestOrder (0.00s)\npanic: runtime error: invalid memory address"],
    ["none", "    sum_test.go:9: loading fixture\n--- FAIL: TestSum (0.00s)\npanic: runtime error: index out of range"],
    ["proven", "    sum_test.go:9: \n        \tError Trace:\tsum_test.go:9\n        \tError:      \tReceived unexpected error:\n        \t            \tboom"],
    ["none", "ReferenceError: expect is not defined\nexpect(total).toBe(10)"],
    ["none", "ReferenceError: expect is not defined\nexpect(received).toBe(10)"],
    ["none", ">       assert total(3) == 4\nE       NameError: name 'total' is not defined"],
    ["none", "Error: Unexpected response: expected JSON but got HTML\n    at load (src/a.mjs:3:9)"],
    ["none", "Error: AssertionError: log parser not configured\n    at Object.<anonymous> (test.cjs:1:39)"],
    ["none", "Error: signature assertion has failed, got 3 bytes, want 32"],
    ["none", "  Failure/Error: expect(sum).to eq 4\n\n  NoMethodError:\n    undefined method"],
    ["proven", "AssertionError [ERR_ASSERTION]: SyntaxError was not returned"],
    ["proven", "    expect(received).toBe(expected) // Object.is equality\n\n    Expected: 4\n    Received: 3\n      at x.test.js"],
    ["proven", "expect(received).toBeTruthy()\n\nReceived: false"],
    ["proven", "AssertionError: expected 3 to be 4 // Object.is equality"],
    ["proven", ">       assert add(1) == 3\nE       assert 2 == 3"],
    ["proven", "--- FAIL: TestSum (0.00s)\n    sum_test.go:9: got 3, want 4"],
    ["proven", "--- FAIL: TestSum (0.00s)\n    sum_test.go:9: Sum(1, 2) = 4, want 3"],
    ["proven", "--- FAIL: TestSum (0.00s)\n    sum_test.go:9: Sum() mismatch:\n        want: 3\n        got:  4"],
    ["proven", "--- FAIL: TestSum (0.00s)\n    sum_test.go:9: Sum() mismatch (-want +got):\n        -3\n        +4"],
    ["none", "--- FAIL: TestOrder (0.00s)\n    order_test.go:14: database unavailable"],
    ["none", "--- FAIL: TestOrder (0.00s)\n    order_test.go:14: open testdata/order.json: no such file or directory"],
    ["none", "--- FAIL: TestOrder (5.00s)\n    order_test.go:14: timed out after 5s waiting for the queue"],
    ["none", "    order_test.go:9: got the fixture\n    order_test.go:14: want a database, none here"],
    ["proven", "        \tError Trace:\tx.go\n        \tError:      \tNot equal: \n        \t            \texpected: 4\n        \t            \tactual  : 3"],
    ["proven", "Failed asserting that 3 is identical to 4."],
    ["proven", "Expected response status code [200] but received 500.\nFailed asserting that 500 is identical to 200."],
    ["proven", "assertion `left == right` failed\n  left: 3\n right: 4"],
    ["proven", "Assert.Equal() Failure: Values differ\nExpected: 4\nActual:   3"],
    ["proven", "org.opentest4j.AssertionFailedError: expected: <4> but was: <3>"],
    ["proven", "java.lang.AssertionError\n\tat Foo"],
    ["proven", "  Failure/Error: expect(sum).to eq 4\n\n       expected: 4\n            got: 3"],
    ["proven", "Expected: <4>\n  Actual: <3>"],
    ["proven", "  code: 'ERR_ASSERTION',\n  name: 'AssertionError'"],
    ["load", "Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/x/src/added.mjs' imported from"],
    ["load", "  ● Test suite failed to run\n\n    Cannot find module './x'"],
    ["load", "SyntaxError: The requested module './a.mjs' does not provide an export named 'b'"],
    ["load", "E   ModuleNotFoundError: No module named 'x'"],
    ["load", "./sum_test.go:8:6: undefined: Sum\nFAIL\tx [build failed]"],
    ["load", "TypeError: sum is not a function"],
    ["load", "PHP Fatal error:  Uncaught Error: Class \"App\\X\" not found in"],
    ["load", "Error: Call to undefined method App\\X::y()"],
    ["load", "error[E0425]: cannot find function `x`"],
    ["load", "src/a.ts(3,1): error TS2305: Module has no exported member"],
    ["load", "No tests found, exiting with code 1"],
  ];
  // One line for each run: it fails, it passes with the fix, it fails without the changed test as well.
  const fails = "AssertionError: 1 == 2";
  const attributed = [
    [true, onlyIn(fails, "ok", "")],
    [false, onlyIn(`Example ${fails}\nTypeError: broken`, `Example ${fails}`, "")],
    [false, onlyIn(`${fails}\n✖ old (3.1ms)`, "ok", `${fails}\n✖ old (2ms)`)],
    [false, onlyIn("    a_test.go:9: got 3, want 4", "ok", "    a_test.go:7: got 3, want 4")],
    [true, onlyIn(`${fails}\n${fails}`, "ok", fails)],
  ];
  if (attributed.some(([want, got]) => want !== Boolean(got))) {
    console.error("prove-test self-test: a failed assertion is taken for that of the changed test, or not taken for it");
    process.exit(1);
  }
  const kind = (out) => (NOT_LOADED.test(out) ? "load" : !CRASHED.test(out) && ASSERTION.test(out) ? "proven" : "none");
  const wrong = cases.filter(([want, out]) => kind(out) !== want);
  for (const [want, out] of wrong) console.error(`prove-test self-test: expected ${want}, got ${kind(out)}: ${out}`);
  if (!wrong.length) console.log(`prove-test self-test: ok (${cases.length} runner outputs)`);
  process.exit(wrong.length ? 1 : 0);
}
const sep = args.indexOf("--");
if (sep < 1 || sep === args.length - 1) {
  console.error(USAGE);
  process.exit(2);
}
const [base, ...opts] = args.slice(0, sep);
const command = args.slice(sep + 1);
const testPaths = [];
let expected = "";
for (let i = 0; i < opts.length; i += 2) {
  if (!["--test-path", "--expect"].includes(opts[i]) || !opts[i + 1]) {
    console.error(USAGE);
    process.exit(2);
  }
  if (opts[i] === "--expect") expected = opts[i + 1];
  else testPaths.push(opts[i + 1].replace(/\\/g, "/").replace(/\/$/, ""));
}

const top = git(["rev-parse", "--show-toplevel"]);
if (top.status !== 0) misconfigured("not-a-git-repository");
process.chdir(top.stdout.trim());
if (git(["rev-parse", "--verify", "--quiet", `${base}^{commit}`]).status !== 0) misconfigured(`invalid-base-ref base=${base}`);
if (git(["status", "--porcelain", "--untracked-files=all"]).stdout.trim()) misconfigured("working-tree-not-clean");

const isTest = (file) => (testPaths.length ? testPaths.some((t) => file === t || file.startsWith(`${t}/`)) : TEST_PATH.test(file));
const changed = git([...DIFF, "--name-only", "-z", `${base}...HEAD`]).stdout.split("\0").filter(Boolean);
const nonTest = changed.filter((f) => !isTest(f));
if (!changed.some(isTest)) misconfigured("no-test-change");
if (!nonTest.length) misconfigured("no-non-test-change");

const patchOf = (files) => git([...DIFF, "--binary", `${base}...HEAD`, "--", ...files], { encoding: "buffer" }).stdout;
const patches = [["fix.patch", patchOf(nonTest)], ["tests.patch", patchOf(changed.filter(isTest))]];
if (patches.some(([, patch]) => !patch.length)) misconfigured("empty-revert-patch");
const original = new Map(changed.filter((f) => fs.lstatSync(f, { throwIfNoEntry: false })?.isFile()).map((f) => [f, fs.readFileSync(f)]));
let patchDir = "";
const reverted = []; // the patches taken back so far, the last one first
let restoreFailed = false;
// Every way out takes the patch with it, except a failed restore, which needs it.
process.on("exit", () => {
  if (patchDir && !restoreFailed) fs.rmSync(patchDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});
function restore() {
  if (!reverted.length) return;
  while (reverted.length) {
    if (git([...APPLY, reverted[0]]).status !== 0) {
      restoreFailed = true;
      console.error(`PROOF: restore failed; apply what is missing with git apply, in this order: ${reverted.join(", ")}`);
      process.exit(2);
    }
    reverted.shift();
  }
  // git apply writes the line endings of this machine's settings; the files get back the exact bytes they had.
  for (const [file, bytes] of original) if (!fs.readFileSync(file).equals(bytes)) fs.writeFileSync(file, bytes);
}
function revert([name, patch]) {
  const file = path.join(patchDir, name);
  fs.writeFileSync(file, patch);
  if (git([...APPLY, "-R", file]).status !== 0) {
    restore();
    misconfigured("revert-did-not-apply");
  }
  reverted.unshift(file);
}
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { restore(); process.exit(2); });

/**
 * Windows starts a program directly, but a .cmd shim (npm, npx, composer, vendor/bin) only through cmd.exe, which would
 * read "login|refund" as two commands. There each argument is quoted by the argv rules (backslashes before a quote and at
 * the end are doubled), and every sign cmd.exe acts on is escaped twice: once for this line, once for the shim's own %*.
 */
function launcher([program, ...rest]) {
  if (process.platform !== "win32") return [program, rest, {}];
  const names = path.extname(program) ? [program] : (process.env.PATHEXT || ".COM;.EXE;.BAT;.CMD").split(";").map((ext) => program + ext);
  const folders = /[\\/]/.test(program) ? [""] : [".", ...(process.env.Path ?? process.env.PATH ?? "").split(path.delimiter)];
  const found = folders.flatMap((dir) => names.map((name) => path.resolve(dir, name))).find((file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile());
  if (!found) return [program, rest, {}];
  if (!/\.(cmd|bat)$/i.test(found)) return [found, rest, {}];
  const escape = (text) => text.replace(/[()\][%!^"`<>&|;, *?]/g, "^$&");
  const quoted = rest.map((a) => escape(escape(`"${a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1")}"`)));
  return [process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${[escape(found), ...quoted].join(" ")}"`], { windowsVerbatimArguments: true }];
}
const [program, programArgs, launchOptions] = launcher(command);
function runTest() {
  const r = spawnSync(program, programArgs, { ...launchOptions, stdio: ["inherit", "pipe", "pipe"], encoding: "utf8", maxBuffer: 1 << 28 });
  process.stdout.write(r.stdout || "");
  process.stderr.write(r.stderr || "");
  return { ...r, output: `${r.stdout || ""}\n${r.stderr || ""}`.replace(/\x1b\[[0-9;]*m/g, "") };
}
// 130/143 = a runner that caught Ctrl+C / SIGTERM and exited 128+signal: not a test result.
const interrupted = (r) => r.error || r.signal || r.status === null || r.status === 130 || r.status === 143;

// Fail closed: a command that is missing, mistyped or broken also exits non-zero, which would read as PROVEN.
// So the test must first pass WITH the fix; only then does a failure without it mean something.
const withFix = runTest();
if (interrupted(withFix)) misconfigured(`test-command-did-not-run cmd=${command[0]}`);
if (withFix.status !== 0) misconfigured(`test-fails-with-fix test_exit=${withFix.status}`);

patchDir = fs.mkdtempSync(path.join(os.tmpdir(), "prove-test-"));
let run;
let withoutTest;
try {
  revert(patches[0]);
  run = runTest();
  if (run.status && !interrupted(run) && onlyIn(run.output, withFix.output)) {
    revert(patches[1]);
    withoutTest = runTest();
  }
} finally {
  restore();
}

if (interrupted(run)) misconfigured("test-run-interrupted");
if (run.status === 0) verdict("FAILED", "reason=test-passed-without-fix", 1);
if (NOT_LOADED.test(run.output)) misconfigured(`test-did-not-load-without-fix test_exit=${run.status} (give <base-ref> an empty version of the new module)`);
if (expected && !run.output.includes(expected)) misconfigured(`expected-failure-not-seen test_exit=${run.status}`);
if (expected && withFix.output.includes(expected)) misconfigured("expected-text-is-also-printed-when-the-test-passes");
if (CRASHED.test(run.output) || !withoutTest) misconfigured(`no-failed-assertion-recognised test_exit=${run.status}`);
if (interrupted(withoutTest)) misconfigured("test-run-interrupted");
const failure = onlyIn(run.output, withFix.output, withoutTest.output);
if (!failure) misconfigured("the-same-assertion-fails-without-the-changed-test (name only the new test in the command)");
verdict("PROVEN", `test_exit=${run.status} assertion=${JSON.stringify(failure.split("\n")[0].trim().slice(0, 200))}`, 0);
