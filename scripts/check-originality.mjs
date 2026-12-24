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
  let inQuote = false;
  for (const raw of text.split(/\r?\n/)) {
    const quote = /^\s*>/.test(raw);
    const line = raw.replace(/^\s*(>\s?)+/, ""); // continued blockquote lines join like any paragraph
    const startsBlock = quote !== inQuote || /^\s*([-*+]|\d+[.)])\s+|^\s*#|^\s*\|/.test(line);
    inQuote = quote;
    if (!line.trim() || startsBlock) { if (cur.length) blocks.push(cur.join(" ")); cur = []; }
    if (/^\s*(#|\|)/.test(line)) { blocks.push(line); continue; } // headings and table rows stand alone
    if (line.trim()) cur.push(line);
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

// Reference-style links ([text][ref] with "[ref]: url" elsewhere) are inlined so a credit line shows its URL.
function resolveRefs(body) {
  const refs = new Map();
  for (const m of body.matchAll(/^\s{0,3}\[([^\]]+)\]:\s*(\S+)/gm)) refs.set(m[1].toLowerCase(), m[2]);
  return body.replace(/\[([^\]]+)\]\[([^\]]*)\]/g, (m, text, key) => {
    const url = refs.get((key || text).toLowerCase());
    return url ? `[${text}](${url})` : m;
  });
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
probes.push([COPIED_CREDIT, resolveRefs("Adapted from [the source][src].\n\n[src]: https://example.com/x"), true]);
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
  "> Every unattended run must leave its own record of what it checked\n> and why it stopped.",
]) {
  if (!sentences(copy).some((s) => probeSet.has(s))) {
    console.error(`check-originality: intake self-probe missed a copy: ${JSON.stringify(copy)}`);
    process.exit(1);
  }
}

function walk(dir, out = []) {
  // A folder or file that cannot be read fails the run: a clean result must never stand for a partial scan.
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const readText = (file) => {
  try { return fs.readFileSync(file, "utf8"); } catch (e) {
    console.error(`check-originality: cannot read ${file}: ${e.message}`);
    process.exit(1);
  }
};
const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/");
const lineOf = (body, index) => body.slice(0, index).split("\n").length;
const isInside = (p, dir) => samePathPrefix(p, dir + path.sep);

// Intake sources: every folder named after --against must exist and be readable.
// A misspelled option must not pass as "compared, nothing found".
if (process.argv.length > 2 && process.argv[2] !== "--against") {
  console.error("check-originality: usage: check-originality.mjs [--against <source folder>...]");
  process.exit(1);
}
const againstIdx = process.argv.indexOf("--against");
const sources = againstIdx === -1 ? [] : process.argv.slice(againstIdx + 1).map((d) => path.resolve(d));
if (againstIdx !== -1 && sources.length === 0) {
  console.error("check-originality: --against needs at least one folder");
  process.exit(1);
}
for (const dir of sources) {
  let ok = false;
  try { ok = fs.statSync(dir).isDirectory(); } catch {}
  if (!ok) {
    console.error(`check-originality: --against folder not found or not a folder: ${dir}`);
    process.exit(1);
  }
}
// A source folder placed inside the kit is a source, not kit content.
const sourcesInKit = sources.filter((d) => isInside(d, ROOT));

const findings = [];
let kitFiles;
try { kitFiles = walk(ROOT).filter((f) => !sourcesInKit.some((d) => isInside(f, d))); } catch (e) {
  console.error(`check-originality: cannot scan ${ROOT}: ${e.message}`);
  process.exit(1);
}

for (const file of kitFiles) {
  const r = rel(file);
  if (SELF.has(path.basename(file))) continue;
  if ((ASSET_EXT.test(file) || /\.svg$/i.test(file)) && !ALLOW.assets[r]) {
    findings.push({ file: r, rule: "asset-provenance", sample: "image, font or binary without a provenance entry" });
  }
  if (ASSET_EXT.test(file)) continue;
  const raw = readText(file);
  const lines = raw.split("\n");
  const body = resolveRefs(raw);
  // An exemption names the complete approved line, so a new notice in the same file is still caught.
  const allowed = new Set((ALLOW.notices[r] || []).map((a) => a.trim()));
  for (const [rule, re] of [["third-party-notice", NOTICE], ["copied-credit", COPIED_CREDIT]]) {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    for (const m of body.matchAll(g)) {
      const n = lineOf(body, m.index);
      if (allowed.has(lines[n - 1].trim())) continue;
      findings.push({ file: r, rule, line: n, sample: m[0] });
    }
  }
}

// Intake mode: verbatim sentence overlap with the folders being absorbed.
if (sources.length) {
  const PROSE = /\.(md|mdc|txt)$/i;
  const corpus = new Map();
  for (const dir of sources) {
    let files;
    try { files = walk(dir); } catch (e) {
      console.error(`check-originality: cannot scan ${dir}: ${e.message}`);
      process.exit(1);
    }
    for (const f of files) {
      // A folder that contains the kit (or is the kit) must not feed the kit's own sentences into the corpus.
      if (!PROSE.test(f) || (isInside(f, ROOT) && !sourcesInKit.some((d) => isInside(f, d)))) continue;
      for (const sentence of sentences(readText(f))) corpus.set(sentence, f);
    }
  }
  if (corpus.size === 0) {
    console.error("check-originality: --against folders hold no prose to compare (wrong path?)");
    process.exit(1);
  }
  for (const file of kitFiles) {
    if (!PROSE.test(file)) continue;
    for (const sentence of sentences(readText(file))) {
      if (corpus.has(sentence)) findings.push({ file: rel(file), rule: "verbatim-overlap", sample: `${sentence.slice(0, 100)}… (from ${corpus.get(sentence)})` });
    }
  }
  console.log(`check-originality: compared against ${corpus.size} source sentences`);
}

if (findings.length) {
  console.error(`check-originality: ${findings.length} finding(s)`);
  for (const f of findings) console.error(`- ${f.file}${f.line ? `:${f.line}` : ""} [${f.rule}] ${f.sample}`);
  console.error("Fix: rewrite in original words and cite the source as method only (CONTRIBUTING § Absorbing outside sources, SF-41/SF-62). A file that must keep a notice lists the complete approved line in scripts/originality-allowlist.json.");
  process.exit(1);
}
console.log(`check-originality: ok (${kitFiles.length} files${sources.length ? `, intake ${sources.length} folder(s)` : ""})`);
