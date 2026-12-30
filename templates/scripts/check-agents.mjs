#!/usr/bin/env node
/**
 * Fails CI if a file of scripts/required-files.txt is missing, or if the universal agent discovery files no longer
 * point at AGENTS.md / AGENT_START (SF-03). Keeps harness pointers honest
 * without duplicating the full rulebook.
 */
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const fail = (msg) => {
  console.error(`check-agents: ${msg}`);
  process.exit(1);
};

const REQUIRED = "scripts/required-files.txt";
if (!existsSync(join(root, REQUIRED))) fail(`missing ${REQUIRED}`);
const required = read(REQUIRED).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
if (!["AGENTS.md", "docs/AGENT_START.md", "docs/OWNER_STANDING.md"].every((f) => required.includes(f))) fail(`${REQUIRED} must list AGENTS.md, docs/AGENT_START.md and docs/OWNER_STANDING.md`);

for (const f of required) {
  if (!statSync(join(root, f), { throwIfNoEntry: false })?.isFile()) fail(`missing ${f}`);
}

const start = read("docs/AGENT_START.md");
for (const phrase of [
  "There is no MVP delivery mode",
  "AGENTS.md",
  "project-ui/",
  "check-todo.mjs",
  "check-current.mjs",
  "check-delivery.mjs",
  "check-agents.mjs",
  "check-scope.mjs",
  "Then read `docs/OWNER_STANDING.md`",
  "Reply in",
  "Governing Product Rules",
  "Conventional Commits",
]) {
  if (!start.includes(phrase)) fail(`docs/AGENT_START.md must contain: ${phrase}`);
}

if (!/Reply in \S+/.test(start)) fail("docs/AGENT_START.md must state the reply language (\"Reply in <language>\")");

