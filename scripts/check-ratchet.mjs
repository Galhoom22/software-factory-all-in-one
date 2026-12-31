#!/usr/bin/env node
/**
 * The ratchet as a gate (SF-42, SF-83): the kit gets stronger or stays as it is, and nothing leaves it unseen.
 *
 *   node scripts/check-ratchet.mjs [--base <git ref>]     default: where this branch left origin/main
 *
 * Compares the kit with the base and lists what is gone from the whole kit, wherever it stood: a file, a heading, a line of a
 * checklist, a table row, a source link. Text that moved to another document, or that kept most of its words, is not gone. Ordinary
 * sentences are not compared: the reviewer reads them in the diff. Each loss passes only when a new line under "### Removed" in
 * CHANGELOG.md names the file or its folder and says what replaces it or why the kit is better without it. Whether that reason is
 * good is for the reviewer: the gate shows how much each line excuses.
 *
 * Exit 0 = nothing lost without a reason, or no history to compare with (says SKIP), 1 = a loss without a reason or a broken
 * self-probe, 2 = usage.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
if (args.length && !(args[0] === "--base" && args.length === 2 && !args[1].startsWith("-"))) {
  console.error("usage: node scripts/check-ratchet.mjs [--base <git ref>]");
  process.exit(2);
}

const plain = (text) => text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** What a document holds that must not vanish: [kind, key, text to show]. */
function holdings(name, text) {
  if (!name.endsWith(".md") || name === "CHANGELOG.md") return [];
  const out = [];
  let fence = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    else if (!fence && /^#{2,4} /.test(line)) out.push(["heading", plain(line), line]);
    else if (!fence && /^\s*[-*] \[[ xX]\] /.test(line)) out.push(["checklist line", plain(line.replace(/\[[ xX]\]/, "")), line.trim()]);
    else if (!fence && /^\s*\|.*\p{L}/u.test(line)) out.push(["table row", plain(line), line.trim()]);
    // A badge is a picture of a number, not a source.
    for (const [url] of line.replaceAll(/https:\/\/img\.shields\.io\S*/g, "").matchAll(/https?:\/\/[^\s)>\]"'`|]+/g)) out.push(["source", url.replace(/[.,;:]+$/, "").replace(/[#?].*$/, "").replace(/\/$/, ""), url]);
  }
  return out;
}

/** The lines under "### Removed" that the base does not have. */
function reasons(changelog, before) {
  const lines = (text) => [...text.matchAll(/^### Removed\n([\s\S]*?)(?=^##|(?![^]))/gm)].flatMap((m) => m[1].split("\n").filter((l) => /^\s*- /.test(l)));
  const old = new Set(lines(before));
  return lines(changelog).filter((line) => !old.has(line));
}
/** A line names a file by its path, or by a folder that ends in "/"; the reason is what else it says. */
const named = (line, file) => {
  const paths = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  return paths.some((p) => p === file || (p.endsWith("/") && file.startsWith(p))) && line.replace(/`[^`]*`/g, "").split(/\s+/).filter((w) => /\p{L}{2}/u.test(w)).length >= 6;
};

/** The same line with some words changed, in the same document. */
const edited = (kind, key, now) => {
  const old = key.split(" ");
  return kind !== "source" && now.some(([k, other]) => k === kind && old.filter((w) => other.split(" ").includes(w)).length >= Math.max(3, 0.7 * old.length));
};

function lost(before, after, excused = new Map()) {
  const held = new Set();
  for (const [name, text] of after) for (const [kind, key] of holdings(name, text)) held.add(`${kind} ${key}`);
  const said = reasons(after.get("CHANGELOG.md") ?? "", before.get("CHANGELOG.md") ?? "");
  const out = [];
  for (const [name, text] of before) {
    const reason = said.find((line) => named(line, name));
    const from = out.length;
    if (!after.has(name)) out.push(`${name}: the file`);
    const seen = new Set();
    const now = holdings(name, after.get(name) ?? "");
    for (const [kind, key, show] of holdings(name, text)) {
      const id = `${kind} ${key}`;
      if (held.has(id) || seen.has(id) || edited(kind, key, now)) continue;
      seen.add(id);
      out.push(`${name}: ${kind} ${show.slice(0, 120)}`);
    }
    if (reason) excused.set(reason, (excused.get(reason) ?? 0) + out.splice(from).length);
  }
  return out;
}

// Self-probes: each kind of loss is seen, a move is not a loss, and only a line with a reason lets one pass.
{
  const base = new Map([["CHANGELOG.md", "## [1.0.0] - 2026-01-01\n"], ["lib/a.md", "## Keep the receipts\n- [ ] Ask twice\n| Till | Count it at night |\nSee [x](https://example.org/a/#top).\n"], ["b.md", "text\n"]]);
  const now = (changes, log = "") => new Map([...base, ["CHANGELOG.md", `## [Unreleased]\n\n${log}\n## [1.0.0] - 2026-01-01\n`], ...changes]);
  const gone = [["lib/a.md", ""]];
  const why = "### Removed\n\n- `lib/`: the receipts stand in the tax guide now, with an example.\n";
  const cases = [
    ["nothing changed", now([]), 0],
    ["a heading, a checklist line, a table row and a source are gone", now(gone), 4],
    ["all of it moved", now([...gone, ["c.md", "### Keep the receipts\n* [x] Ask twice\n| Till | Count it at night |\nhttps://example.org/a"]]), 0],
    ["a heading with one word changed", now([["lib/a.md", "## Keep the receipts safe\n- [x] Ask twice\n| Till | Count it every night |\nhttps://example.org/a\n"]]), 0],
    ["a loss with its reason", now(gone, why), 0],
    ["a loss with a path and no reason", now(gone, "### Removed\n\n- `lib/`\n"), 4],
    
  ];
  const told = new Map([...base, ["CHANGELOG.md", `## [Unreleased]\n\n${why}`]]);
  if (lost(told, new Map([...told, ...gone])).length !== 4) {
    console.error("check-ratchet: self-probe failed: a reason that the base already had");
    process.exit(1);
  }
  const noFile = now([]);
  noFile.delete("b.md");
  cases.push(["a file is gone", noFile, 1]);
  for (const [what, after, expected] of cases) {
    if (lost(base, after).length !== expected) {
      console.error(`check-ratchet: self-probe failed: ${what}`);
      process.exit(1);
    }
  }
}

const git = (...a) => {
  const r = spawnSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });
  return r.status === 0 ? r.stdout.trim() : null;
};
const skip = (why) => {
  console.log(`SKIP  check-ratchet: ${why}, so nothing was compared`);
  process.exit(0);
};
const prefix = git("rev-parse", "--show-prefix");
if (prefix === null) skip("no git history here");
const asked = args[1];
const base = asked ? git("rev-parse", "--verify", "--quiet", `${asked}^{commit}`) : (git("merge-base", "HEAD", "origin/main") ?? git("rev-parse", "--verify", "--quiet", "origin/main"));
if (!base) {
  if (!asked) skip("no origin/main here");
  console.error(`check-ratchet: git does not know ${asked}`);
  process.exit(2);
}
const names = (git("ls-tree", "-r", "--name-only", "-z", base, "--", ".") ?? "").split("\0").filter(Boolean);
if (!names.length) skip("the base does not hold the kit");
const answer = execFileSync("git", ["cat-file", "--batch"], { cwd: ROOT, input: names.map((n) => `${base}:${prefix}${n}\n`).join(""), maxBuffer: 256 << 20 });
const before = new Map();
for (let at = 0, i = 0; i < names.length; i++) {
  const end = answer.indexOf(10, at);
  const size = Number(answer.subarray(at, end).toString().split(" ")[2]);
  if (!Number.isInteger(size)) {
    console.error(`check-ratchet: git could not give ${names[i]} of the base`);
    process.exit(1);
  }
  before.set(names[i], answer.subarray(end + 1, end + 1 + size).toString("utf8"));
  at = end + 1 + size + 1;
}
const after = new Map();
for (const name of (git("ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ".") ?? "").split("\0").filter(Boolean)) {
  const file = path.join(ROOT, name);
  if (fs.existsSync(file)) after.set(name, name.endsWith(".md") ? fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n") : "");
}
const excused = new Map();
const found = lost(before, after, excused);
for (const [reason, count] of excused) if (count) console.log(`  ${String(count).padStart(3)} excused by: ${reason.trim().slice(0, 140)}`);
for (const line of found) console.error(`LOST  ${line}`);
console.log(
  found.length
    ? `check-ratchet: ${found.length} things of the base (${base.slice(0, 8)}) are gone without a reason. Bring each back, or say under "### Removed" in CHANGELOG.md, with the path in backticks, what replaces it or why the kit is better without it (SF-42).`
    : `check-ratchet: nothing of the base (${base.slice(0, 8)}, ${names.length} files) is gone without a reason`,
);
process.exit(found.length ? 1 : 0);
