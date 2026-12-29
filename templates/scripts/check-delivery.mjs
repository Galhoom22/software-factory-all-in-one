#!/usr/bin/env node
/**
 * Fails CI if the actor-loop delivery method (SF-02) is removed or weakened
 * in the places agents rely on. Does not ban the letters "MVP" in historical
 * decision titles — only the delivery excuse patterns and required wiring.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { progressOf } from "./product-state.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const fail = (msg) => {
  console.error(`check-delivery: ${msg}`);
  process.exit(1);
};

const requiredFiles = [
  "docs/DELIVERY.md",
  "software-factory-all-in-one/02-DELIVERY.md",
  "AGENTS.md",
  ".cursor/rules/delivery.mdc",
  ".codex/config.toml",
  ".codex/hooks.json",
  ".codex/README.md",
  "docs/DECISIONS.md",
];

for (const f of requiredFiles) {
  if (!existsSync(join(root, f))) fail(`missing required file ${f}`);
}

const delivery = read("docs/DELIVERY.md");
for (const phrase of [
  "There is no MVP delivery mode",
  "The only loop",
  "Production bar",
  "pick the next actor",
  "most important actor",
  "UI and UX only",
  "without stopping",
  "Implement elsewhere",
  "Integration-test",
  "After production",
]) {
  if (!delivery.includes(phrase)) fail(`docs/DELIVERY.md must contain: ${phrase}`);
}

const progressProblem = (text) => progressOf(text).problem;
{
  const row = (milestone, proof = "") => `| 1 | ${milestone} | ${proof ? "Reached" : "Not reached"} | ${proof} |\n`;
  const buyer = ["Buyer — UI approved", "Buyer — implemented", "Buyer — integration-tested on the test server"];
  const tableOf = (...rows) => `| # | Milestone | Status | Evidence |\n|---|---|---|---|\n${rows.join("")}`;
  const table = tableOf(row("Requirements agreed"), ...buyer.map((m) => row(m)), row("Production live"));
  const all = ["Requirements agreed", ...buyer, "Production live"];
  const progress = (names, done) => `## 5. Progress\n\n${tableOf(...names.map((m) => row(m, done.includes(m) ? "#7" : "")))}`;
  const good = `## 4. Order\n## 5. Progress\n\n${table}\n## 6. After\n`;
  const seller = buyer.map((m) => m.replace("Buyer", "Seller"));
  // A file that is there, but beside this repository: the Node.js that runs this check.
  const outside = relative(root, process.execPath).replaceAll("\\", "/");
  const bad = ["## 4. Order\n", `${good}${good}`, "## 5. Progress\n\nBuyer\n", good.replace("Status", "State"), good.replace("|---|---|---|---|\n", ""), good.replace(/(?:\| 1 .*\n)+/, ""), good.replace("Not reached", ""), good.replace("Not reached", "Done"), good.replace("Not reached |  |", "Reached? | #7 |"), good.replace("Not reached |  |", "~~Reached~~ | #7 |"), good.replace("| Evidence |", "| Status |").replace("| Status |", "| Status | Evidence |").replace("|---|", "|---|---|").replace(/^\| 1 (.*) \|$/gm, "| 1 $1 | Reached |"), good.replace("| # | Milestone", "| Milestone | Milestone"), ...["", "TBD", "n/a", "pass/fail", "approved", "{".repeat(2) + "PR_1}}", "0 tests passed", "2026-99-99", "2026-02-30", "2999-01-01", "[PR](#)", "[PR](todo)", "phase-1", "took 1.5 days", "docs/no-such-proof.md", "NO-SUCH-FILE", "docs", ".", "LICENSE is missing", "long ".repeat(99), "docs/reports/2026-01-05-v1.0.0.md", "[proof](no-such-proof.md)", "Approved in chat 2026-01-05", "#12, 0 failed", "[fixes the failed login](https://example.com/pull)", "approved #12", "#12?", "#12 (partly)", "https://", "`#12` ~", "12#", "#0", outside, `[proof](${outside})`, "approval denied #12", "refused in #12", "PR 12, revoked", "#12 isn't approved", "rolled back v1.0.0", "12", "#7 not yet merged", "run 41 failed", "[Failed](https://example.com)", "~~#12~~", "~#12~", "<del>#12</del>", "Approval expired #12", "#12 approved in error", "#12, no longer valid", "#12, merged by mistake", "#12, still a draft", "#12 closed without merging", "partially approved in #12", "[missing](docs/DELIVERY.md)", "#12, [missing](no-such-proof.md)", "[missing](no-such-proof.md) https://example.com/run", "reports/DELIVERY.md", "[run, still waiting](https://example.com/run)"].map((proof) => good.replace("Not reached |  |", `**Reached** | ${proof} |`)),
    progress(all, ["Production live"]), progress(all, [all[1]]), progress(all, all.slice(0, 1).concat(all[2])), progress(all, all.slice(0, 2).concat(all[3])), progress(all, all.filter((m) => m !== all[3])), ...all.map((gone) => progress(all.filter((m) => m !== gone), [])), `${progress(all, [])}${row("Production live", "#42")}`, `${progress(all, [])}${row("Production live (v1)", "#42")}`, `${progress(all, [])}${row("Buyer — implemented for real", "#42")}`, ...["integration-tested and FAILED", "integration-tested on the test server (failed)", "integration-tested, revoked", "implemented partly", "UI approved?"].map((said) => progress(all, all).replace(new RegExp(`${said.match(/^[a-z-]+(?: approved)?/i)[0]}(?: on the test server)?`), said)), ...["Requirements agreed in part", "Production live, rolled back"].map((said) => progress(all, all).replace(said.match(/^\w+ \w+/)[0], said)), good.replace("|---|---|---|---|", "|---|"), good.replace(table, `${table}6 | Production live | Reached | #42\n`), good.replace(/\| 1 \| Production.*\n/, (hidden) => `<!--\n${hidden}-->\n`), good.replace(table, `${table}\n${table}`), progress([...all.slice(0, 4), ...seller, all[4]], [all[0], ...seller.slice(0, 2)]), progress([...all.slice(0, 4), ...seller, all[4]], [all[0], all[1], seller[0]]), progress([all[0], all[4], ...buyer], []), progress([...all.slice(0, 4), seller[0], seller[1], all[4], seller[2]], [...all, seller[0], seller[1]]), progress([all[0], all[1], ...seller, all[2], all[3], all[4]], []), progress([all[0], all[2], all[1], all[3], all[4]], []), progress([all[0], all[4]], []), progress([...all, ...seller], [...all.slice(0, 4), seller[0]]), `\`\`\`\n${good}\`\`\`\n`, `  ~~~\n${good}  ~~~\n`, `\`\`\`\n${good}`, `<!-- later\n${good}`, good.replace(table, `<del>\n\n${table}\n</del>\n`), `<del>\n\n${good}`];
  const proved = ["2026-01-05", "[PR](https://example.com/pull)", "docs/DELIVERY.md", ...(existsSync(join(root, "LICENSE")) ? ["LICENSE", "`LICENSE`"] : []), "backend#53 and shop/web#7", "**#12**", "Pull request 12; run 40", "https://example.com/run/1", "<https://example.com/run/1>", "`docs/DELIVERY.md`", "[the plan](DELIVERY.md#1-rule)", "v1.0.0", "PR 12", "SHOP-41", "commit 1a2b3c4", "#12 \\| #13", "~~#11~~ #12", "[the plan](/docs/DELIVERY.md)", "[the plan](DELIVERY.md 'the plan')", "[run](https://example.com/a/b.html) and docs/DELIVERY.md"].map((proof) => good.replace("Not reached |  |", `Reached | ${proof} |`));
  // The owner's call on integration tests holds back no actor, and an actor after the first release does not undo it.
  proved.push(`\`\`\`one line\`\`\`\n${good}`, good.replace("## 6", "| Term | Meaning |\n|---|---|\n| UI | what a person sees |\n\n## 6"), good.replace(/^\| (1 .*) \|$/gm, "$1"), good.replace("| Status |", "| **Status** |"), progress(all, all), progress([...all.slice(0, 4), ...seller, all[4]], [...all.slice(0, 3), ...seller.slice(0, 2)]), progress([...all, ...seller], all));
  if ([good, good.replace("Not reached", "Not reached (in review)"), ...proved].some(progressProblem) || bad.some((text) => !progressProblem(text))) fail("check-delivery self-test failed (progress table)");
}
if (progressProblem(delivery)) fail(`docs/DELIVERY.md ${progressProblem(delivery)}`);

const agents = read("AGENTS.md");
for (const phrase of ["docs/DELIVERY.md", "There is no MVP delivery mode", "production"]) {
  if (!agents.includes(phrase)) fail(`AGENTS.md must contain: ${phrase}`);
}

const rule = read(".cursor/rules/delivery.mdc");
if (!/^alwaysApply: true\s*$/m.test(rule.split(/^---\s*$/m)[1] ?? "")) fail(".cursor/rules/delivery.mdc must be alwaysApply: true");
if (!rule.includes("docs/DELIVERY.md")) fail(".cursor/rules/delivery.mdc must point at docs/DELIVERY.md");
if (!rule.includes("There is no MVP delivery mode")) fail(".cursor/rules/delivery.mdc must ban MVP delivery mode");

const codexConfig = read(".codex/config.toml");
for (const phrase of [
  "There is no MVP delivery mode",
  "AGENTS.md",
  "docs/DELIVERY.md",
  "project-ui",
]) {
  if (!codexConfig.includes(phrase)) {
    fail(`.codex/config.toml developer_instructions must contain: ${phrase}`);
  }
}

const codexHooks = read(".codex/hooks.json");
if (!codexHooks.includes("SessionStart")) fail(".codex/hooks.json must declare SessionStart");
if (!codexHooks.includes("session-start.mjs")) fail(".codex/hooks.json must run session-start.mjs");
if (!codexHooks.includes("stop-check.mjs")) fail(".codex/hooks.json must run stop-check.mjs");

const agentsPlatform = read("AGENTS.md");
if (!agentsPlatform.includes("Codex (OpenAI)")) {
  fail("AGENTS.md must document Codex (OpenAI) as an agent platform");
}
if (!agentsPlatform.includes(".codex/")) {
  fail("AGENTS.md must point agents at .codex/");
}

const decisions = read("docs/DECISIONS.md");
if (!/No MVP mode|actor loop is the only delivery/i.test(decisions)) {
  fail("docs/DECISIONS.md must record the no-MVP / actor-loop delivery decision");
}

const governing = read("requirements.md");
if (!/^## \d+\. Governing Product Rules/m.test(governing)) {
  fail("requirements.md missing Governing Product Rules section");
}
if (!/no MVP delivery mode/i.test(governing) || !/actor/i.test(governing)) {
  fail("requirements.md governing rules must require actor-loop delivery (no MVP mode)");
}

/** An actor is one complete scope (SF-39): requirements never split work into numbered phases. */
const phaseNumber = String.raw`(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|[ivx]+)\b`;
const phaseLine = new RegExp(String.raw`^(?:#{1,6}\s.*\bphase\s+${phaseNumber}|\s*(?:(?:[-*+]|\d+[.)])\s*)?(?:\*\*)?phase\s*(?::|${phaseNumber}))`, "i");
const phased = (text) => text.split(/\r?\n/).filter((line) => phaseLine.test(line));
const phaseProbe = "### Phase 2 — Intelligence\n- Phase: Job search\n### Phase Two — Exports\nPhase: billing extras\n- Phase 2 — Billing exports\nPhase 2 — Billing exports\n## 8. Later Actors\n1. Phase 1: Search\n+ **Phase 2:** Billing\n> no part of it waits in a phase";
if (phased(phaseProbe).length !== 8) fail("check-delivery self-test failed (phase detection)");
const phaseLines = phased(governing);
if (phaseLines.length) {
  fail(`requirements.md splits work into phases; give each item to an actor's complete scope instead (SF-39): ${phaseLines.slice(0, 3).join(" | ")}`);
}

