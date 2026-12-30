#!/usr/bin/env node
/**
 * Structural Always-Current gate for the kit.
 * Does not hit the network — agents still must re-verify official docs/Context7
 * when they touch a pack (see 07-judgment/playbook-freshness.md).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const playbookRoot = path.resolve(__dirname, "..");
const techRoot = path.join(playbookRoot, "technologies");
const agentsRoot = path.join(playbookRoot, "agents");
const coverageRoot = path.join(playbookRoot, "coverage");

const errors = [];
const notes = [];

function exists(p) {
  return fs.existsSync(p);
}

function read(p) {
  return fs.readFileSync(p, "utf8");
}

function fail(msg) {
  errors.push(msg);
}

function note(msg) {
  notes.push(msg);
}

// --- Required judgment + atlas homes ---
for (const rel of [
  "07-judgment/playbook-freshness.md",
  "coverage/README.md",
  "coverage/07-software-surfaces.md",
  "EXCELLENCE.md",
  "technologies/README.md",
  "agents/README.md",
  "coverage/08-ai-agents.md",
]) {
  if (!exists(path.join(playbookRoot, rel))) {
    fail(`missing required home: ${rel}`);
  }
}

// --- Technology packs: dirs ↔ README table ↔ required files ---
const skipDirs = new Set(["_pack-template"]);
const packDirs = fs
  .readdirSync(techRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !skipDirs.has(d.name))
  .map((d) => d.name)
  .sort();

const PACK_FILES = ["README.md", "official-refs.md", "best-practices.md", "quality.md"];
const SLICE_FILES = ["use-these.md", "stop-using.md", "common-mistakes.md"];
// The template is copied to start a pack, so it must ship every file a pack needs (slice folder: slug-version/).
for (const f of [...PACK_FILES, ...SLICE_FILES.map((x) => `slug-version/${x}`)]) {
  if (!exists(path.join(techRoot, "_pack-template", f))) fail(`technologies/_pack-template/ missing ${f} — a copied template would not be a valid pack`);
}
const techReadme = read(path.join(techRoot, "README.md"));
for (const slug of packDirs) {
  if (!techReadme.includes(`technologies/${slug}/`) && !techReadme.includes(`[\`${slug}/\`]`)) {
    fail(`technologies/${slug}/ exists but is not listed in technologies/README.md packs table`);
  }

  const packDir = path.join(techRoot, slug);
  for (const req of PACK_FILES) {
    if (!exists(path.join(packDir, req))) {
      fail(`technologies/${slug}/ missing ${req}`);
    }
  }

  const refs = read(path.join(packDir, "official-refs.md"));
  if (!/Checked/i.test(refs)) {
    fail(`technologies/${slug}/official-refs.md has no Checked column/dates`);
  }
  const dates = [...refs.matchAll(/\b(20\d{2}-\d{2}-\d{2})\b/g)].map((m) => m[1]);
  if (dates.length === 0) {
    fail(`technologies/${slug}/official-refs.md has no YYYY-MM-DD Checked dates`);
  }

  const slices = fs
    .readdirSync(packDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith(`${slug}-`));
  if (slices.length === 0) {
    // allow packs that use alternate slice naming (e.g. rust-1.100 under rust/)
    const anySlice = fs
      .readdirSync(packDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== "node_modules");
    if (anySlice.length === 0) {
      fail(`technologies/${slug}/ has no version-slice directory`);
    } else {
      for (const slice of anySlice) {
        for (const f of SLICE_FILES) {
          if (!exists(path.join(packDir, slice.name, f))) {
            fail(`technologies/${slug}/${slice.name}/ missing ${f}`);
          }
        }
      }
    }
  } else {
    for (const slice of slices) {
      for (const f of SLICE_FILES) {
        if (!exists(path.join(packDir, slice.name, f))) {
          fail(`technologies/${slug}/${slice.name}/ missing ${f}`);
        }
      }
    }
  }
}

// README pack hub rows only: [`slug/`](slug/README.md)
for (const m of techReadme.matchAll(/\|\s*\[`([a-z0-9-]+)\/`\]\(\1\/README\.md\)/g)) {
  const slug = m[1];
  if (slug === "_pack-template") continue;
  if (!exists(path.join(techRoot, slug))) {
    fail(`technologies/README.md lists ${slug}/ but directory is missing`);
  }
}

// --- Coverage atlas must mention freshness + surfaces ---
const covReadme = read(path.join(coverageRoot, "README.md"));
if (!covReadme.includes("07-software-surfaces")) {
  fail("coverage/README.md must reference 07-software-surfaces");
}
if (!covReadme.includes("playbook-freshness") && !exists(path.join(playbookRoot, "07-judgment/playbook-freshness.md"))) {
  fail("playbook-freshness judgment missing");
}

const surfaces = read(path.join(coverageRoot, "07-software-surfaces.md"));
for (const slug of packDirs) {
  // language packs that map to surfaces — soft note only for unknown names
  if (["php", "javascript", "html", "css", "rust", "csharp", "dotnet"].includes(slug)) {
    const label =
      slug === "javascript"
        ? "JavaScript"
        : slug === "csharp"
          ? "C#"
          : slug === "dotnet"
            ? ".NET"
            : slug === "html"
              ? "HTML"
              : slug === "css"
                ? "CSS"
                : slug === "php"
                  ? "PHP"
                  : "Rust";
    if (slug === "rust" && !surfaces.includes("**Rust**")) {
      fail("coverage/07-software-surfaces.md missing Rust language row");
    }
    if (slug === "csharp" && !surfaces.includes("**C#**") && !surfaces.includes("C# / .NET")) {
      note(`surfaces file should mention ${label} when pack exists`);
    }
  }
}

// --- Agent harness packs: one README per harness; a pack that grew into a folder keeps the slice shape ---
// Every row of the "## Official references" table must carry its own Checked date.
function officialRefsDated(text) {
  const section = (text.split("## Official references")[1] || "").split(/\n## /)[0];
  const table = section.split("\n").filter((l) => /^\|/.test(l) && !/^\|[\s:|-]+\|\s*$/.test(l));
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const col = table.length ? cells(table[0]).findIndex((c) => /^checked$/i.test(c)) : -1;
  const rows = table.slice(1);
  return col >= 0 && rows.length > 0 && rows.every((r) => /^20\d{2}-\d{2}-\d{2}$/.test(cells(r)[col] || ""));
}
if (
  officialRefsDated("Pinned (checked 2026-01-01)\n## Official references\n| Topic | URL | Checked |\n|---|---|---|\n| Docs | https://example.org | |\n") ||
  officialRefsDated("## Official references\n| Topic | URL | Checked |\n|---|---|---|\n| Docs | https://example.org/2026-01-01/docs | |\n") ||
  !officialRefsDated("## Official references\n| Topic | URL | Checked |\n|---|---|---|\n| Docs | https://example.org | 2026-01-01 |\n")
) {
  fail("officialRefsDated self-test failed");
}
if (exists(agentsRoot)) {
  const skipAgentDirs = new Set(["_pack-template"]);
  const agentDirs = fs
    .readdirSync(agentsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !skipAgentDirs.has(d.name))
    .map((d) => d.name)
    .sort();
  const agentsReadme = read(path.join(agentsRoot, "README.md"));
  for (const slug of agentDirs) {
    if (!agentsReadme.includes("[`" + slug + "/`]")) {
      fail("agents/" + slug + "/ exists but is not listed in agents/README.md packs table");
    }
    const packDir = path.join(agentsRoot, slug);
    const readmePath = path.join(packDir, "README.md");
    if (!exists(readmePath)) {
      fail("agents/" + slug + "/README.md missing");
      continue;
    }
    const pack = read(readmePath);
    for (const h of ["## Official references", "## Use these", "## Stop using", "## Common mistakes"]) {
      if (!pack.includes(h)) fail("agents/" + slug + "/README.md is missing the \"" + h + "\" section");
    }
    if (!officialRefsDated(pack)) {
      fail("agents/" + slug + "/README.md: every official-reference row needs a YYYY-MM-DD Checked date");
    }
    for (const slice of fs.readdirSync(packDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const f of SLICE_FILES) {
        if (!exists(path.join(packDir, slice.name, f))) fail("agents/" + slug + "/" + slice.name + "/ missing " + f);
      }
    }
  }
  for (const m of agentsReadme.matchAll(/\|\s*\[`([a-z0-9-]+)\/`\]\(\1\/README\.md\)/g)) {
    if (!exists(path.join(agentsRoot, m[1]))) fail("agents/README.md lists " + m[1] + "/ but directory is missing");
  }
  note("agents packs scanned: " + agentDirs.length + " (" + agentDirs.join(", ") + ")");
} else {
  fail("software-factory-all-in-one/agents/ missing");
}

const aiAgentsCov = path.join(coverageRoot, "08-ai-agents.md");
if (!exists(aiAgentsCov)) fail("coverage/08-ai-agents.md missing");
if (!covReadme.includes("08-ai-agents")) {
  fail("coverage/README.md must reference 08-ai-agents");
}

// --- Judgment guides ↔ index (the index is the only list of guides) ---
const judgmentRoot = path.join(playbookRoot, "07-judgment");
const guides = fs.readdirSync(judgmentRoot).filter((f) => f.endsWith(".md") && f !== "README.md").sort();
const judgmentIndex = read(path.join(judgmentRoot, "README.md"));
for (const g of guides) {
  if (!judgmentIndex.includes(`](${g})`)) fail(`07-judgment/${g} is not linked from 07-judgment/README.md`);
}
for (const m of judgmentIndex.matchAll(/\]\(([a-z0-9-]+\.md)\)/g)) {
  if (!exists(path.join(judgmentRoot, m[1]))) fail(`07-judgment/README.md links a missing guide: ${m[1]}`);
}

// --- README facts are computed from the tree, never typed from memory ---
const readmeText = read(path.join(playbookRoot, "README.md"));
const agentPackCount = exists(agentsRoot)
  ? fs.readdirSync(agentsRoot, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "_pack-template").length
  : 0;
const methodDocCount = fs.readdirSync(playbookRoot).filter((f) => /^0\d-.+\.md$/.test(f)).length;
const facts = [
  { what: "judgment guides", n: guides.length, res: [/judgment_guides-(\d+)/g, /\b(\d+) (?:judgment )?guides\b/gi, /\|\s*Judgment guides\s*\|\s*\*\*(\d+)\*\*/g] },
  { what: "technology packs", n: packDirs.length, res: [/technology_packs-(\d+)/g, /\b(\d+) technology packs\b/gi, /\|\s*Technology packs\s*\|\s*\*\*(\d+)\*\*/g] },
  { what: "agent harness packs", n: agentPackCount, res: [/agent_harnesses-(\d+)/g, /\b(\d+) agent\/IDE packs\b/gi, /\|\s*AI agent harness packs\s*\|\s*\*\*(\d+)\*\*/g] },
  { what: "method docs", n: methodDocCount, res: [/\|\s*Method docs[^|]*\|\s*\*\*(\d+)\*\*/g] },
];
for (const f of facts) {
  let seen = 0;
  for (const re of f.res) {
    for (const m of readmeText.matchAll(re)) {
      seen++;
      if (Number(m[1]) !== f.n) fail(`README.md says ${m[1]} ${f.what} ("${m[0]}") but the kit has ${f.n}`);
    }
  }
  if (!seen) fail(`README.md must state the number of ${f.what} (computed: ${f.n})`);
}

