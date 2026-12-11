#!/usr/bin/env node
/**
 * Build routing-manifest.json for routable kit surfaces (SF-58).
 * Usage: node scripts/build-manifest.mjs [--check]
 *   --check  exit 1 if on-disk manifest differs from a fresh build (CI).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(KIT, "routing-manifest.json");
const CHECK = process.argv.includes("--check");

function walkFiles(dir, pred, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git") continue;
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(abs, pred, acc);
    else if (pred(abs, ent.name)) acc.push(abs);
  }
  return acc;
}

function relPosix(abs) {
  return path.relative(KIT, abs).split(path.sep).join("/");
}

function h1(text) {
  const m = text.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : "";
}

// Words too common to route on; "for" also matched inside words such as "format".
const ROUTE_STOPWORDS = new Set(["and", "for", "the", "with", "from", "into", "this", "will", "what", "each", "when", "see"]);

function triggersFrom(rel, title, extra = []) {
  const base = path.basename(rel, path.extname(rel));
  const parts = rel.split("/");
  const slug = parts.at(-2) === path.basename(rel, ".md") ? parts.at(-2) : base;
  const set = new Set(
    [
      base.replace(/\.md$/, ""),
      slug,
      ...title.toLowerCase().split(/[^a-z0-9+#.]+/i).filter((w) => w.length > 2 && !ROUTE_STOPWORDS.has(w)),
      ...extra,
    ]
      .map((s) => String(s).toLowerCase())
      .filter(Boolean),
  );
  return [...set].slice(0, 24);
}

function depsFrom(text, relDir) {
  const deps = new Set();
  const re = /\]\((?!https?:|mailto:|#)([^)]+)\)/g;
  let m;
  while ((m = re.exec(text))) {
    let target = m[1].split("#")[0].trim();
    if (!target || target.startsWith("{{")) continue;
    const abs = path.resolve(KIT, relDir, target);
    if (!abs.startsWith(KIT + path.sep)) continue;
    if (!fs.existsSync(abs)) continue;
    deps.add(relPosix(abs));
  }
  return [...deps].slice(0, 40);
}

function entry(rel, category, slug, extraTriggers = []) {
  const abs = path.join(KIT, rel);
  if (!fs.existsSync(abs)) return null;
  const text = fs.readFileSync(abs, "utf8").replace(/\r\n/g, "\n");
  const title = h1(text);
  return {
    path: rel,
    category,
    slug,
    title,
    triggers: triggersFrom(rel, title, extraTriggers),
    token_estimate: Math.ceil(text.length / 4),
    dependencies: depsFrom(text, path.dirname(rel)),
  };
}

function packReadmes(category, dirName) {
  const root = path.join(KIT, dirName);
  if (!fs.existsSync(root)) return [];
  const entries = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_") && d.name !== "node_modules")
    .map((d) => entry(`${dirName}/${d.name}/README.md`, category, d.name))
    .filter(Boolean);
  // An edition pack (`laravel-go` beside `laravel`) adds its slug and title phrase ("laravel for go")
  // and records the triggers it shares with its parent: the router scores it only when it also
  // matches one the parent lacks (see mcp/server.mjs).
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  for (const e of entries) {
    const parent = [...bySlug.keys()].find((s) => e.slug.startsWith(`${s}-`));
    if (!parent) continue;
    e.parent = parent;
    e.triggers = [...new Set([...e.triggers, e.slug, e.title.split(/\s+[—–-]\s+/)[0].toLowerCase()])];
    const parentTriggers = new Set(bySlug.get(parent).triggers);
    e.shared_with_parent = e.triggers.filter((t) => parentTriggers.has(t));
  }
  return entries;
}

function judgmentGuides() {
  const root = path.join(KIT, "07-judgment");
  return fs
    .readdirSync(root)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => entry(`07-judgment/${f}`, "judgment", f.replace(/\.md$/, "")))
    .filter(Boolean);
}

function methodDocs() {
  const stages = [
    "00-USAGE.md",
    "01-STEPS.md",
    "02-DELIVERY.md",
    "03-PROTOTYPE.md",
    "04-FEATURE_SDLC.md",
    "05-PROMPTS.md",
    "06-LESSONS.md",
    "08-IMPLEMENTATION-DAY.md",
    "09-CI-CD.md",
  ];
  return stages
    .map((f) => entry(f, "method", f.slice(0, 2), [f.slice(0, 2), "gate", "stage"]))
    .filter(Boolean);
}

function routerTriggers() {
  const router = path.join(KIT, "07-judgment", "README.md");
  if (!fs.existsSync(router)) return {};
  const text = fs.readFileSync(router, "utf8");
  const map = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/\|\s*(.+?)\s*\|\s*`?([a-z0-9._/-]+\.md)`?/i);
    if (!m) continue;
    const triggerPhrase = m[1].replace(/\*\*/g, "").trim();
    const file = m[2].replace(/^\.?\/?/, "");
    const key = file.includes("/") ? file : `07-judgment/${file}`;
    map[key] = triggerPhrase
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter((w) => w.length > 3 && !ROUTE_STOPWORDS.has(w))
      .slice(0, 12);
  }
  return map;
}

function build() {
  const router = routerTriggers();
  const entries = [
    entry("ARCHITECTURE.md", "root", "architecture", ["route", "load-on-demand", "budget"]),
    entry("07-judgment/README.md", "judgment", "router", ["router", "judgment", "trigger"]),
    ...methodDocs(),
    ...judgmentGuides(),
    ...packReadmes("technologies", "technologies"),
    ...packReadmes("markets", "markets"),
    ...packReadmes("business-domains", "business-domains"),
    ...packReadmes("company", "company"),
    ...packReadmes("agents", "agents"),
    ...packReadmes("design-patterns", "design-patterns"),
    ...packReadmes("architecture-patterns", "architecture-patterns"),
    ...packReadmes("system-design", "system-design"),
    ...packReadmes("code-quality", "code-quality"),
    ...packReadmes("languages", "languages"),
    ...packReadmes("freelance-platforms", "freelance/platforms"),
    ...packReadmes("freelance-projects", "freelance/projects"),
  ].filter(Boolean);

  for (const e of entries) {
    const extra = router[e.path];
    if (extra?.length) e.triggers = [...new Set([...e.triggers, ...extra])].slice(0, 32);
  }

  entries.sort((a, b) => a.path.localeCompare(b.path));
  return {
    version: 1,
    generated_by: "scripts/build-manifest.mjs",
    decision: "SF-58",
    entry_count: entries.length,
    entries,
  };
}

const manifest = build();
const json = `${JSON.stringify(manifest, null, 2)}\n`;

if (CHECK) {
  if (!fs.existsSync(OUT)) {
    console.error("check-routing-manifest: routing-manifest.json missing — run node scripts/build-manifest.mjs");
    process.exit(1);
  }
  const existing = fs.readFileSync(OUT, "utf8").replace(/\r\n/g, "\n");
  if (existing !== json) {
    console.error("check-routing-manifest: routing-manifest.json is stale — run node scripts/build-manifest.mjs");
    process.exit(1);
  }
  for (const e of manifest.entries) {
    if (!fs.existsSync(path.join(KIT, e.path))) {
      console.error(`check-routing-manifest: missing path ${e.path}`);
      process.exit(1);
    }
  }
  console.log(`check-routing-manifest: ok (${manifest.entry_count} entries)`);
  process.exit(0);
}

fs.writeFileSync(OUT, json);
console.log(`build-manifest: wrote ${manifest.entry_count} entries → routing-manifest.json`);
