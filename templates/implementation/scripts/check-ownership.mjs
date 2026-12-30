#!/usr/bin/env node
/**
 * Is everything in this repository ours or licensed? Compares the tracked files and the lock files with docs/OWNERSHIP.md.
 * Usage: node scripts/check-ownership.mjs [--launch]     (--launch: the name, the look and the rights must be cleared too)
 * It reads files and licences. Whether a screen looks too much like a rival's, a person has to judge.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const REGISTER = "docs/OWNERSHIP.md";
const unknown = process.argv.slice(2).filter((a) => a !== "--launch");
if (unknown.length) stop(`unknown option ${unknown.join(", ")}`);
const launch = process.argv.includes("--launch");
const problems = [];

function stop(message) {
  console.error(`check-ownership: ${message}`);
  process.exit(2);
}

function read(file, fail = (message) => problems.push(message)) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch (error) {
    fail(`${file}: cannot read the file (${error.code ?? error.message})`);
  }
}
const git = spawnSync("git", ["ls-files", "--stage", "-z"], { encoding: "utf8", maxBuffer: 1 << 28 });
if (git.status !== 0) stop("run it at the root of a git repository");
const files = new Set();
const inIndex = new Set(git.stdout.split("\0").map((entry) => entry.slice(entry.indexOf("\t") + 1)));
/** Composer's folder stands beside composer.json. Another folder called vendor, such as public/vendor, is delivered. */
const byComposer = (file) => [...file.matchAll(/(?:^|\/)(?=vendor\/)/g)].some((m) => inIndex.has(`${file.slice(0, m.index + m[0].length)}composer.json`));
for (const entry of git.stdout.split("\0").filter(Boolean)) {
  const file = entry.slice(entry.indexOf("\t") + 1);
  if (/^(?:120000|160000) /.test(entry) || /(^|\/)(node_modules|software-factory-all-in-one)\//.test(file) || byComposer(file)) continue;
  try {
    const stat = fs.lstatSync(file);
    if (stat.isFile()) files.add(file);
    else if (!stat.isSymbolicLink()) problems.push(`${file}: expected a regular file`);
  } catch (error) {
    if (!["ENOENT", "ENOTDIR"].includes(error.code)) problems.push(`${file}: cannot inspect the file (${error.code})`);
  }
}
const tracked = [...files];
if (!fs.existsSync(REGISTER)) stop(`${REGISTER} is missing: copy it from the factory (templates/implementation/OWNERSHIP.md)`);
const register = read(REGISTER, stop);

/** The rows of the table under a heading, without its two header lines. */
function table(heading) {
  const text = register.split(/\r?\n/);
  const start = text.findIndex((l) => l.trim() === `## ${heading}`);
  if (start < 0) stop(`${REGISTER} has lost its part "${heading}"`);
  const rest = text.slice(start + 1);
  const end = rest.findIndex((l) => /^## /.test(l));
  return rest.slice(0, end < 0 ? undefined : end).filter((l) => l.startsWith("|")).slice(2)
    .map((l) => l.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim().replace(/^`|`$/g, "")));
}
const empty = (cell) => !cell || /^(?:-|—|\?|open|todo|tbd|unknown|\{\{.*\}\})$/i.test(cell);

// 1. Works that somebody made: pictures, type, sound, film, models, documents.
const works = table("Files from outside or made for us").map(([place = "", ...cells]) => [place.replace(/^(?:\.\/)+/, ""), ...cells]);
const covers = (row, file) => row[0]?.endsWith("/") ? file.startsWith(row[0]) : file === row[0];
const WORK = /\.(?:png|jpe?g|gif|webp|avif|svg|ico|bmp|tiff?|psd|ai|eps|fig|sketch|woff2?|ttf|otf|eot|mp3|wav|ogg|m4a|flac|mp4|webm|mov|glb|gltf|fbx|obj|lottie|riv|pdf)$/i;
const loose = tracked.filter((f) => WORK.test(f) && !works.some((row) => covers(row, f)));
for (const f of loose.slice(0, 20)) problems.push(`${f}: no line says who made it and under which licence`);
if (loose.length > 20) problems.push(`… and ${loose.length - 20} more files without a line`);
for (const row of works) {
  if (row.slice(2, 5).some(empty) || row.length < 5) problems.push(`${row[0]}: its line needs a source, a licence and a proof`);
  if (!tracked.some((f) => covers(row, f))) problems.push(`${row[0]}: the register names it, but it is not here`);
  const proof = row[4];
  if (launch && proof && !/\s/.test(proof) && !/^https?:\/\//i.test(proof) && (proof.includes("/") || /\.[a-z0-9]+$/i.test(proof)) && !proofExists(proof)) {
    problems.push(`${row[0]}: its proof ${proof} is not an existing file`);
  }
}

// 2. Packages used unchanged. Other terms or exceptions need a decision.
const UNCHANGED = new Set(["MIT", "MIT-0", "ISC", "0BSD", "BSD", "BSD-2-CLAUSE", "BSD-3-CLAUSE", "APACHE-2.0", "UNLICENSE", "CC0-1.0", "ZLIB", "BLUEOAK-1.0.0", "PYTHON-2.0", "PSF-2.0", "BSL-1.0", "OFL-1.1", "CC-BY-3.0", "CC-BY-4.0", "WTFPL"]);
const identifier = /^[A-Z0-9][A-Z0-9.-]*\+?$/i;
const reserved = /^(?:AND|OR|WITH)$/i;
const licenceId = (token) => identifier.test(token ?? "") && !reserved.test(token);
function free(licence) {
  const tokens = licence?.match(/[^\s()]+|[()]/g) ?? [];
  const groups = [];
  let group = { all: true, any: false };
  let term = null;
  let exception = false;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (term === null) {
      if (token === "(") {
        groups.push(group);
        group = { all: true, any: false };
        continue;
      }
      if (/^(?:DocumentRef-|LicenseRef-)/i.test(token)
        ? !/^(?:DocumentRef-[A-Z0-9.-]+:)?LicenseRef-[A-Z0-9.-]+$/i.test(token)
        : !licenceId(token)) return false;
      term = UNCHANGED.has(token.replace(/\+$/, "").toUpperCase());
      if (tokens[i + 1] === "WITH") {
        const id = tokens[i + 2];
        if (!licenceId(id) || id.endsWith("+")) return false;
        i += 2;
        exception = true;
      }
    } else if (token === "AND" || token === "OR") {
      group.all = group.all && term;
      if (token === "OR") group = { all: true, any: group.any || group.all };
      term = null;
    } else if (token === ")" && groups.length) {
      term = group.any || (group.all && term);
      group = groups.pop();
    } else {
      return false;
    }
  }
  return !exception && groups.length === 0 && term !== null && (group.any || (group.all && term));
}
const MISSING = /^(?:none\s+stated|unknown)$/i;
const decisions = table("Packages that need a decision").filter((row) => row.length >= 4 && !empty(row[0]) && !empty(row[2]) && !empty(row[3]) && (MISSING.test(row[1]) || !empty(row[1])));
const normalLicence = (text) => text?.replace(/\s/g, "").toUpperCase();
const matches = (rule, name) => rule.endsWith("*") && rule.length > 3 ? name.startsWith(rule.slice(0, -1)) : rule === name;
const decided = (name, licence) => decisions.some(([rule, agreed]) =>
  matches(rule, name) && (licence === undefined || (licence ? !MISSING.test(agreed) && normalLicence(agreed) === normalLicence(licence) : MISSING.test(agreed))));
