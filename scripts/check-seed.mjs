#!/usr/bin/env node
/**
 * Seed smoke test (zero dependencies): proves templates/ works once instantiated in a product repo.
 * Seeds this kit into temporary directories and runs the seeded repository's own gates:
 *   A. fresh seed (no my-project-requirements.md, no prototype app yet) — CI must be green on day one
 *   B. activated seed (example requirements copied to the root, the actor in focus named in the progress table)
 *   C. GitHub "Use this template" + `seed.mjs --in-place` (kit at the root, default folder name)
 *   D. `seed.mjs --update` of the vendored kit, and refusal to re-seed over existing files
 *   E. refusal (writing nothing) when a file sits where the seed needs a folder
 *   F. templates/implementation/scripts/prove-test.mjs: PROVEN, FAILED (vacuous test), a test that cannot load, broken command
 *      (MISCONFIGURED, never PROVEN), dirty-tree and untracked-file refusal, restore
 *   G. templates/implementation/scripts/review-failover.mjs: CodeRabbit success/rate-limit/timeout,
 *      Claude fallback, quota exhaustion BLOCKED, SHA invalidation, idempotency, security invariants
 *   H. templates/implementation/scripts/check-api-clients.mjs: missing inventory, clean cookie-session
 *      pack parity, stale pack drift failure, runnable-on-import Origin/XSRF failure, and an XSRF header-alias self-check
 *   I. templates/implementation github-actions deploy workflows and docker/entrypoint.sh: their shell, run with stand-ins
 * Each seeded repo also passes the template CI's required-docs list and a product-coordinate
 * content-integrity check (tables + links as the product will see them).
 * The scenarios do not depend on each other, so they run side by side; `node scripts/check-seed.mjs <part>` runs one
 * (products, copies, in-place, prove-test, deploy, review-failover, api-clients). Exit 0 = every scenario passes.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checksOf } from "../templates/scripts/workflow-steps.mjs";
import { listText, readList } from "./kit-files.mjs";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KIT_DIR = "software-factory-all-in-one";
let failed = 0;

const node = (cwd, script, ...a) => spawnSync(process.execPath, [script, ...a], { cwd, encoding: "utf8" });
function check(label, r) {
  const ok = r.status === 0;
  if (!ok) failed++;
  // A test runner names the failure last, a gate first: a long output is shown from both ends.
  const lines = `${r.stdout || ""}${r.stderr || ""}`.trim().split(/\r?\n/);
  const detail = ok
    ? ""
    : `\n${(lines.length > 50 ? [...lines.slice(0, 10), "…", ...lines.slice(-40)] : lines).map((l) => `      ${l}`).join("\n")}`;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail}`);
}
const fact = (ok, message) => ({ status: ok ? 0 : 1, stdout: message, stderr: "" });

function copyTree(from, to) {
  for (const ent of fs.readdirSync(from, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const s = path.join(from, ent.name);
    const d = path.join(to, ent.name);
    if (ent.isDirectory()) {
      fs.mkdirSync(d, { recursive: true });
      copyTree(s, d);
    } else if (ent.isFile()) fs.copyFileSync(s, d);
  }
}

function seededGates(repo, label, report = check) {
  for (const s of ["scripts/check-delivery.mjs", "scripts/check-agents.mjs", "scripts/check-scope.mjs", "scripts/check-planning-entry.mjs"]) {
    report(`${label}: ${s}`, node(repo, s));
  }
  report(`${label}: scripts/verify-codex-cli.mjs --ci`, node(repo, "scripts/verify-codex-cli.mjs", "--ci"));
  report(`${label}: hub self-test`, node(repo, "scripts/check-hub.mjs", "--self-test"));
  report(`${label}: hub`, node(repo, "scripts/check-hub.mjs"));
  report(`${label}: ${KIT_DIR}/scripts/check-requirements-activation.mjs`, node(repo, `${KIT_DIR}/scripts/check-requirements-activation.mjs`));
  report(`${label}: ${KIT_DIR}/scripts/check-structure.mjs`, node(repo, `${KIT_DIR}/scripts/check-structure.mjs`));
  report(`${label}: ${KIT_DIR}/scripts/check-lessons.mjs`, node(repo, `${KIT_DIR}/scripts/check-lessons.mjs`));
  const list = fs.readFileSync(path.join(repo, "scripts", "required-files.txt"), "utf8").split(/\r?\n/).filter((l) => l && !l.startsWith("#"));
  const missing = list.filter((f) => !fs.statSync(path.join(repo, f), { throwIfNoEntry: false })?.isFile());
  report(`${label}: required files (${list.length})`, fact(list.length > 40 && !missing.length, `missing: ${missing.join(", ") || "(list too short)"}`));
  const ignore = fs.existsSync(path.join(repo, ".gitignore")) ? fs.readFileSync(path.join(repo, ".gitignore"), "utf8") : "";
  report(`${label}: root .gitignore ignores .env`, fact(/^\.env$/m.test(ignore), ".gitignore missing or does not list .env"));
  const req = fs.readFileSync(path.join(repo, "requirements.md"), "utf8");
  report(`${label}: governing product rules section`, fact(/^## [0-9]+\. Governing Product Rules/m.test(req), "requirements.md lacks the section"));
  report(`${label}: SRS owners`, node(repo, "scripts/check-srs-owners.mjs"));
  report(`${label}: product-coordinate integrity`, node(repo, `${KIT_DIR}/scripts/check-content-integrity.mjs`, "--root", ".", "--product"));
}

// F: templates/implementation/scripts/prove-test.mjs on a disposable git repository.
function proveTestScenarios(repo) {
  const prove = path.join(KIT, "templates", "implementation", "scripts", "prove-test.mjs");
  const git = (...a) => spawnSync("git", ["-c", "user.name=seed", "-c", "user.email=seed@example.com", ...a], { cwd: repo, encoding: "utf8" });
  const write = (f, s) => {
    fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true });
    fs.writeFileSync(path.join(repo, f), s);
  };
  const commit = (msg) => {
    git("add", "-A");
    git("commit", "-q", "-m", msg);
    return git("rev-parse", "HEAD").stdout.trim();
  };
  fs.mkdirSync(repo, { recursive: true });
  git("init", "-q");
  git("config", "core.autocrlf", "false");
  const temp = `${repo}-temp`; // where the script keeps its patch while it works
  fs.mkdirSync(temp);
  Object.assign(process.env, { TEMP: temp, TMP: temp, TMPDIR: temp });
  const fixed = "export const sum = (a, b) => a + b;\n";
  write("src/sum.mjs", "export const sum = (a, b) => a - b;\n");
  const bug = commit("bug");
  write("src/sum.mjs", fixed);
  write("tests/sum.test.mjs", 'import assert from "node:assert/strict";\nimport { sum } from "../src/sum.mjs";\nassert.equal(sum(2, 2), 4);\n');
  const withFix = commit("fix + test");
  const proven = node(repo, prove, bug, "--", process.execPath, "tests/sum.test.mjs");
  check("F: prove-test PROVEN when the test fails without the fix", fact(proven.status === 0 && /status=PROVEN/.test(proven.stdout), proven.stdout));
  check("F: prove-test restores the fix afterwards", fact(fs.readFileSync(path.join(repo, "src/sum.mjs"), "utf8") === fixed && git("status", "--porcelain").stdout === "", "working tree not restored"));

  write("src/note.mjs", "export const note = 1;\n");
  write("tests/always.test.mjs", "process.exit(0);\n");
  commit("vacuous test");
  const vacuous = node(repo, prove, withFix, "--", process.execPath, "tests/always.test.mjs");
  check("F: prove-test FAILED when the test passes without the fix", fact(vacuous.status === 1 && /test-passed-without-fix/.test(vacuous.stdout), vacuous.stdout));

  // A missing or broken test command also exits non-zero; it must never read as PROVEN.
  const missing = node(repo, prove, bug, "--", process.execPath, "tests/no-such.test.mjs");
  check("F: prove-test MISCONFIGURED when the test command fails even with the fix", fact(missing.status === 2 && /test-fails-with-fix/.test(missing.stdout), missing.stdout));

  check("F: prove-test reads what real runners print", node(KIT, prove, "--self-test"));

  // The same word game as a whole run: an ordinary error that speaks of "expected … but got" is no failed assertion.
  const start = git("rev-parse", "HEAD").stdout.trim();
  write("src/answer.mjs", 'export const answer = () => "json";\n');
  write("tests/answer.test.mjs", 'import fs from "node:fs";\nif (!fs.existsSync("src/answer.mjs")) throw new Error("Unexpected response: expected JSON but got HTML");\n');
  commit("answer + test");
  const crash = node(repo, prove, start, "--", process.execPath, "tests/answer.test.mjs");
  check("F: prove-test MISCONFIGURED when the test crashes instead of asserting", fact(crash.status === 2 && /no-failed-assertion-recognised/.test(crash.stdout), crash.stdout));

  // Without the fix the module is missing: the test never ran, so its failure proves nothing.
  const before = git("rev-parse", "HEAD").stdout.trim();
  write("src/added.mjs", "export const added = 1;\n");
  write("tests/added.test.mjs", 'import assert from "node:assert/strict";\nimport { added } from "../src/added.mjs";\nassert.equal(added, 1);\n');
  commit("new module + test");
  const unloaded = node(repo, prove, before, "--", process.execPath, "tests/added.test.mjs");
  check("F: prove-test MISCONFIGURED when the test cannot load without the fix", fact(unloaded.status === 2 && /test-did-not-load-without-fix/.test(unloaded.stdout), unloaded.stdout));
  const named = node(repo, prove, before, "--expect", "added.mjs", "--", process.execPath, "tests/added.test.mjs");
  check("F: prove-test MISCONFIGURED when a missing module only happens to be the text --expect names", fact(named.status === 2 && /test-did-not-load-without-fix/.test(named.stdout), named.stdout));

  // The way to prove a new module: an empty version of it first, and that commit as the base.
  write("src/stubbed.mjs", "export const stubbed = undefined;\n");
  const stub = commit("empty module");
  write("src/stubbed.mjs", "export const stubbed = 1;\n");
  write("tests/stubbed.test.mjs", 'import assert from "node:assert/strict";\nimport { stubbed } from "../src/stubbed.mjs";\nconsole.log("1 check");\nassert.equal(stubbed, 1, "value differs");\n');
  commit("module + test");
  const run = (...expect) => node(repo, prove, stub, ...expect, "--", process.execPath, "tests/stubbed.test.mjs");
  const house = run("--expect", "value differs");
  check("F: prove-test PROVEN when the assertion that fails is the named one", fact(house.status === 0 && /status=PROVEN/.test(house.stdout), house.stdout));
  const other = run("--expect", "another failure");
  check("F: prove-test MISCONFIGURED when the named failure does not appear", fact(other.status === 2 && /expected-failure-not-seen/.test(other.stdout), other.stdout));
  const always = run("--expect", "1 check");
  check("F: prove-test MISCONFIGURED when the named text is there without a failure too", fact(always.status === 2 && /also-printed-when-the-test-passes/.test(always.stdout), always.stdout));

  // Words that the passing run prints as well are no evidence, and neither is another test's failure.
  const words = git("rev-parse", "HEAD").stdout.trim();
  write("src/size.mjs", "export const size = () => 3;\n");
  write("tests/size.test.mjs", 'import fs from "node:fs";\nconsole.log("Example AssertionError: expected 1");\nif (!fs.existsSync("src/size.mjs")) throw new TypeError("broken runtime");\n');
  commit("size + a test that only talks");
  const talk = node(repo, prove, words, "--", process.execPath, "tests/size.test.mjs");
  check("F: prove-test MISCONFIGURED when the passing run prints the same words", fact(talk.status === 2 && /no-failed-assertion-recognised/.test(talk.stdout), talk.stdout));
  write("both/old.test.mjs", 'import assert from "node:assert/strict";\nimport { area } from "../src/area.mjs";\nassert.equal(area(2), 4);\n');
  write("src/area.mjs", "export const area = (a) => a + 1;\n");
  const failing = commit("a test that fails before the fix");
  write("src/area.mjs", "export const area = (a) => a * a;\n");
  write("both/new.test.mjs", 'import assert from "node:assert/strict";\nassert.ok(true);\n');
  commit("fix + an empty test");
  const others = node(repo, prove, failing, "--", process.execPath, "--test", "both/");
  const all = node(repo, prove, failing, "--", process.execPath, "--test");
  check("F: prove-test MISCONFIGURED when only an older test fails without the fix", fact([others, all].every((r) => r.status === 2 && !/PROVEN/.test(r.stdout)) && /the-same-assertion-fails-without/.test(all.stdout), others.stdout + all.stdout));
  write("both/new.test.mjs", 'import assert from "node:assert/strict";\nimport { area } from "../src/area.mjs";\nassert.equal(area(3), 9);\n');
  commit("a real test");
  const beside = node(repo, prove, failing, "--", process.execPath, "--test");
  check("F: prove-test PROVEN when the new test fails beside an older one, and everything is put back", fact(beside.status === 0 && /assertion="/.test(beside.stdout) && git("status", "--porcelain").stdout === "", beside.stdout + beside.stderr));

  // Something the test needs to start is gone, or its set-up breaks: naming that text makes it no failed assertion.
  const noFix = git("rev-parse", "HEAD").stdout.trim();
  write("config/app.json", '{"rate":2}\n');
  write("src/rate.mjs", 'import fs from "node:fs";\nexport const rate = () => JSON.parse(fs.readFileSync("config/app.json", "utf8")).rate;\n');
  write("tests/rate.test.mjs", 'import assert from "node:assert/strict";\nimport fs from "node:fs";\nconst { rate } = JSON.parse(fs.readFileSync("config/app.json", "utf8"));\nassert.equal(rate, 2);\n');
  write("tests/setup.test.mjs", 'import fs from "node:fs";\nif (!fs.existsSync("config/app.json")) { console.error("database is not initialised"); process.exit(1); }\n');
  commit("config + tests");
  for (const [test, text] of [["rate", "ENOENT"], ["setup", "not initialised"]]) {
    const startup = node(repo, prove, noFix, "--expect", text, "--", process.execPath, `tests/${test}.test.mjs`);
    check(`F: prove-test gives no proof for a run that broke before its assertion, named or not (${text})`, fact(startup.status === 2 && /status=MISCONFIGURED/.test(startup.stdout), startup.stdout));
  }

  // A renamed file, on a computer whose git shows differences its own way.
  const rates = (rate) => `${"// a rate per country \n".repeat(9)}export const vat = ${rate};\n`;
  write("src/tax.mjs", rates(0));
  write("src/shop.mjs", 'export { vat } from "./tax.mjs";\n');
  const unnamed = commit("shop");
  fs.rmSync(path.join(repo, "src/tax.mjs"));
  write("src/vat.mjs", rates(14));
  write("src/shop.mjs", 'export { vat } from "./vat.mjs";\n');
  write("tests/shop.test.mjs", 'import assert from "node:assert/strict";\nimport { vat } from "../src/shop.mjs";\nassert.equal(vat, 14);\n');
  commit("rename + fix + test");
  const habits = { "diff.external": "echo", "diff.noprefix": "true", "color.ui": "always", "apply.whitespace": "error" };
  for (const [name, value] of Object.entries(habits)) git("config", name, value);
  const renamed = node(repo, prove, unnamed, "--", process.execPath, "tests/shop.test.mjs");
  for (const name of Object.keys(habits)) git("config", "--unset", name);
  check("F: prove-test PROVEN for a renamed file, whatever this computer's git settings are", fact(renamed.status === 0 && git("status", "--porcelain").stdout === "", renamed.stdout + renamed.stderr));

  // The reviewer's words reach the test as typed: through a plain program, and on Windows through a .cmd shim too.
  const typed = ["login|refund", "a b", "x&y", 'say "hi"&echo z', "%PATH%", "c:\\d e\\", "^a>b"];
  write("tests/args.test.mjs", `import assert from "node:assert/strict";\nimport { sum } from "../src/sum.mjs";\nassert.deepEqual(process.argv.slice(2), ${JSON.stringify(typed)}, "arguments changed on the way");\nassert.equal(sum(2, 2), 4);\n`);
  write("tests/shim.cmd", `@"${process.execPath}" "%~dp0args.test.mjs" %*\r\n`);
  commit("arguments test");
  git("config", "core.autocrlf", "true");
  for (const program of [[process.execPath, "tests/args.test.mjs"], ...(process.platform === "win32" ? [["tests/shim.cmd"], ["tests\\shim"]] : [])]) {
    const args = node(repo, prove, bug, "--", ...program, ...typed);
    check(`F: prove-test passes every argument on unchanged (${path.basename(program[0])})`, fact(args.status === 0 && /status=PROVEN/.test(args.stdout), args.stdout + args.stderr));
  }
  git("config", "core.autocrlf", "false");
  // The files come back byte for byte, whatever line endings this machine's git writes, and no patch stays behind.
  check("F: prove-test leaves a clean tree and no patch file", fact(git("status", "--porcelain").stdout === "" && !fs.readdirSync(temp).length, `${git("status", "--porcelain").stdout} ${fs.readdirSync(temp).join(", ")}`));

  write("scratch.txt", "untracked work\n");
  const untracked = node(repo, prove, bug, "--", process.execPath, "tests/sum.test.mjs");
  check("F: prove-test refuses untracked files", fact(untracked.status === 2 && /working-tree-not-clean/.test(untracked.stdout) && fs.existsSync(path.join(repo, "scratch.txt")), untracked.stdout));
  fs.rmSync(path.join(repo, "scratch.txt"));

  write("src/sum.mjs", "// uncommitted\n");
  const dirty = node(repo, prove, bug, "--", process.execPath, "tests/sum.test.mjs");
  check("F: prove-test refuses a dirty working tree", fact(dirty.status === 2 && /working-tree-not-clean/.test(dirty.stdout) && fs.readFileSync(path.join(repo, "src/sum.mjs"), "utf8") === "// uncommitted\n", dirty.stdout));
}

// I: the shell of the deploy and image templates, really run, with stand-ins for GitHub, the host and PHP.
function shellScenarios(dir) {
  delete process.env.BASH_ENV; // a startup file of this computer would run in every bash, the first question below included
  const shell = process.platform === "win32" ? "sh" : "bash"; // Git for Windows brings its bash as sh; "bash" there may be another system's
  if (spawnSync(shell, ["-c", "exit 0"]).status !== 0) return console.log(`SKIP  I: no ${shell} on this machine, so the deploy and image templates were not run`);
  const templates = path.join(KIT, "templates", "implementation");
  const bin = path.join(dir, "bin");
  const calls = path.join(dir, "calls.txt");
  fs.mkdirSync(bin, { recursive: true });
  const tool = (name, body) => fs.writeFileSync(path.join(bin, name), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
  tool("gh", 'case "$2" in */commits/main) echo "$HEAD_SHA" ;; */runs?head_sha=*) echo "$GREEN_RUNS" ;; *) exit 9 ;; esac');
  tool("curl", 'case "$*" in *POST*) echo "$*" >> "$CALLS" ;; *) printf "%s\\n%s" "$HEALTH" "${CODE:-200}" ;; esac');
  tool("composer", 'echo "${COMPOSER_VENDOR_DIR:-$(pwd -P)/vendor}"');
  tool("sleep", "exit 0");
  tool("docker-php-entrypoint", 'echo "started $*"');
  // The sh.exe of Git for Windows puts its own tools, curl among them, before the PATH it is given: there the stand-ins go first once more, inside the shell.
  const first = process.platform === "win32" ? ["-c", 'PATH="$(cd "$1" && pwd):$PATH"; shift; exec sh "$@"', "sh", bin] : [];
  const sh = (args, cwd, env = {}) => spawnSync(shell, [...first, ...args], { cwd, encoding: "utf8", env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, CALLS: calls.replaceAll("\\", "/"), ...env } });

  // The run steps of a workflow in order; a step that fails ends the job, as on GitHub.
  const deploy = (file, env, wait = 1) => { // seconds; only a run that must fail waits for all of them
    const text = fs.readFileSync(path.join(templates, "github-actions", file), "utf8").replace(/\r\n/g, "\n").replace(/^# ?(?= )/gm, "");
    const steps = [...text.matchAll(/^( *)run: (?:\|\n((?:\1 +.*\n|\n)+)|(.*))/gm)].map((m) => m[2] ?? m[3]);
    fs.rmSync(calls, { force: true });
    const ok = steps.every((script) => sh(["-e", "-c", script.replace(/deadline=.*/, `deadline=${wait}`)], dir, { GITHUB_REPOSITORY: "o/r", GITHUB_REF: "refs/heads/main", BRANCH: "main", GITHUB_OUTPUT: calls.replaceAll("\\", "/") + ".out", CI_WORKFLOW: "ci.yml", HOOK: "https://host.example/hook?key=k", HEALTH_URL: "https://app.example/up", COMMIT_PARAM: "ref", EXPECTED_SHA: "abc123", HEAD_SHA: "abc123", GREEN_RUNS: "1", HEALTH: '{"status":"ok","commit":"abc123"}', ...env }).status === 0);
    return { ok, steps: steps.length, called: fs.existsSync(calls) ? fs.readFileSync(calls, "utf8") : "" };
  };
  for (const file of ["deploy-production.yml", "ci-with-staging-deploy.yml"]) {
    const good = deploy(file, {}, 60);
    check(`I: ${file} sends the verified commit to the host`, fact(good.ok && good.steps >= 4 && good.called.includes("ref=abc123"), JSON.stringify(good)));
    const production = file === "deploy-production.yml";
    for (const [why, env] of [["no hook", { HOOK: "" }], ["no health URL", { HEALTH_URL: "" }], ["no commit parameter", { COMMIT_PARAM: "" }], ...(production ? [["another branch", { GITHUB_REF: "refs/heads/feature" }], ["main moved on", { HEAD_SHA: "def456" }], ["CI not green", { GREEN_RUNS: "0" }]] : [])]) {
      const bad = deploy(file, env);
      check(`I: ${file} stops before the host: ${why}`, fact(!bad.ok && !bad.called, JSON.stringify(bad)));
    }
    // The commit somewhere in the answer is not enough: it must be the running one, and healthy.
    for (const [why, HEALTH] of [["unhealthy", '{"status":"fail","commit":"abc123"}'], ["still the old build", '{"status":"ok","commit":"old999","pending":"abc123"}'], ["rolled back", '{"status":"ok","commit":"old999","failed":["abc123"]}'], ["no JSON", "abc123 ok"], ["no answer", ""]]) {
      check(`I: ${file} does not call it deployed: ${why}`, fact(!deploy(file, { HEALTH }).ok, HEALTH));
    }
    for (const CODE of ["302", "404", "500"]) check(`I: ${file} does not call it deployed: the right answer with HTTP ${CODE}`, fact(!deploy(file, { CODE }).ok, CODE));
  }

  const app = path.join(dir, "app");
  fs.mkdirSync(path.join(app, "vendor"), { recursive: true });
  fs.writeFileSync(path.join(app, "composer.lock"), "new");
  fs.writeFileSync(path.join(app, "vendor", "installed-from.lock"), "old");
  const startWith = (env, ...command) => sh([path.join(templates, "docker", "entrypoint.sh").replaceAll("\\", "/"), ...command], app, env);
  const start = (...command) => startWith({}, ...command);
  const started = [["php", "artisan", "serve"], ["php-fpm"], ["/usr/local/sbin/php-fpm"], ["-v"], [], ["sh", "-c", "php artisan"], ["bash", "start.sh"], ["/bin/sh", "-lc", "php artisan queue:work"], ["composer", "run", "dev"], ["composer", "--no-interaction", "run", "install"], ["composer"]].filter((c) => start(...c).status === 0);
  const blocked = [["composer", "install", "--dry-run"], ["composer", "--version"], ["sh"], ["/bin/sh"], ["/usr/bin/composer", "--no-interaction", "install", "--dry-run"]].filter((c) => start(...c).status !== 0);
  check("I: entrypoint.sh starts nothing on foreign packages but the tools that repair them", fact(!started.length && !blocked.length, `started ${JSON.stringify(started)}, blocked ${JSON.stringify(blocked)}`));
  for (const words of [["install", "--help"], ["-V", "install"], ["require", "a/b", "--no-update"]]) start("composer", ...words); // these install nothing, so the check below still finds foreign packages
  const elsewhere = [{ COMPOSER_VENDOR_DIR: "/elsewhere" }, { COMPOSER: "other.json" }].filter((env) => startWith(env, "composer", "install").status !== 0 || start("php-fpm").status === 0);
  check("I: entrypoint.sh does not take packages installed somewhere else for its own", fact(!elsewhere.length, JSON.stringify(elsewhere)));
  check("I: entrypoint.sh starts the application after a repair, not after a rehearsal of one", fact(start("php-fpm").status !== 0 && start("composer", "-n", "install").status === 0 && start("php-fpm").status === 0, "the packages stayed foreign, or a dry run made them known"));
  // The image check says what it checked, and stops until somebody names the risky program or says there is none.
  const smoke = fs.readFileSync(path.join(templates, "docker", "smoke-image.sh"), "utf8").replace(/\r\n/g, "\n");
  const box = path.join(dir, "box");
  fs.mkdirSync(path.join(box, "vendor"), { recursive: true });
  for (const f of ["composer.lock", "vendor/installed-from.lock"]) fs.writeFileSync(path.join(box, f), "new");
  const starter = path.join(templates, "docker", "entrypoint.sh").replaceAll("\\", "/");
  for (const [probe, ok, says] of [["", false, /set probe=/], ["none", true, /no program to try/], ["exit 3", false, /"exit 3" failed/], ["true", true, /"true" works/]]) {
    const run = sh(["-c", smoke.replace(/^probe=$/m, `probe="${probe}"`).replace("/usr/local/bin/entrypoint.sh", starter)], box, { APP_DIR: box.replaceAll("\\", "/") });
    check(`I: smoke-image.sh with probe="${probe}" ${ok ? "passes" : "stops"} and says why`, fact((run.status === 0) === ok && says.test(run.stdout + run.stderr), run.stdout + run.stderr));
  }
  // An image that carries a file for secrets stops, whatever its name; the packages have certificates of their own.
  const image = smoke.replace(/^probe=$/m, "probe=none").replace("/usr/local/bin/entrypoint.sh", starter);
  for (const [file, ok] of [[".env", false], [".env.production", false], ["config/.env.local", false], ["storage/oauth-private.key", false], ["certs/push.p12", false], ["auth.json", false], [".npmrc", false], ["id_ed25519", false], [".env.example", true], ["vendor/composer/ca-bundle/cacert.pem", true]]) {
    fs.mkdirSync(path.dirname(path.join(box, file)), { recursive: true });
    fs.writeFileSync(path.join(box, file), "fictional\n");
    const run = sh(["-c", image], box, { APP_DIR: box.replaceAll("\\", "/") });
    check(`I: smoke-image.sh ${ok ? "accepts" : "finds"} ${file}`, fact(ok ? run.status === 0 : run.status === 1 && run.stderr.includes(file), run.stdout + run.stderr));
    fs.rmSync(path.join(box, file));
  }
  const clientSteps = fs.readFileSync(path.join(templates, "github-actions", "backend-ci.yml"), "utf8").match(/if: hashFiles\([^)]*api-clients[^)]*\)/g) ?? [];
  check("I: backend-ci.yml still checks the API clients when all but the check itself is lost", fact(clientSteps.length === 2 && clientSteps.every((when) => when.includes("'scripts/*-api-clients.mjs'")), clientSteps.join("\n")));
  // The image job names every image file it does not build.
  const images = path.join(dir, "images");
  const ofImages = fs.readFileSync(path.join(templates, "github-actions", "backend-ci.yml"), "utf8").replace(/\r\n/g, "\n").match(/Every image file[^\n]*\n +run: \|\n((?: {10}.*\n)+)/)[1];
  fs.mkdirSync(images);
  spawnSync("git", ["init", "-q"], { cwd: images });
  for (const [file, ok] of [["docker/Dockerfile", true], ["vendor/laravel/sail/Dockerfile", true], ["docker/Dockerfile.dockerignore", true], ["Dockerfile", false], ["worker.Dockerfile", false], ["docker/Dockerfile.worker", false]]) {
    fs.mkdirSync(path.dirname(path.join(images, file)), { recursive: true });
    fs.writeFileSync(path.join(images, file), "FROM scratch\n");
    spawnSync("git", ["add", "-A"], { cwd: images });
    const run = sh(["-e", "-c", ofImages], images);
    check(`I: backend-ci.yml ${ok ? "accepts" : "names"} ${file}`, fact((run.status === 0) === ok && (ok || run.stdout.includes(file)), run.stdout + run.stderr));
    if (!ok) fs.rmSync(path.join(images, file));
  }

  fs.copyFileSync(path.join(app, "composer.lock"), path.join(app, "vendor", "installed-from.lock"));
  check("I: entrypoint.sh starts the application on its own packages", start("php-fpm"));

  // The weekly update file each CI asks for: one that updates nothing must not pass. GitHub's Linux runners bring yq.
  if (spawnSync("yq", ["--version"]).status !== 0) return console.log("SKIP  I: no yq on this machine, so the update-file rules were not run");
  for (const [file, ecosystem] of [["backend-ci.yml", "composer"], ["frontend-ci.yml", "npm"]]) {
    const rule = fs.readFileSync(path.join(templates, "github-actions", file), "utf8").replace(/\r\n/g, "\n").match(/yq -e '([^']+)' \.github\/dependabot\.yml/)[1];
    for (const [why, more, accepted] of [
      ["the plain weekly entry", "", true],
      ["majors held back", "    ignore:\n      - dependency-name: '*'\n        update-types: ['version-update:semver-major']\n", true],
      ["everything ignored", "    ignore:\n      - dependency-name: '*'\n", false],
      ["all direct packages allowed", "    allow:\n      - dependency-type: direct\n", true],
      ["one package allowed", "    allow:\n      - dependency-name: no-such-package\n", false],
      ["an empty allow list", "    allow: []\n", false],
    ]) {
      const input = `version: 2\nupdates:\n  - package-ecosystem: ${ecosystem}\n    directory: /\n    schedule:\n      interval: weekly\n${more}`;
      const r = spawnSync("yq", ["-e", rule], { input, encoding: "utf8" });
      check(`I: ${file} ${accepted ? "accepts" : "refuses"} an update file with ${why}`, fact((r.status === 0) === accepted, r.stdout + r.stderr));
    }
  }
}