// --- A placeholder that the README explains is one that the templates hold ---
{
  const root = path.join(playbookRoot, "templates");
  const held = new Set(fs.readdirSync(root, { recursive: true }).flatMap((f) => (fs.statSync(path.join(root, f)).isFile() ? read(path.join(root, f)).match(/\{\{[A-Z0-9_]+\}\}/g) ?? [] : [])));
  const told = [...readmeText.matchAll(/^\| `(\{\{[A-Z0-9_]+\}\})` \|/gm)].map((m) => m[1]);
  if (!told.length) fail("README.md must show what belongs in the {{PLACEHOLDERS}}");
  for (const name of told) if (!held.has(name)) fail(`README.md explains ${name}, which no template holds`);
}

// --- Percentages: coverage/README.md is the single owner; README may only cite them ---
const overall = covReadme.match(/Weighted overall coverage[^|]*\|\s*\*\*~?(\d+)%\*\*/);
if (!overall) fail("coverage/README.md must state the weighted overall coverage");
const badge = readmeText.match(/craft_coverage-~?(\d+)%25/);
if (overall && badge && badge[1] !== overall[1]) {
  fail(`README badge says ~${badge[1]}% but coverage/README.md says ~${overall[1]}%`);
}
const percentsIn = (text) => new Set([...text.matchAll(/(?<!\d)(\d{1,3})%/g)].map((m) => m[1]));
{
  const probe = percentsIn("covers 85% and ~7%");
  if (!probe.has("85") || !probe.has("7") || probe.has("5")) fail("percentage extraction self-test failed");
}
const atlasPercents = percentsIn(covReadme);
for (const m of readmeText.matchAll(/~\s*(?:\*\*)?(\d{1,3})%/g)) {
  if (!atlasPercents.has(m[1])) fail(`README.md cites ~${m[1]}% which does not appear in coverage/README.md`);
}

