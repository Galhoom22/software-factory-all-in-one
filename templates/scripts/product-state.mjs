/**
 * How far the product is, read in one way by every script: what counts as a proof (docs/DELIVERY.md, docs/TODO.md),
 * which milestones are reached, and whether the plan still follows my-project-requirements.md.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Text that GitHub strikes through: the marks touch it, so "~/a and ~/b" and "(~5 min), (~9 min)" are none. */
export const STRUCK = /(?<!~)(~~?)(?![~\s])(?:(?!\n\s*\n)[^~])*(?:(?<=[^\s\p{P}\p{S}])\1|(?<=[\p{P}\p{S}])\1(?=[\s\p{P}\p{S}]|$))(?!~)/gu;

/**
 * One proof as a reader can look it up: a link, an address, a day, a commit, a numbered pull request, issue, run or ticket, a version, or a file.
 * The words of a link only name it ("PR 12", "the plan"), so that none of them can take it back.
 */
const NUMBERED = String.raw`(?:(?:PR|pr|MR|mr|[Pp]ull request|[Mm]erge request|[Ii]ssue|[Rr]un|[Rr]elease|[Tt]icket) )?(?:(?:[\w.-]+/)?[\w.-]+)?#[1-9]\d*|(?:PR|pr|MR|mr|[Pp]ull request|[Mm]erge request|[Ii]ssue|[Rr]un|[Rr]elease) [1-9]\d*|[A-Z][A-Z0-9]+-[1-9]\d*`;
const PLAIN = String.raw`(?<day>\d{4}-\d{2}-\d{2})|[Cc]ommit (?=\w*\d)[\da-f]{7,40}|${NUMBERED}|(?:[Rr]elease |[Vv]ersion )?(?:v\d+(?:\.\d+)+|\d+\.\d+\.\d+)|(?<file>(?:[\w.-]+/)*[\w.-]+\.[A-Za-z]\w*)`;
const PROOF = new RegExp(String.raw`\[(?<name>[^\]]+)\]\(<?(?<link>[^)\s>]+)>?(?:\s+["'(][^)]*)?\)|<?(?<address>https?://[^\s)>|,;]+)>?|(?<![\w.#/-])(?:${PLAIN})(?![\w#/-])`, "g");
const LINK_NAME = new RegExp(String.raw`^\W*(?:${PLAIN}|(?:the )?(?:PR|pull request|merge request|issue|ticket|commit|run|release|proof|approval|minutes|review|report|plan|design|screens?|demo|recording|page))\W*$`, "i");

/** Both files stand in docs/, so a link in them opens from there. Evidence is proofs and nothing else. A word beside one ("approved in error", "expired") can take it back, and no list of such words is complete. */
export function isProof(cell = "") {
  const isInside = (file) => {
    try {
      if (!statSync(file).isFile()) return false;
    } catch {
      return false; // not there, or a text too long to be a path
    }
    const way = relative(realpathSync(root), realpathSync(file)); // where it really is, whatever links lead to it
    return !way.startsWith("..") && !isAbsolute(way);
  };
  const isPast = (day) => {
    const time = new Date(`${day}T00:00:00Z`).getTime();
    return time < Date.now() + 86_400_000 && new Date(time).toISOString().startsWith(day); // it is later already somewhere else; and there is no February 30
  };
  /** A link opens from docs/, where this table stands; a path without a link starts at the root. */
  const opens = ({ name, link, address, day, file }) => {
    if (link && !LINK_NAME.test(name)) return false;
    if (address || /^https?:/i.test(link)) return URL.canParse(address ?? link);
    if (link) return !/^(?:[a-z][\w+.-]*:|#)/i.test(link) && isInside(join(root, link.startsWith("/") ? "" : "docs", link.replace(/[#?].*$/, "").replaceAll("%20", " ")));
    return day ? isPast(day) : !file || isInside(join(root, file));
  };
  // A file may have no ending (LICENSE) or a space in its name; then its path is the whole cell.
  if (isInside(join(root, cell.trim().replace(/^(`?)(.+)\1$/, "$2")))) return true;
  const proofs = [...cell.matchAll(PROOF)];
  return proofs.length > 0 && proofs.every(({ groups }) => opens(groups)) && /^(?:[\s,;·+&*_`]|\\\||<br\s*\/?>|\band\b)*$/i.test(cell.replace(PROOF, " "));
}

/** Only what a reader sees counts: no comment, code block or struck block, and one that is never closed runs to the end. */
export const visible = (text) => text.replace(/\r\n/g, "\n").replace(/<!--[\s\S]*?-->|^ {0,3}<!--[\s\S]*|^ {0,3}(`{3,}(?!.*`)|~{3,})[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*$|(?![\s\S]))/gm, " ").replace(/^ {0,3}<(del|s|strike)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|(?![\s\S]))/gim, " ");

/** The name in a cell without its link and its bold, italic or code marks; "Back_office" keeps its underscore. */
const plainName = (cell) => cell.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]|(?<![\p{L}\p{N}])[_~]+|[_~]+(?![\p{L}\p{N}])/gu, "").trim();

