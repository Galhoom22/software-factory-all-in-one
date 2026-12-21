/**
 * Originality gate (SF-62): the public kit holds only text it may publish.
 *
 * Always: fails on a third-party copyright or licence notice in kit content,
 * on a credit that says outside text or code was copied or adapted, and on a
 * binary or image file that has no provenance entry in originality-allowlist.json.
 *
 * Intake mode: `--against <dir>...` also fails on any kit sentence of 70+
 * characters that appears verbatim in those folders (run it on every folder or
 * clone you absorb from, before committing).
 *
 * Exit 0 = clean. Exit 1 = findings or a broken self-probe.
 * Usage: node scripts/check-originality.mjs [--against <dir> ...]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.ORIGINALITY_ROOT || path.join(HERE, ".."));
const ALLOW = JSON.parse(fs.readFileSync(path.join(HERE, "originality-allowlist.json"), "utf8"));

const SKIP_DIRS = new Set([".git", "node_modules", ".next", "dist", "coverage-tmp"]);
const ASSET_EXT = /\.(png|jpe?g|gif|webp|avif|bmp|tiff?|ico|woff2?|ttf|otf|eot|pdf|zip|gz|tgz|7z|jar|mp3|mp4|mov|webm|glb|wasm|exe|dll|so|dylib|bin)$/i;
const SELF = new Set(["check-originality.mjs", "originality-allowlist.json"]);
const MIN_SENTENCE = 70;
const IS_WIN = process.platform === "win32";
const samePathPrefix = (p, prefix) => (IS_WIN ? p.toLowerCase().startsWith(prefix.toLowerCase()) : p.startsWith(prefix));

const NOTICE = /\b(copyright\s+(\(c\)|©|\d{4})|copyright\s*(\(c\)|©)|all rights reserved|SPDX-License-Identifier|licensed under the|permission is hereby granted|GNU (Affero |Lesser )?General Public License)/i;
// A credit line that links an outside source and says its text or code was taken over.
const COPIED_CREDIT = /^(?=.*https?:\/\/).*\b(adapted|copied|ported|reproduced|lifted|derived|taken|forked)\b[^\n]{0,60}\bfrom\b|^(?=.*https?:\/\/).*\bbased on\b[^\n]{0,40}\b(text|wording|code|templates?|docs?)\b/im;

// Markdown-insensitive sentences: blocks split at blank lines, list items and headings;
// list markers, emphasis and link syntax removed; hard-wrapped lines rejoined.
function sentences(text) {
  const blocks = [];
  let cur = [];
  for (const raw of text.split(/\r?\n/)) {
    const startsBlock = /^\s*([-*+]|\d+[.)])\s+|^\s*#|^\s*>|^\s*\|/.test(raw);
    if (!raw.trim() || startsBlock) { if (cur.length) blocks.push(cur.join(" ")); cur = []; }
    if (/^\s*(#|\|)/.test(raw)) { blocks.push(raw); continue; } // headings and table rows stand alone
    if (raw.trim()) cur.push(raw);
  }
  if (cur.length) blocks.push(cur.join(" "));
  const out = [];
  for (const b of blocks) {
    const clean = b
      .replace(/^\s*([-*+]|\d+[.)])\s+/, "")
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`>#|]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    for (const s of clean.split(/(?<=[.!?])\s+/)) if (s.length >= MIN_SENTENCE) out.push(s.replace(/[.!?]+$/, ""));
  }
  return out;
}

// Self-probes: each pattern must catch its example and pass a clean one.
const probes = [
  [NOTICE, "Copyright (c) 2026 Someone Else", true],
  [NOTICE, "Copyright 2024 Acme Corp", true],
  [NOTICE, "Licensed under the Apache License, Version 2.0", true],
  [NOTICE, "Permission is hereby granted, free of charge", true],
  [NOTICE, "Record each resource's licence and source", false],
  [COPIED_CREDIT, "- [x/y](https://github.com/x/y) (MIT; the anchors are adapted from its brief templates)", true],
  [COPIED_CREDIT, "- [x/y](https://github.com/x/y) (MIT; derived from its docs)", true],
  [COPIED_CREDIT, "- [x/y](https://github.com/x/y) (MIT; based on its brief templates)", true],
  [COPIED_CREDIT, "rows copied from TEMPLATES/ into the task folder", false],
  [COPIED_CREDIT, "- [x/y](https://github.com/x/y) (MIT; method only, wording original)", false],
];
for (const [re, text, expected] of probes) {
  if (re.test(text) !== expected) {
    console.error(`check-originality: self-probe failed for ${re} on "${text}"`);
    process.exit(1);
  }
}
// Intake probes: a copied sentence must be found however the Markdown around it changes.
const SOURCE_SAMPLE = "Every unattended run must leave its own record of what it checked and why it stopped.\nIt then continues.";
const probeSet = new Set(sentences(SOURCE_SAMPLE));
for (const copy of [
  "- Every unattended run must leave its own record of what it checked and why it stopped.",
  "## Heading without a period\nEvery unattended run must leave its own record of what it checked\nand why it stopped.",
  "1. Every unattended run must leave its own record of [what it checked](https://example.com) and why it stopped",
]) {
  if (!sentences(copy).some((s) => probeSet.has(s))) {
    console.error(`check-originality: intake self-probe missed a copy: ${JSON.stringify(copy)}`);
    process.exit(1);
  }
}

function walk(dir, out = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const ent of entries) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/");
const lineOf = (body, index) => body.slice(0, index).split("\n").length;

const findings = [];
const kitFiles = walk(ROOT);

for (const file of kitFiles) {
  const r = rel(file);
  if (SELF.has(path.basename(file))) continue;
  if ((ASSET_EXT.test(file) || r.endsWith(".svg")) && !ALLOW.assets[r]) {
    findings.push({ file: r, rule: "asset-provenance", sample: "image, font or binary without a provenance entry" });
  }
  if (ASSET_EXT.test(file)) continue;
  let body;
  try { body = fs.readFileSync(file, "utf8"); } catch { continue; }
  const allowed = ALLOW.notices[r] || [];
  for (const [rule, re] of [["third-party-notice", NOTICE], ["copied-credit", COPIED_CREDIT]]) {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    for (const m of body.matchAll(g)) {
      const line = body.split("\n")[lineOf(body, m.index) - 1];
      if (allowed.some((a) => line.includes(a))) continue;
      findings.push({ file: r, rule, line: lineOf(body, m.index), sample: m[0] });
    }
  }
}

// Intake mode: verbatim sentence overlap with the folders being absorbed.
const againstIdx = process.argv.indexOf("--against");
const sources = againstIdx === -1 ? [] : process.argv.slice(againstIdx + 1);
if (againstIdx !== -1 && sources.length === 0) {
  console.error("check-originality: --against needs at least one folder");
  process.exit(1);
}
if (sources.length) {
  const PROSE = /\.(md|mdc|txt)$/i;
  const corpus = new Map();
  for (const dir of sources) {
    for (const f of walk(path.resolve(dir))) {
      if (!PROSE.test(f) || samePathPrefix(path.resolve(f), ROOT + path.sep)) continue;
      for (const s of sentences(fs.readFileSync(f, "utf8"))) corpus.set(s, f);
    }
  }
  if (corpus.size === 0) {
    console.error("check-originality: --against folders hold no prose to compare (wrong path?)");
    process.exit(1);
  }
  for (const file of kitFiles) {
    if (!PROSE.test(file)) continue;
    for (const s of sentences(fs.readFileSync(file, "utf8"))) {
      if (corpus.has(s)) findings.push({ file: rel(file), rule: "verbatim-overlap", sample: `${s.slice(0, 100)}… (from ${corpus.get(s)})` });
    }
  }
  console.log(`check-originality: compared against ${corpus.size} source sentences`);
}

if (findings.length) {
  console.error(`check-originality: ${findings.length} finding(s)`);
  for (const f of findings) console.error(`- ${f.file}${f.line ? `:${f.line}` : ""} [${f.rule}] ${f.sample}`);
  console.error("Fix: rewrite in original words and cite the source as method only (CONTRIBUTING § Hosting-platform policies, SF-41/SF-62). A file that must keep a notice is listed with its reason in scripts/originality-allowlist.json.");
  process.exit(1);
}
console.log(`check-originality: ok (${kitFiles.length} files${sources.length ? `, intake ${sources.length} folder(s)` : ""})`);