const stale = (name, licence) => licence && decisions.some(([rule, agreed]) => matches(rule, name) && MISSING.test(agreed));
let packages = 0;
function judge(name, licence, where) {
  packages++;
  if (!((free(licence) && !stale(name, licence)) || decided(name, licence))) problems.push(`${name} (${where}): ${licence ? `licence ${licence}` : "no licence stated"}; replace it, or record the decision`);
}
const record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const string = (value) => typeof value === "string";
function lockData(file, advice = "") {
  const text = read(file);
  if (text === undefined) return;
  try {
    const data = JSON.parse(text);
    if (record(data)) return data;
  } catch {
    // The same repair applies to invalid JSON and an unexpected top-level value.
  }
  problems.push(`${file}: malformed lock file${advice}`);
}
function installedLicence(lock, place) {
  try {
    const own = JSON.parse(fs.readFileSync(path.join(path.dirname(lock), place, "package.json"), "utf8"));
    const licence = own.license?.type ?? own.license;
    if (string(licence)) return licence;
    if (Array.isArray(own.licenses)) return own.licenses.map((item) => item?.type ?? item).filter(string).join(" OR ");
  } catch {
    // The package may not be installed. The caller will ask for a decision if the licence is still unknown.
  }
  return "";
}
const npmAdvice = "; regenerate it with npm install --package-lock-only using a current npm";
for (const lock of files) {
  const kind = path.basename(lock);
  if (kind === "package-lock.json" || kind === "npm-shrinkwrap.json") {
    const data = lockData(lock, npmAdvice);
    if (!data) continue;
    if (![2, 3].includes(data.lockfileVersion) || !record(data.packages)) {
      problems.push(`${lock}: unsupported npm lock file format${npmAdvice}`);
      continue;
    }
    const seen = new Set();
    for (const [place, info] of Object.entries(data.packages)) {
      if (!record(info) || (info.name !== undefined && !string(info.name)) || (info.license !== undefined && !string(info.license))) {
        problems.push(`${lock}: malformed package entry ${place}${npmAdvice}`);
        continue;
      }
      if (!/(?:^|\/)node_modules\/.+/.test(place) || info.link === true) continue;
      if (path.posix.isAbsolute(place) || /\\|:|(?:^|\/)\.\.(?:\/|$)/.test(place)) {
        problems.push(`${lock}: invalid package path ${place}${npmAdvice}`);
        continue;
      }
      const name = info.name ?? place.split("node_modules/").at(-1);
      const licence = info.license || installedLicence(lock, place);
      const key = JSON.stringify([name, info.version, licence]);
      if (seen.has(key)) continue;
      seen.add(key);
      judge(name, licence, lock);
    }
  } else if (kind === "composer.lock") {
    const data = lockData(lock);
    if (!data) continue;
    const { packages: used, "packages-dev": dev = [] } = data;
    if (!Array.isArray(used) || !Array.isArray(dev)) {
      problems.push(`${lock}: malformed lock file; regenerate it with Composer`);
      continue;
    }
    for (const pkg of [...used, ...dev]) {
      if (!record(pkg) || !string(pkg.name) || (pkg.license !== undefined && (!Array.isArray(pkg.license) || !pkg.license.every(string)))) {
        problems.push(`${lock}: malformed package entry; regenerate it with Composer`);
      } else {
        judge(pkg.name, (pkg.license ?? []).join(" OR "), lock);
      }
    }
  } else if (/^(?:.*\.(?:lock(?:\.json)?|lockb|lockfile|resolved)|.*-lock(?:\..+)?\.yaml|go\.sum|requirements\.txt)$/i.test(kind) && !decided(lock)) {
    problems.push(`${lock}: this check cannot read its licences. Run that language\'s licence tool and record the report`);
  }
}