/** Agent-facing files must not teach MVP-as-excuse. */
const agentFacing = [
  "AGENTS.md",
  "docs/AGENT_START.md",
  "docs/DELIVERY.md",
  ".cursor/rules/delivery.mdc",
  ".codex/config.toml",
  ".codex/README.md",
  ".github/copilot-instructions.md",
  ".windsurf/rules/00-agent-start.md",
  "software-factory-all-in-one/02-DELIVERY.md",
];
/** Every other instruction file an agent may read, whatever harness it belongs to and whoever added it. */
const instructionFiles = [".codex", ".cursor/rules", ".windsurf/rules", ".gemini", ".claude", ".github/instructions"]
  .filter((dir) => existsSync(join(root, dir)))
  .flatMap((dir) => readdirSync(join(root, dir), { recursive: true }).map((f) => `${dir}/${String(f).replaceAll("\\", "/")}`))
  .concat(["CLAUDE.md", "GEMINI.md", "llms.txt"].filter((f) => existsSync(join(root, f))))
  .filter((f) => /\.(md|mdc|toml|txt|mjs)$/.test(f) && !agentFacing.includes(f) && !/\/(skills|node_modules|worktrees)\//.test(f));
const banned = [
  /good enough for MVP/i,
  /MVP-only subset/i,
  /for MVP we (drop|omit|skip|stub)/i,
  /MVP quality/i,
  /reduced.?MVP/i,
];
/**
 * The same excuse in other words: "for the MVP, skip the error states", "skip them for the MVP", "they can wait until after the MVP".
 * A sentence that forbids it first is none, nor is a list under "Never:". Table rows are not read, as a column may be headed "Not allowed".
 * These are a few plain shapes, not English: a new wording gets an example below, and a doubtful one passes (SF-68).
 */
const forMvp = String.raw`\b(?:for|in|(?<=out )of|from|until|till|after|before|as) (?:(?:the|an?|our|this|first) )*[*_]*MVP\b[*_]*(?! (?:mode|framing|label|subset|excuse))`;
const leaveOut = String.raw`\b(?:skip(?:s|ped|ping)?|omit(?:s|ted|ting)?|drop(?:s|ped|ping)?|stub(?:s|bed|bing)?|cut(?:s|ting)?|defer(?:s|red|ring)?|hard-?cod(?:e|es|ed|ing)|postpon(?:e|es|ed|ing)|ignor(?:e|es|ed|ing)|(?:leave|leaves|leaving|left)\b[^.!?;:]{0,60} (?:out|off|for later))\b`;
const notNow = String.raw`\b(?:not (?:needed|required|necessary)|no need|can wait|(?:is|are|stays?) out of scope)\b`;
const notToBuild = String.raw`(?:do not|don['’]t|no need to|need not) (?:build|design|write|add|cover|handle|test)\b`;
const forbids = /\b(?:no|not|never|nobody|cannot|without|avoid|refuse|reject|forbid|forbidden|ban|banned|instead of|excuses?)\b|n['’]t\b|❌/i;
const excuseShapes = new RegExp(String.raw`${forMvp}(?:(?!${forbids.source})[^.!?;:]){0,40}?(?:${leaveOut}|${notNow}|\b${notToBuild})|(?:${leaveOut}|${notNow})[^.!?;:]{0,80}?${forMvp}|\b(?:it is|it['’]s|this is) (?:only |just )?an? MVP\b[,;:]? (?:so )?(?:we |you )?(?:can |may )?${leaveOut}`, "gi");
/** "There is no time, so skip it": that "no" is a reason and forbids nothing. */
const reason = /(?<=^|[,;:] )(?:we|you|there)(?: have| is|['’]s) no (?![^,]*\bMVP\b)[\w -]{1,30}, so\b/gi;
const mvpExcuse = (text) => {
  let lead = "";
  for (const line of text.split(/\r?\n/)) {
    const isItem = /^\s*(?:[-*+]|\d+[.)])\s/.test(line);
    if (!isItem && line.trim()) lead = /^\s*#|:[^\w:]*$/.test(line) ? line : "";
    if (/^\s*\|/.test(line) || (isItem && forbids.test(lead))) continue;
    for (const sentence of line.split(/(?<=[.!?;])\s+/).map((one) => one.replace(reason, " "))) if ([...sentence.matchAll(excuseShapes)].some(({ index }) => !forbids.test(sentence.slice(0, index)))) return line.trim();
  }
  return "";
};
{
  const excuses = ["For the MVP, skip the error states.", "Skip the error states for the MVP, do not ask.", "for our mvp you can omit the empty state", "Payments are dropped from the MVP.", "It is only an MVP, so stub the payment screen", "- In the MVP, leave the Arabic copy for later", "For the MVP, do not build the error states.", "Error states are not needed in the MVP.", "Error states can wait until after the MVP.", "Dark mode is out of scope for the **MVP**.", "## Rules\n\n- Skip the tests for the MVP.", "We are deferring audit logs until after the MVP.", "Leave the reports out of the MVP.", "For the MVP, we have no time, so skip the error states.", "There is no time, so skip the tests for the MVP.", "For the MVP, skip error states, so we can ship sooner."];
  const honest = ["There is no MVP delivery mode.", "Do not build “an MVP first, then the real product.” Do not omit, stub, or weaken screens by citing MVP.", "Do **not** cite MVP or “good enough for now” to leave a screen incomplete.", "Never skip a state for the MVP.", "For the MVP, never skip the error states.", "In the MVP you do not drop a screen.", "Drop the concept of an MVP.", "Do not say “There is no time, so skip the tests for the MVP.”", "There is no MVP, so nothing is dropped from an MVP.", "There is no MVP delivery mode, so work left out for an MVP counts as unfinished.", "Do not:\n\n- Skip error states for the MVP\n- Cite MVP to leave the actor incomplete", "## Never\n- Skip error states for the MVP", "Don’t say “for the MVP, skip the error states”.", "| Finish the actor | Omit a screen for the MVP |", "Read DELIVERY.md when the change touches “later / MVP” framing.", "Skip the seed step. There is no MVP.", "We dropped a period under an MVP framing and brought it back."];
  const misread = excuses.find((text) => !mvpExcuse(text)) ?? honest.find(mvpExcuse);
  if (misread) fail(`check-delivery self-test failed (MVP excuse): ${misread}`);
}
for (const f of [...agentFacing, ...instructionFiles, "requirements.md"]) {
  const excuse = mvpExcuse(read(f));
  if (excuse) fail(`${f} leaves work out for an MVP, and there is no MVP delivery mode: ${excuse.slice(0, 160)}`);
}
for (const f of [...agentFacing, ...instructionFiles]) {
  const text = read(f);
  for (const re of banned) {
    if (re.test(text)) fail(`${f} contains forbidden MVP-excuse phrasing: ${re}`);
  }
}

/** Who is in focus changes as the work moves on, so these files link to its one home and never name the actor. */
const toItsHome = String.raw`[\s*_]*(?:see )?\[(?:[^\]\n]*DELIVERY\.md[^\]\n]*|(?:§ ?)?(?:\d+\.? )?Progress(?: table| section)?)\]\([^)\n]*DELIVERY\.md`;
const namedActor = new RegExp(String.raw`\bcurrent actor\b[^.\n[]{0,12}[=:(](?!${toItsHome}|[\s*_]*(?:see )?\`?docs/DELIVERY\.md)|\bactor\b[^.\n]{0,30}\((?:currently|today)\b|(?!(?<=Implementation Priorities )\(current actor\)\s*$)\((?:the )?(?:current|next) actor\b(?! (?:scope|features|screens)\))|(?<!\b(?:pick|choose|start|to|for|before) the )\bnext actor[,;] |\bnext actor[\s*_]*[:=](?!${toItsHome}|[\s*_]*(?:see )?\`?docs/DELIVERY\.md)[\s*_]*(?=[\w[])|\|[\s*_]*current actor[\s*_]*\|(?!${toItsHome}|[\s*_]*(?:see )?\`?docs/DELIVERY\.md)|(?<!\bfor the )\bactors? in focus(?:\W*\||[\s*_]*[:=])(?!${toItsHome}|[\s*_]*(?:$|(?:see )?\`?docs/DELIVERY\.md))`, "i");
const pointerProbe = "Actor in focus: docs/DELIVERY.md. Work one actor at a time (who is in focus now: docs/DELIVERY.md). The next actor's screens wait; finish the current actor first. **Current actor:** [`DELIVERY.md`](docs/DELIVERY.md). | Actor in focus | See [docs/DELIVERY.md](docs/DELIVERY.md) | **Current actor:** [Progress](docs/DELIVERY.md#5-progress) | Actor in focus | [§ 5 Progress](DELIVERY.md) | Actor in focus: [Progress table](docs/DELIVERY.md#5-progress)";
/** The same mistake as a sentence ("the current actor is Buyer"), or behind the link ("[Progress](docs/DELIVERY.md) — Buyer"). */
const inAnyCase = (words) => words.replace(/[a-z]/g, (c) => `[${c.toUpperCase()}${c}]`);
const subject = String.raw`\b(?:${inAnyCase("current actor|next actor|actor in focus")})\b[*_]*`;
const verb = `(?:${inAnyCase("is|remains|becomes|will be")})`;
/** One or two lowercase words name an actor too ("is buyer."), unless they tell its state, its place in the order or what to do. */
const notAnActor = String.raw`(?!(?:\w+(?:ed|ing|ly)|actor|person|user|role|one|ones|first|next|last|same|only|most|main|top|sole|current|priority|focus|done|ready|complete|incomplete|live|open|built|chosen|known|shown|written|kept|set|due|new|free|whole|always|never|not|no|still|also|now|then|here|there|in|on|at|by|to|for|from|with|under|over|up|out|of|and|or|but|if|when|what|who|whoever|whichever|where|why|how|that|this|it|its|each|every|any|all|see|read|finish|start|stop|do|keep|check|update|build|work|link|open|use|never)\b)`;
/** With a capital the same states and orders are still no actor ("is Ready."), but "Free user" and "Billing admin" are. */
const notAState = String.raw`(?!(?:Done|Ready|Complete|Completed|Incomplete|Finished|Live|Open|Built|Blocked|Approved|Accepted|Paused|Planned|Named|Chosen|Shown|Written|Listed|Recorded|Marked|Kept|Defined|Not|Always|Never|Still|See|Read|Finish|Start|Stop|Do|Keep|Check|Update|Work|Link|Use)\b)`;
const lowerName = String.raw`${notAnActor}[a-z][\w-]+(?: ${notAnActor}[a-z][\w-]+){0,3}[*_]*\s*(?:[.,;:)|]|$)`;
/** The name in front ("Buyer is the current actor", "the buyer is the next actor"); "This is the current actor" names nobody. */
const namedFirst = String.raw`(?:(?<![\w-])(?!(?:This|That|It|He|She|Who|Which|What|Whoever|Whichever|Here|There|One|Actor|First|Next|Last)\b)${notAState}[A-Z][\w-]*(?: [\w-]+){0,2}|(?:^|[.:|>*_-] *)(?:${inAnyCase("the")}) ${notAnActor}[a-z][\w-]+(?: ${notAnActor}[a-z][\w-]+){0,2})[*_]*`;
const statedActor = new RegExp(String.raw`${subject} ${verb}(?: (?:${inAnyCase("now|currently|still")}))?:? [*_]*(?:${inAnyCase("the |an? ")})?[*_]*(?:${notAState}[A-Z][\w-]|${lowerName})|${subject}[^.\n]*DELIVERY\.md[^)\n]*\)[*_\s]*(?:[—–:(]|- )[*_\s]*(?:${notAState}[A-Z][\w-]+(?: [\w-]+)?[*_]*\s*(?:[.,;:)|]|$)|${lowerName})|${namedFirst} ${verb}(?: (?:${inAnyCase("now|currently|still")}))? ${inAnyCase("the")} [*_]*${subject}`, "m");
/** A shouted sentence says the same as a quiet one. */
const quiet = (text) => text.replace(/\b[A-Z][A-Z'-]*(?: [A-Z][A-Z'-]*)+\b/g, (words) => words.toLowerCase());
const statesActor = (text) => statedActor.test(quiet(text));
if (["Current actor is Buyer", "The current actor is Buyer.", "The current actor is the buyer.", "**Current actor** is now the **Shop owner**", "The actor in focus is Seller", "Current actor: [Progress](docs/DELIVERY.md) — Buyer", "| Actor in focus | [Progress](docs/DELIVERY.md) (Buyer) |", "The current actor is buyer.", "The next actor is shop owner.", "The current actor is the customer support agent.", "The current actor is Billing admin.", "The next actor is Free user", "Current actor: [Progress](docs/DELIVERY.md) — buyer", "Current actor: [Progress](docs/DELIVERY.md) — Shop owner", "THE CURRENT ACTOR IS BUYER.", "THE CURRENT ACTOR IS SHOP OWNER", "The Current Actor is Buyer.", "The Next Actor Is The Buyer", "Buyer is the current actor.", "**Shop owner** is now the current actor", "The buyer is the current actor.", "Now the seller becomes the next actor: the seller is the actor in focus."].some((text) => !statesActor(text)) || ["The current actor is done when its screens pass.", "The current actor is the first one whose row is open.", "The current actor is always named in [Progress](docs/DELIVERY.md).", "Current actor: [Progress](docs/DELIVERY.md). Finish it first.", "The next actor is planned here.", "The current actor is the top priority.", "The current actor is ready.", "The current actor is Ready.", "Current actor: [Progress](docs/DELIVERY.md) — Ready.", "Current actor: [Progress](docs/DELIVERY.md) — Finish it.", "The current actor is not finished.", "The current actor is in design.", "Current actor: [Progress](docs/DELIVERY.md) — Finish its screens first.", "Current actor: [Progress](docs/DELIVERY.md) — read it first.", "THE CURRENT ACTOR IS DONE WHEN ITS SCREENS PASS.", "The Current Actor Is Named In The Progress Table", "This is the current actor.", "Who is the current actor?", "The first actor whose row is open is the current actor.", "The one that is not implemented is the current actor.", pointerProbe].some(statesActor)) fail("check-delivery self-test failed (stated actor)");
const namedProbe = ["| 2 | Seller (current actor) — implemented | Not reached | |", "Seller is the next actor, followed by Buyer.", "**Next actor:** Seller", "### Seller: next actor, in design", "### Seller — the next actor, in design", "## Implementation Priorities (Next Actor: Seller)", "## Implementation Priorities (Current Actor: Buyer)", "| Current actor | Buyer |", "| **Current actor** | Buyer |", "weaken the current actor (buyer).", "Current actor = buyer.", "## 5. Current Actor Features (Buyer)", "one **actor** at a time (currently the buyer)", "pick the next actor (today: the buyer)", "### Seller (next actor)", "### Seller — next actor, in design", "| **Actor in focus** | Buyer |", "Actor in focus: Buyer", "**Actors in focus:** Buyer and seller", "| Actor in focus | Buyer ([why](docs/DECISIONS.md)) |", "**Current actor:** [Buyer](docs/DELIVERY.md)"];
if (namedProbe.some((text) => !namedActor.test(text)) || namedActor.test(pointerProbe) || namedActor.test("see requirements.md § 7 (Current Actor Scope).") || namedActor.test("Actors in focus:") || namedActor.test("Next actor: see [Progress](docs/DELIVERY.md)") || namedActor.test("Next actor: docs/DELIVERY.md") || namedActor.test("Current actor: docs/DELIVERY.md") || namedActor.test("## 14. Implementation Priorities (Current Actor)") || namedActor.test("After finishing the current actor, pick the next actor, then build its screens.") || namedActor.test("| Current actor | docs/DELIVERY.md |") || namedActor.test("For the actor in focus: finish every screen before moving on.")) fail("check-delivery self-test failed (named actor)");
/** Every product document too, but not the records of what was true on their day, nor an actor's own folder and cards. */
const documents = readdirSync(join(root, "docs"), { recursive: true })
  .map((f) => `docs/${String(f).replaceAll("\\", "/")}`)
  .filter((f) => f.endsWith(".md") && !agentFacing.includes(f) && !/^docs\/(?:DECISIONS\.md|decision-logs\/|learning-from-mistakes\/|actors\/|jira\/)/.test(f));
for (const f of [...agentFacing, ...instructionFiles, "requirements.md", "README.md", ...documents]) {
  const text = existsSync(join(root, f)) ? read(f) : "";
  const line = text.split(/\r?\n/).find((l) => namedActor.test(l) || statesActor(l));
  // Even that section names no one: the first milestone "implemented" that is not reached shows who it is, and a second mark could say otherwise.
  if (line) fail(`${f} names the actor in focus; ${f === "docs/DELIVERY.md" ? "the milestones of § 5 Progress show it, so take the mark out" : "link to docs/DELIVERY.md § 5 Progress instead"}: ${line.trim().slice(0, 120)}`);
}

const playbook = read("software-factory-all-in-one/02-DELIVERY.md");
if (!playbook.includes("There is no MVP delivery mode")) {
  fail("software-factory-all-in-one/02-DELIVERY.md must state there is no MVP delivery mode");
}
if (!playbook.includes("actor")) fail("software-factory-all-in-one/02-DELIVERY.md must describe the actor loop");
for (const heading of [
  "## Choose the first actor",
  "## An actor is one complete scope, never phases",
  "## Design the actor's UI in one run",
  "## Repositories: planning is always separate",
  "## Going to production",
  "## After production",
]) {
  if (!playbook.includes(heading)) fail(`software-factory-all-in-one/02-DELIVERY.md must keep "${heading}" (SF-29)`);
}

const prototypeReadme = "project-ui/README.md";
if (existsSync(join(root, prototypeReadme)) && !read(prototypeReadme).includes("UI and UX only")) {
  fail(`${prototypeReadme} must state the prototype is UI and UX only, with no logic (SF-29)`);
}

console.log("check-delivery: ok");