// AGENTS.md sets the reply language; another file that names a different one would win on some tools and lose on others.
const agents = read("AGENTS.md");
const language = agents.match(/reply to the user in \*\*(.+?)\*\*/i)?.[1];
if (!language) fail("AGENTS.md must state the reply language (Always reply to the user in **<language>**)");
const LANGUAGE = String.raw`(?:[\p{Lu}{][\p{L}_{}]*(?: \p{Lu}\p{L}*)*|(?:arabic|chinese|dutch|english|french|german|hindi|italian|japanese|korean|polish|portuguese|russian|spanish|turkish)\b)`;
/** "Respond in JSON" and "answer in Slack" name no language, so the other verbs count only before one that is known. */
const KNOWN = String.raw`(?:(?:egyptian |brazilian |simplified |modern standard )?(?:arabic|bengali|chinese|czech|danish|dutch|english|farsi|finnish|french|german|greek|hebrew|hindi|hungarian|indonesian|italian|japanese|korean|malay|mandarin|norwegian|persian|polish|portuguese|romanian|russian|spanish|swahili|swedish|thai|turkish|ukrainian|urdu|vietnamese)\b)`.replace(/\b([a-z])(?=[a-z]{3})/g, (c) => `[${c.toUpperCase()}${c}]`);
const VERB = String.raw`(?:[Rr]espond|[Rr]esponses?|[Aa]nswers?|[Cc]ommunicate|[Ss]peak|[Tt]alk|[Cc]hat|[Cc]onverse)`;
const stated = new RegExp(String.raw`\b[Rr]epl(?:y|ies)(?: to the (?:user|human|owner))? in (?:\*\*)?(?=${LANGUAGE})|\b(?:[Rr]epl(?:y|ies)|${VERB})(?: (?:to |with )?(?:(?:the|your) )?(?:users?|humans?|owners?|them|me|us))?(?: (?:only|always|exclusively|strictly))? (?:only )?in (?:only )?(?:\*\*)?(?=${KNOWN})|\b[Uu]se (?:only )?(?:\*\*)?(?=${KNOWN}(?:\*\*)? (?:for|in|when) (?:all |every |your |the |you )*(?:repl(?:y|ies)|respon|answer|communicat|chat))`, "gu");
/** A second choice behind the language ("Hindi or English", "Hindi/English") is another rule too. */
const alternative = new RegExp(String.raw`^[*_]*(?:[ \t]*(?:,|/|&|\+|-|\b(?:or|and)\b))+[ \t]*[*_]*(?=${LANGUAGE})`, "u");
function otherLanguage(text, want = language) {
  for (const m of text.matchAll(stated)) {
    const rest = text.slice(m.index + m[0].length);
    const same = rest.toLowerCase().startsWith(want.toLowerCase()) && !/^\p{L}/u.test(rest.slice(want.length));
    if (!same || alternative.test(rest.slice(want.length))) return rest.split(/[\n.;(]/)[0].trim().replace(/[*_]+$/, "");
  }
}
for (const [text, wrong] of [["Reply in **Hindi** (the language AGENTS.md sets).", false], ["Reply in Hindi whatever language the user writes.", false], ["Reply in Hindi, even when asked.\n- Keep it short", false], ["Reply in Hindi or English", true], ["Reply in **Hindi** or **English**", true], ["Reply in Hindi/English", true], ["Reply in Hindi, or english", true], ["Reply in Hindiish", true], ["Reply in Polish", true], ["Always respond in French.", true], ["Answer the user in French.", true], ["Answer in Hindi.", false], ["Communicate with the user only in **French**", true], ["Use French for all replies", true], ["Use Hindi for replies.", false], ["Use Redis for replies", false], ["Respond in JSON.", false]]) {
  if (Boolean(otherLanguage(text, "Hindi")) !== wrong) fail(`self-test failed (reply language): ${text}`);
}
for (const f of ["docs/AGENT_START.md", "docs/OWNER_STANDING.md", "CLAUDE.md", "GEMINI.md", "llms.txt", ".github/copilot-instructions.md", ".windsurf/rules/00-agent-start.md", ".codex/config.toml", ".codex/scripts/session-start.mjs"]) {
  const other = otherLanguage(read(f));
  if (other) fail(`${f} says to reply in ${other}, but AGENTS.md says ${language}`);
}
if (!agents.includes("docs/AGENT_START.md")) {
  fail("AGENTS.md must point new agents at docs/AGENT_START.md");
}
if (!agents.includes("single rulebook")) {
  fail("AGENTS.md must state it is the single rulebook");
}

/** Every pointer must mention AGENTS.md and the no-MVP rail. */
const pointers = [
  "CLAUDE.md",
  "GEMINI.md",
  "llms.txt",
  ".github/copilot-instructions.md",
  ".windsurf/rules/00-agent-start.md",
];
for (const f of pointers) {
  const text = read(f);
  if (!text.includes("AGENTS.md") && !text.includes("@AGENTS.md")) {
    fail(`${f} must point at AGENTS.md`);
  }
  if (!/no MVP delivery mode|AGENT_START|@AGENTS\.md|@docs\/AGENT_START/i.test(text)) {
    fail(`${f} must mention no-MVP rails or import AGENT_START / AGENTS`);
  }
}

const copilot = read(".github/copilot-instructions.md");
for (const phrase of ["There is no MVP delivery mode", "project-ui/", "check-delivery.mjs"]) {
  if (!copilot.includes(phrase)) fail(`.github/copilot-instructions.md must contain: ${phrase}`);
}

// The setting itself counts, not a mention of these names elsewhere in the file.
const geminiSettings = [JSON.parse(read(".gemini/settings.json")).context?.fileName].flat();
for (const name of ["AGENTS.md", "GEMINI.md", "docs/AGENT_START.md"]) {
  if (!geminiSettings.includes(name)) {
    fail(`.gemini/settings.json must list ${name}`);
  }
}

const claude = read("CLAUDE.md");
if (!/no MVP delivery mode/i.test(claude)) {
  fail("CLAUDE.md must state there is no MVP delivery mode (not only @-imports)");
}

const uiInstr = read(".github/instructions/project-ui.instructions.md");
if (!/^applyTo:.*project-ui/m.test(uiInstr)) {
  fail(".github/instructions/project-ui.instructions.md must target project-ui");
}

const codexCli = read(".codex/CLI.md");
for (const phrase of ["Codex CLI", "trust", "/hooks", "verify-codex-cli.mjs"]) {
  if (!codexCli.includes(phrase)) fail(`.codex/CLI.md must contain: ${phrase}`);
}

// File presence + CLI.md phrases above are enough here.
// CI also runs `node scripts/verify-codex-cli.mjs --ci` as its own step.
// verify may call this script; this script must never call verify (no recursion).

console.log("check-agents: ok");