// 3. Somebody else's notice, or the name of a rival, in our own text.
const TEXT = /\.(?:[cm]?[jt]sx?|vue|svelte|php|py|rb|go|rs|java|kt|swift|dart|cs|css|scss|html?|blade\.php|sql|sh|json|ya?ml|xml|mdx?|txt|astro|erb|ejs|twig|toml|less|graphql|prisma|properties)$|(?:^|\/)(?:LICEN[CS]E|NOTICE|COPYING)$/i;
const YEARS = String.raw`\d{4}(?:\s*[-–—,]\s*(?:\d{2,4}|present|now))*`;
const HOLDER = new RegExp(String.raw`(?<![\w-])(?:copyright\b["']?\s*[:=]?\s*(?:\(c\)|©)?|SPDX-FileCopyrightText\s*:?|©|\(c\))\s*(?:by\s+)?(${YEARS})?[\s,.:–—-]*(?:by\s+)?`, "giu");
const RESERVED = /[\s.,;:–—·|-]*\ball\s+rights\s+reserved\b.*$/i;
// shortcut: a licence phrase counts where a comment begins with it. One behind code on the same line is missed; its holder and year are still found.
const LICENSED = /^\s*(?:<!--|\{\{--|\{?\/\*+!?|\/{2,}!?|\*+|#+(?!\[)|--\s|;+)\s*(?:(?:SPDX-Licen[cs]e-Identifier\s*:?|@licen[cs]e\b)\s*(.*)|licen[cs]ed\s+(?:under|to)\s+the\b|all\s+rights\s+reserved\b)/i;
const nameOf = (text) => text.replace(/\s+/g, " ").replace(/^[\s"'“”.,;:*–—-]+|[\s"'“”.,;:!?*/–—}\])-]+$/g, "").toLowerCase();
/** The names behind the notices of one line. */
function holdersIn(line) {
  const holders = [];
  for (const match of line.matchAll(HOLDER)) {
    const [head, years] = match;
    let rest = line.slice(match.index + head.length);
    if (/^["'\s]*(?:copyright|©|\(c\))/i.test(rest)) continue; // a field with that name: its value is read next
    if (!years) {
      // "Respect the copyright of others" and "(c) Every user may leave" are prose, "copyright: '2026 …'" is a field.
      const value = new RegExp(`^["'\\s]*(${YEARS})[\\s,]*(?:by\\s+)?`, "i").exec(rest);
      if (value) rest = rest.slice(value[0].length);
      else if (/^\(c\)/i.test(head) || /["'=]\s*$|["']\s*:/.test(head) || !/^[^\p{L}\p{N}]*$/u.test(line.slice(0, match.index)) || !/^["']?[\p{Lu}\d]/u.test(rest)) continue;
    }
    if (!/^["'(]?[\p{L}\p{N}]/u.test(rest)) continue;
    const holder = nameOf(rest.split(/<|\*\/|--!?>|--\}\}|;|\|/)[0].replace(RESERVED, "").replace(/\s*\(([^()]*)\)[\s.]*$/, (all, id) => (free(id) ? "" : all)));
    if (holder && !/^(?:holders?|owners?|notices?)\b/.test(holder)) holders.push(holder); // the words of a licence text
  }
  return holders;
}
/** A licence line names somebody else's terms, unless it is the owner's own header. */
function foreignLicence(line) {
  const match = LICENSED.exec(line);
  if (!match) return false;
  const id = match[1]?.replace(/\s*(?:\*\/|--!?>|--\}\}).*$/, "").split(/[;,]/)[0].trim();
  return !(owner && id !== undefined && (!id || free(id) || id === ownLicence || nameOf(id) === owner));
}
function noticeLine(text, prose) {
  const lines = text.split(/\r?\n/);
  const holders = lines.map(holdersIn);
  const foreign = holders.findIndex((names) => names.some((name) => name !== owner));
  if (foreign >= 0) return foreign;
  // The owner's own header may name any licence, and in prose "#" is a heading and "*" a list.
  const own = (at) => holders.slice(Math.max(0, at - 10), at + 11).some((names) => names.length);
  return lines.findIndex((line, at) => (!prose || /^\s*(?:<!--|\{\/\*)/.test(line)) && foreignLicence(line) && !own(at));
}
// Our own licence, and the list of notices that we owe to others. Another folder's licence file belongs to somebody else.
const OURS = /^(?:LICEN[CS]E|NOTICE|COPYING)(?:\.(?:md|txt))?$|(?:^|\/)THIRD[-_]PARTY[^/]*\.(?:md|txt)$|(?:^|\/)(?:package-lock|npm-shrinkwrap)\.json$|(?:^|\/)composer\.lock$/i;
const owner = nameOf(/<!--\s*owner:\s*(.+?)\s*-->/i.exec(register)?.[1] ?? "");
const ownLicence = files.has("package.json") ? installedLicence("package.json", ".") : "";
const ownWork = (row) => /^own\s+work$/i.test(row[2] ?? "") || /^own\s+work$/i.test(row[3] ?? "");
const rivals = table("Rivals we studied").filter((row) => !empty(row[0])).map(([name, , allowed = ""]) => ({ name, allowed, word: new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s_-]+/g, "[\\s_-]*")}(?![\\p{L}\\p{N}])`, "iu") }));
for (const f of files) {
  if (f === REGISTER || !TEXT.test(f) || OURS.test(f) || f.endsWith("check-ownership.mjs")) continue;
  const text = read(f);
  if (text === undefined) continue;
  const notice = noticeLine(text, /\.(?:mdx?|txt)$/i.test(f));
  if (notice >= 0 && !works.some((row) => covers(row, f) && !ownWork(row))) problems.push(`${f}:${notice + 1}: a copyright or licence notice. Somebody else's work needs a line in the register; for your own, put <!-- owner: your name --> into it`);
  for (const { name, allowed, word } of rivals) {
    if (word.test(text) && !allowed.split(/[,;]\s*/).some((a) => a.replace(/`/g, "") === f)) problems.push(`${f}: names the rival "${name}"`);
  }
}

// 4. What only people can clear.
const clearing = table("Cleared before launch");
const topics = ["Name", "Look", "Contributors", "Notices"];
const topic = (row) => row[0]?.split(":")[0].trim();
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const isDay = (day) => /^\d{4}-\d\d-\d\d$/.test(day ?? "") && day <= today &&
  Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day);
function proofExists(proof) {
  if (!proof || /\s/.test(proof)) return false;
  if (/^https?:\/\//i.test(proof)) return URL.canParse(proof);
  if (path.isAbsolute(proof)) return false;
  try {
    const real = fs.realpathSync(proof);
    const relative = path.relative(fs.realpathSync("."), real);
    return relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative) && fs.statSync(real).isFile();
  } catch {
    return false;
  }
}
function clearanceFields(row) {
  const [, result, proof, day] = row;
  const bad = [];
  if (result !== "clear") bad.push("Result must be clear");
  if (!proofExists(proof)) bad.push("Proof must be an existing repository file or an http(s) URL");
  if (!isDay(day)) bad.push("Date must be a YYYY-MM-DD local date not after today");
  return bad;
}
const rowsFor = (what) => clearing.filter((row) => topic(row) === what);
const waiting = topics.filter((what) => rowsFor(what).length !== 1 || clearanceFields(rowsFor(what)[0]).length > 0);
if (launch && clearing.some((row) => !topics.includes(topic(row)))) problems.push('"Cleared before launch" has an unknown topic');
if (launch) for (const what of waiting) {
  const rows = rowsFor(what);
  const why = rows.length === 1 ? clearanceFields(rows[0]).join("; ") : "exactly one row is needed";
  problems.push(`not cleared before launch: ${what} (${why})`);
}

if (problems.length) {
  console.error(`check-ownership: ${problems.length} open\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`check-ownership: ok (${tracked.filter((f) => WORK.test(f)).length} works, ${packages} packages${waiting.length ? `; before launch: ${waiting.join(", ")}` : ""})`);
