#!/usr/bin/env node
/**
 * Engineering Execution Hub gate.
 * 1. Shape: hub files exist; every task folder has its files, a STATUS.md with the required fields and a
 *    lifecycle state, and a TASKS.md row with the same state.
 * 2. History: task folders, reviews and run reports that exist on the base commit still exist, unchanged.
 * Usage: node scripts/check-hub.mjs [--self-test]. Base: $HUB_BASE, else origin/main (HEAD~1 on main itself).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HUB = "engineering-execution-hub";
const HUB_FILES = ["README.md", "TASKS.md", "ENGINEER-PROTOCOL.md", "WORKER-PROTOCOL.md", "LIFECYCLE.md",
  "TEMPLATES/STATUS.md", "TEMPLATES/worker-instructions.md", "TEMPLATES/review.md", "TEMPLATES/run-report.md", "TEMPLATES/progress.md"];
const TASK_FILES = ["STATUS.md", "worker-instructions.md", "progress.md", "reviews", "evidence"];
const TASK_DIR = /^TASK-\d{3}-[a-z0-9]+(-[a-z0-9]+)*$/;
const IMMUTABLE = /^engineering-execution-hub\/tasks\/[^/]+\/(reviews|evidence)\/.+/;
const STATES = ["PLANNED", "READY", "IN PROGRESS", "IMPLEMENTED", "REVIEW", "DONE", "BLOCKED"];
const STATUS_FIELDS = ["State", "Assigned", "Spec", "Dependencies", "Progress", "Tests and evidence", "Blockers",
  "Last verified commit", "Updated", "Next action"];

/** State written in a task's STATUS.md, or null. */
export function statusState(text) {
  const m = text.match(/^- \*\*State:\*\* (.+?)\s*$/m);
  return m ? m[1] : null;
}

/** { taskDirName: state } from TASKS.md rows like `| [TASK-001](tasks/<dir>/STATUS.md) | title | STATE | ... |`. */
export function indexRows(text) {
  const rows = {};
  for (const m of text.matchAll(/^\| \[TASK-\d{3}\]\(tasks\/([^/)]+)\/STATUS\.md\) \|[^|]*\| ([^|]+?) \|/gm)) rows[m[1]] = m[2];
  return rows;
}

export function shapeErrors(root) {
  const errors = [];
  for (const f of HUB_FILES) {
    const p = join(root, HUB, f);
    if (!existsSync(p)) errors.push(`missing ${HUB}/${f}`);
    else if (!statSync(p).isFile()) errors.push(`${HUB}/${f} must be a file`);
  }
  const tasksDir = join(root, HUB, "tasks");
  if (!existsSync(tasksDir)) return [...errors, `missing ${HUB}/tasks/`];
  const indexPath = join(root, HUB, "TASKS.md");
  const index = existsSync(indexPath) ? indexRows(readFileSync(indexPath, "utf8")) : {};
  const names = readdirSync(tasksDir).filter((n) => n !== "README.md" && statSync(join(tasksDir, n)).isDirectory());
  for (const name of names) {
    if (!TASK_DIR.test(name)) { errors.push(`task folder name must be TASK-NNN-<slug>: ${name}`); continue; }
    for (const f of TASK_FILES) {
      const p = join(tasksDir, name, f);
      if (!existsSync(p)) { errors.push(`missing ${HUB}/tasks/${name}/${f}`); continue; }
      const wantDir = f === "reviews" || f === "evidence";
      const st = statSync(p);
      if (wantDir ? !st.isDirectory() : !st.isFile()) { errors.push(`${HUB}/tasks/${name}/${f} must be a ${wantDir ? "directory" : "file"}`); continue; }
      if (wantDir ? readdirSync(p).length === 0 : readFileSync(p, "utf8").trim() === "") errors.push(`${HUB}/tasks/${name}/${f} must not be empty`);
    }
    const statusPath = join(tasksDir, name, "STATUS.md");
    if (!existsSync(statusPath) || !statSync(statusPath).isFile()) continue;
    const text = readFileSync(statusPath, "utf8");
    for (const field of STATUS_FIELDS) if (!new RegExp(`^- \\*\\*${field}:\\*\\*`, "m").test(text)) errors.push(`${name}/STATUS.md lacks "- **${field}:**"`);
    const state = statusState(text);
    if (state && !STATES.includes(state)) errors.push(`${name}/STATUS.md state "${state}" is not one of ${STATES.join(", ")}`);
    if (!(name in index)) errors.push(`TASKS.md has no row for ${name}`);
    else if (index[name] !== state) errors.push(`TASKS.md says ${name} is "${index[name]}" but STATUS.md says "${state}"`);
  }
  for (const name of Object.keys(index)) if (!names.includes(name)) errors.push(`TASKS.md row points to a missing task folder: ${name}`);
  return errors;
}

