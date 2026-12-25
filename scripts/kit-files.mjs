/**
 * The kit's own file list (scripts/kit-files.txt): what seeding and updating copy, and what `doctor` compares.
 * First line: how many files there are, so a list cut short is noticed. Then one line per file: a fingerprint and its path.
 * scripts/build-manifest.mjs writes it from git; scripts/check-routing-manifest.mjs keeps it exact.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const LIST = "scripts/kit-files.txt";
export const PUBLISHED = "scripts/published-files.txt";

/** What a person keeps beside the kit stays there: secrets, keys, logs and system files are never part of it. */
export const PRIVATE = /(^|\/)(\.env(\.[^/]*)?|\.npmrc|\.DS_Store|Thumbs\.db|[^/]+\.(log|pem|key|p12|pfx)|id_(rsa|dsa|ecdsa|ed25519))$/i;

/** The same for LF and CRLF checkouts of one file. Finds damage and edits, not forgery: who can change the kit can change its list. */
export const fingerprint = (file) =>
  createHash("sha256").update(fs.readFileSync(file).toString("latin1").replaceAll("\r\n", "\n"), "latin1").digest("hex").slice(0, 16);

export const listText = (root, files) =>
  `${files.length} files\n${files.map((f) => `${f === LIST ? "-".repeat(16) : fingerprint(path.join(root, f))} ${f}\n`).join("")}`;

/** One content at one place: a copy of a kit file under a name of your own is yours. */
export const placedPrint = (rel, print) => createHash("sha256").update(`${rel}\n${print}`).digest("hex").slice(0, 16);

/**
 * The placed prints of all that kits ever published: what a kit holds beyond them was changed or added by a person.
 * The incoming kit's record decides, never the list of the installed one, which its owner may have rebuilt after a change.
 */
export const publishedPrints = (root) => new Set(fs.readFileSync(path.join(root, PUBLISHED), "utf8").split(/\r?\n/).filter((l) => /^[0-9a-f]{16}$/.test(l)));

/**
 * Both records are made from the other files, so neither has a print. One is whole when it holds nothing but what a kit writes there:
 * the head word for word, then prints that the record of the incoming kit has too.
 */
export const RECORDS = [LIST, PUBLISHED];
export function isWholeRecord(root, rel, incoming) {
  try {
    if (rel === LIST) return readList(root) !== null;
    const linesOf = (kit) => fs.readFileSync(path.join(kit, PUBLISHED), "utf8").trimEnd().split(/\r?\n/);
    const [[head, ...prints], known] = [linesOf(root), linesOf(incoming)];
    const published = new Set(known.slice(1));
    return head === known[0] && prints.length > 0 && prints.every((print) => published.has(print));
  } catch {
    return false;
  }
}

/** "v1.0.0", "v1.0.0+unreleased" (the copy carries changes after that release) or "unreleased". */
export function kitVersion(dir) {
  let text;
  try {
    text = fs.readFileSync(path.join(dir, "CHANGELOG.md"), "utf8").replace(/\r\n/g, "\n");
  } catch {
    return "version unknown";
  }
  const released = text.match(/^## \[(\d+\.\d+\.\d+)\]/m);
  const pending = (text.split(/^## \[Unreleased\]\n/m)[1] || "").split(/^## /m)[0].trim();
  if (!released) return "unreleased";
  return `v${released[1]}${pending ? "+unreleased" : ""}`;
}

/** Product-root path for a file inside templates/, or null when it stays in the vendored kit. */
export function templateTarget(rel) {
  if (rel === "AGENTS.template.md") return "AGENTS.md";
  if (rel === "LICENSE.template") return "LICENSE";
  // npm leaves out every .gitignore below the root of a package, so the template ships without the dot.
  if (rel === "gitignore.template") return ".gitignore";
  if (rel.startsWith("cursor-rules/")) return `.cursor/rules/${rel.slice("cursor-rules/".length)}`;
  if (rel.startsWith("codex/")) return `.codex/${rel.slice("codex/".length)}`;
  if (rel === "agent-discovery/README.md") return null;
  if (rel.startsWith("agent-discovery/")) return rel.slice("agent-discovery/".length);
  if (rel.startsWith("implementation/")) return null;
  return rel;
}

/** What every kit since 3.0.0 has. A list can agree with itself and still name half a kit, so these are known without it. */
const CORE = [
  LIST, "ARCHITECTURE.md", "AGENTS.md", "README.md", "CHANGELOG.md", "DECISIONS.md", "package.json", "routing-manifest.json",
  "00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md", "03-PROTOTYPE.md", "04-FEATURE_SDLC.md", "05-PROMPTS.md", "06-LESSONS.md", "07-judgment/README.md", "08-IMPLEMENTATION-DAY.md", "09-CI-CD.md",
  "bin/cli.mjs", "mcp/server.mjs", "scripts/kit-files.mjs", PUBLISHED, "scripts/seed.mjs",
  "templates/.github/workflows/ci.yml", "templates/AGENTS.template.md", "templates/gitignore.template", "templates/scripts/required-files.txt", "templates/scripts/workflow-steps.mjs",
];
/** The guides the router can open are on record a second time. A lost or unreadable record is found by its own fingerprint. */
function routed(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, "routing-manifest.json"), "utf8")).entries.map((e) => e.path);
  } catch {
    return [];
  }
}

/** Path → fingerprint. Null when there is no list (a kit older than 3.0.0); an error when it is damaged. */
export function readList(root) {
  const file = path.join(root, LIST);
  if (!fs.existsSync(file)) return null;
  const [head, ...rows] = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean);
  const list = new Map(rows.map((row) => [row.slice(17), row.slice(0, 16)]));
  if (head !== `${list.size} files` || !list.has(LIST) || rows.some((row) => !/^[0-9a-f-]{16} \S/.test(row))) throw new Error(`${LIST} is damaged or cut short`);
  const absent = [...CORE, ...routed(root)].filter((f) => !list.has(f));
  if (absent.length) throw new Error(`${LIST} is cut short: it leaves out ${absent.slice(0, 5).join(", ")}${absent.length > 5 ? ` and ${absent.length - 5} more` : ""}`);
  const secret = [...list.keys()].filter((f) => PRIVATE.test(f));
  if (secret.length) throw new Error(`${LIST} names private files: ${secret.join(", ")}`);
  return list;
}
