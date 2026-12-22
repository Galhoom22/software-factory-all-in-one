#!/usr/bin/env node
/**
 * Seed smoke test (zero dependencies): proves templates/ works once instantiated in a product repo.
 * Seeds this kit into temporary directories and runs the seeded repository's own gates:
 *   A. fresh seed (no my-project-requirements.md, no prototype app yet) — CI must be green on day one
 *   B. activated seed (example requirements copied to the root, the actor in focus named in the progress table)
 *   C. GitHub "Use this template" + `seed.mjs --in-place` (kit at the root, default folder name)
 *   D. `seed.mjs --update` of the vendored kit, and refusal to re-seed over existing files
 *   E. refusal (writing nothing) when a file sits where the seed needs a folder
 *   F. templates/implementation/scripts/prove-test.mjs: PROVEN, FAILED (vacuous test), broken command
 *      (MISCONFIGURED, never PROVEN), dirty-tree and untracked-file refusal, restore
 *   G. templates/implementation/scripts/review-failover.mjs: CodeRabbit success/rate-limit/timeout,
 *      Claude fallback, quota exhaustion BLOCKED, SHA invalidation, idempotency, security invariants
 *   H. templates/implementation/scripts/check-api-clients.mjs: missing inventory, clean cookie-session
 *      pack parity, stale pack drift failure, runnable-on-import Origin/XSRF failure, and an XSRF header-alias self-check
 * Each seeded repo also passes the template CI's required-docs list and a product-coordinate
 * content-integrity check (tables + links as the product will see them).
 * Exit 0 = every scenario passes.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KIT_DIR = "software-factory-all-in-one";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sfaio-seed-"));
let failed = 0;

const node = (cwd, script, ...a) => spawnSync(process.execPath, [script, ...a], { cwd, encoding: "utf8" });
function check(label, r) {
  const ok = r.status === 0;
  if (!ok) failed++;
  const detail = ok
    ? ""
    : `\n${`${r.stdout || ""}${r.stderr || ""}`.trim().split(/\r?\n/).slice(0, 10).map((l) => `      ${l}`).join("\n")}`;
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
  const ci = fs.readFileSync(path.join(repo, ".github", "workflows", "ci.yml"), "utf8");
  const list = (ci.match(/for f in ([^;]+); do/) || [null, ""])[1].trim().split(/\s+/).filter(Boolean);
  const missing = list.filter((f) => !fs.statSync(path.join(repo, f), { throwIfNoEntry: false })?.isFile());
  report(`${label}: template CI required docs (${list.length})`, fact(list.length > 0 && !missing.length, `missing: ${missing.join(", ") || "(list not found)"}`));
  const ignore = fs.existsSync(path.join(repo, ".gitignore")) ? fs.readFileSync(path.join(repo, ".gitignore"), "utf8") : "";
  report(`${label}: root .gitignore ignores .env`, fact(/^\.env$/m.test(ignore), ".gitignore missing or does not list .env"));
  const req = fs.readFileSync(path.join(repo, "requirements.md"), "utf8");
  report(`${label}: governing product rules section`, fact(/^## [0-9]+\. Governing Product Rules/m.test(req), "requirements.md lacks the section"));
  const unowned = fs.readFileSync(path.join(repo, "docs/SRS.md"), "utf8").split(/\r?\n/).filter((row) =>
    /^\| (FR|NFR)-[0-9]+ /.test(row) && !/\| (FE|BE|Both) \|$/.test(row));
  report(`${label}: SRS owners`, fact(!unowned.length, unowned.join("\n")));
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
  const fixed = "export const sum = (a, b) => a + b;\n";
  write("src/sum.mjs", "export const sum = (a, b) => a - b;\n");
  const bug = commit("bug");
  write("src/sum.mjs", fixed);
  write("tests/sum.test.mjs", 'import { sum } from "../src/sum.mjs";\nif (sum(2, 2) !== 4) process.exit(1);\n');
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

  write("scratch.txt", "untracked work\n");
  const untracked = node(repo, prove, bug, "--", process.execPath, "tests/sum.test.mjs");
  check("F: prove-test refuses untracked files", fact(untracked.status === 2 && /working-tree-not-clean/.test(untracked.stdout) && fs.existsSync(path.join(repo, "scratch.txt")), untracked.stdout));
  fs.rmSync(path.join(repo, "scratch.txt"));

  write("src/sum.mjs", "// uncommitted\n");
  const dirty = node(repo, prove, bug, "--", process.execPath, "tests/sum.test.mjs");
  check("F: prove-test refuses a dirty working tree", fact(dirty.status === 2 && /working-tree-not-clean/.test(dirty.stdout) && fs.readFileSync(path.join(repo, "src/sum.mjs"), "utf8") === "// uncommitted\n", dirty.stdout));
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
const inv = JSON.parse(fs.readFileSync(path.join(root, "docs/api-clients/inventory.json"), "utf8"));
fs.mkdirSync(path.join(root, "docs/api-clients/openapi"), { recursive: true });
fs.mkdirSync(path.join(root, "docs/api-clients/postman"), { recursive: true });
fs.writeFileSync(path.join(root, "docs/api-clients/openapi/openapi.json"), JSON.stringify({ openapi: "3.1.0", info: { title: "Demo", version: "1.0.0" }, folders: inv.folders }, null, 2));
const items = (inv.folders || []).map((folder) => ({
  name: folder.name,
  item: (folder.requests || []).map((req) => {
    const header = [{ key: "Content-Type", value: "application/json" }];
    if (inv.auth === "cookie-session" && !inv.omitOrigin) header.push({ key: "Origin", value: "https://app.example.com" });
    const event = inv.auth === "cookie-session" && !inv.omitXsrf
      ? [{ listen: "prerequest", script: { exec: ["const xsrf = pm.cookies.get('XSRF-TOKEN');", "if (xsrf) pm.request.headers.upsert({ key: 'X-XSRF-TOKEN', value: decodeURIComponent(xsrf) });"] } }]
      : [];
    return {
      name: req.name,
      event,
      request: { method: req.method, header, url: "http://127.0.0.1:8000" + req.path, body: { mode: "raw", raw: "{}" } },
    };
  }),
}));
fs.writeFileSync(path.join(root, "docs/api-clients/postman/api.postman_collection.json"), JSON.stringify({ info: { name: "Demo", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" }, item: items }, null, 2));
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

  write("docs/api-clients/openapi/openapi.json", "{}");
  const drifted = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients fails on stale pack drift", fact(drifted.status === 1 && /API client packs are stale/.test(drifted.stderr), drifted.stderr));

  write("docs/api-clients/inventory.json", JSON.stringify({ ...baseInv, omitOrigin: true, omitXsrf: true }, null, 2));
  node(repo, "scripts/generate-api-clients.mjs");
  const unrunnable = node(repo, "scripts/check-api-clients.mjs");
  check("H: check-api-clients fails cookie-session missing Origin and XSRF", fact(unrunnable.status === 1 && /Origin, XSRF pre-request/.test(unrunnable.stderr), unrunnable.stderr));
}

try {
  const nested = node(KIT, "scripts/seed.mjs", "..hidden", "--dry-run");
  check("A: reject a nested target starting with two dots", fact(nested.status === 1 && /outside this kit/.test(nested.stderr), nested.stdout + nested.stderr));

  const fresh = path.join(tmp, "acme-planning");
  check("A: seed into a new directory", node(KIT, "scripts/seed.mjs", fresh));
  seededGates(fresh, "A fresh");

  fs.copyFileSync(path.join(fresh, KIT_DIR, "examples", "my-project-requirements.example.md"), path.join(fresh, "my-project-requirements.md"));
  // A product in use names its actors there, so its gates must allow it.
  const progress = path.join(fresh, "docs/DELIVERY.md");
  fs.writeFileSync(progress, fs.readFileSync(progress, "utf8").replaceAll("Actor 1 —", "Buyer (current actor) —"));
  check("B: the progress table names the actor in focus", fact(fs.readFileSync(progress, "utf8").includes("| Buyer (current actor) — implemented |"), "docs/DELIVERY.md § 5 has no row 'Actor 1 — implemented'"));
  seededGates(fresh, "B activated");

  const reseed = node(KIT, "scripts/seed.mjs", fresh);
  check("D: re-seeding over an existing repo is refused", fact(reseed.status !== 0, "seed.mjs overwrote an existing repository"));
  check("D: --update replaces the vendored kit", node(KIT, "scripts/seed.mjs", "--update", fresh));
  seededGates(fresh, "D updated");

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

  const blocked = path.join(tmp, "blocked");
  fs.mkdirSync(blocked);
  fs.writeFileSync(path.join(blocked, "docs"), "a file where the seed needs a folder");
  const b = node(KIT, "scripts/seed.mjs", blocked);
  check("E: a file where a folder is needed is a conflict, nothing written", fact(b.status !== 0 && !fs.existsSync(path.join(blocked, KIT_DIR)), "seed wrote into a conflicting target"));

  const tpl = path.join(tmp, "template-repo", KIT_DIR);
  fs.mkdirSync(path.join(tpl, ".git"), { recursive: true });
  copyTree(KIT, tpl);
  const dirty = path.join(tmp, "dirty-repo", KIT_DIR);
  fs.mkdirSync(path.join(dirty, ".git"), { recursive: true });
  copyTree(KIT, dirty);
  fs.writeFileSync(path.join(dirty, "owner-notes.md"), "added by the owner before seeding");
  const d = node(dirty, "scripts/seed.mjs", "--in-place");
  check("C: --in-place refuses a repo with unexpected root files (nothing moved)", fact(d.status !== 0 && !fs.existsSync(path.join(dirty, KIT_DIR)), "--in-place moved files in a non-fresh repo"));

  // The CLI converts the clone it is given, not the kit copy the CLI itself runs from (npx cache, another clone).
  // The CLI wraps the clone's own seed.mjs, so this also covers seed.mjs --in-place.
  const cliInPlace = node(KIT, "bin/cli.mjs", "init", "--in-place", tpl);
  const converted = fs.existsSync(path.join(tpl, KIT_DIR, "ARCHITECTURE.md")) && fs.existsSync(path.join(tpl, "AGENTS.md")) && !fs.existsSync(path.join(tpl, "ARCHITECTURE.md"));
  check("C: CLI init --in-place <dir> converts <dir> (run from the kit, not from <dir>)", fact(cliInPlace.status === 0 && converted, `${cliInPlace.stdout}${cliInPlace.stderr}`));
  seededGates(tpl, "C in-place");

  // Mutate a disposable product after all positive cases. Exercise the same runner as CI.
  fs.appendFileSync(path.join(fresh, "scripts/check-hub.mjs"), "\nprocess.exit(77);\n");
  fs.appendFileSync(path.join(fresh, "docs/SRS.md"), "\r\n| ID | Requirement | Owner |\r\n| --- | --- | --- |\r\n| FR-99 | Behavior | |\r\n");
  const caught = new Set();
  seededGates(fresh, "probe", (name, result) => {
    if (name === "probe: hub" && result.status === 77) caught.add(name);
    if (name === "probe: SRS owners" && result.status === 1 && result.stdout.includes("FR-99")) caught.add(name);
  });
  check("D: catch a failing hub and missing SRS owner", fact(caught.size === 2, [...caught].join(", ")));

  proveTestScenarios(path.join(tmp, "prove-test-repo"));
  check("G: review-failover.test.mjs", node(KIT, "--test", path.join(KIT, "templates", "implementation", "scripts", "review-failover.test.mjs")));
  apiClientScenarios(path.join(tmp, "api-clients-repo"));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

if (failed) {
  console.error(`check-seed: FAIL (${failed} check${failed === 1 ? "" : "s"})`);
  process.exit(1);
}
console.log("check-seed: ok");