const git = (root, args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const tryGit = (root, args) => { try { return git(root, args); } catch { return null; } };

export function historyErrors(root, baseRef) {
  const head = tryGit(root, ["rev-parse", "HEAD"]);
  if (!head) return [];
  const listAt = (rev) => (tryGit(root, ["ls-tree", "-r", "--name-only", rev, "--", `${HUB}/tasks`]) || "").split("\n").filter(Boolean);
  let base = tryGit(root, ["merge-base", "HEAD", baseRef]);
  if (base === head) base = tryGit(root, ["rev-parse", "HEAD~1"]);
  if (!base) {
    // No base yet (for example the seed's first commit): nothing to compare, but task
    // folders already present still need a base to prove append-only history.
    return listAt(head).some((p) => p.split("/")[2]?.startsWith("TASK-"))
      ? [`cannot resolve a base commit from "${baseRef}" (fetch it, or set HUB_BASE)`]
      : [];
  }
  const headFiles = new Set(listAt(head));
  const baseFiles = new Set(listAt(base));
  const errors = [];
  for (const path of listAt(base)) {
    const parts = path.split("/");
    if (parts.length < 4 || !TASK_DIR.test(parts[2])) continue;
    const taskDir = parts.slice(0, 3).join("/");
    if (![...headFiles].some((f) => f.startsWith(`${taskDir}/`))) { errors.push(`task folder deleted: ${taskDir}`); continue; }
    if (!IMMUTABLE.test(path)) continue;
    if (!headFiles.has(path)) errors.push(`review or run report deleted: ${path}`);
    else if (git(root, ["rev-parse", `${base}:${path}`]) !== git(root, ["rev-parse", `${head}:${path}`])) errors.push(`review or run report edited: ${path}`);
  }
  // FR-K1/K2: every record path touched anywhere between base and HEAD — endpoint blobs alone miss
  // records added-then-deleted on the branch and edits restored before the merge. --full-history keeps
  // side-branch commits visible (default history simplification would hide them).
  const touched = new Set(
    (tryGit(root, ["log", "--full-history", "--name-only", "--format=", `${base}..HEAD`, "--", `${HUB}/tasks`]) || "")
      .split("\n").filter((p) => IMMUTABLE.test(p))
  );
  for (const path of touched) {
    const touches = Number(tryGit(root, ["rev-list", "--count", "--full-history", `${base}..HEAD`, "--", path]) || 0);
    const blob = (rev) => git(root, ["rev-parse", `${rev}:${path}`]);
    if (!baseFiles.has(path) && !headFiles.has(path)) errors.push(`review or run report added then deleted on this branch: ${path}`);
    else if (!baseFiles.has(path) && touches > 1) errors.push(`review or run report edited after creation on this branch: ${path}`);
    else if (baseFiles.has(path) && headFiles.has(path) && touches > 0 && blob(base) === blob(head)) errors.push(`review or run report edited then restored on this branch: ${path}`);
  }
  return [...new Set(errors)];
}

function selfTest() {
  const dir = mkdtempSync(join(tmpdir(), "check-hub-"));
  const write = (rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); };
  const expect = (cond, msg) => { if (!cond) { rmSync(dir, { recursive: true, force: true }); throw new Error(`self-test: ${msg}`); } };
  try {
    for (const f of HUB_FILES) write(`${HUB}/${f}`, "x\n");
    write(`${HUB}/tasks/README.md`, "x\n");
    const task = `${HUB}/tasks/TASK-001-demo`;
    for (const f of ["worker-instructions.md", "progress.md", "reviews/REVIEW-01.md", "evidence/RUN-01.md"]) write(`${task}/${f}`, "x\n");
    const status = (state) => STATUS_FIELDS.map((f) => `- **${f}:** ${f === "State" ? state : "x"}`).join("\n") + "\n";
    const row = (state) => `| Task | Title | State |\n|---|---|---|\n| [TASK-001](tasks/TASK-001-demo/STATUS.md) | Demo | ${state} | x | x |\n`;
    write(`${task}/STATUS.md`, status("READY"));
    write(`${HUB}/TASKS.md`, row("READY"));
    expect(shapeErrors(dir).length === 0, "valid hub rejected");
    write(`${task}/progress.md`, "  \n");
    expect(shapeErrors(dir).some((e) => e.includes("/progress.md must not be empty")), "empty progress.md not caught");
    write(`${task}/progress.md`, "x\n");
    rmSync(join(dir, task, "reviews"), { recursive: true });
    mkdirSync(join(dir, task, "reviews"));
    expect(shapeErrors(dir).some((e) => e.includes("/reviews must not be empty")), "empty reviews/ not caught");
    write(`${task}/reviews/REVIEW-01.md`, "x\n");
    rmSync(join(dir, task, "progress.md"));
    expect(shapeErrors(dir).some((e) => e.endsWith("/progress.md")), "missing progress.md not caught");
    write(`${task}/progress.md`, "x\n");
    write(`${HUB}/TASKS.md`, row("DONE"));
    expect(shapeErrors(dir).some((e) => e.includes("TASKS.md says")), "index/status mismatch not caught");
    write(`${task}/STATUS.md`, status("SPECIFIED"));
    expect(shapeErrors(dir).some((e) => e.includes("is not one of")), "unknown state not caught");
    write(`${task}/STATUS.md`, "- **State:** READY\n");
    expect(shapeErrors(dir).some((e) => e.includes('lacks "- **Next action:**"')), "missing STATUS field not caught");
    write(`${HUB}/TASKS.md`, "");
    expect(shapeErrors(dir).some((e) => e.startsWith("TASKS.md has no row")), "missing index row not caught");
    write(`${task}/STATUS.md`, status("READY"));
    write(`${HUB}/TASKS.md`, row("READY"));

    const bad = `${HUB}/tasks/TASK-002-bad`;
    write(`${bad}/STATUS.md`, status("READY"));
    write(`${bad}/worker-instructions.md`, "x\n");
    write(`${bad}/progress.md`, "x\n");
    write(`${bad}/reviews/REVIEW-01.md`, "x\n");
    write(`${bad}/evidence`, "x\n");
    expect(shapeErrors(dir).some((e) => e.includes(`${bad}/evidence must be a directory`)), "file-as-evidence not caught");
    rmSync(join(dir, HUB, "tasks", "TASK-002-bad"), { recursive: true, force: true });

    const badStatus = `${HUB}/tasks/TASK-003-bad`;
    write(`${badStatus}/STATUS.md/inner.md`, "x\n");
    expect(shapeErrors(dir).some((e) => e.includes(`${badStatus}/STATUS.md must be a file`)), "directory STATUS.md not caught");
    rmSync(join(dir, HUB, "tasks", "TASK-003-bad"), { recursive: true, force: true });
    if (process.platform !== "win32") {
      // Windows cannot create a FIFO in a temp dir; POSIX mkfifo stands in for any non-regular file.
      const fifo = `${HUB}/tasks/TASK-004-fifo`;
      for (const f of ["worker-instructions.md", "progress.md", "reviews/REVIEW-01.md", "evidence/RUN-01.md"]) write(`${fifo}/${f}`, "x\n");
      execFileSync("mkfifo", [join(dir, fifo, "STATUS.md")]);
      expect(shapeErrors(dir).some((e) => e.includes(`${fifo}/STATUS.md must be a file`)), "non-regular STATUS.md not caught");
      rmSync(join(dir, fifo), { recursive: true, force: true });
    }
    expect(shapeErrors(dir).length === 0, "valid hub rejected after cleanup");

    const g = (...a) => execFileSync("git", a, { cwd: dir, stdio: "ignore" });
    g("init", "-q"); g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "base");
    const base = git(dir, ["rev-parse", "HEAD"]);
    write("other.txt", "x\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "noop");
    expect(historyErrors(dir, base).length === 0, "unchanged committed hub flagged (tasks/README.md?)");
    write(`${task}/reviews/REVIEW-01.md`, "changed\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "edit review");
    expect(historyErrors(dir, base).some((e) => e.includes("edited")), "edited review not caught");
    write(`${task}/evidence/RUN-02.md`, "first\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "add run");
    write(`${task}/evidence/RUN-02.md`, "edited\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "edit run");
    expect(historyErrors(dir, base).some((e) => e.includes("edited after creation")), "branch-added record edited not caught");
    // FR-K1: a record added and then deleted on the same branch must be reported.
    write(`${task}/evidence/RUN-03.md`, "x\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "add run3");
    rmSync(join(dir, task, "evidence", "RUN-03.md"));
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "delete run3");
    expect(historyErrors(dir, base).some((e) => e.includes("added then deleted")), "add-then-delete record not caught");
    // FR-K2: a side branch edits a base record and restores it; the merge must still be reported.
    write(`${task}/reviews/REVIEW-01.md`, "x\n"); // restore to base content first
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "restore review");
    // REVIEW-01 was already edited+restored on the mainline above, so the probe needs a fresh base —
    // otherwise it passes without ever inspecting the side branch (REVIEW-01 R2).
    const sideBase = git(dir, ["rev-parse", "HEAD"]);
    g("checkout", "-qb", "side");
    write(`${task}/reviews/REVIEW-01.md`, "side edit\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "side edit");
    write(`${task}/reviews/REVIEW-01.md`, "x\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "side restore");
    g("checkout", "-q", "-");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "merge", "--no-ff", "-m", "merge side", "side");
    expect(historyErrors(dir, sideBase).some((e) => e.includes("edited then restored")), "side-branch edit+restore not caught");
    g("branch", "-qD", "side");
    rmSync(join(dir, HUB, "tasks"), { recursive: true });
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "delete task");
    expect(historyErrors(dir, base).some((e) => e.startsWith("task folder deleted")), "deleted task not caught");

    const fresh = join(dir, "fresh");
    write("fresh/README.md", "x\n");
    const g2 = (...a) => execFileSync("git", a, { cwd: fresh, stdio: "ignore" });
    g2("init", "-q"); g2("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g2("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "init");
    expect(historyErrors(fresh, "origin/main").length === 0, "fresh repo without base rejected");
    write("fresh/engineering-execution-hub/tasks/TASK-001-x/STATUS.md", "x\n");
    g2("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g2("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "task");
    expect(historyErrors(fresh, "origin/main").some((e) => e.includes("cannot resolve")), "tasks without a base not caught");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  console.log("check-hub: self-test ok");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--self-test")) { selfTest(); process.exit(0); }
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const errors = [
    ...shapeErrors(root),
    ...historyErrors(root, process.env.HUB_BASE || "origin/main"),
  ];
  if (errors.length) { for (const e of errors) console.error(`check-hub: ${e}`); process.exit(1); }
  console.log("check-hub: ok");
}
