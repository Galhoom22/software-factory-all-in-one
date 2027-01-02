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
 *   K. templates/implementation/scripts/check-ownership.mjs: works, licences, foreign notices, rival names, clearing before launch
 *   M. templates/implementation/scripts/check-payments.mjs: payment evidence, static rules, exceptions, proof coverage and app layouts
 * Each seeded repo also passes the template CI's required-docs list and a product-coordinate
 * content-integrity check (tables + links as the product will see them).
 * The scenarios do not depend on each other, so they run side by side; `node scripts/check-seed.mjs <part>` runs one
 *   L. templates/scripts/check-current.mjs: names that are gone, superseded decisions, decisions that did not reach their documents
 * (products, scope, copies, in-place, prove-test, deploy, review-failover, ownership, payments, current, api-clients). Exit 0 = every scenario passes.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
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

const fixtureGit = (repo, ...args) => spawnSync("git", ["-c", "user.name=test", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args], { cwd: repo, encoding: "utf8" });
function initialCommit(repo, label) {
  if (!fs.existsSync(path.join(repo, ".git"))) check(`${label}: git init`, fixtureGit(repo, "init", "-q"));
  check(`${label}: git add`, fixtureGit(repo, "add", "-A"));
  check(`${label}: git commit`, fixtureGit(repo, "commit", "-qm", "Seed fixture"));
}