// --- Atlas rollups labelled "equal weight" are the rounded mean of their rows (the row %s stay judgment) ---
/** Column `col` of the table body rows between two headings: bold "**N**" values, plus any cell that is not one. */
function rowPercents(text, from, to, col) {
  const start = text.indexOf(from);
  if (start < 0) return { values: [], bad: [] };
  const end = text.indexOf(to, start + from.length);
  const isDelimiter = (l) => /^\|[\s:|-]+\|\s*$/.test(l);
  const lines = text.slice(start, end < 0 ? text.length : end).split("\n");
  // Body rows only: a header is the table row directly above a delimiter row.
  const cells = lines
    .filter((l, i) => /^\|/.test(l) && !isDelimiter(l) && !isDelimiter(lines[i + 1] || ""))
    .map((l) => (l.split("|")[col] || "").trim());
  const values = cells.map((c) => c.match(/^\*\*(\d+)\*\*$/)).filter(Boolean).map((m) => Number(m[1]));
  return { values, bad: cells.filter((c) => !/^\*\*\d+\*\*$/.test(c)) };
}
const roundedMean = (a) => Math.round(a.reduce((s, x) => s + x, 0) / a.length);
{
  const probe = rowPercents("## A\n| X | % |\n|---|---|\n| a | **10** |\n| b | **21** |\n| c | **~5** |\n| e | % |\n## B\n| d | **99** |", "## A", "## B", 2);
  if (roundedMean(probe.values) !== 16 || probe.bad.join() !== "**~5**,%") fail("atlas rollup self-test failed");
}
{
  // Each rollup is stated in its own file and copied only into the lines listed here; other text links instead.
  const covText = covReadme.replace(/\r\n/g, "\n");
  const kitReadme = readmeText.replace(/\r\n/g, "\n");
  const rollups = [
    {
      file: "07-software-surfaces.md", what: "industry-surface breadth", from: "## Scorecard by surface", to: "### Industry-surface rollup", col: 3,
      own: /\*\*Weighted readiness\*\*[^|]*\|\s*\*\*~(\d+)%\*\*/, count: /\*\*Surfaces listed\*\*\s*\|\s*(\d+)\s*\|/,
      copies: [["coverage/README.md", /\*\*Industry-surface breadth\*\*[^|]*\|\s*\*\*~(\d+)%\*\*/], ["coverage/README.md", /07-software-surfaces\.md\)[^\n]*\*\*~(\d+)%\*\* breadth/], ["README.md", /Industry-surface breadth[^\n]*\(~(\d+)%\)/]],
    },
    {
      file: "08-ai-agents.md", what: "AI-agent harness breadth", from: "### Global / US-led", to: "### Cross-cutting", col: 3,
      // Harness sections must sit above Cross-cutting, or the rollup silently leaves them out; below it only Rollup may follow.
      tail: { from: "### Cross-cutting", allowed: ["### Rollup"] },
      own: /\*\*Weighted harness readiness\*\*[^|]*\|\s*\*\*~(\d+)%\*\*/,
      copies: [["coverage/README.md", /\*\*AI-agent harness breadth\*\*[^|]*\|\s*\*\*~(\d+)%\*\*/], ["coverage/README.md", /08-ai-agents\.md\)[^\n]*\*\*~(\d+)%\*\* breadth/]],
    },
  ];
  const sources = { "coverage/README.md": covText, "README.md": kitReadme };
  for (const r of rollups) {
    const text = read(path.join(coverageRoot, r.file)).replace(/\r\n/g, "\n");
    const { values, bad } = rowPercents(text, r.from, r.to, r.col);
    if (!values.length) {
      fail(`coverage/${r.file}: no scorecard rows found for the ${r.what} rollup`);
      continue;
    }
    for (const c of bad) fail(`coverage/${r.file}: scorecard % cell "${c}" must be a bold whole number (**N**) so the ${r.what} rollup counts it`);
    if (r.tail) {
      // From Cross-cutting to the end of the scorecard (the next "## " heading, or the end of the file).
      const after = text.slice(text.indexOf(r.tail.from) + r.tail.from.length);
      const next = after.search(/^## /m);
      for (const h of (next < 0 ? after : after.slice(0, next)).match(/^### .+$/gm) || []) {
        if (!r.tail.allowed.some((a) => h.startsWith(a))) fail(`coverage/${r.file}: "${h}" sits below ${r.tail.from}, outside the ${r.what} rollup — move it above ${r.tail.from}`);
      }
    }
    const n = roundedMean(values);
    if (r.count) {
      const c = text.match(r.count);
      if (!c || Number(c[1]) !== values.length) fail(`coverage/${r.file} must state the number of scored rows (${values.length})`);
    }
    for (const [where, re] of [[`coverage/${r.file}`, r.own], ...r.copies]) {
      const m = (where.startsWith("coverage/0") ? text : sources[where]).match(re);
      if (!m) fail(`${where} must state the ${r.what} rollup`);
      else if (Number(m[1]) !== n) fail(`${where} says ~${m[1]}% ${r.what} but its ${values.length} rows average ${n}%`);
    }
  }
}

// --- Domain averages: the atlas table copies each domain file's own average (a file with several sub-averages,
// their rounded mean), and the craft-home overall is the rounded equal-weight mean of those domain cells ---
{
  const covText = covReadme.replace(/\r\n/g, "\n");
  const ownAverages = (text) => [...text.matchAll(/(?:Domain average[^\n]*?|coverage )[~≈]\s*(\d+)%/g)].map((m) => Number(m[1]));
  if (ownAverages("**Domain average (core): ~93%** x **Domain average (judgment): ~88%** **Workflow coverage ≈ 91%**").join() !== "93,88,91") {
    fail("ownAverages self-test failed");
  }
  const cells = [...covText.matchAll(/\[`(0\d-[\w-]+\.md)`\]\(\1\)\s*\|[^|\n]*\|[^|\n]*\|\s*\*\*(\d+)%\*\*/g)].map((m) => ({ file: m[1], pct: Number(m[2]) }));
  for (const { file, pct } of cells) {
    const own = ownAverages(read(path.join(coverageRoot, file)));
    if (own.length && roundedMean(own) !== pct) fail(`coverage/README.md lists ${file} at ${pct}% but the file states ${own.map((n) => `${n}%`).join(" and ")} (rounded mean ${roundedMean(own)}%)`);
  }
  const overall = cells.length ? roundedMean(cells.map((c) => c.pct)) : NaN;
  const copies = [
    ["coverage/README.md", covText, /\*\*Weighted overall coverage\*\*[^|]*\|\s*\*\*~(\d+)%\*\*/],
    ["README.md", readmeText, /Craft-home coverage \(domains 01–06\)\s*\|\s*\*\*~(\d+)%\*\*/],
    ["README.md", readmeText, /craft_coverage-~(\d+)%25/],
    ["README.md", readmeText, /~\*\*(\d+)%\*\* craft-home coverage/],
  ];
  for (const [where, text, re] of copies) {
    const m = text.match(re);
    if (!m) fail(`${where} must state the craft-home overall coverage`);
    else if (Number(m[1]) !== overall) fail(`${where} says ~${m[1]}% craft-home coverage but the ${cells.length} domain averages average ${overall}%`);
  }
}

// --- Decision IDs: every SF-NN cited resolves in DECISIONS.md; D-NN only in the product-log template ---
{
  const decisionsPath = path.join(playbookRoot, "DECISIONS.md");
  if (!exists(decisionsPath)) fail("DECISIONS.md (the kit decision log) is missing");
  else {
    const defined = new Set([...read(decisionsPath).matchAll(/^### (SF-\d{2})\b/gm)].map((m) => m[1]));
    // A range that starts at SF-01 describes the whole log, so it must end at the newest decision.
    // Ranges that start later ("SF-03 to SF-05") name a subset and are not checked.
    const ids = [...defined].sort();
    const staleRanges = (text, newest) =>
      [...text.matchAll(/\bSF-01\s*(?:…|\.\.\.?|–|—|-|to|through)\s*(?:SF-)?(\d{2})\b/g)]
        .filter((m) => `SF-${m[1]}` !== newest)
        .map((m) => m[0]);
    {
      const probe = "log (SF-01 … SF-15), SF-01 — SF-16, SF-01-15, SF-01..SF-12, SF-01 through SF-16, subset SF-03 to SF-05";
      if (staleRanges(probe, "SF-16").join("|") !== "SF-01 … SF-15|SF-01-15|SF-01..SF-12") fail("decision-range self-test failed");
    }
    const textFiles = [];
    (function walkText(dir) {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.name === ".git" || ent.name === "node_modules") continue;
        const p = path.join(dir, ent.name);
        if (ent.isDirectory()) walkText(p);
        else if (/\.(md|mdc|mjs|toml|json|ya?ml|txt|template)$/.test(ent.name)) textFiles.push(p);
      }
    })(playbookRoot);
    for (const file of textFiles) {
      const rel = path.relative(playbookRoot, file).split(path.sep).join("/");
      if (rel === "scripts/check-structure.mjs") continue;
      const text = read(file);
      for (const m of text.matchAll(/\bSF-(\d{2})\b/g)) {
        if (!defined.has(`SF-${m[1]}`)) fail(`${rel} cites SF-${m[1]}, which DECISIONS.md does not define`);
      }
      // CHANGELOG.md is history: a released entry keeps the range it had when it shipped.
      if (rel !== "CHANGELOG.md") {
        for (const r of staleRanges(text, ids.at(-1))) fail(`${rel} states "${r}" but DECISIONS.md runs ${ids[0]} … ${ids.at(-1)}`);
      }
      const productLog = rel === "templates/docs/DECISIONS.md" || rel.startsWith("templates/docs/decision-logs/");
      if (!productLog) {
        for (const m of text.matchAll(/\bD-(\d{2,3})\b/g)) {
          fail(`${rel} cites D-${m[1]} — kit text cites kit decisions (SF-NN); product IDs belong in a product's own log`);
        }
      }
    }
  }
}

// --- Every gate is wired into CI and named where contributors and agents look (no drift between lists) ---
// In CI the gate must be an executed step ("run: node scripts/<gate>"), not just a mention or a comment.
function runsGate(yaml, gate) {
  const escaped = gate.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // a single-line `run: node …` step, or a `node …` line inside a multi-line `run: |` block (comments never count)
  return new RegExp(`^\\s*(?:-\\s*)?(?:run:\\s*)?node\\s+scripts/${escaped}(?:\\s|$)`, "m").test(yaml);
}
if (
  !runsGate("      - run: node scripts/check-x.mjs", "check-x.mjs") ||
  !runsGate("        run: |\n          node scripts/check-x.mjs --flag", "check-x.mjs") ||
  runsGate("      # run: node scripts/check-x.mjs", "check-x.mjs") ||
  runsGate("      - name: node scripts/check-x.mjs", "check-x.mjs")
) {
  fail("runsGate self-test failed");
}
{
  const gates = fs.readdirSync(path.join(playbookRoot, "scripts")).filter((f) => /^check-.+\.mjs$/.test(f) && f !== "check-playbook-freshness.mjs");
  for (const [rel, label] of [[".github/workflows/ci.yml", "kit CI"], ["CONTRIBUTING.md", "CONTRIBUTING"], ["AGENTS.md", "AGENTS.md"], ["ARCHITECTURE.md", "ARCHITECTURE"], [".github/pull_request_template.md", "PR template"]]) {
    if (!exists(path.join(playbookRoot, rel))) {
      fail(`${rel} is missing`);
      continue;
    }
    const text = read(path.join(playbookRoot, rel));
    for (const g of gates) {
      const wired = rel.endsWith(".yml") ? runsGate(text, g) : text.includes(g);
      if (!wired) fail(`${label} (${rel}) does not ${rel.endsWith(".yml") ? "run" : "name"} the gate scripts/${g}`);
    }
  }
}

// --- Every workflow action (kit CI and template workflows) is pinned to a full commit SHA with its version comment ---
// Line scanner: `uses:` lines inside a block scalar (`run: |`, `>-`, `|2`, …) are text, not actions. Indents are
// measured from the mapping key (after any "- "). Content indent = key indent + an explicit indicator, else the
// indent of the first non-empty line, which must be deeper than the key; a less-indented line ends the scalar.
function actionRefs(yaml) {
  const found = []; // { ref, tail } for every uses: declaration outside block scalars
  let scalar = null; // { keyIndent, contentIndent }
  for (const line of yaml.split(/\r?\n/)) {
    const indent = line.match(/^ */)[0].length;
    if (scalar) {
      if (line.trim() === "") continue;
      if (scalar.contentIndent === null && indent > scalar.keyIndent) scalar.contentIndent = indent;
      if (scalar.contentIndent !== null && indent >= scalar.contentIndent) continue;
      scalar = null;
    }
    const m = line.match(/^\s*(?:#\s*)?(?:-\s*)?(?:uses|"uses"|'uses')\s*:\s*(\S+)(.*)$/);
    if (m) {
      found.push({ ref: m[1].replace(/^(["'])(.*)\1$/, "$2"), tail: m[2] }); // quoted YAML scalars are valid
    } else {
      // A key starts with a word character or quote, so "- # note: |" (a comment) can never open a scalar.
      const h = line.match(/^( *)(-\s+)?[\w"'][^:#]*:\s*[|>](?:[-+]?([1-9])|([1-9])?[-+]?)\s*(?:#.*)?$/);
      if (h) {
        const keyIndent = h[1].length + (h[2] ? h[2].length : 0);
        const explicit = Number(h[3] || h[4] || 0);
        scalar = { keyIndent, contentIndent: explicit ? keyIndent + explicit : null };
      }
    }
  }
  return found;
}
{
  const sha = "a".repeat(40);
  const probe = ["steps:", `  - uses: actions/checkout@${sha} # v1`, "  - run: |", `      echo "uses: actions/checkout@${"b".repeat(40)}"`].join("\n");
  if (actionRefs(probe).map((a) => a.ref).join() !== `actions/checkout@${sha}`) fail("actionRefs self-test failed: script text counted as an action");
}
// Local actions are part of the repository; container actions pin an image digest; the rest pin a commit SHA + version comment.
const unpinnedActions = (yaml) =>
  actionRefs(yaml)
    .filter(({ ref, tail }) => !(ref.startsWith("./") || (ref.startsWith("docker://") ? /@sha256:[0-9a-f]{64}$/.test(ref) : /@[0-9a-f]{40}$/.test(ref) && /#\s*v?\d/.test(tail))))
    .map(({ ref }) => ref);
if (
  unpinnedActions(
    [
      "      - uses: actions/checkout@v4",
      "      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0",
      "      #   uses: a/b@0123456789012345678901234567890123456789",
      "      - uses: ./local",
      "      - uses: docker://alpine:3.20",
      "      - uses : q/r@v1",
      "      - uses: docker://alpine@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      '      - uses: "c/d@0123456789012345678901234567890123456789" # v1.2.3',
      "      - uses: 'e/f@0123456789012345678901234567890123456789' # v1.2.3",
      "      - uses: './quoted-local'",
      '      - uses: "g/h@v2"',
      "      - run: |",
      "          cat <<'EOF'",
      "          uses: example/value",
      "          EOF",
      "        shell: bash",
      '      - "uses": i/j@v3',
      "      - name: after the script",
      "        uses: k/l@v1",
      "      - run: |2",
      "            echo start",
      "          uses: example/indented-script-text",
      "      - name: |",
      "        uses: m/n@v1",
      "      - # note: |",
      "        uses: o/p@v1",
    ].join("\n"),
  ).join() !== "actions/checkout@v4,a/b@0123456789012345678901234567890123456789,docker://alpine:3.20,q/r@v1,g/h@v2,i/j@v3,k/l@v1,m/n@v1,o/p@v1"
) {
  fail("unpinnedActions self-test failed");
}

// --- Workflow hardening (07-judgment/ci-hardening.md): least-privilege token, no privileged PR trigger,
// no attacker-controllable context pasted into a shell or github-script body (use env: instead) ---
// The attacker context is tested inside one whole ${{ … }} expression: an expression may itself contain "}"
// (format('{0}', …)) and even "}}" inside a quoted string (format('{{{0}}}', …)), so [^}]* guards and a
// lazy \}\} boundary would never reach the context. expressionSpans scans quote-aware: inside a '…' string
// ('' is an escaped quote) a }} does not close the expression.
// Name/ref/email/default_branch only count on attacker-side paths: *.head.*, *.author|user|sender.*,
// workflow_run.head_branch/display_title — maintainer-set values (pull_request.base.ref,
// issue.labels[*].name, assignees, merged_by) are not attacker input.
const EVENT_GROUPS = "issue|pull_request|comment|review|review_comment|pages|commits|head_commit|discussion|discussion_comment|workflow_run";
const ATTACKER_CONTEXT = new RegExp(
  "\\b(?:github\\.head_ref" +
    `|github\\.event\\.(?:${EVENT_GROUPS})\\b[\\w.*[\\]]*?\\.(?:title|body|message|label|page_name)` +
    `|github\\.event\\.(?:${EVENT_GROUPS})\\b[\\w.*[\\]]*?\\.(?:author|user|sender)\\.(?:name|email)` +
    "|github\\.event\\.(?:pull_request|workflow_run)\\b[\\w.*[\\]]*?\\.head\\.(?:ref|label|repo\\.default_branch)" +
    "|github\\.event\\.workflow_run\\b[\\w.*[\\]]*?\\.(?:head_branch|display_title)" +
    "|toJSON\\(\\s*github\\.event\\b[\\w.*[\\]]*)\\b"
);
function* expressionSpans(text) {
  let i = 0;
  while ((i = text.indexOf("${{", i)) !== -1) {
    const start = i;
    i += 3;
    let quoted = false;
    for (; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === "'") {
          if (text[i + 1] === "'") i++; // '' escaped quote stays inside the string
          else quoted = false;
        }
      } else if (c === "'") quoted = true;
      else if (c === "}" && text[i + 1] === "}") break;
    }
    if (i >= text.length) return; // unterminated ${{ — no expression, same as the old regex
    yield [start, i + 2];
    i += 2;
  }
}
// Flatten each ${{ }} to one canonical line: expressions ignore whitespace (newlines too) between tokens, and
// github['event'].issue["title"] reads the same context as github.event.issue.title ('' is YAML's escaped quote in
// a single-quoted scalar). The expression's newlines move after it, so the start line still counts right.
const canonicalExpressions = (text) => {
  let out = "";
  let last = 0;
  for (const [s, e] of expressionSpans(text)) {
    const expr = text.slice(s, e);
    out +=
      text.slice(last, s) +
      expr.replace(/\s*([.[\]])\s*/g, "$1").replace(/\[(''|['"])([\w-]+)\1\]/g, ".$2").replace(/\s+/g, " ") +
      "\n".repeat(expr.split("\n").length - 1);
    last = e;
  }
  return out + text.slice(last);
};
/** YAML allows the root mapping to be indented: measure it once, then read root keys relative to it. */
function rootedLines(yaml) {
  const raw = yaml.split(/\r?\n/);
  const rootIndent = (raw.find((l) => l.trim() !== "" && !/^\s*#/.test(l)) ?? "").match(/^ */)[0].length;
  return raw.map((l) => (l.startsWith(" ".repeat(rootIndent)) ? l.slice(rootIndent) : l));
}
// shortcut: a line scanner, not a YAML parser — it enforces the mechanical subset of 07-judgment/ci-hardening.md;
// switch to a parser dependency only if a real workflow shape slips past it.
function workflowHardeningIssues(yaml) {
  const issues = [];
  const lines = rootedLines(yaml);
  if (lines.some((l) => /^jobs\s*:/.test(l)) && !lines.some((l) => /^permissions\s*:/.test(l))) issues.push('no top-level "permissions:" (deny by default, grant per job)');
  const sink = (lineNo) => issues.push(`line ${lineNo}: attacker-controllable \${{ }} inside a script — pass it through env:`);
  // A run:/script: value (block, quoted or plain) continues on more-indented lines and the runner reads it whole,
  // so an expression may span lines: test the joined value, report the line the expression starts on.
  // A quoted value is decoded first, as the runner reads it: YAML '' is one ' in a single-quoted scalar, so
  // format(''{{{0}}}'', …) holds a quoted }} that must not close the expression. Only escapes that keep the
  // line count are decoded (\" and \\ in a double-quoted scalar), so reported lines stay right.
  const decode = (text) => {
    const quote = text.trimStart()[0];
    if (quote === "'") return text.replace(/''/g, "'");
    if (quote === '"') return text.replace(/\\(["\\])/g, "$1");
    return text;
  };
  const flush = () => {
    const text = canonicalExpressions(decode(body.lines.join("\n")));
    for (const [s, e] of expressionSpans(text)) {
      if (ATTACKER_CONTEXT.test(text.slice(s, e))) sink(body.first + text.slice(0, s).split("\n").length - 1);
    }
    body = null;
  };
  let body = null; // { indent of the run:/script: key, first line number, lines } while inside its value
  let inOn = false; // inside the top-level on: mapping, where triggers are declared
  lines.forEach((line, i) => {
    const indent = line.match(/^ */)[0].length;
    if (body !== null) {
      // A "#" line here is script text: the runner substitutes ${{ }} before the shell sees the comment.
      if (line.trim() === "" || indent > body.indent) {
        body.lines.push(line);
        return;
      }
      flush();
    }
    if (/^\s*#/.test(line)) return;
    const onKey = line.match(/^(?:on|"on"|'on')\s*:(.*)$/);
    if (onKey) inOn = true;
    else if (/^\S/.test(line)) inOn = false;
    if (inOn && /\bpull_request_target\b/.test(onKey ? onKey[1] : line)) issues.push(`line ${i + 1}: pull_request_target trigger (runs fork code paths with a write token and secrets)`);
    const key = line.match(/^( *)(-\s+)?(?:run|script)\s*:\s*(.*)$/);
    if (key) body = { indent: key[1].length + (key[2] ? key[2].length : 0), first: i + 1, lines: [key[3]] };
  });
  if (body !== null) flush();
  // Every step from its "- " to the next one of its level. No workflow of the kit pushes with git.
  lines.forEach((line, i) => {
    const step = line.match(/^( *)- /);
    if (!step) return;
    const end = lines.findIndex((l, j) => j > i && l.trim() && l.match(/^ */)[0].length <= step[1].length);
    const text = lines.slice(i, end < 0 ? undefined : end).filter((l) => !/^\s*#/.test(l));
    if (text.some((l) => /^ *(?:- +)?uses\s*:\s*["']?actions\/checkout@/.test(l)) && !text.some((l) => /^ +persist-credentials\s*:\s*["']?false\b/.test(l))) issues.push(`line ${i + 1}: checkout leaves the token on disk (persist-credentials: false)`);
  });
  return issues;
}
if (
  workflowHardeningIssues(
    [
      "name: Reject pull_request_target",
      "on:",
      "  pull_request_target:",
      "jobs:",
      "  a:",
      "    steps:",
      "      - env:",
      "          TITLE: ${{ github.event.pull_request.title }}",
      '        run: echo "$TITLE"',
      '      - run: echo "${{ github.event.issue.title }}"',
      "      - run: |",
      "          git checkout ${{ github.head_ref }}",
      "          # Issue: ${{ github.event.issue.body }}",
      "          echo ${{ github.event.pull_request['title'] }}",
      "          echo ${{ github.event.pull_request.number }}",
      '          echo "${{',
      '          github.event.issue.title }}"',
      "        shell: bash",
      "      - uses: actions/github-script@0123456789012345678901234567890123456789 # v8.0.0",
      "        with:",
      "          script: |",
      "            console.log(`${{ github.event.comment.body }}`)",
      "      # - run: echo ${{ github.event.issue.body }}",
      "      - name: ${{ github.event.pull_request.title }}",
      "      - run: 'echo \"${{",
      "          github.event.issue.title }}\"'",
      "      - run: echo \"${{ github['event'].issue.title }}\"",
      "      - run: |",
      "          echo ${{ github.event.review.body }}",
      "      - run: 'echo \"${{ github.event.issue[''title''] }}\"'",
      "      - run: |",
      '          echo "${{ github[',
      "            'event'].issue.title }}\"",
      "          echo ${{ github.event.issue.number }}",
      "          echo ${{ github.event.comment.body }}",
    ].join("\n"),
  ).join("|") !==
    ['no top-level "permissions:" (deny by default, grant per job)', "line 3: pull_request_target trigger (runs fork code paths with a write token and secrets)"]
      .concat([10, 12, 13, 14, 16, 22, 25, 27, 29, 30, 32, 35].map((n) => `line ${n}: attacker-controllable \${{ }} inside a script — pass it through env:`))
      .join("|") ||
  workflowHardeningIssues(["  on: pull_request_target", "  permissions: {}", "  jobs:", "    a:", "      steps:", "        - run: echo ok"].join("\n")).join("|") !==
    "line 1: pull_request_target trigger (runs fork code paths with a write token and secrets)"
) {
  fail("workflowHardeningIssues self-test failed");
}
{
  const kept = (...step) => workflowHardeningIssues(["permissions: {}", "jobs:", "  a:", "    steps:", ...step, "      - run: echo persist-credentials: false"].join("\n")).filter((i) => i.includes("token on disk")).length;
  const use = "uses: actions/checkout@0123456789012345678901234567890123456789 # v7.0.1";
  if (kept(`      - ${use}`) !== 1 || kept("      - name: Get the code", `        ${use}`, "        with:", "          # persist-credentials: false", "          fetch-depth: 0") !== 1 || kept(`      - ${use}`, "        with:", "          fetch-depth: 0", "          persist-credentials: false") !== 0) fail("the checkout rule of workflowHardeningIssues failed its self-test");
}
// FR-W5: an expression containing "}" before the attacker context (format('{0}', …)) must still be flagged.
{
  const attackerHits = (yaml) =>
    workflowHardeningIssues(yaml).filter((i) => i.includes("attacker-controllable")).length;
  const probe = (runLine) =>
    ["permissions: {}", "jobs:", "  a:", "    steps:", `      - run: ${runLine}`].join("\n");
  if (
    attackerHits(probe(`echo "\${{ format('{0}', github.event.issue.title) }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ github.event.issue.title }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ github.event.issue.number }}"`)) !== 0
  ) {
    fail("workflowHardeningIssues FR-W5 probe failed");
  }
}
// REVIEW-01 R3: a }} inside a quoted string must not close the expression early; adjacent expressions
// and quoted non-attacker context must still scan correctly.
{
  const attackerHits = (yaml) =>
    workflowHardeningIssues(yaml).filter((i) => i.includes("attacker-controllable")).length;
  const probe = (runLine) =>
    ["permissions: {}", "jobs:", "  a:", "    steps:", `      - run: ${runLine}`].join("\n");
  if (
    attackerHits(probe(`echo "\${{ format('{{{0}}}', github.event.issue.title) }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ format('it''s }}', github.event.issue.title) }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ github.event.issue.title }}\${{ github.event.issue.body }}"`)) !== 2 ||
    attackerHits(probe(`echo "\${{ format('}}', github.event.issue.number) }}"`)) !== 0 ||
    // K4: in a single-quoted scalar the quotes are '' — decoded before the quote-aware scan.
    attackerHits(probe(`'echo "\${{ format(''{{{0}}}'', github.event.issue.title) }}"'`)) !== 1 ||
    attackerHits(probe(`"echo \\"\${{ format('{{{0}}}', github.event.issue.title) }}\\""`)) !== 1 ||
    attackerHits(probe(`'echo "\${{ format(''}}'', github.event.issue.number) }}"'`)) !== 0
  ) {
    fail("workflowHardeningIssues quote-aware boundary probe failed");
  }
}
// FR-W4: workflow_run fields, pull_request.head.repo.default_branch and toJSON(github.event…) are attacker-set.
{
  const attackerHits = (yaml) =>
    workflowHardeningIssues(yaml).filter((i) => i.includes("attacker-controllable")).length;
  const probe = (runLine) =>
    ["permissions: {}", "jobs:", "  a:", "    steps:", `      - run: ${runLine}`].join("\n");
  if (
    attackerHits(probe(`echo "\${{ github.event.workflow_run.head_branch }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ github.event.workflow_run.head_commit.message }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ github.event.pull_request.head.repo.default_branch }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ toJSON(github.event) }}"`)) !== 1
  ) {
    fail("workflowHardeningIssues FR-W4 probe failed");
  }
}
// FR-W7: maintainer-set values are not attacker input; untrusted name/ref paths still are.
{
  const attackerHits = (yaml) =>
    workflowHardeningIssues(yaml).filter((i) => i.includes("attacker-controllable")).length;
  const probe = (runLine) =>
    ["permissions: {}", "jobs:", "  a:", "    steps:", `      - run: ${runLine}`].join("\n");
  if (
    attackerHits(probe(`echo "\${{ github.event.pull_request.base.ref }}"`)) !== 0 ||
    attackerHits(probe(`echo "\${{ github.event.issue.labels[0].name }}"`)) !== 0 ||
    attackerHits(probe(`echo "\${{ github.event.pull_request.head.ref }}"`)) !== 1 ||
    attackerHits(probe(`echo "\${{ github.event.head_commit.author.name }}"`)) !== 1
  ) {
    fail("workflowHardeningIssues FR-W7 probe failed");
  }
}
// hashFiles() is unavailable in a job-level `if` (no workspace yet): GitHub rejects the whole workflow.
// Reads nesting, not a fixed indent: job ids are the first level under `jobs:`, job keys the first level
// under an id; step conditions sit deeper (inside `- ` list items) and are allowed.
function jobLevelHashFiles(yaml) {
  const issues = [];
  const lines = rootedLines(yaml);
  const indentOf = (line) => line.length - line.trimStart().length;
  let inJobs = false;
  let idIndent = -1;
  let keyIndent = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const indent = indentOf(line);
    if (indent === 0) {
      inJobs = /^jobs\s*:/.test(line);
      idIndent = keyIndent = -1;
      continue;
    }
    if (!inJobs) continue;
    if (idIndent < 0 || indent <= idIndent) {
      idIndent = indent;
      keyIndent = -1;
      continue;
    }
    if (keyIndent < 0 && !line.trimStart().startsWith("-")) keyIndent = indent;
    if (indent !== keyIndent || !/^\s*if\s*:/.test(line)) continue;
    // The condition may continue on deeper lines (block scalars like `if: >-`).
    let condition = line;
    for (let j = i + 1; j < lines.length && (!lines[j].trim() || indentOf(lines[j]) > keyIndent); j++) {
      if (!/^\s*#/.test(lines[j])) condition += `\n${lines[j]}`;
    }
    if (/\bhashFiles\s*\(/.test(condition)) issues.push(`line ${i + 1}: hashFiles() in a job-level "if" (allowed only in step conditions)`);
  }
  return issues;
}
if (
  jobLevelHashFiles(["jobs:", "  a:", "    if: hashFiles('x') != ''", "    steps:", "      - if: hashFiles('x') != ''", "        run: echo"].join("\n")).join("|") !==
    `line 3: hashFiles() in a job-level "if" (allowed only in step conditions)` ||
  jobLevelHashFiles(["  jobs:", "    a:", "      if: hashFiles('x') != ''", "      runs-on: x"].join("\n")).length !== 1 ||
  jobLevelHashFiles(["jobs:", " a:", "  runs-on: ubuntu-latest", "  steps:", "  - run: echo ok", "    if: hashFiles('x') != ''"].join("\n")).length !== 0 ||
  jobLevelHashFiles(["jobs:", " a:", "  if: hashFiles('x') != ''", " b:", "  runs-on: x"].join("\n")).join("|") !==
    `line 3: hashFiles() in a job-level "if" (allowed only in step conditions)` ||
  jobLevelHashFiles(["jobs:", "  a:", "    if: >-", "      hashFiles('x') != ''", "    runs-on: x", "    steps:", "      - run: echo"].join("\n")).join("|") !==
    `line 3: hashFiles() in a job-level "if" (allowed only in step conditions)` ||
  jobLevelHashFiles(["jobs:", "  a:", "    if: >-", "      github.event_name == 'push'", "    steps:", "      - if: hashFiles('x') != ''", "        run: echo"].join("\n")).length !== 0 ||
  jobLevelHashFiles(["jobs:", "  a:", "    if: github.event_name == 'push'", "      # hashFiles('x') only in steps", "    runs-on: x"].join("\n")).length !== 0
) {
  fail("jobLevelHashFiles self-test failed");
}
{
  const workflows = [];
  (function walkYaml(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === ".git" || ent.name === "node_modules") continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walkYaml(p);
      else if (/\.ya?ml$/.test(ent.name) && /(^|[\\/])(workflows|github-actions)[\\/]/.test(p)) workflows.push(p);
    }
  })(playbookRoot);
  // Dependabot bumps only the kit's own .github/workflows; one pin per action makes every template move with it.
  const pins = new Map(); // action -> Map(sha -> first file)
  for (const file of workflows) {
    const rel = path.relative(playbookRoot, file).split(path.sep).join("/");
    for (const a of unpinnedActions(read(file))) fail(`${rel}: "${a}" must be pinned to a full commit SHA with a "# vX.Y.Z" comment`);
    for (const issue of workflowHardeningIssues(read(file))) fail(`${rel}: ${issue} (07-judgment/ci-hardening.md)`);
    for (const issue of jobLevelHashFiles(read(file))) fail(`${rel}: ${issue}`);
    for (const { ref } of actionRefs(read(file))) {
      const m = ref.match(/^([\w.-]+\/[\w./-]+)@([0-9a-f]{40})$/);
      if (!m) continue;
      if (!pins.has(m[1])) pins.set(m[1], new Map());
      if (!pins.get(m[1]).has(m[2])) pins.get(m[1]).set(m[2], rel);
    }
  }
  for (const [action, shas] of pins) {
    if (shas.size > 1) fail(`${action} is pinned to ${shas.size} different SHAs (${[...shas].map(([sha, f]) => `${sha.slice(0, 7)} in ${f}`).join(", ")}) — move every copy to the newest release`);
  }
}

// --- Template placeholders are {{UPPER_SNAKE}}: the form doctor and agents search for when filling a product.
// Workflow expressions (${{ … }}) and API-client variables ({{baseUrl}}) start lowercase or with a space. ---
const badPlaceholders = (text) => [...text.matchAll(/\{\{[A-Z][^}]*\}\}|\[(?:Product|Product name|Company)\](?!\()/g)].map((m) => m[0]).filter((p) => !/^\{\{[A-Z0-9_]+\}\}$/.test(p));
if (badPlaceholders("{{PRODUCT}} {{MONTH YEAR}} [Product] {{YES/NO}} ${{ github.sha }} {{baseUrl}} [Product](x)").join("|") !== "{{MONTH YEAR}}|[Product]|{{YES/NO}}") {
  fail("badPlaceholders self-test failed");
}
(function walkTemplates(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkTemplates(p);
    else if (/\.(md|mdc|template)$/.test(ent.name)) {
      for (const bad of badPlaceholders(read(p))) fail(`${path.relative(playbookRoot, p).split(path.sep).join("/")}: placeholder "${bad}" must be {{UPPER_SNAKE}}`);
    }
  }
})(path.join(playbookRoot, "templates"));

// --- No invisible or bidi-control characters in kit text: agents read these files as instructions, and hidden
// text (zero-width, bidi overrides — "Trojan Source") can say something a reviewer never sees (07-judgment/agent-skills.md) ---
const chr = (...codes) => String.fromCharCode(...codes); // built at runtime so this file holds no hidden characters itself
const HIDDEN_RANGES = [[0x200b, 0x200f], [0x061c, 0x061c], [0x2060, 0x2060], [0xfeff, 0xfeff], [0x202a, 0x202e], [0x2066, 0x2069]];
const HIDDEN_CHAR = new RegExp(`[${HIDDEN_RANGES.map(([a, b]) => `${chr(a)}-${chr(b)}`).join("")}]`);
if (!HIDDEN_CHAR.test(`a${chr(0x200b)}b`) || !HIDDEN_CHAR.test(chr(0x202e)) || HIDDEN_CHAR.test(`plain ${chr(0x639, 0x631, 0x628)} text`)) fail("HIDDEN_CHAR self-test failed");
(function walkText(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkText(p);
    else if (/\.(md|mdc|mjs|js|ts|json|ya?ml|toml|txt|html|css)$/i.test(ent.name)) {
      const lines = read(p).split(/\r?\n/);
      const at = lines.findIndex((l) => HIDDEN_CHAR.test(l));
      if (at !== -1) fail(`${path.relative(playbookRoot, p).split(path.sep).join("/")}:${at + 1}: invisible or bidi-control character (U+200B–U+200F, U+061C, U+2060, U+FEFF, U+202A–U+202E, U+2066–U+2069)`);
    }
  }
})(playbookRoot);

// --- SF-37: kit Markdown never cites a never-evidence host (blogs, forums, social, tutorials) as a source ---
{
  const { hosts } = JSON.parse(read(path.join(playbookRoot, "scripts", "untrusted-source-hosts.json")));
  const untrustedHost = (url) => {
    let host;
    try { host = new URL(url).hostname.toLowerCase().replace(/\.$/, ""); } catch { return null; } // "medium.com." is the same host
    return hosts.find((h) => host === h || host.endsWith(`.${h}`)) ?? null;
  };
  const linksIn = (line) => [...line.matchAll(/https?:\/\/[^\s)<>\]"'`]+/gi)].map((m) => m[0]); // schemes are case-insensitive
  if (untrustedHost("https://dev.to/x") !== "dev.to" || untrustedHost("https://blog.medium.com/a") !== "medium.com" || untrustedHost("https://developer.android.com/x") || untrustedHost("https://notx.com/a")) fail("untrustedHost self-test failed");
  if (linksIn("see HTTPS://DEV.TO/x and Http://Medium.com/y").map(untrustedHost).join(",") !== "dev.to,medium.com") fail("linksIn self-test failed (uppercase schemes must be caught)");
  if (untrustedHost("https://medium.com./a") !== "medium.com" || untrustedHost("https://blog.medium.com./a") !== "medium.com" || untrustedHost("https://notx.com./a")) fail("untrustedHost self-test failed (a terminal DNS dot must be caught)");
  (function walkLinks(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === ".git" || ent.name === "node_modules") continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walkLinks(p);
      else if (/\.mdc?$/i.test(ent.name)) {
        read(p).split(/\r?\n/).forEach((line, i) => {
          for (const url of linksIn(line)) {
            const h = untrustedHost(url);
            if (h) fail(`${path.relative(playbookRoot, p).split(path.sep).join("/")}:${i + 1}: cites ${h}, which is never evidence (SF-37); cite the primary source`);
          }
        });
      }
    }
  })(playbookRoot);
  // A guide that leans on an outside page says when somebody last read it.
  const undated = (text) => linksIn(text).length > 0 && !/\b20\d{2}-\d{2}-\d{2}\b/.test(text);
  if (!undated("see https://example.com/a") || undated("see https://example.com/a, checked 2026-01-31") || undated("no link")) fail("undated self-test failed");
  for (const f of fs.readdirSync(path.join(playbookRoot, "07-judgment"))) {
    if (f.endsWith(".md") && undated(read(path.join(playbookRoot, "07-judgment", f)))) fail(`07-judgment/${f} links to an outside source without a check date (SF-37): read the source and add "checked YYYY-MM-DD"`);
  }
}

// --- CHANGELOG: [Unreleased] first; releases "## [X.Y.Z] - YYYY-MM-DD", newest first, non-empty, with link references ---
{
  const cl = read(path.join(playbookRoot, "CHANGELOG.md")).replace(/\r\n/g, "\n");
  const heads = [...cl.matchAll(/^## \[([^\]]+)\](.*)$/gm)].map((m) => ({ name: m[1], rest: m[2].trim(), index: m.index }));
  if (!heads.length || heads[0].name !== "Unreleased") fail("CHANGELOG.md must start its entries with ## [Unreleased]");
  const versions = heads.slice(1);
  const newer = (a, b) => {
    const x = a.split(".").map(Number);
    const y = b.split(".").map(Number);
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
    return false;
  };
  versions.forEach((v, i) => {
    if (!/^\d+\.\d+\.\d+$/.test(v.name) || !/^- \d{4}-\d{2}-\d{2}$/.test(v.rest)) {
      fail(`CHANGELOG.md heading "## [${v.name}] ${v.rest}" must read "## [X.Y.Z] - YYYY-MM-DD"`);
    }
    if (i > 0 && !newer(versions[i - 1].name, v.name)) fail(`CHANGELOG.md versions must be newest first (${versions[i - 1].name} before ${v.name})`);
    const after = cl.slice(v.index).split("\n").slice(1);
    const next = after.findIndex((l) => /^## /.test(l));
    // link definitions (the footer or a section's own) are not visible release content
    const content = after.slice(0, next < 0 ? after.length : next).filter((l) => !/^\[[^\]]+\]:\s*\S/.test(l));
    if (!content.join("\n").trim()) fail(`CHANGELOG.md section ${v.name} is empty`);
    const hollow = /^(### .+)\n+(?=### |$(?![^]))/m.exec(content.join("\n"));
    if (hollow) fail(`CHANGELOG.md section ${v.name} has nothing under "${hollow[1]}"`);
  });
  // npm, the tag and the notes carry one number (SF-56), and a pushed tag never moves, so they must agree before it.
  const packageVersion = JSON.parse(read(path.join(playbookRoot, "package.json"))).version;
  if (packageVersion !== versions[0]?.name) fail(`package.json is ${packageVersion} but the newest CHANGELOG.md release is ${versions[0]?.name}`);
  if (versions.length && !new RegExp(`^\\[Unreleased\\]: https://\\S+/compare/v${escapeRegExp(versions[0].name)}\\.\\.\\.HEAD$`, "m").test(cl)) {
    fail(`CHANGELOG.md [Unreleased] must compare from the newest release: …/compare/v${versions[0].name}...HEAD`);
  }
  for (const h of heads) {
    const ref = new RegExp(`^\\[${escapeRegExp(h.name)}\\]: https://`, "m");
    if (!ref.test(cl)) fail(`CHANGELOG.md is missing the link reference for [${h.name}]`);
  }
  // A link without its section is a published release whose entry was lost.
  for (const [, name] of cl.matchAll(/^\[([^\]]+)\]: https:\/\/\S+\/releases\/tag\//gm)) if (!heads.some((h) => h.name === name)) fail(`CHANGELOG.md links the release ${name} but has no section for it`);
}


// --- "file.md § Heading" names a heading of that file (CHANGELOG and DECISIONS tell history and keep the names of their day) ---
{
  const words = (s) => s.toLowerCase().replace(/[`*]/g, "").trim().split(/\s+/);
  const headings = new Map();
  const pages = [];
  (function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, ent.name);
      if (ent.isDirectory() && ent.name !== "node_modules" && ent.name !== ".git") walk(abs);
      else if (/\.mdc?$/.test(ent.name)) pages.push(path.relative(playbookRoot, abs).split(path.sep).join("/"));
    }
  })(playbookRoot);
  for (const page of pages) headings.set(page, [...read(path.join(playbookRoot, page)).matchAll(/^#{1,6} (.+?)\r?$/gm)].map((m) => words(m[1])));
  /** The words the name and a heading share count: "§ Modes teaches …" names "Modes", and "§ 5" or "§ 5 Progress" the fifth. */
  const names = (text, heading) => {
    const number = text.match(/^\d+/)?.[0];
    if (number) return heading[0].replace(/[.)]$/, "") === number;
    const said = words(text.split(/[,.;:()"\]·+→—]|\s\d/)[0]);
    const title = /^\d+[.)]?$/.test(heading[0]) ? heading.slice(1) : heading;
    const shared = title.findIndex((w, i) => w.replace(/[,.;:]$/, "") !== said[i]);
    return (shared < 0 ? title.length : shared) >= Math.min(2, said.length, title.length);
  };
  const lost = (text) => [...text.matchAll(/([\w.\/-]+\.mdc?)[`"]*(?:\]\([^)\s]*\))? § ?(\w[^\n|]*)/g)].filter(([, file, name]) => {
    const wanted = file.replace(/^(?:\.\.?\/)+/, "");
    const same = pages.filter((p) => [p, `/${p}`.replace(".template.", ".")].some((at) => at === wanted || at.endsWith(`/${wanted}`)));
    return same.length && !same.some((p) => headings.get(p).some((h) => names(name, h)));
  });
  if (lost("`00-USAGE.md` § No such heading | x").length !== 1 || lost("`02-DELIVERY.md` § 99 x").length !== 1) fail("the check of § names finds nothing");
  for (const page of pages) {
    if (page === "CHANGELOG.md" || page === "DECISIONS.md") continue;
    for (const [, file, name] of lost(read(path.join(playbookRoot, page)))) fail(`${page}: ${file} has no heading "${name.slice(0, 60)}"`);
  }
}

// --- The front pages name every launch market that has a pack ---
for (const f of ["README.md", "llms.txt"]) {
  const line = read(path.join(playbookRoot, f)).split(/\r?\n/).find((l) => l.includes("launch-market packs")) ?? "";
  for (const slug of fs.readdirSync(path.join(playbookRoot, "markets")).filter((n) => !/^_|\.md$/.test(n))) if (!line.toLowerCase().replaceAll(" ", "-").includes(slug.split("-")[0])) fail(`${f}: the line about launch-market packs does not name ${slug}`);
}

// --- On-demand library packs: one README.md per pack ↔ index ↔ required sections ↔ Checked dates (SF-25) ---
// Each pack is a single file so an agent reads one pattern or locale in one open; extra files fail.
const packLibraries = [
  {
    lib: "design-patterns",
    sections: ["## Use when", "## Avoid when", "## Problem and solution", "## Applicability", "## Implementation", "## Trade-offs", "## Relations", "## Sources"],
  },
  {
    lib: "architecture-patterns",
    sections: ["## Problem and forces", "## Naive approach and why it fails", "## Solution", "## Use when", "## Avoid when", "## Simpler alternative first", "## Relations", "## Sources"],
  },
  {
    lib: "system-design",
    sections: ["## Problem and forces", "## Naive approach and why it fails", "## Solution", "## Use when", "## Avoid when", "## Simpler alternative first", "## Relations", "## Sources"],
  },
  {
    lib: "languages",
    sections: ["## UI / UX", "## Frontend", "## Backend / API", "## Data and search", "## Pitfalls", "## Sources"],
    englishOutsideCode: true,
  },
  {
    lib: "business-domains",
    sections: [
      "## Typical classification", "## Core entities", "## Critical workflows and invariants", "## Compliance and security traps",
      "## Scaling and concurrency bottlenecks", "## Never do / must do", "## Best practices", "## Common mistakes",
      "## Production readiness checklist", "## Architecture defaults", "## Kit homes", "## Sources",
    ],
    englishOutsideCode: true,
  },
  {
    lib: "markets",
    sections: [
      "## Market snapshot", "## Target audience", "## Language, culture and design", "## Payments and pricing", "## Laws by area",
      "## Restricted and licensed activities", "## Infrastructure and delivery", "## Ideas that fail here", "## Best practices",
      "## Common mistakes", "## Launch readiness checklist", "## Kit homes", "## Sources",
    ],
    englishOutsideCode: true,
  },
  {
    lib: "code-quality",
    sections: ["## Principle", "## Why it matters", "## Best practices", "## Common mistakes", "## Example", "## Review checklist", "## Relations", "## Sources"],
    englishOutsideCode: true,
  },
  {
    lib: "freelance/platforms",
    sections: [
      "## Platform snapshot", "## How a project runs", "## Money and fees", "## Rules that get accounts suspended",
      "## Winning a proposal here", "## Common mistakes", "## Checklist before sending a proposal", "## Sources",
    ],
    englishOutsideCode: true,
  },
  {
    lib: "freelance/projects",
    sections: [
      "## What clients ask for", "## Listings seen", "## What the client actually needs", "## Questions to ask before quoting",
      "## Estimate and plan", "## Ready building blocks", "## Best practices", "## Common mistakes", "## Acceptance checklist",
      "## Proposal angle", "## Kit homes", "## Sources",
    ],
    englishOutsideCode: true,
  },
];
// Arabic script in every BMP Arabic block: base, supplement, extended-B and -A, and both presentation-form blocks.
const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u0870-\u089F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/;
if (!ARABIC_SCRIPT.test("\uFEB3\uFEFC\uFEE1") || !ARABIC_SCRIPT.test("\u0633") || !ARABIC_SCRIPT.test("\u0870") || ARABIC_SCRIPT.test("plain English")) {
  fail("ARABIC_SCRIPT self-test failed");
}
/** Problems with one pack folder; empty when it is well-formed. */
function packIssues(dir, { sections, englishOutsideCode }) {
  const issues = [];
  const extra = fs.readdirSync(dir).filter((f) => f !== "README.md");
  if (extra.length) issues.push(`must be one README.md (found ${extra.join(", ")})`);
  if (!exists(path.join(dir, "README.md"))) return [...issues, "missing README.md"];
  const text = read(path.join(dir, "README.md"));
  const lines = text.split(/\r?\n/);
  for (const s of sections) if (!lines.includes(s)) issues.push(`README.md lacks "${s}"`);
  const sources = text.slice(text.indexOf("## Sources"));
  if (!/\b20\d{2}-\d{2}-\d{2}\b/.test(sources)) issues.push("README.md has no YYYY-MM-DD Checked dates in Sources");
  // Instructions stay English (SF-21); a locale's own characters may appear only as `code` examples.
  if (englishOutsideCode && ARABIC_SCRIPT.test(text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, ""))) {
    issues.push("README.md must stay English-only outside code spans (SF-21)");
  }
  return issues;
}
for (const spec of packLibraries) {
  const libRoot = path.join(playbookRoot, spec.lib);
  if (!exists(libRoot)) continue;
  const index = read(path.join(libRoot, "README.md"));
  const dirs = fs
    .readdirSync(libRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  for (const slug of dirs) {
    if (slug !== "_pack-template" && !index.includes("[`" + slug + "/`](" + slug + "/README.md)")) {
      fail(`${spec.lib}/${slug}/ exists but is not listed in ${spec.lib}/README.md index`);
    }
    // The template is checked for shape too, so new packs copied from it start well-formed.
    const issues = packIssues(path.join(libRoot, slug), spec).filter((i) => slug !== "_pack-template" || !/Checked dates/.test(i));
    for (const issue of issues) fail(`${spec.lib}/${slug}/ ${issue}`);
  }
  for (const m of index.matchAll(/\|\s*\[`([a-z0-9-]+)\/`\]\(\1\/README\.md\)/g)) {
    if (!exists(path.join(libRoot, m[1]))) fail(`${spec.lib}/README.md lists ${m[1]}/ but the folder is missing`);
  }
  note(`${spec.lib} packs scanned: ${dirs.filter((d) => d !== "_pack-template").length}`);
}
// Probe (SF-15): a broken fixture must fail the same checks.
{
  const probeDir = fs.mkdtempSync(path.join(os.tmpdir(), "pack-probe-"));
  try {
    fs.writeFileSync(path.join(probeDir, "README.md"), "# probe\n\n## UI / UX\n\nفي\n\n## Sources\n\nnone\n");
    fs.writeFileSync(path.join(probeDir, "extra.md"), "# split file\n");
    const issues = packIssues(probeDir, packLibraries[3]);
    const expected = ["must be one README.md (found extra.md)", 'README.md lacks "## Frontend"', "README.md has no YYYY-MM-DD Checked dates in Sources", "README.md must stay English-only outside code spans (SF-21)"];
    if (!expected.every((e) => issues.includes(e))) fail(`pack structure probe self-test failed: ${issues.join(" | ")}`);
    fs.writeFileSync(path.join(probeDir, "README.md"), "# probe\n\nexample `في`\n");
    if (packIssues(probeDir, { sections: [], englishOutsideCode: true }).some((i) => /English-only/.test(i))) fail("pack probe: Arabic inside a code span must be allowed");
  } finally {
    fs.rmSync(probeDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

// --- Company role playbooks: dirs ↔ roles table ↔ two files ↔ required sections ↔ English-only ---
{
  const companyRoot = path.join(playbookRoot, "company");
  if (exists(companyRoot)) {
    const required = {
      "README.md": ["## Mission", "## Open when", "## Decides / does not decide", "## Outputs", "## Hand-offs", "## Kit homes", "## Sources"],
      "playbook.md": ["## Method", "## Quality bar", "## Anti-patterns", "## Questions that open the work"],
    };
    const roleIssues = (dir) => {
      const issues = [];
      for (const [file, sections] of Object.entries(required)) {
        const p = path.join(dir, file);
        if (!exists(p)) {
          issues.push(`missing ${file}`);
          continue;
        }
        const text = read(p);
        for (const s of sections) if (!text.split(/\r?\n/).includes(s)) issues.push(`${file} lacks "${s}"`);
        if (ARABIC_SCRIPT.test(text)) issues.push(`${file} must stay English-only (SF-21)`);
      }
      return issues;
    };
    const index = read(path.join(companyRoot, "README.md"));
    const dirs = fs
      .readdirSync(companyRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== "_pack-template")
      .map((d) => d.name)
      .sort();
    for (const slug of dirs) {
      if (!index.includes("[`" + slug + "/`](" + slug + "/README.md)")) fail(`company/${slug}/ exists but is not in the company/README.md roles table`);
      for (const issue of roleIssues(path.join(companyRoot, slug))) fail(`company/${slug}/ ${issue}`);
    }
    for (const m of index.matchAll(/\[`([a-z0-9-]+)\/`\]\(\1\/README\.md\)/g)) {
      if (!exists(path.join(companyRoot, m[1]))) fail(`company/README.md lists ${m[1]}/ but the folder is missing`);
    }
    {
      const probeDir = fs.mkdtempSync(path.join(os.tmpdir(), "role-probe-")); // never inside the kit: other gates copy it meanwhile
      let probed = false;
      try {
        fs.writeFileSync(path.join(probeDir, "README.md"), "# probe\n\n## Mission\n");
        const issues = roleIssues(probeDir);
        probed = issues.includes('README.md lacks "## Open when"') && issues.includes("missing playbook.md");
      } finally {
        fs.rmSync(probeDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
      }
      if (!probed) fail("company structure probe self-test failed");
    }
    note(`company roles scanned: ${dirs.length}`);
  }
}

// --- Reachability (SF-26): every kit document is reachable by links from AGENTS.md or README.md ---
// An agent only finds what a link leads it to; an unlinked file is dead weight even for a strong model.
// templates/ links in product coordinates (proven by check-seed); CLAUDE.md is auto-loaded by its harness.
function unreachableDocs(root) {
  const docs = new Set();
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith(".") || e.name === "node_modules") continue;
      const p = path.join(dir, e.name);
      const rel = path.relative(root, p).split(path.sep).join("/");
      if (e.isDirectory()) {
        if (rel !== "templates") walk(p);
      } else if (e.name.endsWith(".md") && rel !== "CLAUDE.md") docs.add(rel);
    }
  })(root);
  const reached = new Set();
  const queue = ["AGENTS.md", "README.md"];
  while (queue.length) {
    const doc = queue.shift();
    if (reached.has(doc) || !docs.has(doc)) continue;
    reached.add(doc);
    for (const m of read(path.join(root, doc)).matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(m[1])) continue;
      let target = path.posix.normalize(path.posix.join(path.posix.dirname(doc), decodeURI(m[1])));
      if (target.endsWith("/")) target += "README.md";
      else if (!target.endsWith(".md")) target += "/README.md";
      queue.push(target);
    }
  }
  return [...docs].filter((d) => !reached.has(d)).sort();
}
{
  for (const doc of unreachableDocs(playbookRoot)) {
    fail(`${doc} is not reachable by links from AGENTS.md or README.md — link it from the index, router or card that owns it (ARCHITECTURE.md § 5)`);
  }
  const probeRoot = fs.mkdtempSync(path.join(os.tmpdir(), "reach-probe-"));
  try {
    fs.mkdirSync(path.join(probeRoot, "lib", "pack"), { recursive: true });
    fs.writeFileSync(path.join(probeRoot, "AGENTS.md"), "[lib](lib/)\n");
    fs.writeFileSync(path.join(probeRoot, "README.md"), "# probe\n");
    fs.writeFileSync(path.join(probeRoot, "lib", "README.md"), "[pack](pack/README.md#top)\n");
    fs.writeFileSync(path.join(probeRoot, "lib", "pack", "README.md"), "[web](https://example.com/x.md)\n");
    fs.writeFileSync(path.join(probeRoot, "lib", "pack", "orphan.md"), "# nobody links me\n");
    const found = unreachableDocs(probeRoot).join(",");
    if (found !== "lib/pack/orphan.md") fail(`reachability probe self-test failed: got "${found}"`);
  } finally {
    fs.rmSync(probeRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

// --- Agent reader (SF-27): the principle has one home and every agent entry point links it ---
{
  const home = "EXCELLENCE.md#who-reads-this-factory";
  const missingReaderLinks = (files) => Object.entries(files).filter(([, text]) => !text.includes(home)).map(([f]) => f);
  if (!read(path.join(playbookRoot, "EXCELLENCE.md")).split(/\r?\n/).includes("### Who reads this factory")) {
    fail('EXCELLENCE.md must keep the "### Who reads this factory" section (SF-27)');
  }
  const entryPoints = ["AGENTS.md", "ARCHITECTURE.md", "README.md", "00-USAGE.md", "templates/AGENTS.template.md", "templates/implementation/AGENTS.template.md"];
  const texts = Object.fromEntries(entryPoints.map((f) => [f, read(path.join(playbookRoot, f))]));
  for (const f of missingReaderLinks(texts)) fail(`${f} must link ${home} — agents land there and must learn they are the kit's reader (SF-27)`);
  if (missingReaderLinks({ ok: `[x](${home})`, bad: "[x](EXCELLENCE.md)" }).join() !== "bad") fail("agent-reader probe self-test failed");
}

// Finished-work cleanup (SF-45/46) belongs in the seeded rulebook, not just its standing notes.
{
  const agents = read(path.join(playbookRoot, "templates", "AGENTS.template.md"));
  const required = [
    "Never delete tags, releases or files unless the user explicitly asks",
    "Never delete a branch that holds unmerged work",
    "merged or superseded", "all its work has landed", "default-branch CI is green", "Without asking",
    ...["SF-45", "SF-46"].map((id) => `[${id}](software-factory-all-in-one/DECISIONS.md#${id.toLowerCase()}-`),
  ];
  const hasCleanup = (text) => {
    const safety = text.split("## Git Safety (Mandatory)")[1]?.split(/\r?\n## /)[0] ?? "";
    return !/never delete branches, tags, or files/i.test(safety) && required.every((phrase) => safety.includes(phrase));
  };
  if (!hasCleanup(agents)) fail("templates/AGENTS.template.md must protect unmerged work and link both finished-work exceptions (SF-45, SF-46) under Git Safety");
  if (required.some((phrase) => hasCleanup(agents.replaceAll(phrase, ""))) ||
      hasCleanup(agents.replace("## Git Safety (Mandatory)", "## Git Safety (Mandatory)\nNever delete branches, tags, or files."))) {
    fail("finished-work cleanup probe self-test failed");
  }
}

// --- First-contact tour (SF-28): one home, linked from every place an agent meets a new person ---
{
  const home = "EXCELLENCE.md#first-contact-the-tour";
  const lines = read(path.join(playbookRoot, "EXCELLENCE.md")).split(/\r?\n/);
  if (!lines.includes("### First contact: the tour")) fail('EXCELLENCE.md must keep the "### First contact: the tour" section (SF-28)');
  const tourSteps = lines.filter((l) => /^> [1-5]\. \*\*/.test(l)).length;
  if (tourSteps !== 5) fail(`EXCELLENCE.md tour must keep exactly five numbered steps (found ${tourSteps}) (SF-28)`);
  for (const f of ["AGENTS.md", "00-USAGE.md", "templates/AGENTS.template.md"]) {
    if (!read(path.join(playbookRoot, f)).includes(home)) fail(`${f} must link ${home} — new people must get the tour first (SF-28)`);
  }
  if (!read(path.join(playbookRoot, "templates", "docs", "OWNER_STANDING.md")).split(/\r?\n/).includes("## Factory tour")) {
    fail('templates/docs/OWNER_STANDING.md must keep the "## Factory tour" status section (SF-28)');
  }
}

// --- Advise, adapt, run to the end (SF-30): one home, linked from both agent rulebooks ---
{
  const home = "EXCELLENCE.md#advise-adapt-and-run-each-ask-to-the-end";
  if (!read(path.join(playbookRoot, "EXCELLENCE.md")).split(/\r?\n/).includes("### Advise, adapt, and run each ask to the end")) {
    fail('EXCELLENCE.md must keep the "### Advise, adapt, and run each ask to the end" section (SF-30)');
  }
  for (const f of ["AGENTS.md", "templates/AGENTS.template.md"]) {
    if (!read(path.join(playbookRoot, f)).includes(home)) fail(`${f} must link ${home} (SF-30)`);
  }
}

// --- Progress the person can feel (SF-31): the section and the product milestone table ---
{
  if (!read(path.join(playbookRoot, "EXCELLENCE.md")).split(/\r?\n/).includes("### Progress the person can feel")) {
    fail('EXCELLENCE.md must keep the "### Progress the person can feel" section (SF-31)');
  }
  const delivery = read(path.join(playbookRoot, "templates", "docs", "DELIVERY.md"));
  if (!delivery.includes("## 5. Progress") || !delivery.includes("| Production live |")) {
    fail('templates/docs/DELIVERY.md must keep "## 5. Progress" with its milestone table (SF-31)');
  }
  if (!read(path.join(playbookRoot, "templates", "AGENTS.template.md")).includes("EXCELLENCE.md#progress-the-person-can-feel")) {
    fail("templates/AGENTS.template.md must link EXCELLENCE.md#progress-the-person-can-feel (SF-31)");
  }
}

// --- Documents change with what they describe (SF-81): the rule, the gate, and every place that sends an agent to it ---
for (const f of ["AGENTS.template.md", "docs/AGENT_START.md", "docs/DECISIONS.md", "docs/TODO.md", "implementation/AGENTS.template.md", "implementation/github-actions/backend-ci.yml", "implementation/github-actions/frontend-ci.yml", "codex/scripts/stop-check.mjs", ".github/workflows/ci.yml", "scripts/required-files.txt"]) {
  if (!read(path.join(playbookRoot, "templates", ...f.split("/"))).includes("check-current.mjs")) fail(`templates/${f} must send the agent to scripts/check-current.mjs (SF-81)`);
}

// --- One to-do list per product (SF-78): the rule, the list, and every place that sends an agent to it ---
{
  if (!read(path.join(playbookRoot, "EXCELLENCE.md")).split(/\r?\n/).includes("### Only the list says finished")) fail('EXCELLENCE.md must keep the "### Only the list says finished" section (SF-78)');
  for (const f of ["AGENTS.template.md", "docs/AGENT_START.md", "implementation/AGENTS.template.md", "codex/scripts/session-start.mjs", "codex/scripts/stop-check.mjs", ".github/workflows/ci.yml", "scripts/required-files.txt"]) {
    if (!read(path.join(playbookRoot, "templates", ...f.split("/"))).includes("check-todo.mjs")) fail(`templates/${f} must send the agent to scripts/check-todo.mjs (SF-78)`);
  }
}

// --- Motivation stays in the conversation (SF-32): no level-up output in any product template text file ---
{
  const motivation = /Level up:/;
  if (!motivation.test("Level up: x") || motivation.test("mark each milestone with one short level-up line")) {
    fail("motivation probe self-test failed");
  }
  const binary = /\.(png|jpe?g|gif|webp|ico|svgz|woff2?|ttf|otf|eot|pdf|zip|gz|mp4|webm)$/i;
  (function walkTemplates(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walkTemplates(p);
      else if (!binary.test(ent.name)) {
        const at = read(p).split(/\r?\n/).findIndex((l) => motivation.test(l));
        if (at !== -1) fail(`${path.relative(playbookRoot, p).split(path.sep).join("/")}:${at + 1}: level-up output belongs in agent replies, never in product files (SF-32)`);
      }
    }
  })(path.join(playbookRoot, "templates"));
}

// --- Payment gateways by market (SF-33): dated, verify-first, and the deciding sections kept ---
{
  const rel = "07-judgment/payment-gateways.md";
  const text = read(path.join(playbookRoot, rel));
  const lines = text.split(/\r?\n/);
  if (!/^\*\*Last checked:\*\* \d{4}-\d{2}-\d{2}\./m.test(text)) fail(`${rel} must keep a "**Last checked:** YYYY-MM-DD." line (SF-33)`);
  for (const h of ["### The questions that decide the gateway", "## Decision rules", "## Market map", "### Egypt", "### Saudi Arabia", "### United Arab Emirates", "### Kuwait, Qatar, Bahrain, Oman", "### Europe and the United Kingdom", "### United States and Canada", "### India", "## Common mistakes", "## Professional bar (checklist)"]) {
    if (!lines.includes(h)) fail(`${rel} must keep the "${h}" section (SF-33)`);
  }
  if (!/official (country or )?coverage page/.test(text)) fail(`${rel} must keep the verify-on-the-official-page rule (SF-33)`);
  if (!read(path.join(playbookRoot, "07-judgment", "payments.md")).includes("(payment-gateways.md)")) fail("07-judgment/payments.md must link payment-gateways.md (SF-33)");
}

// --- Business domains (SF-34): classification is an early planning step, recorded in the product's requirements ---
{
  const guideLink = "07-judgment/business-domains.md";
  for (const rel of ["00-USAGE.md", "01-STEPS.md", "ARCHITECTURE.md"]) {
    if (!read(path.join(playbookRoot, rel)).includes(guideLink)) fail(`${rel} must link ${guideLink} (SF-34)`);
  }
  if (!read(path.join(playbookRoot, "templates", "requirements.md")).includes(`- Domain:`)) fail("templates/requirements.md must keep the § 1 Domain line (SF-34)");
}

// --- Markets, audiences and the law (SF-35): dated, three mandatory checks, the warning shape, and the wiring ---
{
  const rel = "07-judgment/markets.md";
  const text = read(path.join(playbookRoot, rel));
  const lines = text.split(/\r?\n/);
  if (!/^\*\*Last checked:\*\* \d{4}-\d{2}-\d{2}\./m.test(text)) fail(`${rel} must keep a "**Last checked:** YYYY-MM-DD." line (SF-35)`);
  for (const h of ["## 1. Market-fit check (mandatory per launch market)", "## 2. Legal check (mandatory per launch market)", "## 3. Ethics check (always, even where the law allows it)", "## How to warn the person", "## Any market without a pack"]) {
    if (!lines.includes(h)) fail(`${rel} must keep the "${h}" section (SF-35)`);
  }
  if (!/\*\*Prohibited\*\*/.test(text) || !/never designs a way around it/.test(text)) fail(`${rel} must keep the Prohibited class and the no-workaround rule (SF-35)`);
  for (const owner of ["00-USAGE.md", "01-STEPS.md", "ARCHITECTURE.md", "07-judgment/compliance-ethics-risk.md"]) {
    if (!read(path.join(playbookRoot, owner)).includes("markets.md")) fail(`${owner} must link ${rel} (SF-35)`);
  }
  if (!read(path.join(playbookRoot, "templates", "requirements.md")).includes(`- Market:`)) fail("templates/requirements.md must keep the § 1 Market line (SF-35)");
}

// --- Code quality (SF-36): always on in the router, the self-review checklist kept, linked where code is written and reviewed ---
{
  const rel = "07-judgment/code-quality.md";
  const lines = read(path.join(playbookRoot, rel)).split(/\r?\n/);
  for (const h of ["## The core bar (every change)", "## Before you write (non-trivial change)", "## Before you call it done (self-review)"]) {
    if (!lines.includes(h)) fail(`${rel} must keep the "${h}" section (SF-36)`);
  }
  if (!/^\| \*\*Always on\*\*[^\n]*\(code-quality\.md\)/m.test(judgmentIndex)) fail("07-judgment/README.md must route code-quality.md as an Always on row (SF-36)");
  for (const owner of ["08-IMPLEMENTATION-DAY.md", "07-judgment/human-code-review.md", "technologies/README.md", "ARCHITECTURE.md"]) {
    if (!read(path.join(playbookRoot, owner)).includes("code-quality.md")) fail(`${owner} must link ${rel} (SF-36)`);
  }
}

// --- Deploys are verified, not assumed (09-CI-CD § Principles 8): templates serialize and check the serving commit ---
{
  const ci = read(path.join(playbookRoot, "09-CI-CD.md"));
  if (!ci.includes("8. **A deploy is done when the new version is serving")) fail("09-CI-CD.md must keep principle 8 (a deploy is done when the new version is serving)");
  const prod = read(path.join(playbookRoot, "templates", "implementation", "github-actions", "deploy-production.yml"));
  if (!/cancel-in-progress: false/.test(prod) || !/EXPECTED_SHA/.test(prod)) fail("templates/implementation/github-actions/deploy-production.yml must serialize deploys and verify the serving commit");
  // "Meets DP-02" must mean one rule: the two documents of red lines share no ID.
  const ruleIds = (f) => [...read(path.join(playbookRoot, "templates", "docs", f)).matchAll(/^\| ([A-Z]{2,4}-\d+) \|/gm)].map((m) => m[1]);
  const twice = ruleIds("COMPLIANCE.md").filter((id) => ruleIds("SECURITY.md").includes(id));
  if (twice.length || !ruleIds("COMPLIANCE.md").length) fail(`templates/docs/COMPLIANCE.md and SECURITY.md both define ${twice.join(", ")}`);
  // Production: configuration, main and green CI are all proved before the host is touched.
  const at = (text, part) => text.indexOf(part);
  const hook = at(prod, "name: Trigger host deploy hook");
  for (const [part, why] of [["DEPLOY_HOOK_PRODUCTION is missing", "stop on a missing hook"], ["PRODUCTION_HEALTH_URL is missing", "stop on a missing health URL"], ['"$GITHUB_REF" = "refs/heads/main"', "refuse any branch but main"], ["&status=success", "ask for a green CI run of the commit"]]) {
    if (at(prod, part) < 0 || at(prod, part) > hook) fail(`deploy-production.yml must ${why} before it calls the deploy hook`);
  }
  // Staging, put together as its comment says: it waits for every job of the CI workflow it is added to.
  const staging = read(path.join(playbookRoot, "templates", "implementation", "github-actions", "ci-with-staging-deploy.yml"));
  const needs = [...staging.matchAll(/\[([a-z][a-z, -]*)\]/g)].map((m) => m[1].split(", ").sort().join());
  for (const f of ["backend-ci.yml", "frontend-ci.yml"]) {
    const ciText = read(path.join(playbookRoot, "templates", "implementation", "github-actions", f));
    const jobs = [...ciText.split(/^jobs:$/m)[1].matchAll(/^ {2}([a-z][a-z-]*):$/gm)].map((m) => m[1]).sort().join();
    if (!needs.includes(jobs)) fail(`ci-with-staging-deploy.yml must show "needs" with every job of ${f}: ${jobs}`);
    if (/^ {2}cancel-in-progress: true/m.test(ciText)) fail(`${f} must not cancel runs on main: one of them may be deploying`);
  }
  // One secret scan, word for word in every CI template: Dependabot updates none of them, and a copy left behind keeps an old scanner.
  // The start page of a product lists what its CI runs, so "done" here is green there.
  const start = read(path.join(playbookRoot, "templates", "docs", "AGENT_START.md"));
  for (const [command] of read(path.join(playbookRoot, "templates", ".github", "workflows", "ci.yml")).matchAll(/node \S+\/(?!check-playbook-freshness)(?:check|verify)-[\w-]+\.mjs(?! --self-test)(?: --root \. --product| --ci)?/g)) {
    if (!start.includes(`\n${command}\n`)) fail(`templates/docs/AGENT_START.md does not list a check that the product's CI runs: ${command}`);
  }
  const scans = [[".github", "workflows", "ci.yml"], ["implementation", "github-actions", "backend-ci.yml"], ["implementation", "github-actions", "frontend-ci.yml"]].map((f) => read(path.join(playbookRoot, "templates", ...f)).match(/fetch-depth: 0[^]*?( {6}- name: Scan for secrets\r?\n[^]*?\n)\r?\n/)?.[1]);
  if (!scans[0] || new Set(scans).size > 1) fail("templates/.github/workflows/ci.yml, backend-ci.yml and frontend-ci.yml must hold the same step \"Scan for secrets\", on a checkout with the whole history (fetch-depth: 0)");
  const scanners = [...read(path.join(playbookRoot, "templates", "implementation", "github-actions", "backend-ci.yml")).matchAll(/gitleaks_([\d.]+)_linux_x64\.tar\.gz"\s+echo "([0-9a-f]{64})/g)].map(([, version, sum]) => `${version} ${sum}`);
  if (scanners.length !== 2 || new Set(scanners).size > 1) fail("backend-ci.yml must scan the repository and the image with the same gitleaks (version and SHA-256)");
  if (at(staging, "STAGING_HEALTH_URL is missing") < 0 || at(staging, "STAGING_HEALTH_URL is missing") > at(staging, "name: Trigger staging deploy hook")) fail("ci-with-staging-deploy.yml must check its configuration before it calls the deploy hook");
  // A release runs the gates of CI, all of them: npm test, npm publish and the npm workflow share one command.
  const { scripts } = JSON.parse(read(path.join(playbookRoot, "package.json")));
  const publish = read(path.join(playbookRoot, ".github", "workflows", "publish-npm.yml"));
  if (scripts.test !== "node scripts/verify.mjs" || scripts.prepublishOnly !== scripts.test || !runsGate(publish, "verify.mjs") || at(publish, "scripts/verify.mjs") > at(publish, "run: npm publish")) fail("npm test, prepublishOnly and publish-npm.yml must all run scripts/verify.mjs, before anything is published");
  // SF-72: one tag makes the whole release, its page comes after npm, and no job holds both rights or runs the kit with one.
  const jobs = new Map(publish.replaceAll("\r\n", "\n").split("\njobs:\n")[1].split(/\n(?=  [\w-]+:\n)/).map((text) => [text.match(/^  ([\w-]+):$/m)?.[1], text]));
  const [npmJob, pageJob] = [jobs.get("publish") ?? "", jobs.get("release-page") ?? ""];
  if (!/^    needs: \[verify, publish\]$/m.test(pageJob) || !pageJob.includes('gh release create "$TAG" --verify-tag') || !/npm view [^]*exit 1\n[^]*gh release create/.test(pageJob)) fail("publish-npm.yml must make the release page in its job release-page, after the job publish and once npm hands out the version (SF-72, SF-73)");
  for (const [name, text] of jobs) {
    if (/id-token: write/.test(text) !== (name === "publish") || /contents: write/.test(text) !== (name === "release-page")) fail(`publish-npm.yml: only publish may hold id-token: write, and only release-page contents: write (see ${name})`);
  }
  if (/\bnode \S*scripts\//.test(npmJob + pageJob)) fail("publish-npm.yml: a job that may publish or write runs no script of the kit");
  if (!read(path.join(playbookRoot, "07-judgment", "languages.md")).split(/\r?\n/).includes("## Translation workflow (more than one shipped locale)")) fail("07-judgment/languages.md must keep § Translation workflow");
  if (!read(path.join(playbookRoot, "07-judgment", "human-code-review.md")).split(/\r?\n/).includes("## Instructing an AI reviewer")) fail("07-judgment/human-code-review.md must keep § Instructing an AI reviewer");
}

// --- A shipped script runs as it is: `doctor` would list a {{NAME}} in it as a blank for ever ---
for (const dir of ["scripts", "implementation"]) {
  for (const f of fs.readdirSync(path.join(playbookRoot, "templates", dir), { recursive: true }).filter((n) => /\.m?js$/.test(n))) {
    const [blank] = read(path.join(playbookRoot, "templates", dir, f)).match(/\{\{[A-Z][A-Z0-9_]*\}\}/) ?? [];
    if (blank) fail(`templates/${dir}/${f} holds ${blank}: a script has no blanks to fill in`);
  }
}

// --- seed.mjs KIT_TOP must list exactly the kit's top-level entries (what --in-place moves) ---
{
  const seedSrc = read(path.join(playbookRoot, "scripts", "seed.mjs"));
  const block = seedSrc.match(/const KIT_TOP = new Set\(\[([\s\S]*?)\]\)/);
  if (!block) fail("scripts/seed.mjs must declare KIT_TOP");
  else {
    const declared = new Set([...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
    const actual = fs.readdirSync(playbookRoot).filter((e) => e !== ".git" && e !== "node_modules");
    for (const e of actual) if (!declared.has(e)) fail(`scripts/seed.mjs KIT_TOP is missing top-level entry "${e}"`);
    for (const e of declared) if (!actual.includes(e)) fail(`scripts/seed.mjs KIT_TOP lists "${e}" which does not exist`);
  }
}

note(`packs scanned: ${packDirs.length} (${packDirs.join(", ")})`);

if (errors.length) {
  console.error("check-structure: FAIL");
  for (const e of errors) console.error(`  - ${e}`);
  for (const n of notes) console.error(`  note: ${n}`);
  console.error(
    "Method: software-factory-all-in-one/07-judgment/playbook-freshness.md — fix in the same change; re-verify official docs when touching packs.",
  );
  process.exit(1);
}

console.log("check-structure: ok");
for (const n of notes) console.log(`  note: ${n}`);