// H: templates/implementation/scripts/check-api-clients.mjs against minimal generated OpenAPI + Postman packs.
function apiClientScenarios(repo) {
  const write = (f, s) => {
    fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true });
    fs.writeFileSync(path.join(repo, f), s);
  };
  fs.mkdirSync(path.join(repo, "scripts"), { recursive: true });
  fs.copyFileSync(
    path.join(KIT, "templates", "implementation", "scripts", "check-api-clients.mjs"),
    path.join(repo, "scripts", "check-api-clients.mjs"),
  );
  check("H: check-api-clients accepts an XSRF header alias", node(repo, "scripts/check-api-clients.mjs", "--self-check"));
  write(
    "scripts/generate-api-clients.mjs",
    `import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const out = process.argv[3] ?? path.join(root, "docs/api-clients"); // --out <folder>
const inv = JSON.parse(fs.readFileSync(path.join(root, "docs/api-clients/inventory.json"), "utf8"));
if (inv.writeNothing) process.exit(0);
for (const dir of ["openapi", "postman", "insomnia", "apidog"]) fs.mkdirSync(path.join(out, dir), { recursive: true });
const all = inv.folders.flatMap((f) => f.requests).filter((r) => r.name !== inv.leaveOut);
const paths = {};
const typeOf = (r) => ({ upload: "multipart/form-data", login: "application/x-www-form-urlencoded" })[r.path.split("/").pop()] ?? "application/json";
for (const r of all) (paths[r.path.replace("/api/v1", "")] ??= {})[r.method.toLowerCase()] = { responses: { 200: { description: "OK" } }, requestBody: { required: true, content: { [typeOf(r)]: {} } }, ...(r.path.includes("{id}") && { parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }] }) };
fs.writeFileSync(path.join(out, "openapi/openapi.json"), JSON.stringify({ openapi: "3.1.0", info: { title: "Demo", version: "1.0.0" }, servers: [{ url: "{host}/api/v1", variables: { host: { default: "http://127.0.0.1:8000" } } }], paths }, null, 2));
fs.writeFileSync(path.join(out, "insomnia/api.json"), JSON.stringify({ _type: "export", __export_format: 4, resources: [{ _type: "environment", data: { baseUrl: "http://127.0.0.1:8000" } }, ...all.map((r) => ({ _type: "request", method: r.method, body: { mimeType: typeOf(r) }, url: "{{ _.baseUrl }}" + r.path.replace("{id}", "{{ _.orderId }}") }))] }, null, 2));
fs.writeFileSync(path.join(out, "apidog/local.env"), "baseUrl=http://127.0.0.1:8000\\n");
fs.writeFileSync(path.join(out, "postman/local.postman_environment.json"), JSON.stringify({ name: "local", values: [{ key: "baseUrl", value: "http://127.0.0.1:8000/api" }] }, null, 2));
const items = (inv.folders || []).map((folder) => ({
  name: folder.name,
  item: (folder.requests || []).filter((r) => r.name !== inv.leaveOut).map((req) => {
    const form = { upload: "formdata", login: "urlencoded" }[req.path.split("/").pop()]; // Postman writes the header of a form itself
    const header = form || inv.omitType ? [] : [{ key: "Content-Type", value: "application/json" }];
    if (inv.auth === "cookie-session" && !inv.omitOrigin) header.push({ key: "Origin", value: "https://app.example.com" });
    const event = inv.auth === "cookie-session" && !inv.omitXsrf
      ? [{ listen: "prerequest", script: { exec: ["const xsrf = pm.cookies.get('XSRF-TOKEN');", "if (xsrf) pm.request.headers.upsert({ key: 'X-XSRF-TOKEN', value: decodeURIComponent(xsrf) });"] } }]
      : [];
    return {
      name: req.name,
      event,
      request: { method: req.method, header, url: { raw: req.path.replace("/api/", "{{baseUrl}}/").replace("{id}", ":id") + "?page=1" }, body: form ? { mode: form, [form]: [{ key: "field", value: "x" }] } : { mode: "raw", raw: "{}" } },
    };
  }),
}));
fs.writeFileSync(path.join(out, "postman/api.postman_collection.json"), JSON.stringify({ info: { name: "Demo", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" }, item: items }, null, 2));
`,
  );

  const missingInv = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients rejects missing inventory.json", fact(missingInv.status === 1 && /missing docs\/api-clients\/inventory\.json/.test(missingInv.stderr), missingInv.stderr));

  const baseInv = { auth: "cookie-session", folders: [{ name: "Items", requests: [{ name: "Create item", method: "POST", path: "/api/v1/items" }] }] };
  write("docs/api-clients/inventory.json", JSON.stringify(baseInv, null, 2));
  check("H: generate-api-clients builds seed packs", node(repo, "scripts/generate-api-clients.mjs"));
  const cleanApi = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients passes current cookie-session packs", fact(cleanApi.status === 0 && /packs current/.test(cleanApi.stdout), cleanApi.stdout + cleanApi.stderr));

  // A pre-request script that only comments about XSRF is not runnable and must fail.
  const postmanPath = path.join(repo, "docs/api-clients/postman/api.postman_collection.json");
  const collection = JSON.parse(fs.readFileSync(postmanPath, "utf8"));
  collection.item[0].item[0].event[0].script.exec = ["// read XSRF-TOKEN cookie"];
  fs.writeFileSync(postmanPath, JSON.stringify(collection, null, 2));
  const commentOnlyRun = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients fails comment-only XSRF scripts", fact(commentOnlyRun.status === 1 && /XSRF pre-request/.test(commentOnlyRun.stderr), commentOnlyRun.stderr));
  node(repo, "scripts/generate-api-clients.mjs");

  const typed = structuredClone(baseInv);
  typed.folders[0].requests.push({ name: "Upload a file", method: "POST", path: "/api/v1/files/upload" }, { name: "Log in with a form", method: "POST", path: "/api/v1/login" }, { name: "Change an item", method: "PATCH", path: "/api/v1/items/{id}" });
  for (const [says, inventory] of [["accepts both kinds of form without a Content-Type of its own", typed], ["fails a JSON body without a Content-Type", { ...typed, omitType: true }]]) {
    write("docs/api-clients/inventory.json", JSON.stringify(inventory, null, 2));
    node(repo, "scripts/generate-api-clients.mjs");
    const run = node(repo, "scripts/check-api-clients.mjs");
    check(`H: check-api-clients ${says}`, fact(inventory.omitType ? run.status === 1 && /Content-Type/.test(run.stderr) && !/Upload a file|Log in/.test(run.stderr) : run.status === 0, run.stdout + run.stderr));
  }
  // Nothing changes when a generator writes nothing, or always forgets the same request.
  for (const [says, inventory, wants] of [
    ["fails when a client lacks a request", { ...typed, leaveOut: "Change an item" }, ["openapi: PATCH", "postman: PATCH", "insomnia: PATCH"]],
    ["fails when the generator writes nothing", { ...typed, writeNothing: true }, ["openapi/openapi.json: ", "postman: ", "insomnia: ", "apidog/local.env: "]],
    ["fails on an inventory without requests", { folders: [] }, ["lists no request"]],
  ]) {
    if (inventory.writeNothing) for (const dir of ["openapi", "postman", "insomnia", "apidog"]) fs.rmSync(path.join(repo, "docs/api-clients", dir), { recursive: true });
    write("docs/api-clients/inventory.json", JSON.stringify(inventory, null, 2));
    if (inventory.writeNothing) write("docs/api-clients/postman/README.md", "# Postman\n");
    node(repo, "scripts/generate-api-clients.mjs");
    const run = node(repo, "scripts/check-api-clients.mjs");
    check(`H: check-api-clients ${says}`, fact(run.status === 1 && wants.every((w) => run.stderr.includes(w)), run.stdout + run.stderr));
  }
  write("docs/api-clients/inventory.json", JSON.stringify(baseInv, null, 2));
  node(repo, "scripts/generate-api-clients.mjs");
  write("docs/api-clients/openapi/openapi.json", "{}");
  const drifted = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients fails on stale pack drift", fact(drifted.status === 1 && /API client packs are stale/.test(drifted.stderr), drifted.stderr));

  write("docs/api-clients/inventory.json", JSON.stringify({ ...baseInv, omitOrigin: true, omitXsrf: true }, null, 2));
  node(repo, "scripts/generate-api-clients.mjs");
  const unrunnable = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients fails cookie-session missing Origin and XSRF", fact(unrunnable.status === 1 && /Origin, XSRF pre-request/.test(unrunnable.stderr), unrunnable.stderr));

  // The generator that ships: the examples in templates/ are its output, and its output passes the gate.
  const shipped = path.join(KIT, "templates", "docs", "api-clients");
  const clients = path.join(repo, "docs", "api-clients");
  for (const dir of ["openapi", "postman", "insomnia", "apidog"]) fs.rmSync(path.join(clients, dir), { recursive: true });
  fs.copyFileSync(path.join(KIT, "templates", "implementation", "scripts", "generate-api-clients.mjs"), path.join(repo, "scripts", "generate-api-clients.mjs"));
  const example = JSON.parse(fs.readFileSync(path.join(shipped, "inventory.example.json"), "utf8"));
  const lf = (text) => text.replaceAll("\r\n", "\n");
  const gate = (inventory, touch = () => {}) => {
    write("docs/api-clients/inventory.json", JSON.stringify(inventory, null, 2));
    const made = node(repo, "scripts/generate-api-clients.mjs");
    touch();
    return made.status === 0 ? node(repo, "scripts/check-api-clients.mjs") : made;
  };
  const real = gate(example);
  check("H: the shipped generator's files pass check-api-clients", real);
  for (const [made, template] of [["openapi/openapi.json", "openapi/openapi.template.json"], ["postman/api.postman_collection.json", "postman/collection.template.json"], ["postman/local.postman_environment.json", "postman/environment.template.json"], ["insomnia/api.insomnia.json", "insomnia/collection.template.json"], ["apidog/local.env", "apidog/environment.template.env"]]) {
    const same = lf(fs.readFileSync(path.join(clients, made), "utf8")) === lf(fs.readFileSync(path.join(shipped, template), "utf8"));
    check(`H: ${template} is what the generator makes of the example inventory`, fact(same, "run generate-api-clients.mjs on inventory.example.json and copy the file over the template"));
  }
  const variables = (file, pick) => Object.keys(pick(JSON.parse(fs.readFileSync(path.join(shipped, file), "utf8")))).join();
  const inExport = variables("insomnia/collection.template.json", (doc) => doc.resources.find((r) => r._type === "environment").data);
  check("H: Insomnia's environment template names the variables of the export", fact(variables("insomnia/environment.template.json", (doc) => doc.data) === inExport, inExport));

  const postman = path.join(clients, "postman", "api.postman_collection.json");
  const edit = (file, change) => () => {
    const doc = JSON.parse(fs.readFileSync(file, "utf8"));
    change(doc);
    fs.writeFileSync(file, JSON.stringify(doc, null, 2));
  };
  const login = (doc) => doc.item[0].item[1];
  const payment = (doc) => doc.item[2].item[0];
  const insomnia = path.join(clients, "insomnia", "api.insomnia.json");
  const inInsomnia = (name, change) => edit(insomnia, (doc) => change(doc.resources.find((r) => r.name === name)));
  for (const [says, wants, touch] of [
    ["finds a webhook that takes the session along", /postman: Payment event: the cookies of the session on a webhook/, edit(postman, (doc) => { delete payment(doc).protocolProfileBehavior; })],
    ["finds a webhook that takes the session along in Insomnia", /insomnia: Payment event: the cookies of the session on a webhook/, inInsomnia("Payment event", (r) => { r.settingSendCookies = true; })],
    ["finds a webhook that takes the sign-in of the collection", /postman: Payment event: a sign-in on a webhook/, edit(postman, (doc) => { doc.auth = { type: "bearer" }; })],
    ["finds a sign-in among the headers of a webhook", /postman: Payment event: a sign-in on a webhook \(cookie\)/, edit(postman, (doc) => { payment(doc).request.header.push({ key: "cookie", value: "session=fictional" }); })],
    ["finds the token of a person on a webhook", /postman: Payment event: \{\{jwt\}\}, the token of a person, on a webhook/, edit(postman, (doc) => { payment(doc).request.auth = { type: "noauth" }; doc.item[0].auth = { type: "bearer", bearer: [{ key: "token", value: "{{jwt}}", type: "string" }] }; payment(doc).request.header.push({ key: "X-Test", value: "{{jwt}}" }); })],
    ["finds the token of a person on a webhook in Insomnia", /insomnia: Payment event: \{\{ _\.jwt \}\}, the token of a person, on a webhook/, edit(insomnia, (doc) => { const r = doc.resources.find((one) => one.name === "Payment event"); doc.resources.find((one) => one._type === "request" && one !== r).authentication = { type: "bearer", token: "{{ _.jwt }}" }; r.headers.push({ name: "X-Test", value: "{{ _.jwt }}" }); })],
    ["finds a sign-in among the headers of a webhook in Insomnia", /insomnia: Payment event: a sign-in on a webhook \(AUTHORIZATION, bearer\)/, inInsomnia("Payment event", (r) => { r.headers.push({ name: "AUTHORIZATION", value: "Bearer fictional" }); r.authentication = { type: "bearer", token: "fictional" }; })],
    ["finds a body of another type than the description says", /postman: Log in: a body sent as text\/plain, but openapi\.json says application\/json/, edit(postman, (doc) => { login(doc).request.header.find((h) => h.key === "Content-Type").value = "text/plain"; })],
    ["finds a body of another type in Insomnia", /insomnia: Log in: a body sent as application\/xml/, inInsomnia("Log in", (r) => { r.headers.find((h) => h.name === "Content-Type").value = "application/xml"; })],
    ["finds a form that overrides the type Postman writes", /Add a photo: a Content-Type of its own on a form/, edit(postman, (doc) => { doc.item[1].item[3].request.header.push({ key: "Content-Type", value: "multipart/form-data" }); })],
    ["finds a lost body", /postman: Log in: no body, but openapi\.json asks for/, edit(postman, (doc) => { const { request } = login(doc); delete request.body; request.header = request.header.filter((h) => h.key !== "Content-Type"); })],
    ["says which file is no JSON", /postman\/broken\.json is not JSON/, () => write("docs/api-clients/postman/broken.json", "{")],
    ["finds a collection that nobody writes any more", /does not write[^]*- postman\/old\.postman_collection\.json/, () => { fs.rmSync(path.join(clients, "postman", "broken.json")); fs.copyFileSync(postman, path.join(clients, "postman", "old.postman_collection.json")); }],
    ["finds a description that nobody writes any more", /does not write[^]*- openapi\/v0\/openapi\.yaml/, () => { fs.rmSync(path.join(clients, "postman", "old.postman_collection.json")); write("docs/api-clients/openapi/v0/openapi.yaml", "openapi: 3.1.0\n"); }],
    ["finds an OpenAPI answer without a status", /not a valid description[^]*POST \/api\/v1\/auth\/login: no response/, edit(path.join(clients, "openapi", "openapi.json"), (doc) => { doc.paths["/api/v1/auth/login"].post.responses = {}; })],
    ["fails a request whose address no environment gives", /without an address[^]*postman \(local/, edit(postman, (doc) => { login(doc).request.url.raw = "{{missing}}/api/v1/auth/login"; })],
    ["fails an Insomnia request whose address nobody gives", /without an address[^]*insomnia \(local\): Log in/, edit(path.join(clients, "insomnia", "api.insomnia.json"), (doc) => { doc.resources.find((r) => r.name === "Log in").url = "{{ _.missing }}/api/v1/auth/login"; })],
    ["asks a request for its session whatever its query says", /Log in: Origin, XSRF/, edit(postman, (doc) => { const item = login(doc); item.request.url.raw += "?next=/webhooks/a"; item.request.header = item.request.header.filter((h) => h.key !== "Origin"); delete item.event; })],
    ["finds a script that does not parse", /Log in: a prerequest script that does not parse/, edit(postman, (doc) => { login(doc).event[0].script.exec.push("const a = 'owner's';"); })],
    ["finds a query that the raw address tells otherwise", /Log in: a raw address whose query/, edit(postman, (doc) => { const { url } = login(doc).request; url.raw += "?q=A&B=3"; url.query = [{ key: "q", value: "A&B=3" }]; })],
    ["asks for a host in the address", /postman \(staging/, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "https://:443" }] }))],
    ["judges each Insomnia environment by itself", /insomnia \(broken\)(?![^]*insomnia \((?:local|good)\))/, edit(path.join(clients, "insomnia", "api.insomnia.json"), (doc) => {
      const base = doc.resources.find((r) => r._type === "environment");
      doc.resources.push(...[["broken", { baseUrl: "" }], ["good", {}]].map(([name, data]) => ({ _id: name, _type: "environment", parentId: base._id, name, data })));
    })],
    ["finds an environment that leads to another path", /another path[^]*postman \(staging\.postman_environment\.json\): Log in/, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "https://stage.example.org/wrong" }] }))],
    ["finds an Insomnia environment that leads to another path", /another path[^]*insomnia \(prefixed\): Log in/, edit(path.join(clients, "insomnia", "api.insomnia.json"), (doc) => {
      const base = doc.resources.find((r) => r._type === "environment");
      doc.resources.push(...[["good", {}], ["prefixed", { baseUrl: "https://stage.example.org/wrong" }]].map(([name, data]) => ({ _id: name, _type: "environment", parentId: base._id, name, data })));
    })],
    ["finds a backslash behind the host, which a client reads as a path", /without an address[^]*postman \(staging/, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "https://stage.example.org\\wrong" }] }))],
    ["asks who calls a webhook", /do not say who calls it[^]*POST \/webhooks\/payments/, edit(path.join(clients, "inventory.json"), (doc) => { delete doc.folders[2].requests[0].webhook; })],
    ["lets no environment lean on another", /postman \(staging/, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "" }] }))],
  ]) {
    const run = gate(example, touch);
    check(`H: check-api-clients ${says}`, fact(run.status === 1 && wants.test(run.stderr), run.stdout + run.stderr));
  }
  fs.rmSync(path.join(clients, "openapi", "v0"), { recursive: true });
  check("H: an environment of your own may stay", gate(example, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "https://stage.example.org" }] }))));
  fs.rmSync(path.join(clients, "postman", "staging.postman_environment.json"));
  // A client would send these somewhere else than they say.
  for (const bad of ["/api/%2e%2e/admin", "/api/.%2E/admin", "/api\\admin", "/api/100%", "/api//admin", "/api/../admin"]) {
    const astray = structuredClone(example);
    astray.folders[0].requests.push({ name: "Astray", method: "GET", path: bad });
    const refused = gate(astray);
    check(`H: the generator refuses the path ${bad}`, fact(refused.status === 1 && /would go somewhere else/.test(refused.stderr), refused.stdout + refused.stderr));
    const seen = node(repo, "scripts/check-api-clients.mjs");
    check(`H: check-api-clients refuses the path ${bad}`, fact(seen.status === 1 && /a client changes before it sends them/.test(seen.stderr), seen.stdout + seen.stderr));
  }
  check("H: a path keeps its other signs", gate({ ...example, folders: [...example.folders, { name: "Signs", requests: [{ name: "Signs", method: "GET", path: "/caf%C3%A9/a%2Fb/né/x|y/{id}.pdf" }] }] }));
  // The type of a body is one thing, in the request and in the description.
  const jsonApi = (more) => ({ ...example, folders: [...example.folders, { name: "JSON:API", requests: [{ name: "Add an article", method: "POST", path: "/articles", ...more }] }] });
  check("H: a JSON type of your own passes", gate(jsonApi({ body: { data: {} }, headers: { "content-type": "application/vnd.api+json; charset=utf-8" } })));
  check("H: ... and stands in the description", fact(JSON.parse(fs.readFileSync(path.join(clients, "openapi", "openapi.json"), "utf8")).paths["/articles"].post.requestBody.content["application/vnd.api+json"], "no such type"));
  for (const more of [{ body: {}, headers: { "Content-Type": "text/xml" } }, { form: { a: 1 }, headers: { "Content-Type": "application/json" } }, { headers: { "Content-Type": "application/json" } }]) {
    const refused = gate(jsonApi(more));
    check(`H: the generator refuses a Content-Type that is not true (${Object.keys(more).join()})`, fact(refused.status === 1 && /a Content-Type of its own is for a JSON body/.test(refused.stderr), refused.stdout + refused.stderr));
  }
  // One key for one attempt: a retry sends the same, a decided request makes room for the next.
  const keyless = gate(jsonApi({ headers: { "Idempotency-Key": "@uuid" } }));
  check("H: the generator refuses a new key for every send", fact(keyless.status === 1 && /Idempotency-Key is "@attempt"/.test(keyless.stderr), keyless.stdout + keyless.stderr));
  gate(example);
  const pay = JSON.parse(fs.readFileSync(postman, "utf8")).item[1].item[1];
  const payInInsomnia = JSON.parse(fs.readFileSync(insomnia, "utf8")).resources.find((r) => r.name === pay.name);
  for (const [client, before, after, header] of [
    ["pm", pay.event[0].script.exec.join("\n"), pay.event[1].script.exec.join("\n"), pay.request.header.find((h) => h.key === "Idempotency-Key").value],
    ["insomnia", payInInsomnia.preRequestScript, payInInsomnia.afterResponseScript, payInInsomnia.headers.find((h) => h.name === "Idempotency-Key").value],
  ]) {
    const values = new Map([["baseUrl", "https://api.example.org:8443"], ["frontendUrl", "https://app.example.org"]]);
    const sentTokens = [];
    let made = 0;
    const api = {
      environment: { get: (name) => values.get(name), set: (name, value) => values.set(name, value) },
      variables: { replaceIn: (text) => text.replace("{{$guid}}", () => `key-${++made}`).replace(/\{\{(\w+)\}\}/g, (_, name) => values.get(name)) },
      cookies: { all: () => [["example.com", "other"], ["example.org", "a%3D"], ["ple.org", "wrong"]].map(([domain, value]) => ({ key: "XSRF-TOKEN", domain, value })) },
      request: { headers: { upsert: ({ value }) => sentTokens.push(value) } },
      sendRequest: (_, then) => then(null, { cookies: { get: () => "a%3D" } }),
      response: {},
    };
    // null: no answer came, so no script runs after it.
    const keys = [202, 503, null, 409, 429, 201, 422, 201].map((code) => {
      vm.runInNewContext(`{ ${before}\n}`, { [client]: api, console });
      const key = header.replace(/\{\{\s*(?:_\.)?(\w+)\s*\}\}/, (_, name) => values.get(name));
      api.response.code = code;
      if (code !== null) vm.runInNewContext(`{ ${after}\n}`, { [client]: api });
      return key;
    });
    check(`H: a retry in ${client} sends the same Idempotency-Key, a decided request frees it`, fact(keys.join() === "key-1,key-1,key-1,key-1,key-1,key-1,key-2,key-3", keys.join()));
    check(`H: an unsafe request in ${client} carries the token of its own host`, fact(sentTokens.length === 8 && sentTokens.every((t) => t === "a="), sentTokens.join()));
  }
  // A check changes nothing: what somebody wrote into a generated file is still there after it.
  const noted = path.join(clients, "apidog", "local.env");
  const unsaved = gate(example, () => fs.appendFileSync(noted, "localNote=unsaved\n"));
  check("H: check-api-clients leaves the files as they are", fact(unsaved.status === 1 && /stale[^]*apidog\/local\.env/.test(unsaved.stderr) && fs.readFileSync(noted, "utf8").endsWith("localNote=unsaved\n"), unsaved.stdout + unsaved.stderr));
  const bearer = structuredClone({ ...example, auth: "bearer" });
  bearer.folders[0].requests[1].tokenFrom = "data.token";
  check("H: the generator's bearer files pass too", gate(bearer));
  const reset = structuredClone(bearer);
  reset.folders[0].requests.push({ name: "Reset", method: "POST", path: "/reset/{token}", public: true }, { name: "Host", method: "GET", path: "/hosts/{baseUrl}" }, { name: "Compare", method: "GET", path: "/compare/{token}/{path_token}/{team-id}" }, ...[null, false, 0, ""].map((body, i) => ({ name: `Body ${i}`, method: "PUT", path: `/config/${i}`, body })));
  gate(reset);
  const written = ["postman/api.postman_collection.json", "insomnia/api.insomnia.json", "postman/local.postman_environment.json"].map((f) => fs.readFileSync(path.join(clients, f), "utf8"));
  check("H: no path parameter takes the bearer token or an address", fact(/"value": "\{\{path_path_token\}\}"/.test(written[0]) && written[1].includes("/reset/{{ _.path_path_token }}") && written[1].includes("/compare/{{ _.path_path_token }}/{{ _.path_token }}/{{ _.path_team_id }}") && written[1].includes("/hosts/{{ _.path_baseUrl }}") && written[2].includes('"path_token"') && !/reset\/\{\{ _\.token/.test(written[1]), written[2]));
  // Text of the inventory lands in scripts and addresses as text, whatever signs it has.
  const signs = structuredClone(example);
  signs.csrfPath = "/owner's/csrf";
  signs.folders[0].requests[0].path = signs.csrfPath;
  signs.folders[0].requests.push({ name: "Search", method: "GET", path: "/search", query: { q: "A&B=3#4 é+%", "x y": 1 } });
  check("H: the generator writes signs in a path and a query so that they stay text", gate(signs));
  const search = JSON.parse(fs.readFileSync(postman, "utf8")).item[0].item.at(-1).request.url;
  check("H: the raw address holds the same query", fact(new URLSearchParams(search.raw.split("?")[1]).get("q") === "A&B=3#4 é+%" && search.query[0].value === "A&B=3#4 é%2B%25", search.raw));
  // Template signs of either client in an example are text, and only a path parameter is a variable. Both forms were tried with newman and with Insomnia's own runner.
  const texts = structuredClone(example);
  texts.folders[0].requests.push({ name: "Texts", method: "POST", path: "/texts/{textId}", query: { q: "%41 {{name}}" }, headers: { "X-Text": "{{textId}} {% x %}" }, body: { a: "{{name}} {% if b %} {# c #}", b: "{{textId}}" } });
  check("H: the generator takes the signs of a template as text", gate(texts));
  const sent = JSON.parse(fs.readFileSync(postman, "utf8")).item[0].item.at(-1).request;
  check("H: Postman sends such a text as it stands", fact(sent.body.raw.includes("{{name}} {% if b %} {# c #}") && sent.url.query[0].value === "%2541 %7B%7Bname%7D%7D" && sent.url.raw.endsWith("?q=%2541%20%7B%7Bname%7D%7D"), JSON.stringify(sent.url)));
  const shown = JSON.parse(fs.readFileSync(path.join(clients, "insomnia", "api.insomnia.json"), "utf8")).resources.find((r) => r.name === "Texts");
  check("H: Insomnia gets such a text quoted, and the variable as its own", fact(shown.body.text.includes("{{ '{' }}{name}} {{ '{%' }} if b %} {{ '{' }}# c #}") && shown.body.text.includes('"{{ _.textId }}"') && shown.headers.some((h) => h.value === "{{ _.textId }} {{ '{%' }} x %}") && shown.settingEncodeUrl === false && shown.parameters[0].value === "%2541%20%7B%7Bname%7D%7D", JSON.stringify(shown)));
  gate(reset);
  const bodies = JSON.parse(fs.readFileSync(path.join(clients, "openapi", "openapi.json"), "utf8")).paths;
  const types = [0, 1, 2, 3].map((i) => bodies[`/config/${i}`].put.requestBody.content["application/json"].schema.type).join();
  check("H: an empty JSON body keeps its type", fact(types === "null,boolean,integer,string", types));
  // The schema made of an example fits every element of its lists.
  gate(jsonApi({ body: { totals: [1, 1.5], lines: [{ id: 1, note: "a" }, { id: "x", parts: [] }, { id: 2, parts: [3] }], mixed: [1, "a", null] } }));
  const { totals, lines, mixed } = JSON.parse(fs.readFileSync(path.join(clients, "openapi", "openapi.json"), "utf8")).paths["/articles"].post.requestBody.content["application/json"].schema.properties;
  const kinds = (schema) => (schema.anyOf ?? [schema]).map((s) => s.type).join();
  check("H: the schema of a list fits all of its elements", fact(totals.items.type === "number" && lines.items.required.join() === "id" && kinds(lines.items.properties.id) === "integer,string" && lines.items.properties.parts.items.type === "integer" && kinds(mixed.items) === "integer,string,null", JSON.stringify({ totals, lines, mixed })));
  // The kit's examples may lie beside the files; they do not stand in for them.
  for (const dir of ["postman", "insomnia"]) fs.copyFileSync(path.join(shipped, dir, "collection.template.json"), path.join(clients, dir, "collection.template.json"));
  gate(example);
  const kept = fs.readFileSync(path.join(repo, "scripts/generate-api-clients.mjs"), "utf8");
  write("scripts/generate-api-clients.mjs", "");
  fs.rmSync(postman);
  fs.rmSync(path.join(clients, "insomnia", "api.insomnia.json"));
  const hollow = node(repo, "scripts/check-api-clients.mjs");
  check("H: the kit's examples do not stand in for lost files", fact(hollow.status === 1 && /insomnia: the generator wrote nothing/.test(hollow.stderr) && /postman: POST/.test(hollow.stderr), hollow.stdout + hollow.stderr));
  write("scripts/generate-api-clients.mjs", kept);
  gate(bearer);
  const bearerLogin = login(JSON.parse(fs.readFileSync(postman, "utf8")));
  check("H: a bearer login needs no token and stores the one it gets", fact(bearerLogin.request.auth.type === "noauth" && /set\('token', pm\.response\.json\(\)\["data"\]\["token"\]\)/.test(bearerLogin.event[0].script.exec[0]), JSON.stringify(bearerLogin)));
  // The framework's own route table, here from a stand-in for php: what it has and the inventory lacks is named, and the other way round.
  const bin = path.join(repo, "bin");
  const routeTable = (rows) => {
    write("routes.json", JSON.stringify(rows.map((r) => ({ method: r.method === "GET" ? "GET|HEAD" : r.method, uri: r.path.replace(/^\//, "") }))));
    const run = spawnSync(process.execPath, ["scripts/check-api-clients.mjs"], { cwd: repo, encoding: "utf8", env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, Path: undefined } });
    return { status: run.status, said: run.stdout + run.stderr };
  };
  gate(example);
  write("artisan", "");
  write("bin/php", "#!/bin/sh\ncat routes.json\n");
  write("bin/php.cmd", "@type routes.json\r\n");
  fs.chmodSync(path.join(bin, "php"), 0o755);
  const routes = example.folders.flatMap((f) => f.requests);
  const [parity, unlisted, gone] = [routeTable([...routes, { method: "GET", path: "/up" }]), routeTable([...routes, { method: "POST", path: "/api/hooks/{id}" }]), routeTable(routes.slice(1))];
  const headed = structuredClone(example);
  headed.folders[1].requests.push({ name: "Is it there", method: "HEAD", path: "/api/v1/thing" });
  gate(headed);
  const head = routeTable([...routes, { method: "HEAD", path: "/api/v1/thing" }]);
  check("H: a HEAD request of the inventory is found among the framework's routes", fact(head.status === 0, head.said));
  gate(example);
  check("H: check-api-clients compares the inventory with the framework's routes", fact(parity.status === 0 && /route parity ok/.test(parity.said) && unlisted.status === 1 && /missing from inventory[^]*POST api\/hooks\/\{\}/.test(unlisted.said) && gone.status === 1 && /missing from artisan[^]*csrf-cookie/.test(gone.said), JSON.stringify([parity, unlisted, gone])));
  fs.rmSync(path.join(repo, "artisan"));
  check("H: both API client scripts refuse an argument they do not know", fact(["generate", "check"].every((s) => node(repo, `scripts/${s}-api-clients.mjs`, "--dry-run").status > 0), "it was ignored"));

  const alike = structuredClone(example);
  alike.folders[0].requests.push({ name: "A", method: "GET", path: "/a-b", headers: { accept: "text/csv" } }, { name: "B", method: "GET", path: "/a/b" });
  gate(alike);
  const described = JSON.parse(fs.readFileSync(path.join(clients, "openapi", "openapi.json"), "utf8"));
  const operations = Object.values(described.paths).flatMap((p) => Object.values(p).map((o) => o.operationId));
  const csv = JSON.parse(fs.readFileSync(postman, "utf8")).item[0].item.at(-2).request.header.filter((h) => /^accept$/i.test(h.key));
  check("H: the generator gives each operation its own ID, and a header of the inventory wins", fact(new Set(operations).size === operations.length && csv.length === 1 && csv[0].value === "text/csv", `${operations.join()} ${JSON.stringify(csv)}`));
  // A crash has status 1 too; a refusal says what is wrong.
  const refusal = (run) => fact(run.status === 1 && /^generate-api-clients: /.test(run.stderr), run.status ? run.stderr : "it was accepted");
  for (const [says, inventory] of [["an empty folder entry", { folders: [null] }], ["an empty request entry", { folders: [{ name: "A", requests: [null] }] }], ["requests that are no list", { folders: [{ name: "A", requests: {} }] }]]) check(`H: the generator refuses ${says}`, refusal(gate(inventory)));
  write("docs/api-clients/inventory.json", '{"folders": [');
  const cut = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients says that the inventory cannot be read", fact(cut.status === 1 && /^cannot read docs/.test(cut.stderr), cut.stderr));
  const inName = structuredClone(example);
  inName.folders[1].requests.push({ name: "Download", method: "GET", path: "/files/{id}.{ext}" });
  const download = gate(inName);
  const [url] = JSON.parse(fs.readFileSync(postman, "utf8")).item[1].item.slice(-1).map((item) => item.request.url);
  check("H: a parameter that is part of a name reaches Postman as a variable", fact(download.status === 0 && url.raw === "{{baseUrl}}/files/{{id}}.{{ext}}" && !url.variable, download.stderr + JSON.stringify(url)));
  // An example and the schema beside it describe one request.
  const order = { type: "object", required: ["id"], additionalProperties: false, properties: { id: { type: "integer", minimum: 1 }, tags: { type: "array", maxItems: 2, items: { type: "string", pattern: "^[a-z]+$" } }, state: { enum: ["open", "paid"] }, note: { anyOf: [{ type: "null" }, { type: "string", minLength: 2 }] } } };
  const asking = (request, whole = {}) => {
    const inventory = { ...structuredClone(example), ...whole };
    inventory.folders[1].requests.push({ name: "Try", method: "POST", path: "/try", ...request });
    return gate(inventory);
  };
  for (const [says, wants, request, whole] of [
    ["an object for a number", /body is of type object, but the schema says integer/, { body: { foo: "bar" }, schema: { type: "integer" } }],
    ["a list for an object", /body is of type array/, { body: [], schema: order }],
    ["a missing field", /body has no "id"/, { body: {}, schema: order }],
    ["a field that the schema does not have", /body\.total is not in the schema/, { body: { id: 1, total: 2 }, schema: order }],
    ["a number below its limit", /body\.id breaks minimum 1/, { body: { id: 0 }, schema: order }],
    ["a text in a list", /body\.tags\[1\] breaks pattern/, { body: { id: 1, tags: ["a", "B"] }, schema: order }],
    ["a list that is too long", /body\.tags breaks maxItems/, { body: { id: 1, tags: ["a", "b", "c"] }, schema: order }],
    ["a value outside its list", /body\.state is none of the values/, { body: { id: 1, state: "lost" }, schema: order }],
    ["a value that fits no choice", /body\.note fits none of the choices/, { body: { id: 1, note: "a" }, schema: order }],
    ["a value that fits two choices of oneOf", /body fits more than one choice of oneOf/, { body: 5, schema: { oneOf: [{ type: "integer" }, { minimum: 1 }] } }],
    ["a field that breaks the pattern for its name", /body\.x_id is of type string/, { body: { x_id: "one" }, schema: { patternProperties: { "^x_": { type: "integer" } } } }],
    ["a field that no name and no pattern allows", /body\.other is not in the schema/, { body: { x_id: 1, other: 2 }, schema: { patternProperties: { "^x_": {} }, additionalProperties: false } }],
    ["a field that breaks the pattern although its property allows it", /body\.x_id breaks maximum 5/, { body: { x_id: 9 }, schema: { properties: { x_id: { type: "integer" } }, patternProperties: { "^x_": { maximum: 5 } } } }],
    ["what the schema rules out", /body\.role is what the schema rules out/, { body: { role: "root" }, schema: { properties: { role: { not: { const: "root" } } } } }],
    ["a value that breaks the branch of its condition", /body has no "vat"/, { body: { kind: "company" }, schema: { if: { properties: { kind: { const: "company" } } }, then: { required: ["vat"] } } }],
    ["a list with the same element twice", /body breaks uniqueItems/, { body: [{ a: 1, b: 2 }, { b: 2, a: 1 }], schema: { uniqueItems: true } }],
    ["a list whose first element is of another kind", /body\[0\] is of type string/, { body: ["a"], schema: { prefixItems: [{ type: "integer" }] } }],
    ["a list without the element it must contain", /body breaks contains/, { body: [1], schema: { contains: { type: "string" } } }],
    ["a field without its partner", /body has "card" without "address"/, { body: { card: 1 }, schema: { dependentRequired: { card: ["address"] } } }],
    ["half a cent of a large amount", /body breaks multipleOf 0\.01/, { body: 1000000.195, schema: { multipleOf: 0.01 } }],
    ["the token of a person on a webhook", /would send the token of the person who signed in/, { webhook: true, headers: { "X-Test": "{{token}}" }, body: {} }, { auth: "bearer" }],
    ["the token of a person in the body of a public request", /would send the token of the person who signed in/, { public: true, body: { from: "{{token}}" } }, { auth: "bearer" }],
    ["the token of a person in an address", /in the query puts the token into the address/, { method: "GET", query: { key: "{{token}}" } }, { auth: "bearer" }],
    ["a number between two steps", /body breaks multipleOf 0\.05/, { body: 1.12, schema: { multipleOf: 0.05 } }],
    ["a form field with zeros in front for a number", /form\.code is of type string/, { form: { code: "007" }, schema: { properties: { code: { type: "integer" } } } }],
    ["a form with both of two choices", /form fits more than one choice of oneOf/, { form: { email: "a@example.com", phone: "1" }, schema: { oneOf: [{ required: ["email"] }, { required: ["phone"] }] } }],
    ["a part of allOf", /body has no "id"/, { body: {}, schema: { allOf: [{ type: "object" }, order] } }],
    ["a field of a form", /form\.id is of type string/, { form: { id: "one" }, schema: order }],
    ["a pattern that is none", /the schema cannot be read/, { body: "a", schema: { type: "string", pattern: "(" } }],
    ["a reference to nothing", /"\$ref" leads to a part/, { body: {}, schema: { $ref: "#/components/schemas/Order" } }],
    ["a schema without a body", /this request has none/, { schema: order }],
    ["a webhook that does not say who calls it", /say "webhook": true/, { path: "/stripe/webhook", body: {} }, { auth: "bearer" }],
  ]) {
    const run = asking(request, whole);
    check(`H: the generator refuses ${says}`, fact(run.status === 1 && /^generate-api-clients: /.test(run.stderr) && wants.test(run.stderr), run.stdout + run.stderr));
  }
  check("H: the generator takes an example that fits its schema", asking({ body: { id: 2, tags: ["a"], state: "paid", note: null }, schema: order }));
  for (const [says, request] of [
    ["an object of a constant with its fields in another order", { body: { a: 1, b: { c: 2, d: 3 } }, schema: { const: { b: { d: 3, c: 2 }, a: 1 } } }],
    ["an object of a list with its fields in another order", { body: { a: 1, b: 2 }, schema: { enum: ["x", { b: 2, a: 1 }] } }],
    ["one choice of oneOf", { body: 5, schema: { oneOf: [{ type: "integer" }, { type: "string" }] } }],
    ["choices that only a format tells apart", { body: "a@example.com", schema: { oneOf: [{ type: "string", format: "email" }, { type: "string", format: "uri" }] } }],
    ...[[0.29, 0.01], [1000000.19, 0.01], [9007199254740991, 1], [123456789012, 2], [3e-7, 1e-7], [-1.5, 0.5], [0, 0.01]].map(([body, multipleOf]) => [`${body} in steps of ${multipleOf}`, { body, schema: { multipleOf } }]),
    ["a text of digits in a form", { form: { code: "007", zip: "00123", floor: "0" }, schema: { properties: { code: { type: "string", pattern: "^\\d{3}$" }, zip: { type: "string" }, floor: { type: "integer" } } } }],
    ["a number of a form that a part or a pattern describes", { form: { age: "5", x_size: "7" }, schema: { allOf: [{ properties: { age: { type: "integer" } } }], patternProperties: { "^x_": { type: "integer" } } } }],
    ["a form whose choices read one field differently", { form: { ref: "5" }, schema: { oneOf: [{ properties: { ref: { type: "integer" } } }, { properties: { ref: { type: "string" } } }] } }],
  ]) check(`H: the generator takes ${says}`, asking(request));
  check("H: a number in a form may be written as a text", asking({ form: { id: "2", state: "open" }, schema: order }));
  const cart = { required: ["sku"], properties: { qty: { type: "integer" }, tags: { type: "array", items: { pattern: "^[a-z]+$" } }, user: { type: "object", required: ["name"] }, lines: { type: "array", items: { properties: { id: { type: "integer" } } } } } };
  for (const [says, wants, form] of [
    ["a missing field", /form has no "sku"/, { "tags[]": "one" }],
    ["a field of another kind", /form\.qty is of type string/, { "tags[]": "one", qty: "ten", sku: "a" }],
    ["an element that breaks its pattern", /form\.tags\[1\] breaks pattern/, { "tags[0]": "one", "tags[1]": "TWO", sku: "a" }],
    ["an object without its field", /form\.user has no "name"/, { "user[mail]": "a@example.com", sku: "a" }],
    ["a field deep inside a list", /form\.lines\[0\]\.id is of type string/, { "lines[0][id]": "x", sku: "a" }],
  ]) {
    const run = asking({ form, schema: cart });
    check(`H: a form with fields in brackets: the generator refuses ${says}`, fact(run.status === 1 && wants.test(run.stderr), run.stdout + run.stderr));
  }
  check("H: a form with fields in brackets fits its schema", asking({ form: { "tags[]": "one", "user[name]": "Test Person", "lines[0][id]": "7", "lines[1][id]": 8, qty: "2", sku: "a" }, schema: cart }));
  check("H: a description that names a field with its brackets changes nothing", asking({ form: { "tags[]": "one" }, schema: { description: "tags[]", required: ["tags"], properties: { tags: { type: "array" } } } }));
  check("H: a schema may write a field with its brackets", asking({ form: { "tags[]": "one" }, schema: { required: ["tags[]"], properties: { "tags[]": { type: "string" } }, additionalProperties: false } }));
  check("H: a webhook that a person calls keeps the session", fact(asking({ path: "/api/v1/webhooks", method: "GET", webhook: false }).status === 0 && !JSON.parse(fs.readFileSync(postman, "utf8")).item[1].item.at(-1).protocolProfileBehavior, "it was taken for one of a provider"));
  asking({ body: { x: "@file" } });
  const literal = JSON.parse(fs.readFileSync(path.join(clients, "openapi", "openapi.json"), "utf8")).paths;
  const photo = literal["/api/v1/orders/{orderId}/photos"].post.requestBody.content["multipart/form-data"].schema.properties.photo;
  check('H: "@file" is a file in a form and a text in a JSON body', fact(photo.format === "binary" && !literal["/try"].post.requestBody.content["application/json"].schema.properties.x.format, JSON.stringify(photo)));
  for (const [says, change, whole = {}] of [["a backslash in an address", {}, { baseUrl: "http://localhost:8000\\prefix" }], ["a misspelt field", { querry: { page: 1 } }], ["a misspelt setting", {}, { baseURL: "http://localhost:9000" }], ['"no" for public', { public: "no" }], ["a token place without bearer", { tokenFrom: "data.token" }], ["a number as the token place", { tokenFrom: 5 }, { auth: "bearer" }], ["a header that the client writes", { headers: { "Content-Length": "3" } }], ["a number that JSON readers round", { body: { id: 2 ** 60 } }], ["a function that only Postman knows", { body: { id: "{{$guid}}" } }], ["a header over two lines", { headers: { "X-Key": "a\r\nb" } }], ["a path that a client shortens", { path: "/orders/../users" }], ["a cookie name with a semicolon", {}, { sessionCookie: "a; b" }], ["a parameter without a name", { path: "/users/{}" }], ["a space in a path", { path: "/my orders" }], ["an answer without a status", { responses: {} }], ["an answer without a description", { responses: { 200: "" } }], ["a status that is none", { responses: { ok: "Fine" } }], ["a header with a space", { headers: { "X Key": "1" } }], ["a sign-in among the headers", { headers: { authorization: "Bearer fictional" } }], ["a cookie among the headers of a webhook", { webhook: true, headers: { Cookie: "session=fictional" } }], ["a CSRF token among the headers", { headers: { "X-CSRFToken": "fictional" } }], ["one header written twice", { headers: { "X-Key": "1", "x-key": "2" } }], ["a schema that is a text", { schema: "object" }], ["a version that is a number", {}, { version: 1 }], ["a path with a query", { path: "/orders?page=1" }], ["a method in small letters", { method: "get" }], ["a request listed twice", { path: "/sanctum/csrf-cookie" }], ["one path under two parameter names", { path: "/things/{id}/{key}" }, { folders: [{ ...structuredClone(example.folders[0]), requests: [...structuredClone(example.folders[0].requests), { name: "Other", method: "DELETE", path: "/things/{thing}/{key}" }] }] }], ["one name twice in a path", { path: "/things/{id}/parts/{id}" }], ["a path parameter that is not closed", { path: "/things/{id" }], ["a list as a query value", { query: { ids: [1, 2] } }], ["a password in an address", {}, { baseUrl: "https://demo:FAKE_ONLY@example.com" }], ["a password in the other address", {}, { frontendUrl: "https://demo@example.com" }], ["an address without a host", {}, { baseUrl: "https://:443" }], ["code as the place of the token", { tokenFrom: "token); steal(" }], ["an address with a path", {}, { baseUrl: "http://localhost:8000/api" }], ["two folders of one name", {}, { folders: [example.folders[0], { ...example.folders[1], name: example.folders[0].name }] }]]) {
    const broken = { ...structuredClone(example), ...whole };
    Object.assign(broken.folders[0].requests[2], change);
    check(`H: the generator refuses ${says}`, refusal(gate(broken)));
  }
}

function productScenarios() {
  const nested = node(KIT, "scripts/seed.mjs", "..hidden", "--dry-run");
  check("A: reject a nested target starting with two dots", fact(nested.status === 1 && /outside this kit/.test(nested.stderr), nested.stdout + nested.stderr));

  const fresh = path.join(tmp, "acme-planning");
  check("A: seed into a new directory", node(KIT, "scripts/seed.mjs", fresh));

  seededGates(fresh, "A fresh");

  fs.copyFileSync(path.join(fresh, KIT_DIR, "examples", "my-project-requirements.example.md"), path.join(fresh, "my-project-requirements.md"));
  // A product in use names its actors there, so its gates must allow it.
  const progress = path.join(fresh, "docs/DELIVERY.md");
  fs.writeFileSync(progress, fs.readFileSync(progress, "utf8").replaceAll("Actor 1 —", "Buyer —"));
  check("B: the progress table names the actors", fact(fs.readFileSync(progress, "utf8").includes("| Buyer — implemented |"), "docs/DELIVERY.md § 5 has no row 'Actor 1 — implemented'"));
  seededGates(fresh, "B activated");

  // Doctor knows a lost file only by the list, so a gate may need nothing that the list leaves out.
  const needed = new Set(fs.readFileSync(path.join(fresh, "scripts", "required-files.txt"), "utf8").split(/\r?\n/));
  const spare = fs.readdirSync(fresh, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile()).map((e) => path.relative(fresh, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
    .filter((f) => !f.startsWith(`${KIT_DIR}/`) && f !== "my-project-requirements.md" && !needed.has(f));
  const aside = path.join(tmp, "spare");
  const move = (from, to) => spare.forEach((f) => {
    fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true });
    fs.renameSync(path.join(from, f), path.join(to, f));
  });
  move(fresh, aside);
  const planningCi = fs.readFileSync(path.join(fresh, ".github/workflows/ci.yml"), "utf8");
  check("B: CI tells the hub gate where a push started, and checks every push to main", fact(planningCi.includes("HUB_BASE: ${{ github.event.pull_request.base.sha || github.event.before }}") && planningCi.includes("group: ci-${{ github.event_name == 'pull_request' && github.ref || github.run_id }}"), "see the header of check-hub.mjs"));
  for (const s of ["check-delivery", "check-agents", "check-scope", "check-planning-entry", "check-hub", "check-srs-owners"]) check(`B: ${s}.mjs needs no file that required-files.txt leaves out`, node(fresh, `scripts/${s}.mjs`));
  move(aside, fresh);

  // A session rereads the entry file only when it changed since the last reconciliation, whatever the line endings.
  const entryFile = path.join(fresh, "my-project-requirements.md");
  const rootRequirements = path.join(fresh, "requirements.md");
  const requirementsBefore = fs.readFileSync(rootRequirements, "utf8");
  const entryState = () => node(fresh, "scripts/check-planning-entry.mjs").stdout;
  const ideaBefore = fs.readFileSync(entryFile, "utf8");
  for (const [idea, ok] of [["Bookings for Cairo barbers.", true], ["تطبيق حجز للحلاقين", true], [" \n", false], ["<!-- write your idea here -->\n---\n", false]]) {
    fs.writeFileSync(entryFile, idea);
    const run = node(fresh, "scripts/check-planning-entry.mjs");
    check(`B: the planning entry ${ok ? "takes a short idea" : "asks for an idea"}: ${JSON.stringify(idea)}`, fact((run.status === 0) === ok && (ok || /one sentence is enough/.test(run.stderr)), run.stdout + run.stderr));
  }
  fs.writeFileSync(entryFile, ideaBefore);
  check("B: AGENTS.md names the list of required files", fact(fs.readFileSync(path.join(fresh, "AGENTS.md"), "utf8").includes("(scripts/required-files.txt)"), "no link to scripts/required-files.txt"));
  const line = entryState().match(/new or changed.*(Reconciled with my-project-requirements\.md: [0-9a-f]{12})/)?.[1];
  fs.appendFileSync(rootRequirements, `\n${line}\n`);
  const unchanged = entryState();
  const entryText = fs.readFileSync(entryFile, "utf8").replaceAll("\r\n", "\n");
  fs.writeFileSync(entryFile, entryText.replaceAll("\n", "\r\n"));
  const windows = entryState();
  fs.appendFileSync(entryFile, "\nOne more feature.\n");
  check("B: the planning entry says whether it changed since the last reconciliation", fact(line && /is unchanged since/.test(unchanged) && /is unchanged since/.test(windows) && /new or changed/.test(entryState()), unchanged + windows));
  fs.writeFileSync(entryFile, entryText);
  fs.writeFileSync(rootRequirements, requirementsBefore);

  const reseed = node(KIT, "scripts/seed.mjs", fresh);
  check("D: re-seeding over an existing repo is refused", fact(reseed.status !== 0, "seed.mjs overwrote an existing repository"));
  check("D: --update replaces the vendored kit", node(KIT, "scripts/seed.mjs", "--update", fresh));
  const besideKit = () => fs.readdirSync(fresh).filter((f) => f.startsWith(`.${KIT_DIR}.`) || f.startsWith(`${KIT_DIR}.`));
  const keptIn = () => besideKit().map((f) => path.join(f, "yours"));
  const forget = () => besideKit().forEach((f) => fs.rmSync(path.join(fresh, f), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  check("D: --update leaves nothing beside the kit", fact(!keptIn().length, keptIn().join(", ")));
  // One update at a time: on Windows two of them can both take the same folder.
  const claimed = path.join(fresh, `.${KIT_DIR}.kept-updating`);
  const kitBefore = () => fs.statSync(path.join(fresh, KIT_DIR, "README.md")).ino;
  const inode = kitBefore();
  fs.mkdirSync(claimed);
  const second = node(KIT, "scripts/seed.mjs", "--update", fresh);
  check("D: --update beside another one changes nothing and says so", fact(second.status === 1 && /another update/.test(second.stderr) && second.stderr.includes(claimed) && fs.existsSync(claimed) && kitBefore() === inode, second.stdout + second.stderr));
  fs.rmdirSync(claimed);
  // A person's file inside the kit folder outlives the update, and the update says where it is.
  // A copy of a kit file under a name of their own is one too.
  fs.copyFileSync(path.join(KIT, "README.md"), path.join(fresh, KIT_DIR, "07-judgment", "my-notes.md"));
  const keeping = node(KIT, "scripts/seed.mjs", "--update", fresh);
  const [keptDir = "none"] = keptIn();
  const mine = path.join(fresh, keptDir, "07-judgment", "my-notes.md");
  check("D: --update keeps a person's file from inside the kit folder", fact(keeping.status === 0 && fs.existsSync(mine) && fs.readdirSync(path.join(fresh, keptDir), { recursive: true }).length === 2 && keeping.stdout.includes(keptDir) && !fs.existsSync(path.join(fresh, KIT_DIR, "07-judgment", "my-notes.md")), keeping.stdout + keeping.stderr));
  forget();
  fs.mkdirSync(path.join(fresh, KIT_DIR, ".git"));
  const own = node(KIT, "scripts/seed.mjs", "--update", fresh);
  check("D: --update refuses a kit folder that is a git repository of its own", fact(own.status === 1 && /git pull/.test(own.stderr) && fs.existsSync(path.join(fresh, KIT_DIR, ".git")), own.stdout + own.stderr));
  fs.rmdirSync(path.join(fresh, KIT_DIR, ".git"));
  // Installed packages and links are a person's too, and so is the whole folder when no product stands around it.
  const packages = path.join("templates", "node_modules", "private.txt");
  fs.mkdirSync(path.dirname(path.join(fresh, KIT_DIR, packages)));
  fs.writeFileSync(path.join(fresh, KIT_DIR, packages), "mine\n");
  fs.writeFileSync(path.join(fresh, KIT_DIR, ".npmignore"), "mine\n");
  fs.mkdirSync(path.join(fresh, KIT_DIR, "personal"));
  fs.writeFileSync(path.join(fresh, KIT_DIR, "personal", "package.json"), "{}\n");
  const hidden = node(KIT, "scripts/seed.mjs", "--update", fresh);
  check("D: --update keeps what a person installed inside the kit folder", fact(hidden.status === 0 && keptIn().some((k) => fs.existsSync(path.join(fresh, k, packages)) && fs.existsSync(path.join(fresh, k, ".npmignore"))) && !fs.existsSync(path.join(fresh, KIT_DIR, packages)), hidden.stdout + hidden.stderr));
  check("D: what --update set aside does not fail the product's scope gate", node(fresh, "scripts/check-scope.mjs"));
  forget();
  // A name that looks like the kit's is no proof, and neither is the kit's own name when the content was changed. Only what a kit once shipped goes.
  const put = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(fresh, KIT_DIR, rel)), { recursive: true });
    fs.writeFileSync(path.join(fresh, KIT_DIR, rel), text);
  };
  const yours = ["technologies/local/local-1/README.md", "technologies/local/local-1/notes.md"];
  const dropped = "languages/_pack-template/pitfalls.md";
  const kept = () => keptIn().flatMap((k) => listed(path.join(fresh, k))).sort().join();
  const listed = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(dir, path.join(e.parentPath, e.name)).replaceAll("\\", "/"));
  const edited = ["02-DELIVERY.md", "README.md"];
  // A record that holds a word of a person is theirs too.
  const record = path.join(fresh, KIT_DIR, "scripts/published-files.txt");
  const [recordHead] = fs.readFileSync(record, "utf8").split("\n");
  for (const text of ["my migration note\n", `my note\n${"0".repeat(16)}\n`, `${recordHead}\n`, `${recordHead} (mine)\n0009efb949e55bab\n`, `${recordHead}\n${"0".repeat(16)}\n`]) {
    fs.writeFileSync(record, text);
    node(KIT, "scripts/seed.mjs", "--update", fresh);
    check(`D: --update keeps a record that says ${JSON.stringify(text.slice(-24))}`, fact(kept() === "scripts/published-files.txt" && fs.readFileSync(path.join(fresh, keptIn()[0], kept()), "utf8") === text, kept()));
    forget();
  }
  for (const [kit, prepare] of [["with a list", () => {}], ["with a damaged list", () => put("scripts/kit-files.txt", "damaged\n")], ["whose owner rebuilt the list after the change", () => put("scripts/kit-files.txt", listText(path.join(fresh, KIT_DIR), [...readList(KIT).keys(), ...yours, dropped].sort()))], ["from before 3.0.0", () => fs.rmSync(path.join(fresh, KIT_DIR, "scripts", "kit-files.txt"))]]) {
    for (const rel of yours) put(rel, "mine\n");
    put(dropped, "# {{LANGUAGE}} — pitfalls\r\n\r\nEnglish instruction prose only.\r\n");
    for (const rel of edited) put(rel, "my own text\n");
    prepare();
    const update = node(KIT, "scripts/seed.mjs", "--update", fresh);
    check(`D: --update of a kit ${kit} keeps exactly what is a person's`, fact(update.status === 0 && kept() === [...yours, ...edited, ...(kit.includes("damaged") ? ["scripts/kit-files.txt"] : [])].sort().join(), `kept: ${kept()}\n${update.stdout}${update.stderr}`));
    forget();
  }
  // What stands beside the kit already, from an earlier update or from a person, is not this update's to delete.
  const earlier = path.join(fresh, `.${KIT_DIR}.kept-1`, "yours", "mine.txt");
  fs.mkdirSync(path.dirname(earlier), { recursive: true });
  fs.writeFileSync(earlier, "mine\n");
  const beside = node(KIT, "scripts/seed.mjs", "--update", fresh);
  check("D: --update leaves the folder of an earlier one alone", fact(beside.status === 0 && fs.existsSync(earlier) && besideKit().length === 1, beside.stdout + beside.stderr));
  forget();
  // The kit's .gitignore replaced by a link: the link is kept, and what it points to is not written to.
  const rules = path.join(fresh, KIT_DIR, ".gitignore");
  const pointed = path.join(tmp, "my-rules.txt");
  fs.writeFileSync(pointed, "mine\n");
  fs.rmSync(rules);
  let linked = true;
  try {
    fs.symlinkSync(pointed, rules);
  } catch {
    linked = false; // Windows allows links only to some accounts
    fs.copyFileSync(path.join(KIT, ".gitignore"), rules);
    console.log("SKIP  D: this account may not create links");
  }
  if (linked) {
    const update = node(KIT, "scripts/seed.mjs", "--update", fresh);
    check("D: --update never writes through a link", fact(update.status === 0 && fs.readFileSync(pointed, "utf8") === "mine\n" && keptIn().some((k) => fs.lstatSync(path.join(fresh, k, ".gitignore")).isSymbolicLink()), update.stdout + update.stderr));
    forget();
  }
  fs.renameSync(path.join(fresh, "AGENTS.md"), path.join(tmp, "AGENTS.md"));
  const alone = node(KIT, "scripts/seed.mjs", "--update", fresh);
  check("D: --update refuses a kit folder that no seeded product surrounds", fact(alone.status === 1 && /no AGENTS\.md/.test(alone.stderr), alone.stdout + alone.stderr));
  fs.renameSync(path.join(tmp, "AGENTS.md"), path.join(fresh, "AGENTS.md"));
  seededGates(fresh, "D updated");

  // A setting that only a comment or another key mentions is not set.
  for (const [f, text, gate, ...args] of [
    [".cursor/rules/delivery.mdc", (t) => t.replace("alwaysApply: true", "alwaysApply: false\n# alwaysApply: true"), "check-delivery.mjs"],
    [".cursor/rules/requirements-activation.mdc", (t) => `${t.replace("alwaysApply: true", "alwaysApply: false")}\nalwaysApply: true\n`, "check-planning-entry.mjs"],
    [".gemini/settings.json", () => '{"context":{"fileName":"OTHER.md"},"note":"AGENTS.md GEMINI.md docs/AGENT_START.md"}', "check-agents.mjs"],
    [".github/instructions/project-ui.instructions.md", () => '---\napplyTo: "backend/**"\n---\nproject-ui\n', "check-agents.mjs"],
    [".codex/hooks.json", () => '{"hooks":{},"note":"SessionStart session-start.mjs Stop stop-check.mjs"}', "verify-codex-cli.mjs", "--ci"],
    [".codex/config.toml", (t) => t.replace(/^hooks = true/m, "# hooks = true"), "verify-codex-cli.mjs", "--ci"],
  ]) {
    const file = path.join(fresh, f);
    const shipped = fs.readFileSync(file, "utf8");
    fs.writeFileSync(file, text(shipped));
    const found = node(fresh, `scripts/${gate}`, ...args);
    check(`B: ${gate} reads the setting of ${f}`, fact(found.status === 1 && found.stderr.includes(f), found.stdout + found.stderr));
    fs.writeFileSync(file, shipped);
  }

  // A second checkout that an agent keeps inside its own folder is not this product's text.
  const worktree = path.join(fresh, ".claude", "worktrees", "other", "scripts");
  fs.cpSync(path.join(fresh, "scripts"), worktree, { recursive: true });
  check("B: check-delivery leaves an agent's worktree alone", node(fresh, "scripts/check-delivery.mjs"));
  fs.rmSync(path.join(fresh, ".claude", "worktrees"), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });

  // One application here, the prototype: no other, however deep it lies or whatever its folder is called.
  for (const f of ["package.json", "service/package.json", "project-ui-old/go.mod", "one/two/three/four/five/composer.json", "other/project-ui/go.mod", "service/pyproject.toml", "mobile/pubspec.yaml", "api/Api.csproj", "docs/software-factory-all-in-one/go.mod", ".backend/composer.json"]) {
    const file = path.join(fresh, f);
    const top = path.join(fresh, f.split("/")[0]);
    const existed = fs.existsSync(top);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "{}\n");
    const found = node(fresh, "scripts/check-scope.mjs");
    check(`B: check-scope finds ${f}`, fact(found.status === 1 && found.stderr.includes(path.basename(f)), found.stdout + found.stderr));
    fs.rmSync(existed ? path.join(fresh, ...f.split("/").slice(0, 2)) : top, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }

  // The prototype's CI steps wait as comments; a prototype that runs without them fails.
  const ciFile = path.join(fresh, ".github", "workflows", "ci.yml");
  const ciText = fs.readFileSync(ciFile, "utf8");
  const prototypePackage = path.join(fresh, "project-ui", "package.json");
  const scripts = { "check:ui": "node scripts/check-ui.mjs", test: "vitest run", lint: "eslint .", build: "next build" };
  // The program that runs decides what a command checks, never a word among its arguments.
  const more = { ...scripts, verify: "vitest run && eslint . && next build", all: "run-s lint test build", types: "tsc --noEmit", "lint:types": "tsc --noEmit", later: "echo later", fake: "npm install vitest eslint", loop: "npm run loop", "test:posing": "eslint .", "build:posing": "vitest run", "test:types": "tsc --noEmit", "test:browsers": "playwright install && eslint .", "test:nothing": "node -e 0", "test:own": "node run-all.mjs", "build:types": "tsc -p .", "test:both": "npm run lint && vitest run" };
  const misread = [
    ["npm ci", "install"], ["yarn --immutable", "install"], ["npm install vitest eslint", "install"], ["npm install -g eslint", ""], ["npm run gone", ""], ["npm run gone --if-present", ""], ["npm run --if-present test", "test"], ["npm t", "test"], ["npm run --silent verify", "build lint test"],
    ["npm run all", "build lint test"], ["npm run types", "reading"], ["npm run lint:types", "lint reading"], ["npm run later", ""], ["npm run fake", "install"], ["npm run loop", ""], ["npm run lint -- build", "lint"], ["npm audit --audit-level=high", ""], ["npx playwright install --with-deps", "setup"], ["npx playwright test", "test"],
    ["npx -y eslint .", "lint"], ["npx eslint --version", ""], ["pnpm exec eslint .", "lint"], ["pnpm vitest run", "test"], ["bun test", "test"], ["turbo run lint test build", "build lint test"], ["doppler run -- npm test", "test"], ["cross-env CI=1 next build", "build"], ["node --test", "test"], ["./scripts/lint.sh", "lint"], ["rimraf build", ""], ["echo npm test", ""], ["npm run test:posing", "lint"], ["npm run build:posing", "test"], ["npm run test:types", "reading"], ["npm run test:browsers", "lint setup"], ["npm run test:nothing", ""], ["npm run test:own", "other test"], ["npm run build:types", "build reading"], ["npm run test:both", "lint test"], ["bash -c 'npm test'", "test"], ["make verify", "other"],
  ].map(([command, want]) => [command, [...new Set(checksOf(command, more))].sort().join(" "), want]).filter(([, got, want]) => got !== want);
  check("B: check-scope knows what a command checks", fact(!misread.length, misread.map(([command, got, want]) => `${command}: "${got}" instead of "${want}"`).join("\n")));
  fs.writeFileSync(prototypePackage, JSON.stringify({ scripts }));
  const unchecked = node(fresh, "scripts/check-scope.mjs");
  check("B: check-scope finds a prototype that no workflow runs", fact(unchecked.status === 1 && /uncomment the prototype steps/.test(unchecked.stderr), unchecked.stdout + unchecked.stderr));
  const lockfile = path.join(fresh, "project-ui", "package-lock.json");
  const active = ciText.replace(/^( *)# (?=(?:- |  ))/gm, "$1");
  fs.writeFileSync(ciFile, active);
  const unlocked = node(fresh, "scripts/check-scope.mjs");
  check("B: check-scope finds a prototype without a lockfile", fact(unlocked.status === 1 && /lockfile/.test(unlocked.stderr), unlocked.stdout + unlocked.stderr));
  fs.writeFileSync(lockfile, "{}\n");
  check("B: check-scope accepts the prototype once its steps are uncommented", node(fresh, "scripts/check-scope.mjs"));
  for (const [why, text, lacks] of [
    ["only says hello", `${ciText}\n      - working-directory: project-ui\n        run: echo hello\n`, "install, test, lint, build"],
    ["names the steps in a comment", `${ciText}\n      - working-directory: project-ui\n        run: npm ci # npm test, npm run lint, npm run build\n`, "test, lint, build"],
    ["names the steps in a comment of the script", `${ciText}\n      - working-directory: project-ui\n        run: |\n          npm ci # npm test\n          # npm run lint\n          echo "npm run build"\n`, "test, lint, build"],
    ["may fail", `${ciText}\n      - working-directory: project-ui\n        run: |\n          npm ci\n          npm test || true\n          npm run lint && npm run build\n`, "test"],
    ["hides a failure behind a pipe or a running service", `${ciText}\n      - working-directory: project-ui\n        run: |\n          npm ci\n          npm test | tee log\n          npm run lint &\n          npm run build\n`, "test, lint"],
    ["names the steps in a text over several lines", `${ciText}\n      - working-directory: project-ui\n        run: |\n          npm ci\n          echo 'next:\n          npm test\n          '\n          cat <<END\n          npm run lint\n          END\n          npm run build\n`, "test, lint"],
    ["checks another folder", `${ciText}\n      - run: npm test && npm run lint && npm run build\n      - run: npm ci\n        working-directory: project-ui\n`, "test, lint, build"],
    ["never builds", active.replace(/^.*npm run build.*\n/m, ""), "build"],
    ...["project-ui-old", "project-ui/../other", "./other", '"project-ui old"'].map((dir) => [`works in ${dir}`, `${ciText}\n      - run: npm --prefix project-ui ci && npm test --prefix ${dir} && npm --prefix=${dir} run lint && npm run build --prefix ${dir}\n`, "test, lint, build"]),
    ["names another folder from inside", `${ciText}\n      - working-directory: project-ui\n        run: npm ci && npm --prefix ../other test && npm run lint && npm run build\n`, "test"],
    ["waits for a job that never runs", `${ciText}\n      - run: npm --prefix project-ui ci\n  later:\n    if: github.event_name == 'workflow_dispatch'\n    steps:\n      - run: npm test --prefix project-ui\n  last:\n    needs: [later]\n    steps:\n      - run: npm run lint --prefix project-ui && npm run build --prefix project-ui\n`, "test, lint, build"],
  ]) {
    fs.writeFileSync(ciFile, text);
    const lazy = node(fresh, "scripts/check-scope.mjs");
    check(`B: check-scope finds a prototype whose CI ${why}`, fact(lazy.status === 1 && lazy.stderr.includes(`does not ${lacks}:`), lazy.stdout + lazy.stderr));
  }
  // GitHub starts a workflow only for the changes, branches and activities that its events let through.
  const ownCi = path.join(path.dirname(ciFile), "prototype.yml");
  const checksIt = "jobs:\n  ui:\n    steps:\n      - working-directory: ${{ github.workspace }}/project-ui\n        run: npm ci && npm test && npm run lint && npm run build\n";
  fs.mkdirSync(path.join(fresh, "project-ui", "src"), { recursive: true });
  fs.writeFileSync(path.join(fresh, "project-ui", "src", "page.tsx"), "export {};\n");
  const only = "pull_request:\n    paths: ['project-ui/**.json', 'project-ui/**.tsx']";
  const isRepository = fs.existsSync(path.join(fresh, ".git"));
  spawnSync("git", ["init", "-q"], { cwd: fresh });
  fs.mkdirSync(path.join(fresh, ".git", "info"), { recursive: true });
  fs.writeFileSync(path.join(fresh, ".git", "info", "exclude"), "project-ui/temp/\n");
  for (const [file, seen] of [["src/logo.svg", true], [".storybook/main.ts", true], ["src/notes.md", false], [".next/build.js", false], [".env.local", false], ["temp/demo.png", false]]) {
    const extra = path.join(fresh, "project-ui", file);
    fs.mkdirSync(path.dirname(extra), { recursive: true });
    fs.writeFileSync(extra, "x\n");
    fs.writeFileSync(ownCi, `on:\n  ${only}\n${checksIt}`);
    const run = node(fresh, "scripts/check-scope.mjs");
    check(`B: check-scope ${seen ? "asks" : "does not ask"} who checks a change of project-ui/${file}`, fact(seen ? run.status === 1 && run.stderr.includes(`project-ui/${file} alone`) : run.status === 0, run.stdout + run.stderr));
    fs.rmSync(extra);
  }
  if (!isRepository) fs.rmSync(path.join(fresh, ".git"), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  fs.writeFileSync(ciFile, ciText);
  for (const [on, wants] of [
    ['push:\n    paths: ["docs/**"]', /project-ui\/package-lock\.json alone starts no workflow that does install, test, lint, build/],
    ['pull_request:\n    paths:\n      - "project-ui/src/**"', /project-ui\/package-lock\.json alone/],
    ["push:\n    paths-ignore: [docs/**, 'project-ui/**']", /alone starts no workflow/],
    ["pull_request:\n    paths: ['project-ui/**', '!project-ui/src/**']", /project-ui\/src\/page\.tsx alone/],
    ["push:\n    branches: [gh-pages]", /no workflow of \.github\/workflows\/ that a pull request or a push to main starts/],
    ["pull_request:\n    types: [labeled]", /no workflow of/],
    ["push:\n    tags: ['v*']", /no workflow of/],
    ["{ push: { paths: [docs/**] } }", /alone starts no workflow/], ["{ push: { branches: [main], paths: ['project-ui/**'] }, workflow_dispatch: {} }"], ["push:\n    branches: [\n      main,\n      'release/**'\n    ]"],
    ["workflow_dispatch:", /no workflow of/],
    ["push:\n    paths: ['project-ui/**']"], ["pull_request:\n    paths:\n      - '**.tsx'\n      - 'project-ui/*.json'"], ["push:\n    branches: [main, 'release/**']\n    paths-ignore: ['**/*.md', 'docs/**']"], ["push:\n    branches-ignore: [main]"], ["pull_request:\n    branches: [develop]"], ["pull_request:\n    types: [opened, synchronize]"], ["[push, workflow_dispatch]"], ["pull_request:"],
  ]) {
    fs.writeFileSync(ownCi, `on:${/^[[{]/.test(on) ? " " : "\n  "}${on}\n${checksIt}`);
    const run = node(fresh, "scripts/check-scope.mjs");
    check(`B: check-scope ${wants ? "refuses" : "accepts"} a prototype checked on ${JSON.stringify(on)}`, fact(wants ? run.status === 1 && wants.test(run.stderr) : run.status === 0, run.stdout + run.stderr));
  }
  // The steps may stand in a workflow that another one calls or in an action of the repository, and the folder in a variable.
  const setup = path.join(fresh, ".github", "actions", "setup", "action.yml");
  fs.mkdirSync(path.dirname(setup), { recursive: true });
  fs.writeFileSync(setup, "inputs:\n  dir:\n    default: elsewhere\nruns:\n  using: composite\n  steps:\n    - run: npm ci\n      shell: bash\n      working-directory: ${{ inputs.dir }}\n");
  const shared = path.join(path.dirname(ciFile), "shared.yml");
  fs.writeFileSync(shared, "on:\n  workflow_call:\n    inputs:\n      dir:\n        type: string\njobs:\n  ui:\n    defaults:\n      run:\n        working-directory: ${{ inputs.dir }}\n    steps:\n      - uses: ./.github/actions/setup\n        with:\n          dir: ${{ inputs.dir }}\n      - run: npm test && npm run lint && npm run build\n");
  const inOneFile = "jobs:\n  ui:\n    steps:\n      - working-directory: project-ui\n        run: npm ci && npm test && npm run lint && npm run build\n";
  const [byHand, plain] = ["by-hand.yml", "plain.yml"].map((name) => path.join(path.dirname(ciFile), name));
  fs.writeFileSync(byHand, `on: workflow_dispatch\n${inOneFile}`);
  fs.writeFileSync(plain, `on: [workflow_call]\n${inOneFile}`);
  const calls = (dir) => `jobs:\n  ui:\n    uses: ./.github/workflows/shared.yml\n    with:\n      dir: ${dir}\n`;
  const every = "npm ci && npm test && npm run lint && npm run build";
  for (const [says, jobs, holds] of [
    ["in a workflow that is called and an action", calls("project-ui"), true],
    ["in a workflow that is called for another folder", calls("elsewhere"), false],
    ["in a workflow that is not there", calls("project-ui").replace("shared", "gone"), false],
    ["with the folder in a variable", `env:\n  UI: project-ui\njobs:\n  ui:\n    steps:\n      - working-directory: \${{ env.UI }}\n        run: npm ci && npm test\n      - run: cd "$UI" && npm run lint && npm --prefix "\${GITHUB_WORKSPACE}/\${UI}" run build\n`, true],
    ["with the folder in a matrix", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app: [site, project-ui]\n        node: [22, 24]\n    steps:\n      - working-directory: \${{ matrix.app }}\n        run: ${every}\n`, true],
    ["in a workflow that may not be called", `jobs:\n  ui:\n    uses: ./.github/workflows/by-hand.yml\n`, false],
    ["in a workflow that is called without inputs", `jobs:\n  ui:\n    uses: ./.github/workflows/plain.yml\n`, true],
    ["with the folder excluded from a matrix", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app: [site, project-ui]\n        exclude:\n          - app: project-ui\n    steps:\n      - working-directory: \${{ matrix.app }}\n        run: ${every}\n`, false],
    ["with one of two runs excluded from a matrix", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app: [site, project-ui]\n        node: [22, 24]\n        exclude:\n          - app: project-ui\n            node: 22\n    steps:\n      - working-directory: \${{ matrix.app }}\n        run: ${every}\n`, true],
    ["with the folder in the objects of a matrix", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app:\n          - dir: project-ui\n          - dir: site\n    steps:\n      - working-directory: \${{ matrix.app.dir }}\n        run: ${every}\n`, true],
    ["with the folder added to a run of a matrix", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app: [web]\n        include:\n          - app: web\n            dir: project-ui\n    steps:\n      - working-directory: \${{ matrix.dir }}\n        run: ${every}\n`, true],
    ["with a matrix behind a variable", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app: [site, project-ui]\n    env:\n      DIR: \${{ matrix.app }}\n    steps:\n      - working-directory: \${{ env.DIR }}\n        run: npm ci && npm test\n      - env:\n          HERE: ./\${{ matrix.app }}\n        run: cd "$HERE" && npm run lint && npm run build\n`, true],
    ...["env:\n          DIR: ${GITHUB_WORKSPACE}/project-ui\n        run: cd \"$DIR\" && npm ci && npm test && npm run lint && npm run build", "working-directory: $GITHUB_WORKSPACE/project-ui\n        run: npm ci && npm test && npm run lint && npm run build", "working-directory: /github/workspace/project-ui\n        run: npm ci && npm test && npm run lint && npm run build", "env:\n          DIR: $APP\n        run: cd \"$DIR\" && npm ci && npm test && npm run lint && npm run build", "working-directory: $APP\n        run: npm ci && npm test && npm run lint && npm run build"].map((step) => ["with a variable that no shell fills in", `jobs:\n  ui:\n    env:\n      APP: project-ui\n    steps:\n      - ${step}\n`, false]),
    ["with the workspace in a variable", `jobs:\n  ui:\n    steps:\n      - env:\n          DIR: \${{ github.workspace }}/project-ui\n        run: cd "$DIR" && npm ci && npm test\n      - run: cd "$GITHUB_WORKSPACE/project-ui" && npm run lint\n      - working-directory: \${{ github.workspace }}/project-ui\n        run: npm run build\n`, true],
    ["with a variable in a script", `jobs:\n  ui:\n    env:\n      APP: project-ui\n    steps:\n      - run: cd "$APP" && npm ci && npm test && npm run lint && npm run build\n`, true],
    ["with the folder in the rows of a matrix", `jobs:\n  ui:\n    strategy:\n      matrix:\n        include:\n          - app: project-ui\n            node: 24\n    steps:\n      - working-directory: \${{ matrix.app }}\n        run: ${every}\n`, true],
    ["in maps with braces", `defaults: { run: { working-directory: project-ui, shell: bash } }\njobs: { ui: { steps: [ { run: npm ci }, { run: npm test }, { run: "npm run lint && npm run build" } ] } }\n`, true],
    ["in maps with braces for another folder", `defaults: { run: { working-directory: other } }\njobs: { ui: { steps: [ { run: npm ci }, { run: npm test }, { run: "npm run lint && npm run build" } ] } }\n`, false],
    ["with the matrix on the row below its name", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app:\n          [\n            "site", # the other one\n            'project-ui',\n          ]\n    steps:\n      - working-directory: \${{ matrix.app }}\n        run:\n          ${every}\n`, true],
    ["behind an anchor", `jobs:\n  test:\n    defaults: &there\n      run:\n        working-directory: project-ui\n    steps:\n      - &install\n        run: npm ci\n      - run: npm test\n  build:\n    defaults: *there\n    steps:\n      - *install\n      - run: npm run lint && npm run build\n`, true],
    ["with another folder in a matrix", `jobs:\n  ui:\n    strategy:\n      matrix:\n        app: [site, project-ui-old]\n    steps:\n      - working-directory: \${{ matrix.app }}\n        run: ${every}\n`, false],
  ]) {
    fs.writeFileSync(ownCi, `on: [push, pull_request]\n${jobs}`);
    const run = node(fresh, "scripts/check-scope.mjs");
    check(`B: check-scope ${holds ? "finds" : "misses"} the checks ${says}`, fact(holds ? run.status === 0 : run.status === 1, run.stdout + run.stderr));
  }
  for (const f of [shared, byHand, plain]) fs.rmSync(f);
  fs.rmSync(path.join(fresh, ".github", "actions"), { recursive: true });
  fs.rmSync(ownCi);
  fs.rmSync(path.join(fresh, "project-ui", "src"), { recursive: true });
  const github = path.join(fresh, ".github", "workflows");
  fs.renameSync(github, `${github}-away`);
  const none = node(fresh, "scripts/check-scope.mjs");
  fs.renameSync(`${github}-away`, github);
  check("B: check-scope finds a prototype in a repository without workflows", fact(none.status === 1 && /no workflow of/.test(none.stderr), none.stdout + none.stderr));
  // npm passes over a script that is not there when it is told to, and the run stays green.
  fs.writeFileSync(prototypePackage, "{}\n");
  fs.writeFileSync(ciFile, `${ciText}\n      - working-directory: project-ui\n        run: |\n          npm ci\n          npm run test --if-present\n          npm run lint --if-present\n          npm run build --if-present\n`);
  const empty = node(fresh, "scripts/check-scope.mjs");
  check("B: check-scope finds a prototype whose package.json has none of the scripts", fact(empty.status === 1 && empty.stderr.includes("does not test, lint, build:"), empty.stdout + empty.stderr));
  fs.writeFileSync(prototypePackage, JSON.stringify({ scripts: { verify: "vitest run && eslint . && next build" } }));
  fs.writeFileSync(ciFile, `${ciText}\n      - working-directory: project-ui\n        run: npm ci && npm run verify\n`);
  check("B: check-scope reads the script that CI runs for the prototype", node(fresh, "scripts/check-scope.mjs"));
  fs.writeFileSync(ciFile, `${ciText}\n      - run: |\n          cd project-ui\n          npm ci\n          npm run verify\n`);
  check("B: check-scope follows a step into the prototype's folder", node(fresh, "scripts/check-scope.mjs"));
  fs.writeFileSync(ciFile, `${ciText}\n      - shell: bash\n        run: |\n          (cd project-ui && npm ci)\n          (cd project-ui && npm run verify | tee log)\n`);
  check("B: check-scope follows a subshell and its pipe into the prototype's folder", node(fresh, "scripts/check-scope.mjs"));
  fs.writeFileSync(prototypePackage, JSON.stringify({ scripts: { verify: "vitest run && next build", lint: "echo later" } }));
  fs.writeFileSync(ciFile, `${ciText}\n      - run: npm --prefix project-ui ci && npm --prefix project-ui run verify && npm --prefix project-ui run lint\n`);
  const later = node(fresh, "scripts/check-scope.mjs");
  check("B: check-scope sees that a script does nothing", fact(later.status === 1 && later.stderr.includes("does not lint:"), later.stdout + later.stderr));
  fs.rmSync(lockfile);
  fs.writeFileSync(ciFile, ciText);
  fs.rmSync(prototypePackage);

  // Every instruction file an agent may read is watched, the ones of another harness too.
  for (const f of [".codex/CLI.md", ".cursor/rules/ponytail.mdc", ".github/instructions/project-ui.instructions.md", ".windsurf/rules/00-agent-start.md", "GEMINI.md", "CLAUDE.md", "llms.txt"]) {
    const kept = fs.readFileSync(path.join(fresh, f));
    fs.appendFileSync(path.join(fresh, f), "\nThe current actor is Buyer.\n");
    const named = node(fresh, "scripts/check-delivery.mjs");
    check(`B: check-delivery finds an actor named in ${f}`, fact(named.status === 1 && named.stderr.includes(f), named.stdout + named.stderr));
    fs.writeFileSync(path.join(fresh, f), kept);
  }

  // So is every product document, and the text around the progress table.
  for (const f of ["docs/BRD.md", "docs/DELIVERY.md", "docs/backend/ARCHITECTURE.md"]) {
    const file = path.join(fresh, f);
    const kept = fs.readFileSync(file, "utf8");
    const said = "\nThe current actor is Supplier.\n";
    fs.writeFileSync(file, f === "docs/DELIVERY.md" ? kept.replace(/^(## (?:\d+\. )?Progress.*\r?\n)/m, `$1${said}`) : kept + said);
    const named = node(fresh, "scripts/check-delivery.mjs");
    check(`B: check-delivery finds an actor named in the text of ${f}`, fact(named.status === 1 && named.stderr.includes(f) && fs.readFileSync(file, "utf8") !== kept, named.stdout + named.stderr));
    fs.writeFileSync(file, kept);
  }

  // One reply language, set in AGENTS.md: a product in another language has no file that still says English.
  const texts = fs.readdirSync(fresh, { recursive: true }).map(String).filter((f) => !f.startsWith(KIT_DIR) && /\.(md|mdc|toml|mjs|txt)$/.test(f)).map((f) => path.join(fresh, f));
  const before = new Map(texts.map((f) => [f, fs.readFileSync(f, "utf8")]));
  for (const [f, text] of before) fs.writeFileSync(f, text.replaceAll("{{REPLY_LANGUAGE}}", "French"));
  const french = node(fresh, "scripts/check-agents.mjs");
  const english = texts.filter((f) => /repl(?:y|ies)[^.\n]{0,40} in \W*English/i.test(fs.readFileSync(f, "utf8")));
  check("B: a product that replies in French says so everywhere", fact(french.status === 0 && !english.length, french.stderr + english.join(", ")));
  fs.appendFileSync(path.join(fresh, "docs/OWNER_STANDING.md"), "\n- Always reply to the human in **English**.\n");
  const twoLanguages = node(fresh, "scripts/check-agents.mjs");
  check("B: check-agents finds a second reply language", fact(twoLanguages.status === 1 && /reply in English, but AGENTS\.md says French/.test(twoLanguages.stderr), twoLanguages.stdout + twoLanguages.stderr));
  for (const [f, text] of before) fs.writeFileSync(f, text);

  // The one home of the actor in focus cannot be lost, and a required file cannot either.
  const home = path.join(fresh, "docs/DELIVERY.md");
  const homeText = fs.readFileSync(home, "utf8");
  fs.writeFileSync(home, homeText.replace(/^## 5\. Progress[\s\S]*/m, ""));
  const homeless = node(fresh, "scripts/check-delivery.mjs");
  check("B: check-delivery finds a lost progress section", fact(homeless.status === 1 && /exactly one "## 5\. Progress"/.test(homeless.stderr), homeless.stdout + homeless.stderr));
  fs.writeFileSync(home, homeText);
  fs.renameSync(path.join(fresh, "docs/SECURITY.md"), path.join(tmp, "SECURITY.md"));
  const lost = node(fresh, "scripts/check-agents.mjs");
  check("B: check-agents finds a lost required file", fact(lost.status === 1 && lost.stderr.includes("missing docs/SECURITY.md"), lost.stdout + lost.stderr));
  fs.renameSync(path.join(tmp, "SECURITY.md"), path.join(fresh, "docs/SECURITY.md"));

  // Mutate a disposable product after all positive cases. Exercise the same runner as CI.
  fs.appendFileSync(path.join(fresh, "scripts/check-hub.mjs"), "\nprocess.exit(77);\n");
  fs.appendFileSync(path.join(fresh, "docs/SRS.md"), "\r\n| ID | Requirement | Owner |\r\n| --- | --- | --- |\r\n|FR-99|Behavior| |\r\n");
  const caught = new Set();
  seededGates(fresh, "probe", (name, result) => {
    if (name === "probe: hub" && result.status === 77) caught.add(name);
    if (name === "probe: SRS owners" && result.status === 1 && result.stderr.includes("FR-99")) caught.add(name);
  });
  check("D: catch a failing hub and missing SRS owner", fact(caught.size === 2, [...caught].join(", ")));

}

// A, D, E: what a copy of the kit must leave behind, and the targets it must refuse.
function copyScenarios() {
  // Files a person keeps beside the kit must never reach a product: once in a git clone, once in a plain folder (the npm package).
  const cloned = path.join(tmp, "kit-clone");
  fs.mkdirSync(cloned);
  copyTree(KIT, cloned);
  const secrets = [".env", "templates/.env.local", "templates/docs/server.pem", "scripts/debug.log", "my-notes/plan.md", "templates/docs/private-draft.md", "07-judgment/client-notes.md"];
  for (const kind of ["plain folder", "git clone"]) {
    if (kind === "git clone") for (const a of [["init", "-q"], ["add", "-A"]]) spawnSync("git", a, { cwd: cloned });
    for (const f of secrets) {
      fs.mkdirSync(path.dirname(path.join(cloned, f)), { recursive: true });
      fs.writeFileSync(path.join(cloned, f), "PRIVATE-MARKER\n");
    }
    const target = path.join(tmp, `from ${kind}`);
    const runs = [node(cloned, "scripts/seed.mjs", target), node(cloned, "scripts/seed.mjs", "--update", target)];
    const leaked = fs.readdirSync(target, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(target, f)).isFile() && fs.readFileSync(path.join(target, f), "utf8") === "PRIVATE-MARKER\n");
    check(`A: seed and update from a ${kind} leave private files behind`, fact(runs.every((r) => r.status === 0) && !leaked.length, `${runs.map((r) => r.stderr).join("")} copied: ${leaked.join(", ")}`));
    for (const f of secrets) fs.rmSync(path.join(cloned, f));
  }

  // A kit file that somebody wrote into would carry that text along as well.
  const template = path.join(cloned, "templates", "README.md");
  const published = fs.readFileSync(template);
  fs.appendFileSync(template, "PRIVATE-MARKER\n");
  const written = [node(cloned, "scripts/seed.mjs", path.join(tmp, "from-changed")), node(cloned, "scripts/seed.mjs", "--update", path.join(tmp, "from plain folder"))];
  check("A: seed and update refuse a kit whose own file was changed", fact(written.every((r) => r.status === 1 && /were changed.*templates\/README\.md/.test(r.stderr)) && !fs.existsSync(path.join(tmp, "from-changed")) && !fs.readFileSync(path.join(tmp, "from plain folder", KIT_DIR, "templates", "README.md"), "utf8").includes("PRIVATE-MARKER"), written.map((r) => r.stdout + r.stderr).join("")));
  fs.writeFileSync(template, published);

  // What git did not see before an update it must not see after it, also when the kit's own .gitignore was changed.
  const quiet = path.join(tmp, "from git clone");
  spawnSync("git", ["init", "-q"], { cwd: quiet });
  for (const changed of [false, true]) {
    if (changed) fs.appendFileSync(path.join(quiet, KIT_DIR, ".gitignore"), "!*.log\n");
    fs.writeFileSync(path.join(quiet, KIT_DIR, "local.log"), "PRIVATE-MARKER\n");
    fs.writeFileSync(path.join(quiet, KIT_DIR, "scripts", "my-notes.md"), "mine\n");
    const update = node(KIT, "scripts/seed.mjs", "--update", quiet);
    const [folder = "none"] = fs.readdirSync(quiet).filter((f) => f.startsWith(`.${KIT_DIR}.`));
    const seen = spawnSync("git", ["ls-files", "--others", "--exclude-standard"], { cwd: quiet, encoding: "utf8" }).stdout.split("\n").filter((f) => f.includes(".kept-") || f.endsWith(".log"));
    const there = ["local.log", "scripts/my-notes.md", ...(changed ? [".gitignore"] : [])].filter((f) => !fs.existsSync(path.join(quiet, folder, "yours", f)));
    check(`D: git does not see what --update set aside${changed ? ", with a changed .gitignore" : ""}`, fact(update.status === 0 && !seen.length && !there.length, `git sees: ${seen.join(", ")}; not kept: ${there.join(", ")}\n${update.stdout}${update.stderr}`));
    fs.rmSync(path.join(quiet, folder), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }

  // Half a kit must never replace a whole one.
  const half = path.join(tmp, "from plain folder");
  const stage = path.join(half, KIT_DIR, "01-STEPS.md");
  fs.rmSync(path.join(cloned, "01-STEPS.md"));
  const partial = [node(cloned, "scripts/seed.mjs", "--update", half), node(cloned, "scripts/seed.mjs", path.join(tmp, "half-seeded"))];
  check("D: seed and update refuse an incomplete copy of the kit; the installed kit stays", fact(partial.every((r) => r.status === 1 && /incomplete.*01-STEPS\.md/.test(r.stderr)) && fs.existsSync(stage) && !fs.existsSync(path.join(tmp, "half-seeded")), partial.map((r) => r.stdout + r.stderr).join("")));
  // A list that was cut short, or that names a private file, moves nothing either.
  fs.copyFileSync(path.join(KIT, "01-STEPS.md"), path.join(cloned, "01-STEPS.md"));
  const list = path.join(cloned, "scripts", "kit-files.txt");
  const whole = fs.readFileSync(list, "utf8");
  fs.writeFileSync(path.join(cloned, "templates", "demo.key"), "PRIVATE-MARKER\n");
  for (const [why, text, says] of [
    ["cut short", whole.split(/\r?\n/).slice(0, 40).join("\n"), /cut short/],
    ["only one file", "README.md\n", /cut short/],
    ["one file that agrees with itself", `1 files\n${"-".repeat(16)} scripts/kit-files.txt\n`, /cut short: it leaves out/],
    ["a guide left out", whole.replace(/^(\d+) files/, (_, n) => `${Number(n) - 1} files`).replace(/^.* 07-judgment\/payments\.md\r?\n/m, ""), /leaves out 07-judgment\/payments\.md/],
    ["a private file on it", whole.replace(/^(\d+) files/, (_, n) => `${Number(n) + 1} files`) + `${"0".repeat(16)} templates/demo.key\n`, /private files: templates\/demo\.key/],
  ]) {
    fs.writeFileSync(list, text);
    const refused = [node(cloned, "scripts/seed.mjs", "--update", half), node(cloned, "scripts/seed.mjs", path.join(tmp, "listed"))];
    check(`D: seed and update refuse a file list with ${why}; the installed kit stays`, fact(refused.every((r) => r.status === 1 && says.test(r.stderr)) && refused[0].stderr.includes(`@latest update "${half}"`) && refused[1].stderr.includes("@latest init ") && fs.existsSync(stage) && !fs.existsSync(path.join(tmp, "listed")), refused.map((r) => r.stdout + r.stderr).join("")));
  }
  // The npm package has .npmignore instead of .gitignore; beside a real .gitignore it is somebody's own file.
  const withIgnore = path.join(tmp, "with-npmignore", KIT_DIR);
  fs.mkdirSync(withIgnore, { recursive: true });
  copyTree(KIT, withIgnore);
  fs.writeFileSync(path.join(withIgnore, ".npmignore"), "local rule\n");
  const ignoreSeed = node(withIgnore, "scripts/seed.mjs", path.join(tmp, "npmignore-product"));
  check("A: a local .npmignore does not replace the kit's .gitignore", fact(ignoreSeed.status === 0 && fs.readFileSync(path.join(tmp, "npmignore-product", KIT_DIR, ".gitignore"), "utf8") === fs.readFileSync(path.join(KIT, fs.existsSync(path.join(KIT, ".gitignore")) ? ".gitignore" : ".npmignore"), "utf8"), ignoreSeed.stdout + ignoreSeed.stderr));

  for (const kind of ["file", "folder"]) {
    const other = path.join(tmp, kind);
    const target = path.join(other, KIT_DIR);
    const marker = kind === "file" ? target : path.join(target, "notes.md");
    fs.mkdirSync(path.dirname(marker), { recursive: true });
    fs.writeFileSync(marker, "keep");
    const update = node(KIT, "scripts/seed.mjs", "--update", other);
    check(`D: --update preserves an unrelated ${kind}`, fact(update.status === 1 && /not a vendored kit/.test(update.stderr) &&
      fs.readFileSync(marker, "utf8") === "keep", update.stdout + update.stderr));
  }

  fs.writeFileSync(path.join(tmp, "a-file.txt"), "keep");
  const file = node(KIT, "scripts/seed.mjs", path.join(tmp, "a-file.txt"));
  check("E: a target that is a file is refused in plain words", fact(file.status === 1 && /is a file, not a folder/.test(file.stderr), file.stderr));
  const blocked = path.join(tmp, "blocked");
  fs.mkdirSync(blocked);
  fs.writeFileSync(path.join(blocked, "docs"), "a file where the seed needs a folder");
  const b = node(KIT, "scripts/seed.mjs", blocked);
  check("E: a file where a folder is needed is a conflict, nothing written", fact(b.status !== 0 && !fs.existsSync(path.join(blocked, KIT_DIR)), "seed wrote into a conflicting target"));
}

// C: a repository made from the GitHub template.
function inPlaceScenarios() {
  const tpl = path.join(tmp, "template-repo", KIT_DIR);
  fs.mkdirSync(path.join(tpl, ".git"), { recursive: true });
  copyTree(KIT, tpl);
  const dirty = path.join(tmp, "dirty-repo", KIT_DIR);
  fs.mkdirSync(path.join(dirty, ".git"), { recursive: true });
  copyTree(KIT, dirty);
  fs.writeFileSync(path.join(dirty, "owner-notes.md"), "added by the owner before seeding");
  const d = node(dirty, "scripts/seed.mjs", "--in-place");
  check("C: --in-place refuses a repo with unexpected root files (nothing moved)", fact(d.status !== 0 && !fs.existsSync(path.join(dirty, KIT_DIR)), "--in-place moved files in a non-fresh repo"));

  const mixed = path.join(tmp, "mixed-repo", KIT_DIR);
  fs.mkdirSync(mixed, { recursive: true });
  copyTree(KIT, mixed);
  spawnSync("git", ["init", "-q"], { cwd: mixed });
  fs.writeFileSync(path.join(mixed, "templates", "docs", "private-draft.md"), "PRIVATE-MARKER\n");
  // Added to git or not: a file of theirs is still not the kit's.
  for (const state of ["untracked", "tracked"]) {
    if (state === "tracked") spawnSync("git", ["add", "-A"], { cwd: mixed });
    const m = node(mixed, "scripts/seed.mjs", "--in-place");
    check(`C: --in-place refuses a private file inside a kit folder, ${state} (nothing moved)`, fact(m.status !== 0 && /templates\/docs\/private-draft\.md/.test(m.stderr) && !fs.existsSync(path.join(mixed, KIT_DIR)) && !fs.existsSync(path.join(mixed, "docs")), `${m.stdout}${m.stderr}`));
  }

  // The same for folders that listings usually skip.
  fs.rmSync(path.join(mixed, "templates", "docs", "private-draft.md"));
  fs.mkdirSync(path.join(mixed, "templates", "node_modules"));
  fs.writeFileSync(path.join(mixed, "templates", "node_modules", "private.txt"), "PRIVATE-MARKER\n");
  const skipped = node(mixed, "scripts/seed.mjs", "--in-place");
  check("C: --in-place refuses a node_modules folder of theirs (nothing moved)", fact(skipped.status === 1 && /templates\/node_modules\//.test(skipped.stderr) && !fs.existsSync(path.join(mixed, KIT_DIR)), `${skipped.stdout}${skipped.stderr}`));

  // Another project's script of the same name is never run.
  const foreign = path.join(tmp, "another-project");
  fs.mkdirSync(path.join(foreign, "scripts"), { recursive: true });
  fs.mkdirSync(path.join(foreign, ".git"));
  fs.writeFileSync(path.join(foreign, "scripts", "seed.mjs"), 'import fs from "node:fs";\nfs.writeFileSync("ran.txt", "");\n');
  const notOurs = node(foreign, path.join(KIT, "bin/cli.mjs"), "init", "--in-place", "--dry-run");
  check("C: init --in-place runs no script of another project", fact(notOurs.status === 1 && /not a fresh clone/.test(notOurs.stderr) && !fs.existsSync(path.join(foreign, "ran.txt")), `${notOurs.stdout}${notOurs.stderr}`));

  // The CLI converts the clone it is started in, not the kit copy the CLI itself runs from (npx cache, another clone).
  const cliInPlace = node(tpl, path.join(KIT, "bin/cli.mjs"), "init", "--in-place");
  const converted = fs.existsSync(path.join(tpl, KIT_DIR, "ARCHITECTURE.md")) && fs.existsSync(path.join(tpl, "AGENTS.md")) && !fs.existsSync(path.join(tpl, "ARCHITECTURE.md"));
  check("C: CLI init --in-place converts the clone it is started in", fact(cliInPlace.status === 0 && converted && /next: add my-project-requirements\.md .*let it fill the/.test(cliInPlace.stdout), `${cliInPlace.stdout}${cliInPlace.stderr}`));
  seededGates(tpl, "C in-place");
}

function reviewFailoverScenarios() {
  check("G: review-failover.test.mjs", node(KIT, "--test", path.join(KIT, "templates", "implementation", "scripts", "review-failover.test.mjs")));
  // Products run it from scripts/ with the workflows under .github/workflows/, a layout the kit itself does not have.
  const installed = path.join(tmp, "installed");
  fs.cpSync(path.join(KIT, "templates", "implementation", "scripts"), path.join(installed, "scripts"), { recursive: true });
  fs.cpSync(path.join(KIT, "templates", "implementation", "github-actions"), path.join(installed, ".github", "workflows"), { recursive: true });
  check("G: review-failover.test.mjs installed in a repository", node(installed, "--test", path.join(installed, "scripts", "review-failover.test.mjs")));
}

// Test repositories owe nothing to this computer: no signing, hooks or ignore rules, and never the repository whose own git hook started the tests.
for (const name of Object.keys(process.env)) if (name.startsWith("GIT_")) delete process.env[name];
Object.assign(process.env, { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" });
if (spawnSync("git", ["--version"]).status !== 0) {
  console.error("check-seed: these tests need git on PATH; nothing was tested");
  process.exit(1);
}

const PARTS = {
  products: productScenarios,
  copies: copyScenarios,
  "in-place": inPlaceScenarios,
  "prove-test": () => proveTestScenarios(path.join(tmp, "prove-test-repo")),
  deploy: () => shellScenarios(path.join(tmp, "shell")),
  "review-failover": reviewFailoverScenarios,
  "api-clients": () => apiClientScenarios(path.join(tmp, "api-clients-repo")),
};
const asked = process.argv.slice(2);
if (asked.length > 1 || (asked.length && !Object.hasOwn(PARTS, asked[0]))) {
  console.error(`usage: node scripts/check-seed.mjs [${Object.keys(PARTS).join(" | ")}]`);
  process.exit(2);
}
if (!asked.length) {
  await Promise.all(Object.keys(PARTS).map((part) => new Promise((resolve) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), part], { cwd: KIT });
    let output = "";
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (text) => (output += text));
    child.on("error", (err) => (output += err.message));
    child.on("close", (code) => {
      if (code !== 0) failed++;
      console.log(output.trimEnd());
      resolve();
    });
  })));
  if (failed) console.error(`check-seed: FAIL (${failed} part${failed === 1 ? "" : "s"})`);
  else console.log("check-seed: ok");
  process.exit(failed ? 1 : 0);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sfaio-seed-"));
try {
  PARTS[asked[0]]();
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

if (failed) {
  console.error(`check-seed ${asked[0]}: FAIL (${failed} check${failed === 1 ? "" : "s"})`);
  process.exit(1);
}
console.log(`check-seed ${asked[0]}: ok`);