function seededGates(repo, label, report = check, includeCurrent = true) {
  const scripts = ["check-todo", "check-delivery", "check-agents", "check-scope", "check-planning-entry"];
  if (includeCurrent) scripts.push("check-current");
  for (const s of scripts.map((name) => `scripts/${name}.mjs`)) {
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

// The to-do list (SF-78): what makes it say less than the truth is refused, and only a proved end is called finished.
function todoScenarios(repo) {
  const file = (rel) => path.join(repo, rel);
  const kept = ["docs/TODO.md", "docs/PRD.md", "docs/DELIVERY.md", "requirements.md", "my-project-requirements.md"].map((f) => [f, fs.readFileSync(file(f), "utf8")]);
  const reset = () => kept.forEach(([f, text]) => fs.writeFileSync(file(f), text));
  const run = (...a) => node(repo, "scripts/check-todo.mjs", ...a);
  const said = (r) => r.stdout + r.stderr;
  const base = process.env.TODO_BASE;
  delete process.env.TODO_BASE; // in CI it names a commit of the kit
  const pattern = run("--done");
  check("T: the pattern is not the list of this product", fact(run().status === 0 && pattern.status === 1 && /NOT FINISHED/.test(pattern.stdout) && /now: this list is still the pattern/.test(pattern.stdout), said(pattern)));

  const guide = `${KIT_DIR}/02-DELIVERY.md`;
  const parts = ["Requirements", "Law and markets", "Security and privacy", "Architecture and plan", "Actor: Buyer", "Launch", "After launch"];
  const listOf = (steps = {}) => `# List\n\n${parts.map((p, i) => `## ${i + 1}. ${p}\n\n${(steps[p] ?? [`⬜ ${p} settled — read: \`${guide}\``, "⬜ Checked — read: official sources"]).map((s, n) => `${n + 1}. ${s}`).join("\n")}\n`).join("\n")}`;
  const write = (text) => fs.writeFileSync(file("docs/TODO.md"), text);
  write(listOf());
  const start = run();
  check("T: a new list names the step to do now, what to read for it and what comes after", fact(start.status === 0 && start.stdout.includes(`now: 1.1 Requirements settled\n       read first: \`${guide}\``) && /then: 1\.2 Checked/.test(start.stdout) && /0 of 14 steps done/.test(start.stdout), said(start)));
  write(listOf().replace(/\n/g, "\r\n"));
  check("T: a list with Windows line endings reads the same", fact(run().stdout === start.stdout, said(run())));

  write(listOf().replace("## 2.", "<!-- a note\n## 9. Hidden\n\n1. ✅ Hidden\n-->\n\n## 2."));
  check("T: a comment over several lines counts for nothing", fact(run().stdout === start.stdout && run().status === 0, said(run())));

  const one = (...steps) => listOf({ Requirements: steps });
  const next = `⬜ Next — read: \`${guide}\``;
  for (const [what, text, expected] of [
    ["a tick without a proof", one("✅ Rules written", next), /1\.1 needs "— proof/],
    ["a proof that is only a promise", one("✅ Rules written — proof: looks good", next), /1\.1 is ticked without a proof that counts/],
    ["a proof with a file that is not there", one("✅ Rules written — proof: `docs/NOTHING.md`", next), /1\.1 is ticked without a proof that counts/],
    ["a step done before the one above it", one(next, "✅ Rules written — proof: #12"), /1\.2 is done before 1\.1/],
    ["a waiting step that names nobody", one("⏳ Price agreed", next), /1\.1 needs "— waits for/],
    ["a skipped step without a reason", one("➖ Prices", next), /1\.1 needs "— not needed/],
    ["an open step with nothing to read", one("⬜ Rules written"), /1\.1 names nothing to read/],
    ["a guide that does not exist", one("⬜ Rules written — read: `docs/NOTHING.md`"), /1\.1 sends the reader to docs\/NOTHING\.md/],
    ["a hole in the numbers", listOf().replace("2. ⬜ Checked", "3. ⬜ Checked"), /1\.3 stands where 1\.2 is due/],
    ["another kind of checkbox", listOf().replace("2. ⬜ Checked", "- [x] Checked"), /"- \[x\] Checked.*is no step/],
    ["a step hidden under another", listOf().replace("2. ⬜ Checked", "    1. ⬜ Checked"), /is no step/],
    ["a step struck through", listOf().replace("⬜ Checked", "⬜ ~~Checked~~"), /is struck through/],
    ["a missing part", listOf().replace(/## 3\. Security and privacy[\s\S]*?(?=## 4)/, ""), /the part "Security and privacy" is missing/],
    ["an empty part", listOf({ Launch: [] }), /6\. Launch has no step/],
  ]) {
    write(text);
    const r = run();
    check(`T: the to-do list refuses ${what}`, fact(r.status === 1 && expected.test(r.stderr) && !/^FINISHED/m.test(r.stdout), said(r)));
  }

  // Numbered checklists of a feature (SF-86): the step that names one is not done before its points are.
  const checklists = file("docs/checklists");
  const earlierDone = Object.fromEntries(parts.slice(0, 4).map((p) => [p, ["✅ Settled — proof: #12", "✅ Checked — proof: #12"]]));
  const paymentsStep = (step = "⬜ F-01 Payments: built, tested and reviewed — read: official sources, `docs/checklists/payments.md`") =>
    listOf({ ...earlierDone, "Actor: Buyer": [step] });
  const checklistPoints = ["⬜ Card payments work", "⬜ Refunds reach the card", "⬜ Failed payments show the reason"];
  const writeChecklist = ({ points = checklistPoints, numbers = points.map((_, i) => i + 1), step } = {}) => {
    fs.mkdirSync(checklists, { recursive: true });
    fs.writeFileSync(path.join(checklists, "payments.md"), `# Checklist: payments\n\n<!-- 3 points from Software Factory v0 -->\n\n## payments\n\n${points.map((p, i) => `${numbers[i]}. ${p}`).join("\n")}\n`);
    write(paymentsStep(step));
  };

  writeChecklist();
  const named = run();
  check("T: the step that is now names its checklist and the next point", fact(named.status === 0 && named.stdout.includes("docs/checklists/payments.md: 0/3 points") && named.stdout.includes("now: point 1 of docs/checklists/payments.md"), said(named)));
  writeChecklist({ points: ["✅ Card payments work — proof: `docs/TODO.md`", ...checklistPoints.slice(1)] });
  const firstPoint = run();
  check("T: a proved point of a checklist is counted and the next one is named", fact(firstPoint.status === 0 && firstPoint.stdout.includes("docs/checklists/payments.md: 1/3 points") && firstPoint.stdout.includes("now: point 2 of docs/checklists/payments.md"), said(firstPoint)));
  for (const [what, setup, expected] of [
    ["a ticked point without a proof", { points: ["✅ Card payments work", ...checklistPoints.slice(1)] }, /point 1 needs "— proof/],
    ["a proof that is only a promise", { points: ["✅ Card payments work — proof: looks good", ...checklistPoints.slice(1)] }, /point 1 is ticked without a proof that somebody can look at/],
    ["a proof that names a missing file", { points: ["✅ Card payments work — proof: `tests/gone.mjs`", ...checklistPoints.slice(1)] }, /point 1 is proved by tests\/gone\.mjs, which is not there/],
    ["a missing file written the Windows way", { points: ["✅ Card payments work — proof: `tests\\gone.mjs`", ...checklistPoints.slice(1)] }, /point 1 is proved by tests\/gone\.mjs, which is not there/],
    ["a waiting point that names nobody", { points: ["⏳ Card payments work", ...checklistPoints.slice(1)] }, /point 1 needs "— waits for/],
    ["a skipped point without a reason", { points: ["➖ Card payments work", ...checklistPoints.slice(1)] }, /point 1 needs "— not needed/],
    ["a point that was deleted", { points: checklistPoints.slice(0, 2) }, /it has 2 points and was written with 3/],
    ["a hole in the point numbers", { numbers: [1, 2, 4] }, /point 4 stands where 3 is due/],
    ["a list that no step names", { step: "⬜ F-01 Payments: built, tested and reviewed — read: official sources" }, /no step of docs\/TODO\.md names it/],
    ["a ticked step over an open point", { step: "✅ F-01 Payments: built, tested and reviewed — read: official sources, `docs/checklists/payments.md` — proof: #12" }, /step 5\.1 is ticked, and the points 1, 2, 3 are open/],
    ["a ticked step over a waiting point", { points: ["✅ Card payments work — proof: #12", "⏳ Refunds reach the card — waits for: the bank", "➖ Failed payments show the reason — not needed: no failure screen yet"], step: "✅ F-01 Payments: built, tested and reviewed — read: official sources, `docs/checklists/payments.md` — proof: #12" }, /step 5\.1 is ticked, and the points 2 are open/],
  ]) {
    writeChecklist(setup);
    const r = run();
    check(`T: a checklist refuses ${what}`, fact(r.status === 1 && expected.test(r.stderr) && !/^FINISHED/m.test(r.stdout), said(r)));
  }
  writeChecklist({
    points: ["✅ Card payments work — proof: `docs/TODO.md`", "✅ Refunds reach the card — proof: #12", "➖ Failed payments show the reason — not needed: no failure screen yet"],
    step: "✅ F-01 Payments: built, tested and reviewed — read: official sources, `docs/checklists/payments.md` — proof: #12",
  });
  const allPoints = run();
  check("T: a ticked step passes once every point is proved or not needed", fact(allPoints.status === 0, said(allPoints)));

  fs.rmSync(checklists, { recursive: true, force: true });
  write(listOf({ ...earlierDone, "Actor: Buyer": ["⬜ F-01 Checkout and payment: built, tested and reviewed — read: official sources"] }));
  const suggest = run();
  check("T: a feature step without a list is offered the factory's checklists", fact(suggest.status === 0 && /cli\.mjs checklist payments\b/.test(suggest.stdout), said(suggest)));

  // The question for one feature (--done <name>): closed only when every point is proved or not needed.
  writeChecklist();
  const openFeature = run("--done", "payments");
  check("T: a feature with an open point is not finished and names every open number", fact(openFeature.status === 1 && ["1", "2", "3"].every((n) => openFeature.stdout.includes(`open: ${n}.`)) && /NOT FINISHED/.test(openFeature.stdout) && !/FEATURE FINISHED/.test(openFeature.stdout), said(openFeature)));
  writeChecklist({ points: ["✅ Card payments work — proof: #12", "⏳ Refunds reach the card — waits for: the bank", "➖ Failed payments show the reason — not needed: no failure screen yet"] });
  const waitingFeature = run("--done", "payments");
  check("T: a feature with a waiting point is not finished and names who it waits for", fact(waitingFeature.status === 1 && /waiting: 2\./.test(waitingFeature.stdout) && /\(for the bank\)/.test(waitingFeature.stdout) && /NOT FINISHED/.test(waitingFeature.stdout) && !/FEATURE FINISHED/.test(waitingFeature.stdout), said(waitingFeature)));
  writeChecklist({ points: ["✅ Card payments work — proof: looks good", ...checklistPoints.slice(1)] });
  const weakProof = run("--done", "payments");
  check("T: a feature with a proof nobody can look at is not finished", fact(weakProof.status === 1 && /point 1 is ticked without a proof that somebody can look at/.test(weakProof.stderr) && !/FEATURE FINISHED/.test(weakProof.stdout), said(weakProof)));
  fs.rmSync(checklists, { recursive: true, force: true });
  write(paymentsStep());
  const missingList = run("--done", "payments");
  check("T: a missing checklist names the command that writes it", fact(missingList.status === 1 && missingList.stderr.includes("docs/checklists/payments.md is not there") && missingList.stderr.includes("checklist payments --into=docs/checklists/payments.md"), said(missingList)));
  writeChecklist({
    points: ["✅ Card payments work — proof: `docs/TODO.md`", "✅ Refunds reach the card — proof: #12", "➖ Failed payments show the reason — not needed: no failure screen yet"],
    step: "✅ F-01 Payments: built, tested and reviewed — read: official sources, `docs/checklists/payments.md` — proof: #12",
  });
  const finishedFeature = run("--done", "payments");
  check("T: a feature whose points are all proved or not needed is finished, and names those not needed", fact(finishedFeature.status === 0 && /FEATURE FINISHED/.test(finishedFeature.stdout) && /not needed: 3\./.test(finishedFeature.stdout) && /no failure screen yet/.test(finishedFeature.stdout), said(finishedFeature)));
  // A lower number in the head of the list hides nothing while the factory of the same version lies beside it.
  const kitVersion = JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8")).version;
  const listFile = path.join(checklists, "payments.md");
  fs.writeFileSync(listFile, fs.readFileSync(listFile, "utf8").replace("Software Factory v0", `Software Factory v${kitVersion}`));
  const lowered = run("--done", "payments");
  check("T: a list with fewer points than the factory's own is not finished", fact(lowered.status === 1 && /it has 3 points and was written with \d\d/.test(lowered.stderr) && !/FEATURE FINISHED/.test(lowered.stdout), said(lowered)));
  const badName = run("--done", "../x");
  check("T: --done refuses a name that is a path", fact(badName.status === 2 && /usage: check-todo\.mjs/.test(badName.stderr), said(badName)));
  fs.rmSync(checklists, { recursive: true, force: true });
  write(listOf());
  fs.writeFileSync(file("docs/PRD.md"), "# PRD\n\n### **F-01** Booking\n\n  ### _F-02_ Refunds\n\n### F-03 {{FEATURE}}\n");
  const features = run();
  check("T: every feature of the PRD stands in a step", fact(features.status === 1 && /F-01 Booking/.test(features.stderr) && /F-02 Refunds/.test(features.stderr) && !/F-03/.test(features.stderr), said(features)));
  write(listOf({ "Actor: Buyer": ["⬜ F-01 Booking: built, tested and reviewed — read: official sources", "⬜ F-02 Refunds: built, tested and reviewed — read: official sources"] }));
  check("T: a list that names every feature passes", run());
  write(listOf({ "Actor: Buyer": ["✅ F-02 policy of the refunds reviewed — proof: #12", "⬜ F-01 Booking: built, tested and reviewed — read: official sources", "➖ F-02 Refunds: built, tested and reviewed — not needed: leave it out"] }));
  const dropped = run();
  check("T: a feature of the PRD cannot be skipped on the list alone", fact(dropped.status === 1 && /feature F-02 Refunds, and no step of an actor delivers it/.test(dropped.stderr), said(dropped)));
  reset();

  fs.writeFileSync(file("requirements.md"), "# Requirements\n\nBookings.\n");
  const late = run();
  check("T: written requirements without a list are refused", fact(late.status === 1 && /requirements\.md is written, and this list is still the pattern/.test(late.stderr), said(late)));
  reset();

  write(listOf().replace("⬜ Launch settled", "⬜ The {{FIRST_NAME}} of the welcome mail and the `{{PRODUCT}}` and ``{{MARKETS}}`` of the invoice"));
  check("T: a product may write about other text in double braces", fact(run().status === 0 && /now: 1\.1 Requirements settled/.test(run().stdout), said(run())));

  // An actor who is found late gets the last number, and still comes before the launch when the first release needs it.
  const plan = fs.readFileSync(file("docs/DELIVERY.md"), "utf8");
  const rows = (name) => ["UI approved", "implemented", "integration-tested"].map((step) => `| 9 | ${name} — ${step} | Not reached | |\n`).join("");
  const settled = (...open) => listOf(Object.fromEntries(parts.map((p) => [p, open.includes(p) ? [`⬜ ${p} settled — read: official sources`] : [`✅ ${p} settled — proof: #12`]])));
  const seller = "\n## 8. Actor: Seller\n\n1. ⬜ Seller screens — read: official sources\n";
  write(settled("Launch", "After launch") + seller);
  fs.writeFileSync(file("docs/DELIVERY.md"), plan.replace(/^\|.*Production live.*$/m, (row) => `${rows("Seller")}${row}`));
  check("T: an actor of the first release comes before the launch, whatever its number", fact(run().status === 0 && /now: 8\.1 Seller screens/.test(run().stdout) && /then: 6\.1 Launch settled/.test(run().stdout), said(run())));
  fs.writeFileSync(file("docs/DELIVERY.md"), plan.replace(/^\|.*Production live.*$\n/m, (row) => `${row}${rows("Seller")}`));
  check("T: an actor who joins later comes after the launch", fact(run().status === 0 && /now: 6\.1 Launch settled/.test(run().stdout), said(run())));
  fs.writeFileSync(file("docs/DELIVERY.md"), plan.replaceAll("Buyer —", "Back_office —"));
  write(listOf().replace("Actor: Buyer", "Actor: Back_office"));
  check("T: an actor keeps the underscore of its name", run());
  fs.writeFileSync(file("docs/DELIVERY.md"), plan.replaceAll("Buyer —", "**Buyer** —"));
  write(listOf());
  check("T: a name in bold is the same actor", run());
  fs.writeFileSync(file("docs/DELIVERY.md"), plan.replace("Buyer — implemented", "**Buyer** — implemented"));
  check("T: also when only one of its rows is bold", fact(run().status === 0 && node(repo, "scripts/check-delivery.mjs").status === 0, said(run())));
  reset();

  const all = (last) => Object.fromEntries(parts.map((p) => [p, ["✅ Settled — proof: #12", p === "After launch" ? last : "➖ Extra — not needed: one small tool"]]));
  const reached = (text) => text.replace(/\| Not reached \| \|/g, "| Reached | #12 |");
  write(listOf(all("✅ Measured — proof: 2026-01-31")));
  const early = run("--done");
  check("T: ticked steps alone are not the end while a milestone is open", fact(early.status === 1 && /still has milestones that are not reached: Requirements agreed, Buyer/.test(early.stdout), said(early)));
  fs.writeFileSync(file("docs/DELIVERY.md"), reached(fs.readFileSync(file("docs/DELIVERY.md"), "utf8")));
  const unread = run("--done");
  check("T: the end is compared with what the person asked for", fact(unread.status === 1 && /now: compare the finished product with my-project-requirements\.md/.test(unread.stdout), said(unread)));
  const agreed = unread.stdout.match(/Reconciled with my-project-requirements\.md: [\da-f]+/)?.[0];
  fs.appendFileSync(file("requirements.md"), `\n${agreed}\n`);
  fs.appendFileSync(file("requirements.md"), "\nThe line `Reconciled with my-project-requirements.md: 000000000000` stood here once.\n\n> Reconciled with my-project-requirements.md: 000000000000\n");
  const end = run("--done");
  check("T: a list with every proof is finished", fact(end.status === 0 && /^FINISHED/m.test(end.stdout) && /8 of 8 steps done, 6 not needed; 5 of 5 milestones/.test(end.stdout) && /done: 6\.1 Settled \(#12\)/.test(end.stdout), said(end)));
  const finishedTodo = fs.readFileSync(file("docs/TODO.md"), "utf8");
  write(finishedTodo.replace("✅ Settled — proof: #12", "✅ Settled — proof: #12 — read: `docs/checklists/payments.md`"));
  const goneList = [run(), run("--done")];
  check("T: a checklist that any step names must be there, also on a completed step and in every mode", fact(goneList.every((r) => r.status === 1 && /docs\/checklists\/payments\.md, which is not there/.test(r.stderr)) && !/^FINISHED/m.test(goneList[1].stdout), said(goneList[0]) + said(goneList[1])));
  write(finishedTodo);
  const entry = fs.readFileSync(file("my-project-requirements.md"), "utf8");
  fs.appendFileSync(file("my-project-requirements.md"), "\nAlso support partial refunds.\n");
  const wish = run("--done");
  check("T: a new wish of the person reopens a finished product", fact(wish.status === 1 && /now: my-project-requirements\.md has changed/.test(wish.stdout) && !/^FINISHED/m.test(wish.stdout), said(wish)));
  fs.appendFileSync(file("requirements.md"), `\n<!-- ${wish.stdout.match(/Reconciled with [^\n]+/)?.[0]} -->\n`);
  check("T: a receipt in a comment reconciles nothing", fact(run("--done").status === 1 && /has changed/.test(run("--done").stdout), said(run("--done"))));
  fs.writeFileSync(file("my-project-requirements.md"), entry);
  const complete = fs.readFileSync(file("docs/DELIVERY.md"), "utf8");
  for (const [what, text] of [
    ["a milestone without evidence", complete.replace("| Reached | #12 |", "| Reached | |")],
    ["an open milestone behind an escaped pipe", complete.replace(/^\|(.*)\|\s*Status\s*\|(.*)$/m, "|$1| Notes | Status |$2").replace(/^\|---.*$/m, "|---|---|---|---|---|").replace(/^\| (\d) \| (.+?) \| Reached \| #12 \|$/gm, (_, n, m) => (m === "Production live" ? `| ${n} | ${m} | waits \\| rollback | Not reached | |` : `| ${n} | ${m} | - | Reached | #12 |`))],
  ]) {
    fs.writeFileSync(file("docs/DELIVERY.md"), text);
    const r = run("--done");
    check(`T: ${what} keeps the product unfinished`, fact(r.status === 1 && text !== complete && /^NOT FINISHED/m.test(r.stdout) && (!what.includes("pipe") || /4 of 5 milestones/.test(r.stdout)), said(r)));
  }
  fs.writeFileSync(file("docs/DELIVERY.md"), complete);
  write(listOf(all("⏳ Measured — read: official sources — waits for: the owner, first month")));
  const waits = run("--done");
  check("T: a waiting step keeps the product unfinished", fact(waits.status === 1 && run().status === 0 && /waiting: 7\.2 Measured \(for the owner, first month\)/.test(waits.stdout), said(waits)));

  // Taking steps out is the quick way to 100%, so the list is compared with the one before.
  const history = `${repo}-list`;
  fs.cpSync(repo, history, { recursive: true });
  const other = { cwd: history, encoding: "utf8" };
  const inHistory = (...a) => spawnSync("git", ["-c", "user.name=seed", "-c", "user.email=seed@example.com", ...a], other);
  const there = () => node(history, "scripts/check-todo.mjs");
  const save = (text, message) => {
    fs.writeFileSync(path.join(history, "docs/TODO.md"), text);
    inHistory("commit", "-q", "-am", message);
  };
  const head = () => inHistory("rev-parse", "HEAD").stdout.trim();
  fs.writeFileSync(path.join(history, "docs/TODO.md"), listOf());
  inHistory("init", "-q");
  inHistory("add", "-A");
  inHistory("commit", "-q", "-m", "list");
  check("T: a committed list passes", there());
  fs.writeFileSync(path.join(history, "docs/TODO.md"), listOf({ Launch: [`⬜ Launch settled — read: \`${guide}\``] }));
  const cut = there();
  inHistory("commit", "-q", "-am", "shorter");
  const cutAndCommitted = there();
  check("T: a step that vanished is missed, before and after the commit", fact([cut, cutAndCommitted].every((r) => r.status === 1 && /part "Launch" had 2 steps and has 1 now/.test(r.stderr)), said(cut) + said(cutAndCommitted)));
  // CI says where the push started, so a commit on top hides nothing.
  const started = inHistory("rev-parse", "HEAD~1").stdout.trim();
  inHistory("commit", "-q", "--allow-empty", "-m", "something else");
  const from = (commit) => {
    process.env.TODO_BASE = commit;
    const r = there();
    delete process.env.TODO_BASE;
    return r;
  };
  const [hidden, firstPush, unknown] = [started, "0".repeat(40), "1".repeat(40)].map(from);
  check("T: a step that vanished in the middle of a push is missed, also in the first push of all", fact([hidden, firstPush].every((r) => r.status === 1 && /part "Launch" had 2 steps and has 1 now/.test(r.stderr)), said(hidden) + said(firstPush)));
  check("T: a checkout without the start of the push is refused", fact(unknown.status === 1 && /is not in this checkout/.test(unknown.stderr), said(unknown)));
  save(listOf(), "put back");
  check("T: a step that was put back is fine", from(started));
  const before = head();
  save(listOf().replace(/(## 6\. Launch\n\n1\. )⬜ .*/, "$1✅ Release notes written — proof: #12"), "swap");
  const swapped = there();
  check("T: a step swapped for an easier one is refused", fact(swapped.status === 1 && /6\.1 was "Launch settled" and is closed as "Release notes written"/.test(swapped.stderr) && from(before).status === 1, said(swapped)));
  inHistory("commit", "-q", "--allow-empty", "-m", "something else");
  check("T: a swapped step is found locally too, after a commit that has nothing to do with it", fact(there().status === 1 && /6\.1 was "Launch settled"/.test(there().stderr), said(there())));
  fs.appendFileSync(path.join(history, "docs/TODO.md"), "\nA note.\n");
  check("T: a note that is not committed yet hides nothing", fact(there().status === 1 && /6\.1 was "Launch settled"/.test(there().stderr), said(there())));
  fs.writeFileSync(path.join(history, "docs/TODO.md"), listOf());
  check("T: putting the step back is enough, also before the commit", there());
  // Without a remote: new words are committed first, and the step is closed in the next change.
  save(listOf().replace("Launch settled", "Launch settled and announced"), "clearer words, alone");
  fs.writeFileSync(path.join(history, "docs/TODO.md"), listOf().replace(/⬜ Launch settled — .*/, "✅ Launch settled and announced — proof: #12"));
  check("T: words committed while the step was open are its words", there());
  save(listOf({ Launch: ["✅ Launch settled — proof: #12", "✅ Checked — proof: #12", "⬜ Backup restored — read: official sources"] }), "three steps");
  save(listOf({ Launch: ["✅ Launch settled — proof: #12"] }), "one step");
  fs.writeFileSync(path.join(history, "docs/TODO.md"), listOf({ Launch: ["✅ Launch settled — proof: #12", "✅ Checked — proof: #12"] }));
  check("T: putting back one of two lost steps is not enough", fact(there().status === 1 && /part "Launch" had 3 steps and has 2 now/.test(there().stderr), said(there())));
  save(listOf(), "put back again");
  const reworded = head();
  save(listOf().replace("Launch settled", "Launch settled and announced"), "clearer words");
  check("T: an open step may get clearer words", from(reworded));
  const landed = head();
  save(listOf().replace(/⬜ Launch settled — .*/, "✅ Launch settled and announced — proof: #12"), "done");
  const [inOne, inTwo] = [reworded, landed].map(from);
  check("T: new words land first and the step is closed in a later change, so a squash merge says the same as its pull request", fact(inOne.status === 1 && /closed as "Launch settled and announced"/.test(inOne.stderr) && inTwo.status === 0, said(inOne) + said(inTwo)));
  inHistory("update-ref", "refs/remotes/origin/main", reworded);
  check("T: a branch is compared with the place where it left origin, without any setting", fact(there().status === 1 && there().stderr === inOne.stderr, said(there())));
  inHistory("update-ref", "-d", "refs/remotes/origin/main");
  save(listOf().replace("## 5. Actor: Buyer", "## 5. Launch").replace("## 6. Launch", "## 6. Actor: Buyer"), "moved");
  const moved = there();
  check("T: a number keeps its part", fact(moved.status === 1 && /part 5 was "Actor: Buyer" and is "Launch" now/.test(moved.stderr), said(moved)));
  const shallow = `${repo}-shallow`;
  spawnSync("git", ["clone", "-q", "--depth=1", pathToFileURL(history).href, shallow], { encoding: "utf8" });
  spawnSync("git", ["remote", "remove", "origin"], { cwd: shallow, encoding: "utf8" });
  const partOnly = node(shallow, "scripts/check-todo.mjs");
  check("T: a copy with a part of the history says that it cannot see a lost step", fact(partOnly.status === 1 && /only a part of the history/.test(partOnly.stderr), said(partOnly)));
  spawnSync("git", ["fetch", "-q", "--depth=1", pathToFileURL(history).href, started], { cwd: shallow, encoding: "utf8" });
  process.env.TODO_BASE = started;
  const gap = node(shallow, "scripts/check-todo.mjs");
  delete process.env.TODO_BASE;
  check("T: a gap between the start of the change and its end is refused too", fact(gap.status === 1 && /only a part of the history/.test(gap.stderr), said(gap)));
  // Points a checklist had where this change started are protected the same way, also beyond the factory's own minimum.
  const listAtHistory = path.join(history, "docs", "checklists", "payments.md");
  const checklistText = (points) => `# Checklist: payments\n\n<!-- 3 points from Software Factory v0 -->\n\n## payments\n\n${points.map((p, i) => `${i + 1}. ${p}`).join("\n")}\n`;
  const closedPoints = ["✅ Card payments work — proof: #12", "✅ Refunds reach the card — proof: #12", "➖ Failed payments show the reason — not needed: no failure screen yet"];
  fs.mkdirSync(path.dirname(listAtHistory), { recursive: true });
  fs.writeFileSync(path.join(history, "docs", "TODO.md"), paymentsStep());
  fs.writeFileSync(listAtHistory, checklistText(closedPoints));
  inHistory("add", "docs/TODO.md", "docs/checklists/payments.md");
  inHistory("commit", "-q", "-m", "checklist points");
  fs.writeFileSync(listAtHistory, checklistText([...closedPoints, "⬜ Extra point"]));
  inHistory("add", "docs/checklists/payments.md");
  inHistory("commit", "-q", "-m", "append a point");
  const appended = node(history, "scripts/check-todo.mjs", "--done", "payments");
  fs.writeFileSync(listAtHistory, checklistText(closedPoints));
  const deletedPoint = node(history, "scripts/check-todo.mjs", "--done", "payments");
  check("T: a checklist point that was there where the change started cannot be deleted", fact(appended.status === 1 && deletedPoint.status === 1 && /it has 3 points and was written with 4/.test(deletedPoint.stderr) && !/FEATURE FINISHED/.test(deletedPoint.stdout), said(appended) + said(deletedPoint)));
  fs.writeFileSync(listAtHistory, checklistText([...closedPoints, "✅ Something quite different — proof: #12"]));
  const replacedPoint = node(history, "scripts/check-todo.mjs", "--done", "payments");
  check("T: a checklist point cannot be replaced by another one", fact(replacedPoint.status === 1 && /point 4 says something else than where this change started/.test(replacedPoint.stderr), said(replacedPoint)));
  fs.writeFileSync(listAtHistory, checklistText([...closedPoints, "✅ Extra point, now in clearer words — proof: #12"]));
  const clearer = node(history, "scripts/check-todo.mjs", "--done", "payments");
  check("T: a checklist point may be said more clearly", fact(!/says something else/.test(clearer.stderr), said(clearer)));
  for (const dir of [shallow, history]) fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  if (base !== undefined) process.env.TODO_BASE = base;

  const hook = node(repo, ".codex/scripts/session-start.mjs");
  check("T: a Codex session starts with where the work stands", fact(/check-todo: \d+ of \d+ steps done/.test(JSON.parse(hook.stdout).hookSpecificOutput.additionalContext), said(hook)));
  reset();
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
  tool("gh", 'case "$2" in view) [ -n "$PAGE" ] ;; create) echo "$*" >> "$CALLS"; cat >> "$CALLS" ;; */commits/main) echo "$HEAD_SHA" ;; */runs?head_sha=*) echo "$GREEN_RUNS" ;; *) exit 9 ;; esac');
  tool("curl", 'case "$*" in *POST*) echo "$*" >> "$CALLS" ;; *) printf "%s\\n%s" "$HEALTH" "${CODE:-200}" ;; esac');
  tool("npm", 'echo asked >> "$CALLS.npm"; [ "$2" = software-factory-all-in-one@1.2.3 ] && [ "$(wc -l < "$CALLS.npm")" -gt "$NPM_LATE" ] && echo "$ON_NPM"');
  tool("composer", '[ "$1" = check-platform-reqs ] && echo "$REQUIREMENTS" || echo "${COMPOSER_VENDOR_DIR:-$(pwd -P)/vendor}"');
  tool("php", '[ "$3" = "$LOADED" ]'); // extension_loaded()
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

  // The kit's own release page: only for a version that npm hands out, only with notes, and never twice (SF-72, SF-73).
  const pageJob = fs.readFileSync(path.join(KIT, ".github", "workflows", "publish-npm.yml"), "utf8").replace(/\r\n/g, "\n").split("\n  release-page:\n")[1];
  const pageSteps = [...pageJob.matchAll(/^( *)run: \|\n((?:\1 +.*\n|\n)+)/gm)].map((m) => m[2].replace("seq 60", "seq 3"));
  for (const [why, env, made] of [["npm has the version", {}, true], ["npm has it when asked for the third time", { NPM_LATE: "2" }, true], ["npm does not know it yet", { ON_NPM: "" }, false], ["npm answers with another version", { ON_NPM: "1.2.2" }, false], ["the notes did not arrive", { NOTES: "" }, false], ["there is a page already", { PAGE: "yes" }, false]]) {
    for (const file of [calls, `${calls}.npm`]) fs.rmSync(file, { force: true });
    const ok = pageSteps.every((script) => sh(["-e", "-c", script], dir, { TAG: "v1.2.3", ON_NPM: "1.2.3", NPM_LATE: "0", NOTES: "What is new", PAGE: "", ...env }).status === 0);
    const called = fs.existsSync(calls) ? fs.readFileSync(calls, "utf8") : "";
    check(`I: publish-npm.yml ${made ? "makes" : "makes no"} release page: ${why}`, fact(pageSteps.length === 2 && ok === (made || Boolean(env.PAGE)) && (made ? /release create v1\.2\.3 --verify-tag[^]*What is new/.test(called) : !called), `${ok} ${called}`));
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
  // Composer prints this for an extension that is there, and the same for one that a package only imitates.
  for (const [LOADED, ok] of [["ctype", true], ["", false]]) {
    const run = sh(["-c", smoke.replace(/^probe=$/m, "probe=none").replace("/usr/local/bin/entrypoint.sh", starter)], box, { APP_DIR: box.replaceAll("\\", "/"), LOADED, REQUIREMENTS: "ext-ctype            *          success provided by symfony/polyfill-ctype    " });
    check(`I: smoke-image.sh ${ok ? "accepts an extension that has a polyfill beside it" : "refuses a polyfill in place of the extension"}`, fact(ok ? run.status === 0 : run.status === 1 && run.stderr.includes("the extension ctype is missing"), run.stdout + run.stderr));
  }
  // An image that carries a file for secrets stops, whatever its name; the packages have certificates of their own.
  const image = smoke.replace(/^probe=$/m, "probe=none").replace("/usr/local/bin/entrypoint.sh", starter);
  const secretFiles = [".env", ".env.production", "config/.env.local", "storage/oauth-private.key", "certs/PUSH.P12", "certs/AuthKey.p8", "certs/server.pem", "certs/old.pfx", "certs/login.ppk", "android/upload.jks", "android/release.keystore", "auth.json", ".npmrc", ".netrc", ".pgpass", ".git-credentials", "id_rsa", "id_dsa", "id_ecdsa", "id_ed25519"];
  const harmless = [".env.example", "vendor/composer/ca-bundle/cacert.pem"];
  for (const file of [...secretFiles, ...harmless]) {
    const ok = harmless.includes(file);
    fs.mkdirSync(path.dirname(path.join(box, file)), { recursive: true });
    fs.writeFileSync(path.join(box, file), "fictional\n");
    const run = sh(["-c", image], box, { APP_DIR: box.replaceAll("\\", "/") });
    check(`I: smoke-image.sh ${ok ? "accepts" : "finds"} ${file}`, fact(ok ? run.status === 0 : run.status === 1 && run.stderr.includes(file), run.stdout + run.stderr));
    fs.rmSync(path.join(box, file));
  }
  // An .npmrc may hold plain settings that a team shares; every other name stays out of git as well.
  fs.copyFileSync(path.join(KIT, "templates", "gitignore.template"), path.join(box, ".gitignore"));
  spawnSync("git", ["init", "-q"], { cwd: box });
  const inGit = secretFiles.filter((file) => file !== ".npmrc" && spawnSync("git", ["-c", "core.ignorecase=true", "check-ignore", "-q", "--no-index", file], { cwd: box }).status !== 0);
  check("I: gitignore.template keeps the same files out of git", fact(!inGit.length, inGit.join(", ")));
  // The same names in the layers, and the contents for the scanner. A stand-in for gitleaks reads what it is given.
  tool("gitleaks", 'for f in "$2"/*; do case "$f" in *.tar) tar -xOf - < "$f" ;; *) cat "$f" ;; esac; done > "$CALLS"; case " $* " in *" --max-archive-depth 5 "*) ;; *) echo "archives are not opened" >&2; exit 1 ;; esac; grep -q "secret-file" "$4" && grep "^path = " "$4" | grep -q "git-credentials" || { echo "file names inside archives are not checked" >&2; exit 1; }; if grep -q NESTED "$CALLS"; then echo "WRN skipping archive: exceeds max archive depth max_archive_depth=5 path=/tmp/parts/0.tar!$(sed -n "s/^NESTED //p" "$CALLS")" >&2; fi; if grep -q NOSTART "$CALLS"; then echo "FTL unable to load the config" >&2; exit 1; fi; case " $* " in *" --exit-code 9 "*) ;; *) exit 1 ;; esac; if grep -q PLANTED "$CALLS"; then exit 9; fi');
  const scan = (saved) => {
    const image = path.join(dir, "saved");
    const blobs = path.join(image, "blobs", "sha256");
    fs.mkdirSync(blobs, { recursive: true });
    saved.forEach((blob, i) => {
      const to = `blobs/sha256/${i}`;
      if (typeof blob === "string") return fs.writeFileSync(path.join(image, to), blob);
      const root = path.join(dir, "layer");
      for (const [file, text] of Object.entries(blob.files)) {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        fs.writeFileSync(path.join(root, file), text);
      }
      for (const [name, file] of Object.entries(blob.links ?? {})) fs.linkSync(path.join(root, file), path.join(root, name));
      // Docker writes the names without "./" in front, so one of them can begin with a dash.
      const packed = sh(["-c", `cd layer && tar -c${blob.zip ? "z" : ""}f "../saved/${to}" -- ${blob.order?.join(" ") ?? (blob.bare ? "*" : ".")}`], dir);
      if (packed.status !== 0) throw new Error(packed.stderr);
      fs.rmSync(root, { recursive: true });
    });
    const run = sh(["-c", 'tar -cf - -C saved . | sh "$1"', "sh", path.join(templates, "docker", "scan-image.sh").replaceAll("\\", "/")], dir);
    fs.rmSync(image, { recursive: true });
    return { ...run, said: run.stdout + run.stderr };
  };
  const settings = (Env = [], ...commands) => JSON.stringify({ config: { Env }, history: commands.map((created_by) => ({ created_by })) });
  const cleanLayer = { files: Object.fromEntries([...harmless.map((file) => `app/${file}`), "etc/ssl/certs/ca.pem", "usr/local/lib/python3/site-packages/certifi/cacert.pem", "usr/lib/node_modules/npm/.npmrc"].map((file) => [file, "public\n"])) };
  const good = scan([cleanLayer, settings()]);
  check("I: scan-image.sh passes a clean image", fact(good.status === 0 && /ok: no secret in 1 layers/.test(good.said), good.said));
  const plain = scan([cleanLayer, settings(["PATH=/usr/bin", "APP_ENV=production", "APP_KEY=", "DB_PASSWORD_FILE=/run/secrets/db", "TOKEN_LIFETIME=60", "PWD=/app", "PROXY_PASS=http://app:9000", "ALLOW_BYPASS=1", "DB_PASS_FILE=/run/secrets/db", "DATABASE_URL=postgres://db/app", "OLDPWD=/", "NO_COMPASS=1", "BASIC_AUTH=true", "PROXY_AUTH=http://auth:9000", "NEO4J_AUTH=none"], "ARG TOKEN", "RUN |1 VERSION=2 /bin/sh -c APP_KEY=none php artisan about # buildkit", 'RUN /bin/sh -c echo \"TOKEN=none\" # buildkit')]);
  check("I: scan-image.sh takes variables that hold no secret", fact(plain.status === 0, plain.said));
  for (const [name, saved] of [
    ["DB_PASSWORD", settings(["DB_PASSWORD=fictional"])],
    ["APP_KEY", settings(["PATH=/bin", "APP_KEY=fictional"])],
    ["DATABASE_URL", settings(["DATABASE_URL=postgres://app:fictional@db/app"])],
    ["NPM_TOKEN", settings([], "RUN |2 VERSION=2 NPM_TOKEN=fictional /bin/sh -c npm ci # buildkit")],
    ["API_KEY", settings([], "ENV MODE=a API_KEY=fictional")],
    ["SMTP_PASSWORD", settings([], "/bin/sh -c #(nop)  ENV SMTP_PASSWORD=fictional")],
    ["DB_PASSWD", settings(["DB_PASSWD= fictional"])],
    ["DB_PASS", settings(["DB_PASS=fictional"])],
    ["MYSQL_PWD", settings(["PWD=/app", "OLDPWD=/", "MYSQL_PWD=fictional"])],
    ["SMTP_PASS", settings([], "RUN |1 SMTP_PASS=fictional /bin/sh -c php artisan about # buildkit")],
  ]) {
    const run = scan([cleanLayer, saved]);
    check(`I: scan-image.sh names the variable ${name} and not its value`, fact(run.status === 1 && run.stderr.trimEnd().endsWith(`: ${name}`) && !run.said.includes("fictional"), run.said));
  }
  for (const [name, saved] of [
    ["BASIC_AUTH", settings(["BASIC_AUTH=admin:fictional"])],
    ["NEO4J_AUTH", settings(["NEO4J_AUTH=neo4j/x"])],
    ["DBPASS", settings(["DBPASS=fictional"])],
    ["db.password", JSON.stringify({ config: { Labels: { "db.password": "fictional" } } })],
    ["api-key", settings([], "LABEL api-key=fictional")],
    ["--password", JSON.stringify({ config: { Cmd: ["app", "--password", "fictional"] } })],
    ["DB_PASSWORD", JSON.stringify({ config: { Cmd: ["/bin/sh", "-c", "DB_PASSWORD=${P:-fictional} app"] } })],
    ["BASIC_AUTH", JSON.stringify({ config: { Cmd: ["/bin/sh", "-c", "BASIC_AUTH='app:$fictional' app"] } })],
    ["--password", JSON.stringify({ config: { Cmd: ["/bin/sh", "-c", "app --password '$fictional'"] } })],
    ["--token", settings([], 'CMD ["app" "--token=fictional"]')],
    ["PGPASSWORD", JSON.stringify({ config: { Healthcheck: { Test: ["CMD-SHELL", "PGPASSWORD=fictional psql"] } } })],
    ["--requirepass", JSON.stringify({ config: { Entrypoint: ["/bin/sh", "-c", 'redis-server --requirepass "fictional"'] } })],
  ]) {
    const run = scan([cleanLayer, saved]);
    check(`I: scan-image.sh names ${name} and not its value`, fact(run.status === 1 && run.stderr.trimEnd().endsWith(`: ${name}`) && !run.said.includes("fictional"), run.said));
  }
  const readLater = scan([cleanLayer, JSON.stringify({ config: {
    Labels: { "needs.token": "true", description: "Reset password: give the --token file" },
    Cmd: ["app", "--password=$DB_PASSWORD", "--private-key", "/certs/key.pem", "--password-file", "/run/secrets/db", "--no-password", "db", "--bypass", "now", "-pass", "file:/key"],
    Entrypoint: ["/bin/sh", "-c", "NEO4J_AUTH=neo4j/$PASSWORD BASIC_AUTH=app:${PASSWORD} app"],
    Healthcheck: { Test: ["CMD-SHELL", 'app --password="" --allow-empty-password yes --token "$(cat /run/secrets/token)"'] },
  } })]);
  const recorded = scan([cleanLayer, settings(), JSON.stringify({ predicate: { attrs: { "git.authtokensecret": "GIT_AUTH_TOKEN" } } })]);
  check("I: scan-image.sh takes the record of a build for no label", fact(recorded.status === 0, recorded.said));
  const spaced = scan([cleanLayer, JSON.stringify({ config: { Labels: { a: "b", "db.password": "fictional" }, Cmd: ["app", "--token", "fictional"] } }, null, 2)]);
  check("I: scan-image.sh reads settings that are written with spaces", fact(spaced.status === 1 && ["--token", "db.password"].every((name) => spaced.stderr.includes(name)) && !spaced.said.includes("fictional"), spaced.said));
  check("I: scan-image.sh takes labels and commands that hold no secret", fact(readLater.status === 0, readLater.said));
  // The first name holds the content, and which one that is depends on the computer: both orders, or one hides a fault of the other.
  for (const order of [["app/a.bin", "app/b.jar"], ["app/b.jar", "app/a.bin"]]) {
    const linked = scan([{ files: { "app/a.bin": "x" }, links: { "app/b.jar": "app/a.bin" }, order }, settings()]);
    check(`I: scan-image.sh opens a JAR that is a second name of a file (${order[0]} first)`, fact(linked.status === 0, linked.said));
  }
  const shared = scan([{ files: { "usr/local/share/app/.env": "fictional\n", "usr/lib/app/.netrc": "fictional\n" } }, settings()]);
  check("I: scan-image.sh finds a file of secrets in a folder of the system", fact(shared.status === 1 && /usr\/lib\/app\/\.netrc[^]*usr\/local\/share\/app\/\.env/.test(shared.said), shared.said));
  const ownArchive = scan([{ files: { "usr/lib/a": "NESTED usr/lib/doc.zip\n" } }, settings()]);
  check("I: scan-image.sh lets a package of the system nest its archives", fact(ownArchive.status === 0, ownArchive.said));
  for (const zip of [false, true]) {
    const deleted = scan([{ files: { "root/.composer/auth.json": "{}", ...Object.fromEntries(secretFiles.map((file) => [`usr/src/app/${file}`, "fictional\n"])), ...cleanLayer.files }, zip }, { files: { "usr/src/app/.wh..env": "" } }, settings()]);
    const named = deleted.said.split(/\s+/);
    const missed = ["root/.composer/auth.json", ...secretFiles.map((file) => `usr/src/app/${file}`)].filter((file) => !named.includes(file));
    check(`I: scan-image.sh names the secret files of ${zip ? "a compressed" : "a"} layer, and only those`, fact(deleted.status === 1 && !missed.length && !Object.keys(cleanLayer.files).some((file) => named.includes(file)), `missed ${missed.join(", ")}\n${deleted.said}`));
  }
  for (const [says, wants, saved] of [
    ["a secret inside a file", /looks like a secret/, [{ files: { "app/config.php": "PLANTED" }, zip: true }, settings()]],
    ["a secret in a variable or a build argument", /looks like a secret/, [cleanLayer, settings(["KEY=PLANTED"])]],
    ["a scanner that does not start", /gitleaks did not run \(exit 1/, [{ files: { "app/a": "NOSTART" } }, settings()]],
    ["a layer that it cannot read", /a layer cannot be read/, [cleanLayer, "(\u0001 another compression", settings()]],
    ["archives that lie too deep", /too deep to look into[^]*app\/backup\.zip/, [{ files: { "app/a": "NESTED app/backup.zip!in.zip\n" } }, settings()]],
    ["an image without layers", /no layer found/, [settings()]],
  ]) {
    const run = scan(saved);
    check(`I: scan-image.sh stops at ${says}`, fact(run.status === 1 && wants.test(run.stderr), run.said));
  }
  const trap = scan([{ files: { "--to-command=touch owned.jar": "x", "app/my lib.jar": "x" }, bare: true }, settings()]);
  check("I: scan-image.sh takes no file name of the image for an option of tar", fact(trap.status === 0 && !fs.existsSync(path.join(dir, "owned.jar")), trap.said));
  const clientGate = fs.readFileSync(path.join(templates, "github-actions", "backend-ci.yml"), "utf8")
    .match(/- name: API clients always-current\r?\n +if: (hashFiles\([^\n]+\) != '')\r?\n +run: node scripts\/check-api-clients\.mjs/)?.[1];
  check("I: backend-ci.yml still checks the API clients when all but the check itself is lost", fact(clientGate?.includes("'scripts/*-api-clients.mjs'"), clientGate ?? "no conditional API client check"));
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

// K: templates/implementation/scripts/check-ownership.mjs against a small product with one thing wrong at a time.
function ownershipScenarios(repo) {
  const write = (f, s) => {
    fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true });
    fs.writeFileSync(path.join(repo, f), s);
  };
  const run = (...a) => {
    spawnSync("git", ["add", "-A"], { cwd: repo });
    return node(repo, "scripts/check-ownership.mjs", ...a);
  };
  const T = path.join(KIT, "templates", "implementation");
  const blank = fs.readFileSync(path.join(T, "OWNERSHIP.md"), "utf8").replace(/\r\n/g, "\n");
  const row = (heading, line) => (text) => text.replace(new RegExp(`(## ${heading}\n[^]*?\\n\\|-[^\\n]*\\n)`), (all) => `${all}${line}\n`);
  const register = (...changes) => write("docs/OWNERSHIP.md", changes.reduce((text, change) => change(text), blank));
  const lock = (packages) => write("package-lock.json", JSON.stringify({ lockfileVersion: 3, packages: { "": { name: "demo" }, ...Object.fromEntries(Object.entries(packages).map(([name, license]) => [`node_modules/${name}`, { version: "1.0.0", ...(license && { license }) }])) } }));
  const FILES = "Files from outside or made for us", PACKAGES = "Packages that need a decision", RIVALS = "Rivals we studied";
  fs.mkdirSync(repo, { recursive: true });
  spawnSync("git", ["init", "-q"], { cwd: repo });
  write("scripts/check-ownership.mjs", fs.readFileSync(path.join(T, "scripts", "check-ownership.mjs"), "utf8"));
  write("src/app.js", "export const total = 1;\n");
  const expect = (label, r, status, says) => check(`K: ${label}`, fact(r.status === status && says.test(r.stdout + r.stderr), `exit ${r.status}: ${r.stdout}${r.stderr}`));
  const step = fs.readFileSync(path.join(KIT, "01-STEPS.md"), "utf8").split(/^### 23\. /m)[1]?.split(/^### /m)[0] ?? "";
  check("K: step 23 copies the workflow and its three gate scripts and register together", fact(step.split(/\.\s+/).some((sentence) =>
    ["github-actions/", "scripts/check-ownership.mjs", "scripts/check-payments.mjs", "scripts/check-current.mjs", "docs/OWNERSHIP.md"].every((file) => sentence.includes(file))), step));
  expect("a repository without the register is not called clean", run(), 2, /OWNERSHIP\.md is missing/);
  register();
  lock({ a: "MIT", b: "(MIT OR GPL-3.0-only)", c: "(BSD-2-Clause AND Apache-2.0)" });
  expect("own code and free packages pass, and what waits for the launch is named", run(), 0, /3 packages; before launch: Name, Look, Contributors, Notices/);
  expect("--launch refuses while nobody has cleared the name", run("--launch"), 1, /not cleared before launch: Name/);
  lock({ font: "OFL-1.1", picture: "CC-BY-4.0", code: "Apache-2.0", choice: "((MIT+ OR GPL-3.0-only) AND ISC)" });
  expect("unchanged packages and a complete nested expression with a plus pass", run(), 0, /4 packages/);
  lock({ broken: "MIT OR (GPL-3.0-only", dangling: "MIT OR", junk: "MIT OR []", exception: "MIT OR (GPL-2.0-only WITH Classpath-exception-2.0)" });
  expect("malformed expressions and an exception need decisions", run(), 1, /4 open[^]*broken[^]*dangling[^]*junk[^]*exception/);
  for (const [label, data] of [
    ["legacy", { lockfileVersion: 1, dependencies: { a: { version: "1.0.0" } } }],
    ["unknown", { lockfileVersion: 99, packages: {} }],
  ]) {
    write("package-lock.json", JSON.stringify(data));
    expect(`the ${label} npm lock asks to regenerate the lock`, run(), 1, /package-lock\.json: unsupported[^]*npm install --package-lock-only/);
  }
  write("package-lock.json", "{");
  expect("invalid lock JSON is a named problem", run(), 1, /package-lock\.json: malformed[^]*npm install --package-lock-only/);
  write("composer.lock", JSON.stringify({ packages: [null] }));
  lock({ a: "MIT" });
  expect("invalid Composer entries are a named problem", run(), 1, /composer\.lock: malformed package entry/);
  fs.rmSync(path.join(repo, "composer.lock"));
  const denyRead = "import fs from 'node:fs'; const read = fs.readFileSync; fs.readFileSync = (f, ...args) => { if (f === 'src/app.js') throw Object.assign(new Error(), { code: 'EACCES' }); return read(f, ...args); };";
  expect("an unreadable tracked file is named", node(repo, "--import", `data:text/javascript,${encodeURIComponent(denyRead)}`, "scripts/check-ownership.mjs"), 1, /src\/app\.js: cannot read.*EACCES/);
  fs.mkdirSync(path.join(repo, "external.js"));
  check("K: add a submodule entry", spawnSync("git", ["update-index", "--add", "--cacheinfo", `160000,${"1".repeat(40)},external.js`], { cwd: repo }));
  expect("a checked-out submodule is skipped", node(repo, "scripts/check-ownership.mjs"), 0, /ok/);
  try {
    fs.symlinkSync(path.join(repo, "external.js"), path.join(repo, "linked.js"), "dir");
    expect("a symlink is skipped", run(), 0, /ok/);
  } catch (error) {
    if (!["EPERM", "EACCES", "ENOSYS"].includes(error.code)) throw error;
    console.log("SKIP  K: this account cannot create a symlink");
  }
  lock({ net: "AGPL-3.0-only", both: "MIT AND GPL-3.0-only", none: undefined, "@img/lib-x64": "LGPL-3.0-or-later" });
  expect("a package that asks for more, for both, or states nothing", run(), 1, /net .*AGPL[^]*both .*GPL[^]*none .*no licence stated[^]*lib-x64/);
  register(row(PACKAGES, "| net | AGPL-3.0-only | own service, source is offered | owner, 2026-01-02 |"), row(PACKAGES, "| both | MIT AND GPL-3.0-only | only used in tests | owner, 2026-01-02 |"), row(PACKAGES, "| none | - | - | - |"), row(PACKAGES, "| `@img/lib-*` | LGPL-3.0-or-later | loaded as its own library | owner, 2026-01-02 |"));
  expect("a recorded decision counts, an empty line does not", run(), 1, /: 1 open\n +- none /);
  lock({ one: undefined, two: undefined });
  register(row(PACKAGES, "| one | none stated | reviewed | owner, 2026-01-02 |"), row(PACKAGES, "| two | unknown | reviewed | owner, 2026-01-02 |"));
  expect("both forms of missing licence decision clear the packages", run(), 0, /2 packages/);
  lock({ one: "MIT", two: "GPL-3.0-only" });
  expect("a newly stated licence needs review, even if usually allowed", run(), 1, /2 open[^]*one .*licence MIT[^]*two .*licence GPL/);
  register(row(PACKAGES, "| net | AGPL-3.0-only | own service, source is offered | owner, 2026-01-02 |"), row(PACKAGES, "| both | MIT AND GPL-3.0-only | only used in tests | owner, 2026-01-02 |"));
  lock({ net: "agpl-3.0-only", both: "MIT  AND  GPL-3.0-only" });
  const lockFile = path.join(repo, "package-lock.json");
  fs.writeFileSync(lockFile, fs.readFileSync(lockFile, "utf8").replaceAll("1.0.0", "2.0.0"));
  expect("a licence decision ignores case, spaces and version bumps", run(), 0, /2 packages/);
  lock({ net: "GPL-3.0-only" });
  expect("a changed licence needs a new decision", run(), 1, /net .*licence GPL-3.0-only/);
  lock({ a: "MIT" });
  write("yarn.lock", "# yarn\n");
  register();
  expect("a lock file that cannot be read is not called clean", run(), 1, /yarn\.lock: this check cannot read its licences/);
  register(row(PACKAGES, "| yarn.lock | mixed | Checked the licence report | owner, 2026-01-02 |"));
  expect("the report row for an unsupported lock still clears it", run(), 0, /ok/);
  fs.rmSync(path.join(repo, "yarn.lock"));
  register();
  for (const name of ["mix.lock", "bun.lockb", "gradle.lockfile", "pnpm-lock.yaml", "pnpm-lock.feature-1.yaml", "Package.resolved", "go.sum"]) {
    write(name, "x\n");
    expect(`an unknown lock file named ${name} needs a line`, run(), 1, new RegExp(`${name.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")}: this check cannot read its licences`));
    register(row(PACKAGES, `| ${name} | mixed | Checked the licence report | owner, 2026-01-02 |`));
    expect(`a report row clears the lock file ${name}`, run(), 0, /ok/);
    fs.rmSync(path.join(repo, name));
    register();
  }
  write("public/hero.jpg", "x");
  expect("a picture without a line", run(), 1, /public\/hero\.jpg: no line says who made it/);
  register(row(FILES, "| `public/` | hero | the web | unknown | ? |"));
  expect("a picture whose licence nobody knows", run(), 1, /public\/: its line needs a source, a licence and a proof/);
  register(row(FILES, "| `public/` | hero drawing | own work | own work | commit 1 |"));
  expect("a picture with its paper", run(), 0, /1 works/);
  const notice = (rest) => `Copy${"right"} ${rest}\n`; // written in two pieces: the kit itself carries no foreign notice
  for (const [file, content] of [
    ["src/filter.js", "export const numbers = [1].filter(\n  (c) => c > 0,\n);\n"],
    ["docs/prose.md", "Respect the copyright of others.\nCopyright law protects expression.\n(c) Every user may leave.\n"],
    ["src/report.js", 'export const label = "Report a copyright violation";\n'],
    ["src/year.js", "let copyright;\ncopyright = new Date().getFullYear();\n"],
    ["src/year.ts", "let copyright: number;\ncopyright = new Date().getFullYear();\n"],
    ["src/theme.css", ":root {\n  --copyright: 2026;\n}\n"],
  ]) {
    write(file, content);
    expect(`${file} contains ordinary code`, run(), 0, /ok/);
    fs.rmSync(path.join(repo, file));
  }
  write("src/slider.js", `/*! ${notice("(c) 2020 Someone Else */")}`);
  expect("somebody else's notice in our code", run(), 1, /src\/slider\.js:1: a copyright or licence notice/);
  for (const [maker, licence] of [["own work", "MIT"], ["Other Studio", "own work"], ["Other Studio", "MIT"]]) {
    register(row(FILES, "| `public/` | hero drawing | own work | own work | commit 1 |"), row(FILES, `| src/ | code | ${maker} | ${licence} | commit 2 |`));
    expect(`a folder with maker ${maker} and licence ${licence}`, run(), licence === "MIT" && maker === "Other Studio" ? 0 : 1, /ok|src\/slider\.js:1: a copyright or licence notice/);
  }
  const ownerLine = (t) => `${t}\n<!-- owner: Demo Studio -->\n`;
  const hero = row(FILES, "| `./public/` | hero drawing | own work | own work | commit 1 |");
  write("src/slider.js", `// ${notice("2026 Demo Studio")}`);
  register(hero, ownerLine);
  expect("the owner's own notice is fine", run(), 0, /ok/);
  write("src/prose.md", "Example code is licensed " + "under the MIT licence. All rights " + "reserved is a phrase.\n");
  expect("ordinary prose is not a licence header", run(), 0, /ok/);
  write("src/slider.js", `// ${notice("2026 Demo Studio Works")}`);
  expect("a holder that contains the owner name is still foreign", run(), 1, /src\/slider\.js:1: a copyright or licence notice/);
  const licenceId = "SPDX-" + "License-Identifier: MIT", licenceTag = "@lic" + "ense MIT";
  const licensed = "Licensed " + "under the MIT licence", reserved = "All rights " + "reserved";
  register(hero);
  for (const header of ["© 2026 Other Studio", "(c) 2026 Other Studio", licenceId, licenceTag, licensed, reserved]) {
    write("src/slider.js", `/* ${header} */\n`);
    expect(`a header starting with ${header.split(" ")[0]} is caught`, run(), 1, /src\/slider\.js:1: a copyright or licence notice/);
  }
  for (const [file, content] of [
    ["src/slider.js", `// SPDX-FileCopyrightText: 2020 Other Studio\n`],
    ["src/slider.js", "// Licensed to the Example Foundation under its contributor agreement.\n"],
    ["src/slider.js", `const slider = 1; // vendor banner, ${notice("2020 Other Studio")}`],
    ["src/slider.js", "/*! bundled; © 2020 Other Studio */\n"],
    ["src/slider.js", "/* info\n  helpers; (c) 2020 Other Studio\n*/\n"],
    ["src/slider.js", `const banner = "/* ${notice('2020 Other Studio */";')}`],
    ["src/slider.js", `-- ${notice("2020 Other Studio")}`],
    ["src/slider.js", `/** ${licenceId}\n * ${notice("2020 Other Studio")} */\n`],
    ["src/slider.js", `// ${licenceTag}; © 2020 Demo Studio; © 2020 Other Studio\n`],
    ["src/slider.js", `// ${notice("2020 'Other Studio'")}`],
    ["src/slider.jsx", "export const Footer = () => <footer>© 2026 Other Studio</footer>;\n"],
    ...["2020-present", "2020–26", "2019, 2021-now"].map((years) => ["src/slider.js", `// ${notice(`(c) ${years} Other Studio`)}`]),
    ["src/lib.php", `<?php\n# ${licensed}\n`],
    ["src/home.blade.php", `{{-- ${licensed} --}}\n`],
    ["src/gpl.js", "// SPDX-" + "License-Identifier: GPL-3.0-only\n"],
    ["src/tag.js", "/** @lic" + "ense Lodash <https://example.org/> */\n"],
    ["third_party/foo/LICENSE.txt", `MIT License\n\n${notice("(c) 2020 Example Corp")}`],
    ["third_party/foo/LICENSE", `MIT License\n\n${notice("(c) 2020 Example Corp")}`],
    ["src/far.js", `// ${notice("2026 Demo Studio")}${"let a;\n".repeat(20)}// ${licensed}\n`],
    ["src/dash.js", `// ${notice("2020 - Other Studio")}`],
    ["src/card.tsx", `<p>Don't</p> {/* ${notice("2020 Other Studio */}")}`],
    ["public/vendor/lib/app.js", `/* ${notice("2020 Other Studio */")}`],
  ]) {
    register(hero, ownerLine);
    write(file, content);
    expect(`foreign holder or licence in ${content.trim().replaceAll("\n", " ")}`, run(), 1, /a copyright or licence notice/);
    fs.rmSync(path.join(repo, file));
  }
  for (const [file, content] of [
    ["src/slider.js", `// ${licenceId}\n/* ${licenceTag} */\n`],
    ["src/slider.js", `const label = "// ${licensed}";\n`],
    ["src/slider.jsx", `<div>\n${reserved}\n</div>\n`],
    ["src/slider.jsx", "export const Footer = () => <footer>© 2026 Demo Studio</footer>;\n"],
    ["src/slider.jsx", `<footer>© 2026 Demo Studio — ${reserved}.</footer>\n`],
    ["src/slider.js", `// ${notice("2020-present Demo Studio (MIT)")}`],
    ["src/slider.js", `// ${notice("2026 Demo Studio")}// ${licensed}\n// ${reserved}\n`],
    ["src/site.ts", 'export const site = {\n  copyright: "2026 Demo Studio",\n};\n'],
    ["src/en.json", `{\n  "copyright": "${notice("2026 Demo Studio").trim()}",\n  "short": "© {year} Demo Studio"\n}\n`],
    ["src/de.json", '{\n  "copyright": "Urheberrecht",\n  "copyright_note": "Copyright notice"\n}\n'],
    ["src/en.yaml", 'copyright: "2026 Demo Studio"\n'],
    ["README.md", `# ${licensed}\n* ${reserved}\n`],
    ["packages/ui/LICENSE", `MIT License\n\n${notice("(c) 2026 Demo Studio")}\nCOPY${"RIGHT"} HOLDERS BE LIABLE FOR ANY CLAIM\n`],
    ["public/third-party-notices.txt", notice("(c) 2020 Example Corp")],
    ["src/see.tsx", `<p>See https://example.com — ${reserved.toLowerCase()}.</p>\n<p>public/* and docs/*</p>\n<p>${reserved}.</p>\n`],
    ["src/theme.css", `.f { background: url(https://cdn.example.com/bg.png); content: "${reserved}"; }\n`],
    ["src/slider.jsx", "export const Footer = () => <footer>\n© {new Date().getFullYear()} Demo Studio\n</footer>;\n"],
    ...["md", "mdx", "txt", "html"].map((ext) => [`src/prose.${ext}`, `${licensed}.\n${reserved}.\n`]),
  ]) {
    write(file, content);
    expect(`own header or prose in ${file}: ${content.split("\n")[0]}`, run(), 0, /ok/);
    fs.rmSync(path.join(repo, file));
  }
  write("src/slider.js", `// ${notice("2026 Demo Studio")}`);
  write("src/text.js", 'export const hint = "Works like Shop-Rival";\n');
  write("src/other.js", 'export const word = "shoprivalry";\n');
  const rival = (allowed) => register(row(FILES, "| `public/` | hero drawing | own work | own work | commit 1 |"), row(RIVALS, `| Shop Rival | baskets are kept | ${allowed} |`), (t) => `${t}\n<!-- owner: Demo Studio -->\n`);
  rival("");
  expect("the name of a rival, in whatever spelling, and not a word that contains it", run(), 1, /: 1 open\n +- src\/text\.js: names the rival "Shop Rival"/);
  for (const ext of ["mdx", "astro", "erb", "ejs", "twig", "toml"]) {
    const file = `src/sample.${ext}`;
    write(file, "Export for Shop Rival\n");
    expect(`rival names in .${ext} are checked`, run(), 1, new RegExp(`sample\\.${ext}: names the rival "Shop Rival"`));
    fs.rmSync(path.join(repo, file));
  }
  for (const spelling of ["Shop Rival", "Shop-Rival", "Shop_Rival", "ShopRival"]) write(`src/${spelling}.txt`, `Export for ${spelling}\n`);
  for (const spelling of ["Shop Rival", "Shop-Rival", "Shop_Rival"]) {
    register(hero, row(RIVALS, `| ${spelling} | baskets | src/text.js |`), ownerLine);
    expect(`the register spelling ${spelling} catches four variants`, run(), 1, /: 4 open/);
  }
  for (const spelling of ["Shop Rival", "Shop-Rival", "Shop_Rival", "ShopRival"]) fs.rmSync(path.join(repo, `src/${spelling}.txt`));
  rival("`src/text.js`");
  const cleared = fs.readFileSync(path.join(repo, "docs/OWNERSHIP.md"), "utf8").replaceAll("| open | | |", "| clear | docs/proof.md | 2026-01-02 |");
  const name = cleared.split("\n").find((line) => line.startsWith("| Name:"));
  write("docs/OWNERSHIP.md", cleared);
  expect("missing proof is not clearance", run("--launch"), 1, /not cleared before launch: Name/);
  write("docs/proof.md", "# Proof\n");
  for (const [field, from, to] of [
    ["Result", "| clear |", "| denied |"],
    ["Proof", "docs/proof.md", "https://example.com/proof extra words"],
    ["Proof", "docs/proof.md", "see docs/proof.md"],
    ["Date", "2026-01-02", "31 Dec 2026"],
  ]) {
    write("docs/OWNERSHIP.md", cleared.replace(name, name.replace(from, to)));
    expect(`launch names invalid ${field} (${to})`, run("--launch"), 1, new RegExp(`not cleared before launch: Name.*${field}`));
  }
  check("K: the register explains the accepted Result, Proof and Date", fact(/`clear`[^.!?\n]*repo(?:sitory)?-relative[^.!?\n]*HTTPS?[^.!?\n]*`YYYY-MM-DD`[^.!?\n]*local/i.test(blank), blank));
  for (const [label, invalid] of [
    ["duplicate topic", cleared.replace(name, `${name}\n${name}`)],
    ["missing topic", cleared.replace(name, "")],
    ["denied result", cleared.replace(name, name.replace("| clear |", "| denied |"))],
    ["impossible date", cleared.replace(name, name.replace("2026-01-02", "2026-02-30"))],
    ["future date", cleared.replace(name, name.replace("2026-01-02", "2999-01-02"))],
    ["proof outside the repository", cleared.replace(name, name.replace("docs/proof.md", path.join(KIT, "README.md")))],
  ]) {
    write("docs/OWNERSHIP.md", invalid);
    expect(`a ${label} is not clearance`, run("--launch"), 1, /not cleared before launch: Name/);
  }
  write("docs/OWNERSHIP.md", cleared.replace(name, name.replace("docs/proof.md", "https://example.com/proof")));
  expect("everything cleared with a file or web proof is ready for the launch", run("--launch"), 0, /check-ownership: ok \(1 works, 1 packages\)/);
  write("docs/OWNERSHIP.md", cleared.replaceAll("2026-01-02", "2026-12-31"));
  const cairoClock = `process.env.TZ = 'Africa/Cairo'; globalThis.Date = class extends Date {
    constructor(...args) { super(...(args.length ? args : ['2026-12-30T23:00:00Z'])); }
  };`;
  expect("launch accepts December 31 at 1 a.m. in Cairo", node(repo, "--import", `data:text/javascript,${encodeURIComponent(cairoClock)}`, "scripts/check-ownership.mjs", "--launch"), 0, /ok/);
  const launchRegister = (proof) => register(
    row(FILES, `| \`public/\` | hero drawing | own work | own work | ${proof} |`),
    row(RIVALS, "| Shop Rival | baskets | src/text.js |"),
    ownerLine,
    (t) => t.replaceAll("| open | | |", "| clear | docs/proof.md | 2026-01-02 |"),
  );
  launchRegister("public/missing.png");
  expect("without --launch a works proof written as a path is not checked", run(), 0, /ok/);
  expect("with --launch a works proof written as a path must exist", run("--launch"), 1, /public\/: its proof public\/missing\.png is not an existing file/);
  launchRegister("docs/proof.md");
  expect("with --launch an existing works proof file passes", run("--launch"), 0, /ok/);
  register((t) => t.replace("## Rivals we studied", "## Rivals"));
  expect("a register that lost a part is not called clean", run(), 2, /has lost its part "Rivals we studied"/);
}

// M: the payment gate against tracked files in small product-shaped repositories.
function paymentScenarios(repo) {
  const template = path.join(KIT, "templates", "implementation", "scripts", "check-payments.mjs");
  const write = (f, s) => {
    fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true });
    fs.writeFileSync(path.join(repo, f), s);
  };
  const gate = (...args) => node(repo, "scripts/check-payments.mjs", ...args);
  fs.mkdirSync(path.join(repo, "scripts"), { recursive: true });
  fs.writeFileSync(path.join(repo, "scripts/check-payments.mjs"), fs.readFileSync(template));
  check("M: payment gate self-test", gate("--self-test"));
  fixtureGit(repo, "init", "-q");
  write("README.md", "A product may mention payment without taking money.\n");
  fixtureGit(repo, "add", "-A");
  let result = gate();
  check("M: no payment evidence is clean", fact(result.status === 0 && /no payment code here/.test(result.stdout), result.stdout + result.stderr));

  write("package.json", JSON.stringify({ name: "demo", dependencies: { "@stripe/stripe-js": "^1.0.0" } }));
  write("src/checkout.js", "export const endpoint = 'https://api.stripe.com/v1/charges';\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: real-looking Node frontend is recognized and exempt from server proofs", fact(result.status === 0 && /frontend-only evidence/.test(result.stdout) && /ok \(1 files, 0 proofs, 0 not needed\)/.test(result.stdout), result.stdout + result.stderr));
  write("src/webhook.js", "// PUBLIC_URL also configures redirects.\nconst secret = process.env.STRIPE_SECRET;\nexport const handle = (raw, sig) => constructEvent(raw, sig, secret);\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: an unrelated public variable does not hide independent webhook evidence", fact(result.status === 1 && /missing proof price-tampered/.test(result.stderr), result.stdout + result.stderr));
  fs.rmSync(path.join(repo, "src/webhook.js"));
  fixtureGit(repo, "add", "-A");
  for (const [manifest, requirement, file, code] of [
    ["requirements.txt", "stripe==10.0.0\n", "app/payments.py", "import os\nimport stripe\nstripe.api_key = os.environ[\"STRIPE_SECRET_KEY\"]\n"],
    ["Gemfile", "gem 'stripe', '~> 13'\n", "app/payments.rb", "Stripe.api_key = ENV[\"STRIPE_SECRET_KEY\"]\n"],
  ]) {
    write(manifest, requirement);
    write(file, code);
    fixtureGit(repo, "add", "-A");
    result = gate();
    check(`M: ${manifest} payment dependency requires server proofs`, fact(result.status === 1 && !/no payment code here/.test(result.stdout) && /missing proof price-tampered/.test(result.stderr), result.stdout + result.stderr));
    fs.rmSync(path.join(repo, manifest));
    fs.rmSync(path.join(repo, file));
    fixtureGit(repo, "add", "-A");
  }
  for (const [rule, bad, good] of [
    ["provider-secret", `const key = '${"sk_" + "live_"}a9K3m7Q2v8N4x6B1';`, "const key = 'pk_test_xxx';"],
    ["wildcard-cors", "origin: '*';", "origin: 'https://shop.example';"],
    ["reserialized-webhook", "verify(JSON.stringify(req.body), signature);", "verify(rawBody, signature);"],
    ["non-constant-time-signature", "signature === expected;", "timingSafeEqual(signature, header);"],
    ["floating-money", "const price = parseFloat(req.body.price);", "const price = req.body.price;"],
    ["raw-card-data", "request.card_number;", "request.card_last4;"],
    ["disabled-signature-tolerance", "verify(event, { tolerance: 0 });", "verify(event, { tolerance: 300 });"],
  ]) {
    write("src/payment.js", bad);
    fixtureGit(repo, "add", "-A");
    result = gate();
    check(`M: ${rule} catches bad sample`, fact(result.status === 1 && result.stderr.includes(`: ${rule}:`), result.stdout + result.stderr));
    write("src/payment.js", good);
    fixtureGit(repo, "add", "-A");
    result = gate();
    check(`M: ${rule} accepts good sample`, fact(result.status === 0, result.stdout + result.stderr));
  }
  write("src/payment.js", "origin: '*'; // payment-check: allow wildcard-cors because local signed callback requires it\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: exception with a reason passes", fact(result.status === 0, result.stdout + result.stderr));
  write("src/payment.js", "origin: '*'; // payment-check: allow wildcard-cors because temporary\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: exception without three words does not pass", fact(result.status === 1 && /wildcard-cors/.test(result.stderr), result.stdout + result.stderr));

  write("src/payment.js", "export {};\n");
  write("composer.json", JSON.stringify({ require: { "stripe/stripe-php": "^1" } }));
  write("app/Http/Controllers/CheckoutController.php", "<?php\n$client = new StripeClient(env('STRIPE_SECRET'));\n$client->request('https://api.stripe.com/v1/charges');\n");
  write("routes/web.php", "Route::post('/hooks/stripe', [WebhookController::class, 'receive']);\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: Laravel server requires every proof", fact(result.status === 1 && PROOFS_FOR_SEED.every((id) => result.stderr.includes(`missing proof ${id}`)), result.stdout + result.stderr));
  const testSource = (id, body = "it('holds', () => expect(true)->toBeTrue());") => `// payment-proof: ${id}\n${body}\n`;
  const proofTests = PROOFS_FOR_SEED.map((id) => testSource(id)).join("\n");
  write("tests/Feature/PaymentProofTest.php", proofTests);
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: all active proofs are counted", fact(result.status === 0 && /13 proofs, 0 not needed/.test(result.stdout), result.stdout + result.stderr));
  write("tests/webhook.test.js", "export const negative = () => expect(() => verify(event, { tolerance: 0 })).toThrow();\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: a negative configuration test in a test file does not fail the gate", fact(result.status === 0 && /13 proofs, 0 not needed/.test(result.stdout), result.stdout + result.stderr));
  fs.rmSync(path.join(repo, "tests/webhook.test.js"));
  write("tests/Feature/PaymentProofTest.php", `/*\n${proofTests}*/\n`);
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: proofs whose tests are commented out are not counted", fact(result.status === 1 && !/13 proofs/.test(result.stdout) && /not attached to an active test/.test(result.stderr), result.stdout + result.stderr));
  write("tests/Feature/PaymentProofTest.php", "");
  write("tests/PaymentProofs.test.js", `describe.skip('payments', () => {\n${proofTests}});\n`);
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: proofs inside a skipped enclosing suite are not counted", fact(result.status === 1 && !/13 proofs/.test(result.stdout) && /not attached to an active test/.test(result.stderr), result.stdout + result.stderr));
  fs.rmSync(path.join(repo, "tests/PaymentProofs.test.js"));
  write("tests/Feature/PaymentProofTest.php", testSource("event-twice", "it.skip('holds', () => {});"));
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: skipped proof test is rejected", fact(result.status === 1 && /not attached to an active test/.test(result.stderr), result.stdout + result.stderr));
  write("tests/Feature/PaymentProofTest.php", testSource("made-up", "it('holds', () => {});"));
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: unknown proof id is rejected with known ids", fact(result.status === 1 && /unknown payment-proof id made-up/.test(result.stderr) && /wrong-mode-key/.test(result.stderr), result.stdout + result.stderr));
  write("tests/Feature/PaymentProofTest.php", "");
  write("docs/PAYMENTS.md", PROOFS_FOR_SEED.map((id) => `payment-proof-not-needed: ${id} because provider covers this case`).join("\n"));
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: documented not-needed proofs pass", fact(result.status === 0 && /0 proofs, 13 not needed/.test(result.stdout), result.stdout + result.stderr));
  write("docs/PAYMENTS.md", "payment-proof-not-needed: bogus because this is not applicable\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: unknown not-needed id is rejected", fact(result.status === 1 && /unknown payment-proof-not-needed id bogus/.test(result.stderr), result.stdout + result.stderr));

  write("docs/PAYMENTS.md", PROOFS_FOR_SEED.map((id) => `payment-proof-not-needed: ${id} because provider covers this case`).join("\n"));
  fixtureGit(repo, "add", "-A");
  const swallowedHandler = "export function handle(req, res) {\n  try {\n    charge(req);\n  } catch (error) {\n    console.error(error);\n    res.status(200).json({ received: true });\n  }\n}\n";
  write("src/webhook.js", swallowedHandler);
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: a swallowed error in a webhook is refused with the line of its catch", fact(result.status === 1 && result.stderr.includes("src/webhook.js:4: swallowed-error:"), result.stdout + result.stderr));
  write("src/webhook.js", swallowedHandler.replace("    console.error(error);", "    console.error('Payment SDK may throw on decline');"));
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: words in a log message are not error propagation", fact(result.status === 1 && result.stderr.includes("src/webhook.js:4: swallowed-error:"), result.stdout + result.stderr));
  fs.rmSync(path.join(repo, "src/webhook.js"));
  fixtureGit(repo, "add", "-A");

  write("tests/webhook.test.js", swallowedHandler);
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: a swallowed error in a test file is left alone", fact(result.status === 0, result.stdout + result.stderr));
  fs.rmSync(path.join(repo, "tests/webhook.test.js"));
  fixtureGit(repo, "add", "-A");

  write("src/webhook.js", swallowedHandler.replace("    console.error(error);", "    // payment-check: allow swallowed-error because duplicate events are harmless\n    console.error(error);"));
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: a swallowed error with an exception comment passes", fact(result.status === 0, result.stdout + result.stderr));
  write("src/webhook.js", "export function handle(req, res) {\n  try {\n    charge(req);\n  } catch (error) {\n    throw error;\n  }\n}\n");
  fixtureGit(repo, "add", "-A");
  result = gate();
  check("M: a catch that rethrows passes", fact(result.status === 0, result.stdout + result.stderr));
  fs.rmSync(path.join(repo, "src/webhook.js"));
  fixtureGit(repo, "add", "-A");
}
const PROOFS_FOR_SEED = ["price-tampered", "currency-tampered", "same-key-at-once", "same-key-other-body", "signature-missing-or-forged", "signature-too-old", "signature-over-parsed-body", "event-twice", "return-without-payment", "state-backwards", "wrong-mode-key", "handler-fails", "double-click-storm"];

// L: templates/scripts/check-current.mjs against a small product whose documents fall behind in one way at a time (SF-81).
function currentScenarios(repo) {
  const write = (f, s) => {
    fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true });
    fs.writeFileSync(path.join(repo, f), s);
  };
  const git = (...a) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...a], { cwd: repo, encoding: "utf8" });
  const commit = () => {
    git("add", "-A");
    git("commit", "-qm", "step");
    return git("rev-parse", "HEAD").stdout.trim();
  };
  const run = (base = "") => {
    process.env.CHANGE_BASE = base;
    return node(repo, "scripts/check-current.mjs");
  };
  const expect = (label, r, status, says) => check(`L: ${label}`, fact(r.status === status && says.test(r.stdout + r.stderr), `exit ${r.status}: ${r.stdout}${r.stderr}`));
  const guide = (...text) => write("docs/GUIDE.md", `# Guide\n\n${text.join("\n")}\n`);
  const log = (rows, entries) => write("docs/DECISIONS.md", `# Decisions\n\n| ID | Decision | Status |\n|----|----|----|\n${rows.join("\n")}\n\n${entries.join("\n\n")}\n`);
  fs.mkdirSync(repo, { recursive: true });
  git("init", "-q", "-b", "main");
  write("scripts/check-current.mjs", fs.readFileSync(path.join(KIT, "templates", "scripts", "check-current.mjs"), "utf8"));
  expect("nothing is claimed before the first commit", run(), 0, /nothing to compare/);
  write("src/price.js", "export const priceOf = (plan) => plan.monthlyCents;\n");
  write("src/old/tax.js", "export const tax = 1;\n// a file with enough of its own to be recognised when it moves\n");
  write("docs/PRICING.md", "# Pricing\n\nTen.\n");
  const one = ["### PD-01 Two providers", "- **Decision:** Two."].join("\n\n");
  guide("Prices come from `priceOf` in `src/price.js`, tax from `src/old/tax.js:1`, providers from PD-01. A plan `src/later.js` does not exist yet.");
  commit();
  log(["| PD-01 | Two providers | Accepted |"], [one]);
  expect("the first decision log still needs Changes", run(), 1, /PD-01 does not say which documents it changes/);
  const first = `${one}\n- **Changes:** none, because the guide already says it`;
  log(["| PD-01 | Two providers | Accepted |"], [first]);
  const start = commit();
  expect("documents that agree pass, and a file that never was is a plan", run(), 0, /ok \(2 documents\)/);

  const retiring = "### PD-02 Replace a provider\n- **Retires:** OldPay, daily digest\n- **Changes:** docs/GUIDE.md";
  log([], [first, retiring + "\n- **Status:** Proposed"]);
  guide("Pay with OldPay.");
  expect("a decision marked Proposed in its entry has not retired any words", run(), 0, /ok/);
  const proposed = "| PD-02 | Replace a provider | Proposed |";
  log([proposed], [first, retiring]);
  expect("a decision marked Proposed in the index has not retired any words", run(), 0, /ok/);
  commit();
  log([proposed.replace("Proposed", "Accepted")], [first, retiring]);
  write("docs/NOTES-2026-01-02.md", "Paid with OldPay.\n");
  guide("Pay with OldPay.", "OldPayments is another word.", "OldPay was removed.", "Before PD-02, we used OldPay.",
    "The switch replaced OldPay.", "Pay with OldPay. <!-- history -->", "| 2026-01-02 | Paid with OldPay |",
    "PD-02 requires OldPay.", "Your payment history is available. Pay with OldPay.");
  expect("a retired word needs its own history explanation", run(), 1,
    /: 3 place[^]*GUIDE\.md:3 still says "OldPay"[^]*GUIDE\.md:10 still says "OldPay"[^]*GUIDE\.md:11 still says "OldPay"/);
  log([], [first, retiring, "### PD-03 Restore a provider\n- **Brings back:** OldPay\n- **Changes:** docs/GUIDE.md"]);
  expect("a later decision can bring a word back", run(), 0, /ok/);
  log(["| PD-01 | Two providers | Accepted |"], [first]);
  fs.rmSync(path.join(repo, "docs/NOTES-2026-01-02.md"));

  write("docs/setup.md", "# Setup\n");
  write("setup.md", "# A different document\n");
  guide("[Setup](setup.md)");
  commit();
  fs.rmSync(path.join(repo, "docs/setup.md"));
  expect("a relative link to a pending deletion", run(), 1, /links to `docs\/setup\.md`/);
  commit();
  expect("a relative link to a committed deletion", run(), 1, /links to `docs\/setup\.md`/);
  fs.rmSync(path.join(repo, "setup.md"));
  guide("See `setup.md`.");
  expect("a bare filename beside the document", run(), 1, /names `docs\/setup\.md`/);
  guide("Prices come from `priceOf` in `src/price.js`, tax from `src/old/tax.js:1`, providers from PD-01.");

  git("mv", "src/old/tax.js", "src/tax.js");
  commit();
  expect("a file that moved, with its new place", run(), 1, /GUIDE\.md:3 names `src\/old\/tax\.js`[^\n]*became `src\/tax\.js`/);
  guide("Prices come from `priceOf` in `src/price.js`.", "The file `src/old/tax.js` was removed.", "The tax is in `src/tax.js`, not in `src/old/` any more. <!-- history -->");
  expect("a line that tells history is left alone", run(), 0, /ok/);
  write("src/price.js", "export const amountOf = (plan) => plan.monthlyCents;\n");
  expect("a function that the change renamed, before the commit", run(), 1, /names `priceOf`, which this change took out of the code/);
  commit();
  expect("a committed removal without origin or an explicit base", run(), 1, /names `priceOf`/);
  expect("and after it, seen from where the change started", run(start), 1, /names `priceOf`/);
  write("src/other.js", "export const priceOf = 1;\n");
  expect("a name that still lives elsewhere in the code", run(start), 0, /ok/);
  fs.rmSync(path.join(repo, "src/other.js"));
  guide("Prices come from `amountOf`, providers from PD-01.");
  commit();

  const two = (changes) => `### PD-02 One provider\n\n- **Decision:** One.${changes}`;
  const both = ["| PD-01 | Two providers | Superseded by PD-02 |", "| PD-02 | One provider | Accepted |"];
  log(both, [one, two("")]);
  expect("a decision that names no documents, and a document that leans on the old one", run(), 1, /GUIDE\.md:3 leans on PD-01, which PD-02 superseded[^]*PD-02 does not say which documents it changes/);
  log(both, [one, two("\n- **Changes:** `docs/GUIDE.md`, docs/PRICING.md, docs/NOWHERE.md")]);
  guide("Prices come from `amountOf`, the provider from PD-02 (before: PD-01).");
  expect("a document that the decision changes and nobody touched, and one that is not there", run(), 1, /: 2 place[^]*docs\/PRICING\.md is not changed yet[^]*NOWHERE\.md`, and there is no such file/);
  log(both, [one, two("\n- **Changes:** docs/GUIDE.md, docs/PRICING.md, `docs/setup guide.md`")]);
  write("docs/setup guide.md", "# Setup guide\n");
  write("docs/PRICING.md", "# Pricing\n\n<!-- true of: src/price.js; checked 2026-01-02 -->\nTwelve.\n\n<!-- check again by 2026-01-01: the fee -->\n");
  expect("a decision that reached its documents; old outside facts only warn", run(), 0, /ok[^]*warning: docs\/PRICING\.md: the fee should have been checked/);
  log(["| PD-01 | Two providers | Accepted; its fee superseded by PD-02 |", both[1]], [one, two("\n- **Changes:** none, because nobody described it")]);
  guide("Prices come from `amountOf`, the provider from PD-01.");
  expect("a decision that still holds in part, and a reason for changing nothing", run(), 0, /ok/);
  commit();

  write("src/price.js", "export const amountOf = (plan) => plan.yearlyCents;\n");
  commit();
  expect("a document that is older than what it describes", run(), 1, /docs\/PRICING\.md describes src\/price\.js, which changed after it/);
  fs.appendFileSync(path.join(repo, "docs/PRICING.md"), "\n");
  expect("a blank line does not renew the mark", run(), 1, /changed after it was checked/);
  commit();
  expect("committing a blank line does not renew the mark", run(), 1, /changed after it was checked/);
  for (const [label, mark] of [["missing", ""], ["impossible", "; checked 2026-02-30"]]) {
    write("docs/PRICING.md", `<!-- true of: src/price.js${mark} -->\n`);
    expect(`a ${label} checked day fails`, run(), 1, /without the day/);
  }
  write("docs/PRICING.md", "# Pricing\n\n<!-- true of: src/price.js; checked 2026-01-03 -->\nTwelve.\n");
  expect("read again and dated", run(), 0, /ok/);
  expect("a start that is not in this copy is not called clean", run("1".repeat(40)), 2, /is not in this checkout/);
  commit();
  const head = git("rev-parse", "HEAD").stdout.trim();
  fs.mkdirSync(path.join(repo, "external.md"));
  check("L: add a submodule entry", git("update-index", "--add", "--cacheinfo", `160000,${head},external.md`));
  guide("[Sources](../src/) and [external](../external.md).");
  expect("links to a folder and a checked-out submodule do not crash", run(), 0, /ok/);
  try {
    fs.symlinkSync(path.join(repo, "src"), path.join(repo, "docs/linked.md"), "dir");
    expect("a directory symlink is skipped", run(), 0, /ok/);
  } catch (error) {
    if (!["EPERM", "EACCES", "ENOSYS"].includes(error.code)) throw error;
    console.log("SKIP  L: this account cannot create a symlink");
  }
  const speed = `${repo}-speed`;
  fs.mkdirSync(path.join(speed, "scripts"), { recursive: true });
  fs.copyFileSync(path.join(repo, "scripts/check-current.mjs"), path.join(speed, "scripts/check-current.mjs"));
  fs.writeFileSync(path.join(speed, "README.md"), "Write `" + "@".repeat(200_000) + "`.\n");
  initialCommit(speed, "L long token");
  const fast = spawnSync(process.execPath, ["scripts/check-current.mjs"], { cwd: speed, encoding: "utf8", timeout: 2_000 });
  expect("200,000 @ characters finish within two seconds", fast, 0, /ok/);

  const outside = `${repo}-outside`;
  fs.mkdirSync(path.join(outside, "scripts"), { recursive: true });
  fs.copyFileSync(path.join(repo, "scripts/check-current.mjs"), path.join(outside, "scripts/check-current.mjs"));
  expect("outside a git repository", node(outside, "scripts/check-current.mjs"), 2, /not a git repository/);
  const shallow = `${repo}-shallow`;
  spawnSync("git", ["clone", "-q", "--depth", "1", pathToFileURL(repo).href, shallow]);
  expect("a copy with a part of the history is not called clean", node(shallow, "scripts/check-current.mjs"), 2, /only a part of the history/);
  commit();
  write("README.md", "# Root guide\n");
  write("requirements.md", "# Requirements\n");
  write("docs/café.md", "# Notes\n");
  write("src/café.js", "export const caféTotal = 1;\n");
  log([], [first]);
  const base = commit();
  const decision = (fields) => log([], [first, two(fields)]);
  for (const [label, input, says] of [
    ["parent-relative link is checked for changes", "[requirements](../requirements.md)", /requirements\.md is not changed yet/],
    ["bare parent path is checked for changes", "../README.md", /README\.md is not changed yet/],
    ["missing parent path is reported", "../nonexistent.md", /nonexistent\.md.*no such file/],
    ["escaping parent path is reported", "../../README.md", /README\.md.*no such file/],
    ["angle link with a space resolves", "[Setup](<docs/setup guide.md>)", /setup guide\.md is not changed yet/],
    ["link fragment does not hide an untouched file", "[Pricing](docs/PRICING.md#pricing)", /PRICING\.md is not changed yet/],
    ["unquoted Unicode path stays whole", "docs/café.md", /café\.md is not changed yet/],
  ]) {
    decision(`\n- **Changes:** ${input}`);
    expect(label, run(base), 1, says);
  }

  guide("PD-01 still applies.");
  const row = "| PD-01 | Two providers | Superseded by PD-02";
  const latest = two("\n- **Changes:** docs/GUIDE.md");
  write("docs/DECISIONS.md", `| ID | Decision | Status | Date |\n|---|---|---|---|\n${row} | 2026-01-01 |\n\n${one}\n\n${latest}\n`);
  expect("Status column before Date", run(base), 1, /PD-01, which PD-02 superseded/);
  log([row], [one, latest]);
  expect("index row without closing pipe", run(base), 1, /PD-01, which PD-02 superseded/);
  write("docs/DECISIONS.md", `${row} |\n\n${one}\n\n${latest}\n`);
  expect("index without a header", run(base), 1, /PD-01, which PD-02 superseded/);
  write("docs/DECISIONS.md", `${first}\n\n${latest}\n`);
  expect("log without index rows uses the entry", run(base), 0, /ok/);

  decision("\n#### Details\n- **Changes:** docs/GUIDE.md");
  expect("Changes below an entry subheading", run(base), 0, /ok/);
  decision("\n#### Details\n- **Status:** Proposed\n- **Retires:** OldPay");
  guide("Pay with OldPay.");
  expect("Proposed below an entry subheading", run(base), 0, /ok/);

  const starter = `# Decisions\n\n${one}\n`;
  write("software-factory-all-in-one/templates/docs/DECISIONS.md", starter);
  write("docs/DECISIONS.md", starter.replaceAll("\n", "\r\n"));
  expect("starter decisions with mixed line endings on first push", run("0".repeat(40)), 0, /ok/);
  log([], [first]);
  commit();
  write("src/later.js", "export const later = 1;\n");
  commit();
  expect("an old decision that a first push brings along", run("0".repeat(40)), 0, /ok/);
  write("docs/OLD.md", "# Old\n");
  const beforeRemoval = commit();
  fs.rmSync(path.join(repo, "docs/OLD.md"));
  decision("\n- **Changes:** docs/GUIDE.md, docs/OLD.md");
  guide("The old guide is gone.");
  expect("a decision that removes a document", run(beforeRemoval), 0, /ok/);
  commit();
  expect("a decision that removes a document in a first push", run("0".repeat(40)), 0, /ok/);
  decision("\n- **Changes:** docs/GUIDE.md, docs/NEVER.md");
  expect("a document that never existed", run(beforeRemoval), 1, /NEVER\.md`, and there is no such file/);
  log([], [first]);
  guide("See `src/café.js` and `caféTotal`.");
  fs.rmSync(path.join(repo, "src/café.js"));
  expect("deleted Unicode path and identifier stay whole", run(base), 1, /names `src\/café\.js`[^]*names `caféTotal`/);

  const symbols = Array.from({ length: 60 }, (_, i) => `priceFor${i}`);
  write("src/unused.js", symbols.map((s) => `const ${s} = 1;`).join("\n"));
  guide(symbols.map((s) => "`" + s + "`").join(" "));
  write("src/copy.js", symbols.slice(1).map((s) => `const ${s} = 2;`).join("\n"));
  const beforeBatch = commit();
  fs.rmSync(path.join(repo, "src/unused.js"));
  process.env.CHANGE_BASE = beforeBatch;
  const preload = "import cp from 'node:child_process'; import {syncBuiltinESMExports} from 'node:module'; let count = 0; const spawn = cp.spawnSync; cp.spawnSync = (...a) => { if(a[1]?.includes('grep')) count++; return spawn(...a); }; syncBuiltinESMExports(); process.on('exit', () => console.log('grep calls: ' + count));";
  const batch = node(repo, "--import", "data:text/javascript," + encodeURIComponent(preload), "scripts/check-current.mjs");
  expect("sixty removed names share a Git search", batch, 1, /grep calls: [12]\b[^]*: 1 place[^]*names `priceFor0`/);

  guide("```example```", "[Setup](setup.md)");
  expect("inline triple backticks leave the next link visible", run(), 1, /links to `docs\/setup\.md`/);
  guide("First note.");
  const mark = (file, day = "2026-01-03") => `<!-- True of: src/${file}.js; checked ${day} -->`;
  write("src/sum.js", "const total = 1;\n");
  write("src/fee.js", "const fee = 1;\n");
  write("CAPITAL.md", mark("sum") + "\n");
  write("RENAME.md", mark("sum").replace("True", "true") + "\n");
  write("MULTI.md", mark("sum").toLowerCase() + "\n" + mark("fee").toLowerCase() + "\n");
  commit();
  write("src/sum.js", "const total = 2;\n");
  write("src/fee.js", "const fee = 2;\n");
  commit();
  expect("capitalized review mark still goes stale", run(), 1, /CAPITAL\.md describes src\/sum\.js/);
  git("mv", "RENAME.md", "MOVED.md");
  commit();
  expect("renaming a document preserves its review date", run(), 1, /MOVED\.md describes src\/sum\.js/);
  write("MULTI.md", mark("sum", "2026-01-04").toLowerCase() + "\n" + mark("fee").toLowerCase() + "\n");
  expect("renewing one mark leaves the other stale", run(), 1, /MULTI\.md describes src\/fee\.js/);
  commit();
  expect("committing one renewal leaves the other stale", run(), 1, /MULTI\.md describes src\/fee\.js/);
  fs.appendFileSync(path.join(repo, "MULTI.md"), "```md\n" + mark("fee", "2026-01-04").toLowerCase() + "\n```\n");
  expect("a fenced example cannot renew a mark", run(), 1, /MULTI\.md describes src\/fee\.js/);
  commit();
  expect("a committed fenced example cannot renew a mark", run(), 1, /MULTI\.md describes src\/fee\.js/);
  fs.rmSync(path.join(repo, "src/sum.js"));
  write("CAPITAL.md", mark("sum", "2026-01-04") + "\n");
  expect("renewal cannot hide an unstaged watched deletion", run(), 1, /CAPITAL\.md says that it is true of `src\/sum\.js`, and nothing is there/);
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
  const keyed = structuredClone(example);
  Object.assign(keyed.folders[1].requests[0], { headers: { "X-Api-Key": "@secret", "X-Hub-Signature-256": "fictional" }, query: { access_token: "@secret", ACCESS_TOKEN: "@secret", x_api_key: "@secret", page_token: "abc", max_tokens: 5, token_type_hint: "refresh" } });
  const asked = gate(keyed);
  const inClients = ["apidog/local.env", "postman/local.postman_environment.json", "postman/api.postman_collection.json", "insomnia/api.insomnia.json"].map((file) => fs.readFileSync(path.join(clients, file), "utf8"));
  check("H: \"@secret\" becomes an empty variable in every client", fact(asked.status === 0 && /^secret_x_api_key=$/m.test(inClients[0]) && /^secret_x_api_key_2=$/m.test(inClients[0]) && /^secret_access_token_2=$/m.test(inClients[0]) && /"key": "secret_access_token",\s+"value": "",\s+"type": "secret"/.test(inClients[1]) && inClients[2].includes('"value": "{{secret_x_api_key}}"') && inClients[2].includes("access_token={{secret_access_token}}") && inClients[3].includes('"value": "{{ _.secret_x_api_key }}"') && !inClients.join().includes("@secret"), asked.stdout + asked.stderr));
  gate(example);
  for (const [made, template] of [["openapi/openapi.json", "openapi/openapi.template.json"], ["postman/api.postman_collection.json", "postman/collection.template.json"], ["postman/local.postman_environment.json", "postman/environment.template.json"], ["insomnia/api.insomnia.json", "insomnia/collection.template.json"], ["apidog/local.env", "apidog/environment.template.env"]]) {
    const same = lf(fs.readFileSync(path.join(clients, made), "utf8")) === lf(fs.readFileSync(path.join(shipped, template), "utf8"));
    check(`H: ${template} is what the generator makes of the example inventory`, fact(same, "run generate-api-clients.mjs on inventory.example.json and copy the file over the template"));
  }
  for (const [responses, codes] of [[{ "2XX": "Paid", 404: "Unknown order" }, undefined], [{ 103: "Early hints", 201: "Paid", 404: "Unknown order" }, "201,103,404"]]) {
    const changed = structuredClone(example);
    changed.folders[1].requests[1].responses = responses;
    gate(changed);
    const saved = JSON.parse(fs.readFileSync(path.join(clients, "postman/api.postman_collection.json"), "utf8")).item[1].item[1].response?.map((answer) => answer.code).join();
    check(`H: a client expects a success first, or nothing: ${Object.keys(responses)}`, fact(saved === codes, String(saved)));
  }
  gate(example);
  const variables = (file, pick) => Object.keys(pick(JSON.parse(fs.readFileSync(path.join(shipped, file), "utf8")))).join();
  const paying = JSON.parse(fs.readFileSync(path.join(shipped, "postman/collection.template.json"), "utf8")).item[1].item[1];
  check("H: a request brings the statuses of its answers, so Apidog expects 201 where the contract says 201", fact(paying.response?.map((answer) => answer.code).join() === "201,409", JSON.stringify(paying.response?.map((answer) => answer.code))));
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
    ["finds the token of a person on a public request", /postman: Log in: \{\{ jwt \}\}, the token of a person, on a request without a sign-in/, edit(postman, (doc) => { doc.item[1].auth = { type: "bearer", bearer: [{ key: "token", value: "{{jwt}}", type: "string" }] }; login(doc).request.header.push({ key: "X-Test", value: "{{ jwt }}" }); })],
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
    ["finds a secret in a header of the inventory", /Secrets in docs\/api-clients\/inventory\.json[^]*- GET \/api\/v1\/orders: X-Api-Key\n/, edit(path.join(clients, "inventory.json"), (doc) => { doc.folders[1].requests[0].headers = { "X-Api-Key": "Key fictional" }; })],
    ["finds a secret in a query of the inventory", /- GET \/api\/v1\/orders: access_token\n/, edit(path.join(clients, "inventory.json"), (doc) => { Object.assign(doc.folders[1].requests[0].query, { access_token: "fictional" }); })],
    ["asks who calls a webhook", /do not say who calls it[^]*POST \/webhooks\/payments/, edit(path.join(clients, "inventory.json"), (doc) => { delete doc.folders[2].requests[0].webhook; })],
    ["lets no environment lean on another", /postman \(staging/, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "" }] }))],
    ["finds an environment that sends a sign-in unencrypted", /unencrypted[^]*postman \(staging\.postman_environment\.json\): http:\/\/stage\.example\.org/, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "http://stage.example.org" }] }))],
  ]) {
    const run = gate(example, touch);
    check(`H: check-api-clients ${says}`, fact(run.status === 1 && wants.test(run.stderr) && !(says.includes("a secret in") && run.stderr.includes("fictional")), run.stdout + run.stderr));
  }
  fs.rmSync(path.join(clients, "openapi", "v0"), { recursive: true });
  check("H: an environment of your own may stay", gate(example, () => write("docs/api-clients/postman/staging.postman_environment.json", JSON.stringify({ name: "staging", values: [{ key: "baseUrl", value: "https://stage.example.org" }] }))));
  fs.rmSync(path.join(clients, "postman", "staging.postman_environment.json"));
  // Files of variables that a team adds by hand are committed as well, so no secret may stand in them, wherever they lie.
  const own = (values) => JSON.stringify({ name: "own", values: [{ key: "baseUrl", value: "https://stage.example.org" }, ...values] });
  const inInsomniaExport = (data) => JSON.stringify({ _type: "export", resources: [{ _id: "own", _type: "environment", name: "own", data: { baseUrl: "https://stage.example.org", ...data } }] });
  for (const [file, secret, text] of [
    ["postman/own.json", "token", own([{ key: "token", value: "12|fictional" }])],
    ["postman/team/own.json", "apiKey", own([{ key: "apiKey", value: "fictional" }])],
    ["postman/own.json", "pin", own([{ key: "pin", value: "0000", type: "secret" }])],
    ["insomnia/own.json", "login.password", inInsomniaExport({ login: { password: "fictional" } })],
    ["postman/own.json", "smtp_pass", own([{ key: "smtp_pass", value: "fictional" }])],
    ["insomnia/own.json", "smtpPass", inInsomniaExport({ smtpPass: "fictional" })],
    ["apidog/own.env", "dbpass", "baseUrl=https://stage.example.org\ndbpass=fictional\n"],
    ["postman/own.json", "basicAuth", own([{ key: "basicAuth", value: "admin:fictional" }])],
    ["apidog/own.env", "customer.jwt", "baseUrl=https://stage.example.org\r\nexport customer.jwt='fictional'\r\n"],
  ]) {
    const run = gate(example, () => write(`docs/api-clients/${file}`, text));
    check(`H: check-api-clients finds the secret ${secret} in ${file} and does not repeat it`, fact(run.status === 1 && run.stderr.includes(`${file}: ${secret}\n`) && !/fictional|0000/.test(run.stderr), run.stdout + run.stderr));
    fs.rmSync(path.join(clients, file));
  }
  check("H: check-api-clients takes an environment whose secrets are empty", gate(example, () => {
    write("docs/api-clients/postman/own.json", own([{ key: "token", value: "", type: "secret" }, { key: "password", value: "{{vaultPassword}}" }, { key: "orderId", value: "42" }, { key: "boardingPassId", value: "7" }, { key: "compass", value: "north" }]));
    write("docs/api-clients/apidog/own.env", 'token=""\npassword= # yours\n# secret=none\n');
  }));
  for (const [host, wants] of [["stage.example.org", 1], ["192.168.1.20", 0]]) {
    const run = gate(example, () => write("docs/api-clients/apidog/own.env", `baseUrl=http://${host}\ntoken=\n`));
    check(`H: check-api-clients ${wants ? "refuses" : "takes"} http://${host} in an environment of Apidog`, fact(run.status === wants && run.stderr.includes("unencrypted") === Boolean(wants), run.stdout + run.stderr));
  }
  for (const file of ["postman/own.json", "apidog/own.env"]) fs.rmSync(path.join(clients, file));
  for (const host of ["192.168.1.20:8000", "[::1]:8000", "[fd12:3456::1]", "[fe80::1]"]) check(`H: check-api-clients takes http://${host}`, gate(example, () => write("docs/api-clients/postman/own.json", own([]).replace("https://stage.example.org", `http://${host}`))));
  for (const host of ["[2001:db8::1]", "[fc::1]", "8.8.8.8"]) {
    const run = gate(example, () => write("docs/api-clients/postman/own.json", own([]).replace("https://stage.example.org", `http://${host}`)));
    check(`H: check-api-clients refuses http://${host}`, fact(run.status === 1 && run.stderr.includes(`(own.json): http://${host}`), run.stdout + run.stderr));
  }
  fs.rmSync(path.join(clients, "postman", "own.json"));
  // A client would send these somewhere else than they say.
  for (const bad of ["/api/%2e%2e/admin", "/api/.%2E/admin", "/api\\admin", "/api/100%", "/api//admin", "/api/../admin", "/api/v1/:orders", "/api/{id}/:item-id"]) {
    const astray = structuredClone(example);
    astray.folders[0].requests.push({ name: "Astray", method: "GET", path: bad });
    const refused = gate(astray);
    check(`H: the generator refuses the path ${bad}`, fact(refused.status === 1 && (bad.includes("/:") ? /write a path parameter as \{(?:orders|item-id)\}/ : /would go somewhere else/).test(refused.stderr), refused.stdout + refused.stderr));
    const seen = node(repo, "scripts/check-api-clients.mjs");
    check(`H: check-api-clients refuses the path ${bad}`, fact(seen.status === 1 && /a client changes before it sends them/.test(seen.stderr), seen.stdout + seen.stderr));
  }
  check("H: a path keeps its other signs", gate({ ...example, folders: [...example.folders, { name: "Signs", requests: [{ name: "Signs", method: "GET", path: "/caf%C3%A9/a%2Fb/né/x|y/orders:cancel/{id}.pdf" }] }] }));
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
    ["a variable that another one puts together", /a variable inside the name of another/, { method: "GET", path: "/try/{tryId}", query: { key: "{{to{{tryId}}ken}}" } }, { auth: "bearer" }],
    ["a number between two steps", /body breaks multipleOf 0\.05/, { body: 1.12, schema: { multipleOf: 0.05 } }],
    ["a form field with zeros in front for a number", /form\.code is of type string/, { form: { code: "007" }, schema: { properties: { code: { type: "integer" } } } }],
    ["a form with both of two choices", /form fits more than one choice of oneOf/, { form: { email: "a@example.com", phone: "1" }, schema: { oneOf: [{ required: ["email"] }, { required: ["phone"] }] } }],
    ["a part of allOf", /body has no "id"/, { body: {}, schema: { allOf: [{ type: "object" }, order] } }],
    ["a field of a form", /form\.id is of type string/, { form: { id: "one" }, schema: order }],
    ["a pattern that is none", /schema\.pattern is a regular expression/, { body: "a", schema: { type: "string", pattern: "(" } }],
    ["a reference to nothing", /schema has the word "\$ref", which is not compared: write out/, { body: {}, schema: { $ref: "#/components/schemas/Order" } }],
    ["a reference deep inside a schema", /schema\.properties\.a\.anyOf\.1 has the word "\$ref"/, { body: {}, schema: { properties: { a: { anyOf: [{ type: "null" }, { $ref: "order.json" }] } } } }],
    ["a misspelt word in a schema", /schema\.properties\.a has the word "requried", which is not compared: the words are type, /, { body: {}, schema: { properties: { a: { requried: ["b"] } } } }],
    ["the word of an older OpenAPI", /"nullable", which is not compared: OpenAPI 3\.1 says it with/, { body: null, schema: { type: "string", nullable: true } }],
    ["a type that there is not", /schema\.properties\.a\.type is a type of JSON Schema/, { body: {}, schema: { properties: { a: { type: "strng" } } } }],
    ["a limit written as a text", /schema\.minimum is a number, not "1"/, { body: 1, schema: { minimum: "1" } }],
    ["a missing partner without a name", /body has "card" without ""/, { body: { card: 1 }, schema: { dependentRequired: { card: [""] } } }],
    ["two choices beside a field called format", /body fits more than one choice of oneOf/, { body: { format: "a4" }, schema: { oneOf: [{ properties: { format: { type: "string" } } }, { required: ["format"] }] } }],
    ["a variable for a number", /body\.id is of type string/, { path: "/try/{tryId}", body: { id: "{{tryId}}" }, schema: { properties: { id: { type: "integer" } } } }],
    ["a text that only looks like a variable", /body\.id breaks pattern/, { body: { id: "{{nobody}}" }, schema: { properties: { id: { pattern: "^[a-z]+$" } } } }],
    ["a file where the schema has a number", /form\.photo is of type string/, { form: { photo: "@file" }, schema: { properties: { photo: { type: "integer" } } } }],
    ["a reference inside the schema of a text", /schema\.contentSchema has the word "\$ref"/, { body: "{}", schema: { contentMediaType: "application/json", contentSchema: { $ref: "#/components/schemas/X" } } }],
    ["a note of the wrong kind", /schema\.title is a text, not 5/, { body: 1, schema: { title: 5 } }],
    ["a pattern with a backslash that Unicode mode does not know", /take no backslash/, { body: "5-1", schema: { pattern: "^\\d\\-\\d$" } }],
    ["a text around a variable for a number", /form\.v is of type string/, { path: "/try/{tryId}", form: { v: "order-{{tryId}}" }, schema: { properties: { v: { type: "integer" } } } }],
    ["two different fields that fit both choices", /form\.v fits more than one choice of oneOf/, { form: { "v[0]": "a", "v[1]": "b" }, schema: { properties: { v: { oneOf: [{ uniqueItems: true }, { minItems: 1 }] } } } }],
    ["the same field twice in a list", /form\.v breaks uniqueItems/, { form: { "v[0]": "a", "v[1]": "a" }, schema: { properties: { v: { uniqueItems: true } } } }],
    ["two equal elements with the same gap in their numbers", /form\.v breaks uniqueItems/, { form: { "v[0][5]": "a", "v[1][5]": "a" }, schema: { properties: { v: { uniqueItems: true } } } }],
    ["a long number of a form above its limit", /form\.v breaks maximum 100/, { form: { v: "12345678901234567890" }, schema: { properties: { v: { type: "integer", maximum: 100 } } } }],
    ["a long number of a form between two steps", /form\.v breaks multipleOf 10/, { form: { v: "12345678901234567891" }, schema: { properties: { v: { type: "integer", multipleOf: 10 } } } }],
    ["digits around a variable that never make a number", /form\.v is of type string/, { path: "/try/{tryId}", form: { v: "2026-{{tryId}}" }, schema: { properties: { v: { type: "integer" } } } }],
    ["a wrong value under an ID", /form\.qty\.42 is of type string, but the schema says integer/, { form: { "qty[42]": "x" }, schema: { properties: { qty: { type: "object", additionalProperties: { type: "integer" } } } } }],
    ["a form that fills one place twice", /fills the place of "tags\[0\]" twice/, { form: { "tags[]": "a", "tags[0]": "b" }, schema: {} }],
    ["a form with a field that is a text and an object", /fills the place of "user\[name\]" twice/, { form: { user: "a", "user[name]": "b" }, schema: {} }],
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
    ["0 for -0", { body: -0, schema: { enum: [0] } }],
    ["the notes of OpenAPI in a schema", { body: { a: 1 }, schema: { title: "A", "x-order": 1, properties: { a: { type: "integer", format: "int64", example: 1, readOnly: false } } } }],
    ["fields that are called like words of JSON Schema", { body: { $ref: "a", nullable: true }, schema: { required: ["$ref"], properties: { $ref: { type: "string" }, nullable: { type: "boolean" } } } }],
    ["a variable in a text, whose value stands in the environment", { path: "/try/{tryId}", body: { id: "{{tryId}}" }, schema: { properties: { id: { type: "string", pattern: "^[0-9a-f-]{36}$", minLength: 36 } } } }],
    ["a variable in a form for a number", { path: "/try/{tryId}", form: { id: "{{tryId}}" }, schema: { properties: { id: { type: "integer", minimum: 1 } } } }],
    ["a file, whose content nobody knows", { form: { photo: "@file" }, schema: { properties: { photo: { type: "string", format: "binary", minLength: 100 } } } }],
    ["fields under IDs as an object, and as a list with a gap", { form: { "qty[42]": "3", "tags[2]": "a" }, schema: { properties: { qty: { type: "object", additionalProperties: { type: "integer" } }, tags: { type: "array", maxItems: 1 } } } }],
    ["a long number of a form", { form: { v: "12345678901234567890" }, schema: { properties: { v: { type: "integer", multipleOf: 3 } } } }],
    ["the longest number that JSON readers keep, in a form", { form: { v: "9007199254740991" }, schema: { properties: { v: { const: 9007199254740991 } } } }],
    ["digits around a variable for a number", { path: "/try/{tryId}", form: { v: "1{{tryId}}" }, schema: { properties: { v: { type: "integer" } } } }],
    ["elements of a list after one with a number", { form: { "tags[1]": "a", "tags[]": "b" }, schema: { properties: { tags: { minItems: 2 } } } }],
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
  const behaviorOf = (request) => (asking({ path: "/find", ...request }), JSON.parse(fs.readFileSync(postman, "utf8")).item[1].item.at(-1).protocolProfileBehavior ?? {});
  const [withBody, withForm, without] = [behaviorOf({ method: "GET", body: { q: "a" } }), behaviorOf({ method: "HEAD", form: { q: "a" }, webhook: true }), behaviorOf({ method: "GET" })];
  check("H: Postman sends the body of a GET and a HEAD", fact(withBody.disableBodyPruning && !withBody.disableCookies && withForm.disableBodyPruning && withForm.disableCookies && !Object.keys(without).length, JSON.stringify([withBody, withForm, without])));
  const endless = structuredClone(example);
  endless.folders[1].requests.push({ name: "Try", method: "POST", path: "/try", body: { a: "ENDLESS" } });
  write("docs/api-clients/inventory.json", JSON.stringify(endless).replace('"ENDLESS"', "1e400"));
  check("H: the generator refuses a number that is none in JSON readers", refusal(node(repo, "scripts/generate-api-clients.mjs")));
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

/** The scope gate alone, in a repository with nothing but it and the template's workflow; the products run it whole. */
function scopeScenarios() {
  const fresh = path.join(tmp, "scope");
  for (const f of ["scripts/check-scope.mjs", "scripts/workflow-steps.mjs", ".github/workflows/ci.yml"]) fs.cpSync(path.join(KIT, "templates", f), path.join(fresh, f), { recursive: true });
  for (const dir of ["docs", "project-ui"]) fs.mkdirSync(path.join(fresh, dir));

  // One application here, the prototype: no other, however deep it lies or whatever its folder is called.
  for (const f of ["package.json", "service/package.json", "project-ui-old/go.mod", "one/two/three/four/five/composer.json", "other/project-ui/go.mod", "service/pyproject.toml", "mobile/pubspec.yaml", "api/Api.csproj", "docs/software-factory-all-in-one/go.mod", ".backend/composer.json", "src/server.ts", "server.js", "backend/app/main.py", "api/index.php", "docs-site/Page.vue"]) {
    const file = path.join(fresh, f);
    const top = path.join(fresh, f.split("/")[0]);
    const existed = fs.existsSync(top);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "{}\n");
    const found = node(fresh, "scripts/check-scope.mjs");
    check(`B: check-scope finds ${f}`, fact(found.status === 1 && found.stderr.includes(path.basename(f)), found.stdout + found.stderr));
    fs.rmSync(existed ? path.join(fresh, ...f.split("/").slice(0, 2)) : top, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }

  // Code that is no application: scripts, samples, evidence, the files of a tool and its settings.
  const harmless = ["scripts/report.mjs", "docs/samples/client.ts", "engineering-execution-hub/tasks/TASK-001-x/evidence/probe.py", ".cursor/hooks/start.js", "commitlint.config.mjs", ".prettierrc.cjs", "project-ui/src/page.tsx"];
  for (const f of harmless) {
    fs.mkdirSync(path.dirname(path.join(fresh, f)), { recursive: true });
    fs.writeFileSync(path.join(fresh, f), "\n");
  }
  check("B: check-scope leaves scripts, samples and settings alone", node(fresh, "scripts/check-scope.mjs"));
  for (const f of harmless) fs.rmSync(path.join(fresh, f));

  // The prototype's CI steps wait as comments; a prototype that runs without them fails.
  const ciFile = path.join(fresh, ".github", "workflows", "ci.yml");
  const ciText = fs.readFileSync(ciFile, "utf8");
  const prototypePackage = path.join(fresh, "project-ui", "package.json");
  const scripts = { "check:ui": "node scripts/check-ui.mjs", test: "vitest run", lint: "eslint .", build: "next build" };
  // The program that runs decides what a command checks, never a word among its arguments and never the name of a script alone.
  const more = { ...scripts, verify: "vitest run && eslint . && next build", types: "tsc --noEmit", "lint:types": "tsc --noEmit", "test:types": "tsc --noEmit", "build:types": "tsc -p .", later: "echo later", fake: "npm install vitest eslint", loop: "npm run loop", "test:posing": "eslint .", "build:posing": "vitest run", "test:nothing": "node -e 0", "test:own": "node run-all.mjs", own: "node run-all.mjs", "test:both": "npm run lint && vitest run", "test:through": "npm run own", "test:swallowed": "vitest run || true", "test:piped": "vitest run | tee log", "test:behind": "vitest run & eslint .", "test:row": "vitest run; eslint .", "test:said": 'echo "a && vitest run"', "test:noted": "eslint . # && vitest run", "test:away": "cd ../site && vitest run", "test:version": "vitest --version", "test:list": "vitest list", "test:cache": "jest --clearCache", "test:none": "vitest run --passWithNoTests", "test:variable": 'vitest run "$MODE"', "test:braces": 'vitest run "${MODE}"', "test:nested": 'vitest run "`cat mode`"', "test:pattern": 'vitest run -t "^adds$"', "test:single": "vitest run -t '$5 off'", "test:zero": "jest --pass-with-no-tests", "test:config": "jest --show-config", "lint:forgiven": "eslint . --suppress-all", "test:jest": "jest --ci", "test:open": "vitest $TEST_ARGS", "build:format": "prettier --check .", "lint:format": "prettier --check .", "test:copied": "node scripts/build.mjs", "build:latest": "node scripts/build-latest.mjs", "build:away": "npm run build --prefix ../site", "test:rooms": "npm run test --workspaces --if-present", "test:env": "cross-env CI=1 vitest run", "lint:globs": 'eslint "src/**/*.{ts,tsx}"', "test:browsers": "playwright install && playwright test", "test:node": "node --experimental-strip-types --test" };
  const misread = [
    ["npm ci", "install"], ["npm install", "install"], ["npm ci --ignore-scripts", "install"], ["yarn", "install"], ["yarn --immutable", "install"], ["pnpm install --frozen-lockfile", "install"], ["bun install", "install"], ["npm install vitest eslint", ""], ["npm install -g", ""], ["npm ci --dry-run", ""], ["npm ci --prefix ../site", ""],
    ["npm test", "test"], ["npm t", "test"], ["npm run lint --silent", "lint"], ["npm run verify", "build lint test"], ["pnpm lint", "lint"], ["yarn build", "build"], ["yarn run build", "build"], ["bun run test", "test"], ["bun test", "test"], ["npm lint", ""], ["bun build", ""], ["npm run", ""], ["npm run gone", ""], ["npm run constructor", ""], ["npm run gone --if-present", ""], ["npm run --if-present test", ""], ["npm test --help", ""], ["npm run lint -- --version", ""],
    ["npm run types", ""], ["npm run lint:types", "lint"], ["npm run test:types", ""], ["npm run build:types", "build"], ["npm run later", ""], ["npm run fake", ""], ["npm run loop", ""], ["npm run test:posing", "lint"], ["npm run build:posing", "test"], ["npm run test:nothing", ""], ["npm run test:own", "test"], ["npm run own", ""], ["npm run test:through", "test"], ["npm run test:both", "lint test"],
    ["npm run test:swallowed", ""], ["npm run test:piped", ""], ["npm run test:behind", ""], ["npm run test:row", ""], ["npm run test:said", ""], ["npm run test:noted", ""], ["npm run test:away", ""], ["npm run test:version", ""], ["npm run test:list", ""], ["npm run test:cache", ""], ["npm run test:none", ""], ["npm run test:variable", ""], ["npm run test:braces", ""], ["npm run test:nested", ""], ["npm run test:pattern", "test"], ["npm run test:single", "test"], ["npm run test:zero", ""], ["npm run test:config", ""], ["npm run lint:forgiven", ""], ["npm run test:jest", "test"], ["npm run test:copied", ""], ["npm run test:open", ""], ["npm run build:format", ""], ["npm run lint:format", "lint"], ["npm run build:latest", "build"], ["npm run build:away", ""], ["npm run test:rooms", ""], ["bun lint", "lint"], ["npm clean-install", "install"], ["npm run test:env", "test"], ["npm run lint:globs", "lint"], ["npm run test:browsers", "test"], ["npm run test:node", "test"],
    ["npm audit --audit-level=high", ""], ["npx playwright install --with-deps", ""], ["npx playwright test", "test"], ["npx -y eslint .", "lint"], ["npx eslint --version", ""], ["npx tsc --noEmit", ""], ["node --test", "test"], ["node scripts/test.mjs", ""],
  ].map(([command, want]) => [command, checksOf(command, more).checks.sort().join(" "), want]).filter(([, got, want]) => got !== want);
  check("B: check-scope knows what a command checks", fact(!misread.length, misread.map(([command, got, want]) => `${command}: "${got}" instead of "${want}"`).join("\n")));
  fs.writeFileSync(prototypePackage, JSON.stringify({ scripts }));
  const scope = () => node(fresh, "scripts/check-scope.mjs");
  const refuses = (run, ...says) => fact(run.status === 1 && says.every((words) => run.stderr.includes(words)), run.stdout + run.stderr);
  const allFour = "no workflow is sure to install, test, lint, build it";
  check("B: check-scope finds a prototype that no workflow runs", refuses(scope(), allFour, "Uncomment the prototype steps"));
  const lockfile = path.join(fresh, "project-ui", "package-lock.json");
  fs.writeFileSync(ciFile, ciText.replace(/^( *)# (?=(?:- |  ))/gm, "$1"));
  check("B: check-scope finds a prototype without a lockfile", refuses(scope(), "lockfile"));
  fs.writeFileSync(lockfile, "{}\n");
  check("B: check-scope accepts the prototype once its steps are uncommented", scope());
  fs.writeFileSync(ciFile, ciText);

  // Everything else stands in a workflow of its own. What is not in the accepted shape is refused, and the message says what is in the way.
  const ownCi = path.join(path.dirname(ciFile), "prototype.yml");
  const lines = (depth, ...rows) => rows.map((row) => `${" ".repeat(depth)}${row}\n`).join("");
  const four = ["npm ci", "npm test", "npm run lint", "npm run build"];
  const head = "on: [push, pull_request]\n";
  const job = (...keys) => `jobs:\n  ui:\n${lines(4, "runs-on: ubuntu-latest", ...keys)}`;
  const steps = (...rows) => `${job()}    steps:\n${lines(6, ...rows)}`;
  const step = (script, ...keys) => steps("- name: Prototype", "  working-directory: project-ui", ...keys.map((key) => `  ${key}`), "  run: |", ...script.map((line) => `    ${line}`));
  const later = "  later:\n    needs: ui\n    runs-on: ubuntu-latest\n    defaults:\n      run:\n        working-directory: project-ui\n    steps:\n      - run: npm run build\n";
  const three = step(four.slice(0, 3));
  const folderOf = (value) => head + step(four).replace("working-directory: project-ui", `working-directory: ${value}`);
  for (const [says, text] of [
    ["in one step", head + step(four)],
    ["in one step with notes and empty lines", head + step(["# first", "npm ci # as locked", "", ...four.slice(1)])],
    ["in a step for each", head + steps(...four.flatMap((run) => [`- run: ${run}`, "  working-directory: ./project-ui/"]))],
    ["with the folder in the defaults of the job", `${head}${job("defaults:", "  run:", "    working-directory: project-ui")}    steps:\n    - uses: actions/checkout@v7\n      with:\n        ref: \${{ github.event.pull_request.head.sha }}\n        fetch-depth: 0\n    - uses: actions/setup-node@v7\n      with: { node-version: 26 }\n${lines(4, ...four.map((run) => `- run: "${run}"`))}`],
    ["with the folder in the defaults of the workflow", `${head}defaults:\n  run:\n    working-directory: project-ui\n    shell: bash\n${steps(...four.map((run) => `- run: '${run}'`))}`],
    ["in a job that waits for an accepted one", head + three + later],
    ["on Windows in bash", head + step(four, "shell: bash").replace("ubuntu-latest", "windows-latest")],
    ["on a runner of the team", head + step(four).replace("ubuntu-latest", "[self-hosted, linux]")],
    ["with Windows line ends", (head + step(four)).replaceAll("\n", "\r\n")],
    ["after a document mark", `# Prototype\n---\n${head}${step(four)}`],
    ["after a git command that only reads", head + step(four).replace("      - name", "      - run: git merge-base origin/main HEAD\n      - name")],
    ["in a folder written with a dot", folderOf("project-ui/.")],
    ["beside a step that this gate does not know", `${head}${step(four)}      - run: |\n          for f in a b; do\n            test -f "$f" || exit 1\n          done\n`],
    ...["push", "\n  pull_request:", "\n  push:\n    branches: [main]\n  workflow_dispatch:", "\n  pull_request:\n    paths:\n      - 'project-ui/**'\n      - .github/workflows/prototype.yml", "\n  push:\n    branches: [main, 'release/**']\n    tags: ['v*']", "\n  pull_request:\n    branches:\n    - main\n    - develop\n    types: [opened, synchronize, reopened]", "\n  push:\n    paths: [docs/**]\n  pull_request:"].map((on) => [`on ${JSON.stringify(on)}`, `on: ${on}\n${step(four)}`.replace("on: \n", "on:\n")]),
  ]) {
    fs.writeFileSync(ownCi, text);
    check(`B: check-scope accepts the checks ${says}`, scope());
  }
  for (const [why, text, ...says] of [
    ["only says hello", head + step(["echo hello"]), allFour, 'the line "echo hello"'],
    ["names the steps in a comment", head + step(["npm ci # npm test, npm run lint, npm run build"]), "sure to test, lint, build it"],
    ["never builds", head + three, "sure to build it"],
    ["swallows a failure", head + step([...four.slice(0, 3), "npm run build || true"]), allFour, 'the line "npm run build || true"'],
    // "bash -e" goes on after a list whose first part failed.
    ["joins commands before another line", head + step(["npm ci", "npm test && npm run lint", "npm run build"]), allFour, 'the line "npm test && npm run lint"'],
    ["pipes a check away", head + step([...four.slice(0, 3), "npm run build | tee log"]), allFour],
    ["leaves a check running behind it", head + step([...four.slice(0, 3), "npm run build &"]), allFour],
    ["ends before the checks", head + step(["npm ci", "exit 0", ...four.slice(1)]), allFour, 'the line "exit 0"'],
    ["takes the stop at a failure back", head + step(["set +e", ...four]), allFour, 'the line "set +e"'],
    ["prints the steps", head + step(["cat <<END", ...four, "END"]), allFour],
    ["continues a line", head + step(["npm ci \\", ...four.slice(1)]), allFour],
    ["folds the lines into one", head + step(four).replace("run: |", "run: >"), allFour, "not read"],
    ["has a step that is switched off", head + step(four, "if: false"), allFour, 'the step "Prototype" of "ui" has "if"'],
    ["has a step that may fail", head + step(four, "continue-on-error: true"), allFour, 'has "continue-on-error"'],
    ["has a step in a shell of its own", head + step(four, "shell: bash {0}"), allFour, 'name "shell: bash"'],
    ["runs in PowerShell", head + step(four).replace("ubuntu-latest", "windows-latest"), allFour, 'name "shell: bash"'],
    ["runs on an unknown system", head + step(four).replace("ubuntu-latest", "${{ matrix.os }}"), allFour, 'name "shell: bash"'],
    ...["if: github.event_name == 'workflow_dispatch'", "continue-on-error: true", "strategy:\n      matrix:\n        app: [site, project-ui]"].map((key) => [`has a job with ${key.split(":")[0]}`, head + step(four).replace("    steps:", `    ${key}\n    steps:`), allFour, `the job "ui" has "${key.split(":")[0]}"`]),
    ["calls another workflow", `${head}jobs:\n  ui:\n    uses: ./.github/workflows/shared.yml\n`, allFour, 'the job "ui" has "uses"'],
    ["waits for a job that never runs", head + three.replace("    steps:", "    if: false\n    steps:") + later, allFour, 'the job "later" waits for "ui"'],
    ["waits for a job that is not there", head + three + later.replace("needs: ui", "needs: [ui, gone]"), "sure to build it", 'waits for "gone"'],
    ["checks another folder", folderOf("site"), allFour],
    ...["project-ui-old", "project-ui/../other", "./other", '"project-ui old"', "/project-ui"].map((dir) => [`works in ${dir}`, folderOf(dir), allFour]),
    ["has its folder in a variable", `${folderOf("${{ env.UI }}")}env:\n  UI: project-ui\n`, allFour, "write working-directory out"],
    ["goes into the folder in its script", head + steps("- run: |", ...["cd project-ui", ...four].map((line) => `    ${line}`)), allFour, 'the line "cd project-ui"'],
    ...["ref: ${{ github.event.pull_request.base.sha }}", "ref: main", "ref: ${{ github.head_ref }}", "repository: example/site", "path: site"].map((setting) => [`checks out with ${setting}`, head + step(four).replace("      - name", `      - uses: actions/checkout@v7\n        with:\n          ${setting}\n      - name`), allFour, "may not bring the change into the root"]),
    ["goes to another branch behind a fetch", head + step(four).replace("      - name", "      - run: git fetch origin main && git checkout main\n      - name"), allFour, "changes the code with git"],
    ["goes to another branch by itself", head + steps("- run: git checkout main", ...four.flatMap((run) => [`- run: ${run}`, "  working-directory: project-ui"])), allFour, "changes the code with git"],
    ["names the folder in the command", head + steps(...four.map((run) => `- run: ${run} --prefix project-ui`)), allFour, 'prototype.yml: "npm ci --prefix project-ui" runs in "."'],
    ["has its steps in an action", `${head}${steps("- uses: ./.github/actions/check-ui")}`, allFour, "reads no steps in another file"],
    ["starts a task runner", head + step(["npm ci", "npx turbo run test lint build"]), "sure to test, lint, build it", 'prototype.yml: "npx turbo run test lint build" is no install, test, lint or build that this gate knows'],
    ["has checkout settings in braces", head + step(four).replace("      - name", "      - uses: actions/checkout@v7\n        with: { ref: main }\n      - name"), allFour, "a line of its own"],
    ["puts an option in front", head + step([...four.slice(0, 2), "npm --silent run lint", four[3]]), "sure to lint it", "write the option behind it"],
    ["starts for tags only", `on:\n  push:\n    tags: ['v*']\n${step(four)}`, allFour, "starts for tags only"],
    ["starts by hand", `on: workflow_dispatch\n${step(four)}`, allFour, "neither push nor pull_request starts it"],
    ...["gh-pages", "develop"].map((branch) => [`starts for ${branch} alone`, `on:\n  push:\n    branches: [${branch}]\n${step(four)}`, allFour, "without main or master"]),
    ["sets the depth of its script by a number", (head + step(four)).replace("run: |", "run: |2"), allFour, "line 8 sets the depth of its text by a number"],
    ["has a script that GitHub cannot read", (head + step(four)).replace("  npm ci", "    npm ci"), allFour, "line 10 stands further left"],
    ["starts for a label", `on:\n  pull_request:\n    types: [labeled]\n${step(four)}`, allFour, "without opened and synchronize"],
    ["starts for some files", `on:\n  pull_request:\n    paths: ['project-ui/**.ts', 'project-ui/**.json']\n${step(four)}`, allFour, 'without "project-ui/**"'],
    ["takes files back", `on:\n  pull_request:\n    paths: ['project-ui/**', '!project-ui/src/**']\n${step(four)}`, allFour, 'takes something back with "!"'],
    ["leaves files out", `on:\n  push:\n    paths-ignore: ['**/*.md']\n${step(four)}`, allFour, 'is filtered by "paths-ignore"'],
    ["leaves branches out", `on:\n  push:\n    branches-ignore: [main]\n${step(four)}`, allFour, 'is filtered by "branches-ignore"'],
    ["starts in braces", `on: { push: { branches: [main] } }\n${step(four)}`, allFour, "give each event a line of its own"],
    ["has its steps in braces", `${head}${job()}    steps:\n      - { run: npm ci, working-directory: project-ui }\n`, allFour, "is written in a way this gate does not read"],
    ["uses an anchor", `${head}${step(four).replace("- name", "- &all\n        name")}`, allFour, "uses an anchor"],
    ["is indented with tabs", `${head}${step(four)}\t\tenv: x\n`, allFour, "indented with a tab"],
    ["names a key twice", `${head}${step(four)}        working-directory: site\n`, allFour, 'names "working-directory" a second time'],
    ["is no workflow", "project-ui\n", allFour],
  ]) {
    fs.writeFileSync(ownCi, text);
    check(`B: check-scope refuses a CI that ${why}`, refuses(scope(), ...says));
  }
  // A folder that is named like a workflow is none.
  fs.mkdirSync(path.join(path.dirname(ciFile), "archive.yml"));
  fs.writeFileSync(ownCi, head + step(four));
  check("B: check-scope passes over a folder named like a workflow", scope());
  fs.rmdirSync(path.join(path.dirname(ciFile), "archive.yml"));
  // The checks may stand in several workflows: each one is sure to run.
  fs.writeFileSync(ownCi, head + three);
  const lacking = scope();
  check("B: check-scope does not name a command that does its work", fact(lacking.status === 1 && !lacking.stderr.includes('"npm test"'), lacking.stderr));
  const besideIt = path.join(path.dirname(ciFile), "beside.yml");
  fs.writeFileSync(besideIt, head + step(["npm run build"]));
  check("B: check-scope adds up the checks of two workflows", scope());
  // A push that skips the tests and a pull request that skips the build check nothing whole.
  fs.writeFileSync(ownCi, `on: pull_request\n${step(["npm ci", "npm test"])}`);
  fs.writeFileSync(besideIt, `on: push\n${step(["npm ci", "npm run lint", "npm run build"])}`);
  check("B: check-scope wants all checks from one event", refuses(scope(), "sure to test it", "split between events or branches", "beside.yml runs on push to main"));
  fs.writeFileSync(besideIt, `on: push\n${step(["npm ci", "npm run lint"])}`);
  check("B: check-scope names split checks when another one is missing as well", refuses(scope(), "build it", "split between events or branches", "beside.yml runs on push to main"));
  for (const [file, branch, scripts] of [[ownCi, "main", ["npm ci", "npm test"]], [besideIt, "master", ["npm ci", "npm run lint", "npm run build"]]]) fs.writeFileSync(file, `on:\n  push:\n    branches: [${branch}]\n${step(scripts)}`);
  check("B: check-scope wants all checks on one branch", refuses(scope(), "beside.yml runs on push to master"));
  fs.rmSync(besideIt);
  // npm passes over a script that is not there when it is told to, and the run stays green; a script may also do nothing, or something else.
  fs.writeFileSync(ownCi, head + step(["npm ci", ...four.slice(1).map((run) => `${run} --if-present`)]));
  check("B: check-scope finds scripts that need not be there", refuses(scope(), "sure to test, lint, build it", "takes arguments"));
  fs.writeFileSync(ownCi, head + step(four));
  for (const [own, ...says] of [[{}, "sure to test, lint, build it", 'has no script "test"'], [{ ...scripts, test: "eslint ." }, "sure to test it", '"npm test" runs "eslint .", which only does lint'], [{ ...scripts, lint: "echo later" }, "sure to lint it", 'runs "echo later"']]) {
    fs.writeFileSync(prototypePackage, JSON.stringify({ scripts: own }));
    check(`B: check-scope reads the scripts ${JSON.stringify(own)}`, refuses(scope(), ...says));
  }
  fs.writeFileSync(prototypePackage, JSON.stringify({ scripts: { verify: "vitest run && eslint . && next build" } }));
  fs.writeFileSync(ownCi, head + step(["npm ci", "npm run verify"]));
  check("B: check-scope reads the one script that CI runs for the prototype", scope());
  const github = path.join(fresh, ".github", "workflows");
  fs.renameSync(github, `${github}-away`);
  const none = scope();
  fs.renameSync(`${github}-away`, github);
  check("B: check-scope finds a prototype in a repository without workflows", refuses(none, allFour));
  for (const f of [ownCi, lockfile, prototypePackage]) fs.rmSync(f);
}

function adoptionScenario(fresh) {
  const legacy = path.join(tmp, "before-document-and-ownership-gates");
  copyTree(fresh, legacy);
  const workflow = ".github/workflows/ci.yml";
  const current = "scripts/check-current.mjs";
  const required = "scripts/required-files.txt";
  const edit = (file, change) => fs.writeFileSync(path.join(legacy, file), change(fs.readFileSync(path.join(legacy, file), "utf8")));
  const newStep = /name: (?:Setup Node|Documents still say the truth|Ownership and licences|Payment safety and proofs)\r?\n/;
  const oldSteps = (text) => text.split(/\n(?= {6}- )/).filter((step) => !newStep.test(step)).join("\n");
  fs.rmSync(path.join(legacy, current));
  edit(workflow, oldSteps);
  edit(required, (text) => text.replace(/^scripts\/check-current\.mjs\r?\n/m, ""));

  initialCommit(legacy, "D migration");
  const update = node(KIT, "scripts/seed.mjs", "--update", legacy);
  check("D migration: update the vendored kit", update);
  const delta = fixtureGit(legacy, "status", "--porcelain", "--", ".", `:(exclude)${KIT_DIR}/`);
  check("D migration: update leaves the committed product files and workflow alone", fact(delta.status === 0 && !delta.stdout.trim() &&
    !fs.existsSync(path.join(legacy, current)) && !newStep.test(fs.readFileSync(path.join(legacy, workflow), "utf8")), delta.stdout + delta.stderr));
  seededGates(legacy, "D migration old planning gates", check, false);

  const templates = path.join(legacy, KIT_DIR, "templates");
  fs.copyFileSync(path.join(templates, current), path.join(legacy, current));
  edit(required, (text) => `${text.trimEnd()}\n${current}\n`);
  const from = path.join(templates, workflow);
  const steps = fs.readFileSync(from, "utf8").split(/\n(?= {6}- )/);
  const nodeSetup = steps.find((step) => newStep.test(step) && step.includes("actions/setup-node@"));
  const freshness = steps.find((step) => newStep.test(step) && step.includes("Documents still say the truth"));
  edit(workflow, (text) => text.replace("      - name: Actor-loop delivery method intact", `${nodeSetup}\n      - name: Actor-loop delivery method intact`)
    .replace("      - name: Engineering Execution Hub", `${freshness}\n      - name: Engineering Execution Hub`));
  check("D migration: planning freshness works after copying its script and workflow step", node(legacy, current));
  check("D migration: planning required files work after adding the script", node(legacy, "scripts/check-agents.mjs"));

  const backend = path.join(tmp, "backend-without-api-clients");
  fs.mkdirSync(path.join(backend, ".github", "workflows"), { recursive: true });
  fs.mkdirSync(path.join(backend, "scripts"));
  fs.mkdirSync(path.join(backend, "docs"));
  fs.writeFileSync(path.join(backend, "composer.lock"), JSON.stringify({ packages: [{ name: "demo/local", license: ["MIT"] }], "packages-dev": [] }));
  const codeTemplates = path.join(templates, "implementation");
  const backendCi = fs.readFileSync(path.join(codeTemplates, "github-actions/backend-ci.yml"), "utf8");
  fs.writeFileSync(path.join(backend, workflow), oldSteps(backendCi));
  initialCommit(backend, "D PHP migration");
  for (const [src, dest] of [
    [path.join(legacy, current), current],
    [path.join(codeTemplates, "scripts/check-ownership.mjs"), "scripts/check-ownership.mjs"],
    [path.join(codeTemplates, "scripts/check-payments.mjs"), "scripts/check-payments.mjs"],
    [path.join(codeTemplates, "OWNERSHIP.md"), "docs/OWNERSHIP.md"],
  ]) fs.copyFileSync(src, path.join(backend, dest));
  const updated = backendCi.split(/\n(?= {6}- )/).filter((step) => newStep.test(step));
  const oldCi = fs.readFileSync(path.join(backend, workflow), "utf8");
  fs.writeFileSync(path.join(backend, workflow), oldCi.replace("      - name: Weekly Composer update file is in place", `${updated.join("\n")}\n      - name: Weekly Composer update file is in place`));
  check("D PHP migration: git tracks the adopted gate files", fixtureGit(backend, "add", "-A"));
  for (const script of [current, "scripts/check-ownership.mjs", "scripts/check-payments.mjs"]) check(`D PHP migration: ${script} works after hand adoption without API clients`, node(backend, script));

  const frontend = fs.readFileSync(path.join(codeTemplates, "github-actions/frontend-ci.yml"), "utf8");
  for (const [label, ci] of [["planning", fs.readFileSync(path.join(legacy, workflow), "utf8")], ["backend", fs.readFileSync(path.join(backend, workflow), "utf8")], ["frontend", frontend]]) {
    const steps = ci.split(/\n(?= {6}- )/);
    const setup = steps.findIndex((step) => /uses: actions\/setup-node@[0-9a-f]{40}\b/.test(step));
    const gate = steps.findIndex((step) => /\brun: (?:\|\r?\n +)?(?:node|npm)\b/.test(step));
    check(`D migration: ${label} pins Node unconditionally before its first Node check`,
      fact(setup >= 0 && setup < gate && !/^\s+if:/m.test(steps[setup]), ci));
  }
}

function productScenarios() {
  const nested = node(KIT, "scripts/seed.mjs", "..hidden", "--dry-run");
  check("A: reject a nested target starting with two dots", fact(nested.status === 1 && /outside this kit/.test(nested.stderr), nested.stdout + nested.stderr));

  const fresh = path.join(tmp, "acme-planning");
  check("A: seed into a new directory", node(KIT, "scripts/seed.mjs", fresh));

  initialCommit(fresh, "A fresh");
  seededGates(fresh, "A fresh");
  adoptionScenario(fresh);

  fs.copyFileSync(path.join(fresh, KIT_DIR, "examples", "my-project-requirements.example.md"), path.join(fresh, "my-project-requirements.md"));
  // A product in use names its actors there, so its gates must allow it.
  const progress = path.join(fresh, "docs/DELIVERY.md");
  fs.writeFileSync(progress, fs.readFileSync(progress, "utf8").replaceAll("Actor 1 —", "Buyer —"));
  check("B: the progress table names the actors", fact(fs.readFileSync(progress, "utf8").includes("| Buyer — implemented |"), "docs/DELIVERY.md § 5 has no row 'Actor 1 — implemented'"));
  const list = path.join(fresh, "docs/TODO.md");
  const forgot = node(fresh, "scripts/check-todo.mjs");
  check("B: the to-do list misses an actor of docs/DELIVERY.md", fact(forgot.status === 1 && forgot.stderr.includes('no part "Actor: Buyer"'), forgot.stdout + forgot.stderr));
  fs.writeFileSync(list, fs.readFileSync(list, "utf8").replace("Actor: Actor 1", "Actor: Buyer"));
  seededGates(fresh, "B activated");
  todoScenarios(fresh);

  // Doctor knows a lost file only by the list, so a gate may need nothing that the list leaves out.
  const needed = new Set(fs.readFileSync(path.join(fresh, "scripts", "required-files.txt"), "utf8").split(/\r?\n/));
  const spare = fs.readdirSync(fresh, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile()).map((e) => path.relative(fresh, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
    .filter((f) => !f.startsWith(".git/") && !f.startsWith(`${KIT_DIR}/`) && f !== "my-project-requirements.md" && !needed.has(f));
  const aside = path.join(tmp, "spare");
  const move = (from, to) => spare.forEach((f) => {
    fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true });
    fs.renameSync(path.join(from, f), path.join(to, f));
  });
  move(fresh, aside);
  const planningCi = fs.readFileSync(path.join(fresh, ".github/workflows/ci.yml"), "utf8");
  check("B: CI tells the hub gate where a push started, and checks every push to main", fact(planningCi.includes("HUB_BASE: ${{ github.event.pull_request.base.sha || github.event.before }}") && planningCi.includes("group: ci-${{ github.event_name == 'pull_request' && github.ref || github.run_id }}"), "see the header of check-hub.mjs"));
  for (const s of ["check-todo", "check-delivery", "check-agents", "check-scope", "check-planning-entry", "check-hub", "check-srs-owners"]) check(`B: ${s}.mjs needs no file that required-files.txt leaves out`, node(fresh, `scripts/${s}.mjs`));
  move(aside, fresh);

  // A session rereads the entry file only when it changed since the last reconciliation, whatever the line endings.
  const entryFile = path.join(fresh, "my-project-requirements.md");
  const rootRequirements = path.join(fresh, "requirements.md");
  const requirementsBefore = fs.readFileSync(rootRequirements, "utf8");
  const entryState = () => node(fresh, "scripts/check-planning-entry.mjs").stdout;
  const ideaBefore = fs.readFileSync(entryFile, "utf8");
  for (const [idea, ok] of [["Bookings for Cairo barbers.", true], ["تطبيق حجز للحلاقين", true], [" \n", false], ["<!-- write your idea here -->\n---\n", false], ["`<!--` marks a placeholder.", true], ["<!-- a ` b --> A shop with `slots`", true], ["<!-- a `b`\n", false], ["`` <!-- `` marks a placeholder.", true], ["```\n<!--\n```\nBookings for barbers.", true], ["~~~\n<!-- a\n~~~", true], ["`` ` ``<!-- write here -->", false], ["\\`<!-- your idea -->\\`", false], ["\\\\`<!--` marks a placeholder", true], ["<!--\n```\nyour idea\n```\n-->", false], ["<!-- write your idea here\n", false], ["<!-- a <!-- b -->\n1. <!-- c", false], ["<!-- your idea: --> Bookings", true], ["Bookings <!-- for whom?", true]]) {
    fs.writeFileSync(entryFile, idea);
    const run = node(fresh, "scripts/check-planning-entry.mjs");
    check(`B: the planning entry ${ok ? "takes a short idea" : "asks for an idea"}: ${JSON.stringify(idea)}`, fact((run.status === 0) === ok && (ok || /one sentence is enough/.test(run.stderr)), run.stdout + run.stderr));
  }
  fs.writeFileSync(entryFile, ideaBefore);
  {
    // One codebase needs one guide: the split into frontend and backend is a choice, and no gate may force it (SF-77).
    const one = path.join(tmp, "one-codebase");
    fs.cpSync(fresh, one, { recursive: true });
    fs.mkdirSync(path.join(one, "docs", "app"));
    const guides = ["README", "ARCHITECTURE", "TESTING", "DEPLOYMENT"].map((name) => `docs/app/${name}.md`);
    for (const f of guides) fs.writeFileSync(path.join(one, f), "# One guide\n\nBoth sides of the codebase.\n");
    for (const side of ["frontend", "backend"]) fs.rmSync(path.join(one, "docs", side), { recursive: true });
    const list = path.join(one, "scripts", "required-files.txt");
    const kept = fs.readFileSync(list, "utf8").split(/\r?\n/).filter((l) => !/^docs\/(frontend|backend)\//.test(l));
    fs.writeFileSync(list, [...kept, ...guides].join("\n"));
    // As 02-DELIVERY.md asks: every link to a folder that went away now leads to the one guide.
    for (const f of fs.readdirSync(one, { recursive: true }).map((name) => name.split(path.sep).join("/"))) {
      if (!f.endsWith(".md") || f.startsWith(`${KIT_DIR}/`)) continue;
      const moved = (link, target) => {
        const [, name] = path.posix.join(path.posix.dirname(f), target.split("#")[0]).match(/^docs\/(?:frontend|backend)(?:\/(.*))?$/) ?? [];
        if (name === undefined && !/^docs\/(?:frontend|backend)$/.test(path.posix.join(path.posix.dirname(f), target))) return link;
        const guide = guides.includes(`docs/app/${name}`) ? name : "README.md";
        return `](${path.posix.relative(path.posix.dirname(f), `docs/app/${guide}`)})`;
      };
      const text = fs.readFileSync(path.join(one, f), "utf8");
      fs.writeFileSync(path.join(one, f), text.replace(/\]\(([^)\s]+)\)/g, moved));
    }
    for (const s of ["check-delivery", "check-agents", "check-scope", "check-planning-entry", "check-srs-owners"]) check(`B: ${s}.mjs accepts one codebase with one guide`, node(one, `scripts/${s}.mjs`));
    check("B: the links hold in one codebase with one guide", node(one, `${KIT_DIR}/scripts/check-content-integrity.mjs`, "--root", ".", "--product"));
    const doctor = () => spawnSync(process.execPath, [path.join(KIT, "bin", "cli.mjs"), "doctor", one], { encoding: "utf8" });
    const sound = doctor();
    check("B: doctor finds only the open placeholders in one codebase with one guide", fact(/PLACEHOLDERS/.test(sound.stderr) && sound.stderr.match(/^ +FAIL: /gm).length === 1, sound.stdout + sound.stderr));
    fs.rmSync(path.join(one, "docs", "app", "TESTING.md"));
    const lost = doctor();
    check("B: doctor names a lost file of the one guide", fact(lost.status === 1 && lost.stderr.includes("missing product file: docs/app/TESTING.md"), lost.stdout + lost.stderr));
  }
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

  // Every instruction file an agent may read is watched, the ones of another harness too.
  for (const f of [".codex/CLI.md", ".cursor/rules/ponytail.mdc", ".github/instructions/project-ui.instructions.md", ".windsurf/rules/00-agent-start.md", "GEMINI.md", "CLAUDE.md", "llms.txt"]) {
    const kept = fs.readFileSync(path.join(fresh, f));
    fs.appendFileSync(path.join(fresh, f), "\nThe current actor is Buyer.\n");
    const named = node(fresh, "scripts/check-delivery.mjs");
    check(`B: check-delivery finds an actor named in ${f}`, fact(named.status === 1 && named.stderr.includes(f), named.stdout + named.stderr));
    fs.writeFileSync(path.join(fresh, f), kept);
  }

  // An excuse to leave work out, in the requirements too.
  for (const f of ["AGENTS.md", ".claude/rules/speed.md", "requirements.md"]) {
    const file = path.join(fresh, f);
    const kept = fs.existsSync(file) ? fs.readFileSync(file) : null;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, "\nFor the MVP, skip the error states.\n");
    const excused = node(fresh, "scripts/check-delivery.mjs");
    check(`B: check-delivery finds an MVP excuse in ${f}`, fact(excused.status === 1 && excused.stderr.includes(`${f} leaves work out for an MVP`), excused.stdout + excused.stderr));
    if (kept) fs.writeFileSync(file, kept);
    else fs.rmSync(file);
  }

  // A link in other capitals opens on Windows and macOS, and is dead on GitHub.
  const linking = path.join(fresh, "docs/links.md");
  for (const [link, name] of [["delivery.md", "DELIVERY.md"], ["../Docs/DELIVERY.md", "docs"], ["Backend/", "backend"]]) {
    fs.writeFileSync(linking, `[x](${link})\n`);
    const dead = node(fresh, `${KIT_DIR}/scripts/check-content-integrity.mjs`, "--root", ".", "--product");
    check(`B: the integrity gate refuses the link ${link}`, fact(dead.status === 1 && dead.stderr.includes("broken-link") && (dead.stderr.includes(`its name is ${name};`) || !fs.existsSync(path.join(fresh, "docs", link))), dead.stdout + dead.stderr));
  }
  fs.rmSync(linking);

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
  fs.mkdirSync(tpl, { recursive: true });
  check("C: initialize the template repository", fixtureGit(tpl, "init", "-q"));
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
  check("C: CLI init --in-place converts the clone it is started in", fact(cliInPlace.status === 0 && converted && /next:\n +1\. Write .*my-project-requirements\.md[^]*fills in the \{\{PLACEHOLDERS\}\}/.test(cliInPlace.stdout) && !/git init/.test(cliInPlace.stdout), `${cliInPlace.stdout}${cliInPlace.stderr}`));
  initialCommit(tpl, "C in-place");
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
  scope: scopeScenarios,
  copies: copyScenarios,
  "in-place": inPlaceScenarios,
  "prove-test": () => proveTestScenarios(path.join(tmp, "prove-test-repo")),
  deploy: () => shellScenarios(path.join(tmp, "shell")),
  "review-failover": reviewFailoverScenarios,
  pwa: () => check("J: pwa.test.mjs", node(KIT, "--test", path.join(KIT, "templates", "implementation", "pwa", "pwa.test.mjs"))),
  ownership: () => ownershipScenarios(path.join(tmp, "ownership-repo")),
  payments: () => paymentScenarios(path.join(tmp, "payments-repo")),
  current: () => currentScenarios(path.join(tmp, "current-repo")),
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