/** The names that only the pattern of docs/TODO.md has; a product may well write about text in double braces, its own or as code. */
export const isPatternList = (text) => /\{\{(?:PRODUCT|MARKETS|FEATURE)\}\}/.test(visible(text).replace(/(?<!`)(`+)(?!`)[^\n]*?(?<!`)\1(?!`)/g, ""));

/** The milestones of docs/DELIVERY.md § 5, and what is wrong with the table ("" when nothing is). Every other file sends agents to it, so there is exactly one, with rows that can be read. */
export function progressOf(text) {
  const table = tableOf(text);
  if (typeof table === "string") return { problem: table, milestones: [] };
  const { body, at, reached } = table;
  const milestones = body.map((r) => {
    const name = plainName(r[at("milestone")]);
    return { name, actor: name.match(/^(.+?)\s*[—–:-]\s*implemented$/i)?.[1], reached: reached(r) };
  });
  return { problem: orderProblem(body, at, reached), milestones };
}

function tableOf(text) {
  const sections = visible(text).split(/^(?=##? )/m).filter((s) => /^## (?:\d+\. )?Progress\b/.test(s));
  if (sections.length !== 1) return `needs exactly one "## 5. Progress" section, found ${sections.length}`;
  // As GitHub reads a table: outer pipes are optional, "\|" is text, and the table ends at the first empty line or heading.
  // What is struck through is taken back, so it says nothing.
  const said = (cell) => cell.replace(STRUCK, "").replace(/<(del|s|strike)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, "").trim();
  const bare = (cell = "") => cell.toLowerCase().replace(/^[*_~`\s]+|[*_~`\s]+$/g, "");
  const lines = sections[0].split("\n").map((l) => (l.includes("|") ? l.trim().replace(/^\||(?<!\\)\|$/g, "").split(/(?<!\\)\|/).map(said) : l.trim() && !/^\s*#/.test(l) ? [l.trim()] : null));
  const columns = ["milestone", "status", "evidence"];
  const heads = lines.flatMap((r, i) => (columns.every((name) => r?.some((c) => bare(c) === name)) ? [i] : []));
  if (heads.length > 1) return "§ 5 Progress has two tables of milestones; keep one";
  if (!heads.length) return "§ 5 Progress needs a table with the columns Milestone, Status and Evidence";
  const end = lines.findIndex((r, i) => i > heads[0] && !r);
  const [head, dashes, ...body] = lines.slice(heads[0], end < 0 ? undefined : end);
  if (dashes?.length !== head.length || !dashes.every((c) => /^:?-+:?$/.test(c))) return "§ 5 Progress: the table has no line of dashes under its header, one group for each column, so it does not show as a table";
  const double = columns.find((name) => head.filter((c) => bare(c) === name).length > 1);
  if (double) return `§ 5 Progress has two columns "${double}", so nobody can tell which one counts; keep one`;
  const at = (name) => head.findIndex((c) => bare(c) === name);
  if (!body.length) return "§ 5 Progress has no milestone";
  if (body.some((r) => !r[at("milestone")] || !r[at("status")])) return "§ 5 Progress: every row names its milestone and its status (what is struck through does not count)";
  const unclear = body.find((r) => !/^(?:reached|not reached\b.*)$/.test(bare(r[at("status")])));
  if (unclear) return `§ 5 Progress: a status is "Reached", or "Not reached" with a note if you like, found "${unclear[at("status")]}"`;
  const reached = (r) => bare(r[at("status")]) === "reached";
  const claimed = body.find((r) => reached(r) && !isProof(r[at("evidence")]));
  if (claimed) return `§ 5 Progress: "${claimed[at("milestone")]}" is reached without evidence that counts. Write the proof alone, with no words beside it: a link that opens and is named after what it opens ([PR 12](https://…), [report](reports/x.md)), a number such as #12 or v1.0.0, the path of a file in this repository, or the date of the approval as 2026-01-31`;
  return { body, at, reached };
}

function orderProblem(body, at, reached) {
  // The order of the loop. An integration test may wait for as long as the owner likes; only production needs it.
  const name = (r) => plainName(r[at("milestone")]).toLowerCase();
  // A milestone is its name and nothing more: "integration-tested and FAILED" is reached by nobody.
  const STEP = /^(.+?)\s*[—–:-]\s*(?:(ui approved|implemented)|(integration-tested)(?: on the test server)?)$/;
  const remark = body.map(name).find((m) => /^(?:requirements agreed|production live|.+?\s*[—–:-]\s*(?:ui approved|implemented|integration-tested))\b/.test(m) && !/^(?:requirements agreed|production live)$/.test(m) && !STEP.test(m));
  if (remark) return `§ 5 Progress: "${remark}" says more than the name of its milestone, so nobody can tell whether it is reached. The names are "Requirements agreed", "Buyer — UI approved", "Buyer — implemented", "Buyer — integration-tested" (also with "on the test server") and "Production live"; a remark stands in a column of its own`;
  const [requirements, production] = ["requirements agreed", "production live"].map((wanted) => body.findIndex((r) => name(r) === wanted));
  if (requirements < 0 || production < 0) return '§ 5 Progress needs the milestones "Requirements agreed" and "Production live"';
  const twice = body.map(name).find((m, i, all) => all.indexOf(m) !== i);
  if (twice) return `§ 5 Progress: the milestone "${twice}" stands there twice, so nobody can tell which row counts`;
  const actors = new Map();
  for (const [i, r] of body.entries()) {
    const [, actor, built, tested] = name(r).match(STEP) ?? [];
    const step = built ?? tested;
    if (actors.get(actor)?.[step] !== undefined) return `§ 5 Progress: "${actor}" has two rows for "${step}"`;
    if (actor) actors.set(actor, { ...actors.get(actor), [step]: i });
  }
  if (!actors.size) return '§ 5 Progress needs three milestones for each actor: "Buyer — UI approved", "Buyer — implemented" and "Buyer — integration-tested"';
  let before; // the actor whose turn came first
  const early = (later, sooner) => (reached(body[later]) && !reached(body[sooner]) ? `§ 5 Progress: "${body[later][at("milestone")]}" is reached before "${body[sooner][at("milestone")]}"` : "");
  for (const [actor, steps] of actors) {
    const row = ["ui approved", "implemented", "integration-tested"].map((step) => steps[step]);
    if (row.includes(undefined)) return `§ 5 Progress: the actor "${actor}" needs all three milestones: UI approved, implemented, integration-tested`;
    if (row[1] !== row[0] + 1 || row[2] !== row[1] + 1) return `§ 5 Progress: the three milestones of "${actor}" stand directly below each other, in this order: UI approved, implemented, integration-tested`;
    const late = row[0] > production && early(row[0], production);
    if (late) return `${late}; an actor of the first release stands above it`;
    const problem = early(row[0], requirements) || early(row[1], row[0]) || early(row[2], row[1]) || (before === undefined ? "" : early(row[0], before));
    before = row[1];
    if (problem) return problem;
  }
  // An actor who joins after the first release stands below "Production live", so the release stays true.
  if (![...actors.values()].some((steps) => steps.implemented < production)) return '§ 5 Progress: the actors of the first release stand above "Production live"';
  return body.slice(0, production).map((_, i) => early(production, i)).find(Boolean) ?? "";
}

export const ENTRY = "my-project-requirements.md";

/** Whether requirements.md was reconciled with the entry file as it is now; undefined without an entry file. The same for LF and CRLF checkouts. */
export function entryState() {
  const read = (rel) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), "utf8") : undefined);
  const entry = read(ENTRY);
  if (entry === undefined) return undefined;
  const said = `Reconciled with ${ENTRY}: `;
  const mark = said + createHash("sha256").update(entry.replaceAll("\r\n", "\n")).digest("hex").slice(0, 12);
  // Only a line of its own that a reader sees counts, and an old one beside it says that nobody knows which is true.
  const receipts = visible(read("requirements.md") ?? "").split("\n").filter((l) => /^[-*_\s]*Reconciled with \S+: [\da-f]{12}[*_.\s]*$/.test(l) && l.includes(said));
  const reconciled = receipts.length > 0 && receipts.every((l) => l.includes(mark));
  return { mark, reconciled, changed: receipts.length > 0 && !reconciled };
}
