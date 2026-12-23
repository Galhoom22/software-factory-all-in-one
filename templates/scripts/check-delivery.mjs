#!/usr/bin/env node
/**
 * Fails CI if the actor-loop delivery method (SF-02) is removed or weakened
 * in the places agents rely on. Does not ban the letters "MVP" in historical
 * decision titles — only the delivery excuse patterns and required wiring.
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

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

const agents = read("AGENTS.md");
for (const phrase of ["docs/DELIVERY.md", "There is no MVP delivery mode", "production"]) {
  if (!agents.includes(phrase)) fail(`AGENTS.md must contain: ${phrase}`);
}

const rule = read(".cursor/rules/delivery.mdc");
if (!rule.includes("alwaysApply: true")) fail(".cursor/rules/delivery.mdc must be alwaysApply: true");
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
const phaseLine = new RegExp(String.raw`^(?:#{1,6}\s.*\bphase\s+${phaseNumber}|\s*(?:[-*]\s*)?phase\s*:|\s*(?:[-*]\s*)?phase\s+${phaseNumber}\b)`, "i");
const phased = (text) => text.split(/\r?\n/).filter((line) => phaseLine.test(line));
const phaseProbe = "### Phase 2 — Intelligence\n- Phase: Job search\n### Phase Two — Exports\nPhase: billing extras\n- Phase 2 — Billing exports\nPhase 2 — Billing exports\n## 8. Later Actors\n> no part of it waits in a phase";
if (phased(phaseProbe).length !== 6) fail("check-delivery self-test failed (phase detection)");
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
const banned = [
  /good enough for MVP/i,
  /MVP-only subset/i,
  /for MVP we (drop|omit|skip|stub)/i,
  /MVP quality/i,
  /reduced.?MVP/i,
];
for (const f of agentFacing) {
  const text = read(f);
  for (const re of banned) {
    if (re.test(text)) fail(`${f} contains forbidden MVP-excuse phrasing: ${re}`);
  }
}

/** Who is in focus changes as the work moves on, so these files link to its one home and never name the actor. */
const toItsHome = String.raw`[\s*_]*(?:see )?\[(?:[^\]\n]*DELIVERY\.md[^\]\n]*|(?:§ ?)?(?:\d+\.? )?Progress(?: table| section)?)\]\([^)\n]*DELIVERY\.md`;
const namedActor = new RegExp(String.raw`\bcurrent actor\b[^.\n[]{0,12}[=:(](?!${toItsHome}|[\s*_]*(?:see )?\`?docs/DELIVERY\.md)|\bactor\b[^.\n]{0,30}\((?:currently|today)\b|(?!(?<=Implementation Priorities )\(current actor\)\s*$)\((?:the )?(?:current|next) actor\b|(?<!\b(?:pick|choose|start|to|for|before) the )\bnext actor[,;] |\bnext actor[\s*_]*[:=](?!${toItsHome}|[\s*_]*(?:see )?\`?docs/DELIVERY\.md)[\s*_]*(?=[\w[])|\|[\s*_]*current actor[\s*_]*\|(?!${toItsHome}|[\s*_]*(?:see )?\`?docs/DELIVERY\.md)|(?<!\bfor the )\bactors? in focus(?:\W*\||[\s*_]*[:=])(?!${toItsHome}|[\s*_]*(?:$|(?:see )?\`?docs/DELIVERY\.md))`, "i");
/** The progress table is that home: the one place that names the actors. */
const outsideProgress = (text) => text.replace(/^## (?:\d+\. )?Progress\b[\s\S]*?(?=^##? |(?![\s\S]))/m, "");
const progressProbe = "## 4. Order\nBuyer (next actor)\n## 5. Progress\n| 2 | Seller (current actor) |\n";
const namedProbe = ["Seller is the next actor, followed by Buyer.", "**Next actor:** Seller", "### Seller: next actor, in design", "### Seller — the next actor, in design", "## Implementation Priorities (Next Actor: Seller)", "## Implementation Priorities (Current Actor: Buyer)", "| Current actor | Buyer |", "| **Current actor** | Buyer |", "weaken the current actor (buyer).", "Current actor = buyer.", "## 5. Current Actor Features (Buyer)", "one **actor** at a time (currently the buyer)", "pick the next actor (today: the buyer)", "### Seller (next actor)", "### Seller — next actor, in design", "| **Actor in focus** | Buyer |", "Actor in focus: Buyer", "**Actors in focus:** Buyer and seller", "| Actor in focus | Buyer ([why](docs/DECISIONS.md)) |", "**Current actor:** [Buyer](docs/DELIVERY.md)"];
const pointerProbe = "Actor in focus: docs/DELIVERY.md. Work one actor at a time (who is in focus now: docs/DELIVERY.md). The next actor's screens wait; finish the current actor first. **Current actor:** [`DELIVERY.md`](docs/DELIVERY.md). | Actor in focus | See [docs/DELIVERY.md](docs/DELIVERY.md) | **Current actor:** [Progress](docs/DELIVERY.md#5-progress) | Actor in focus | [§ 5 Progress](DELIVERY.md) | Actor in focus: [Progress table](docs/DELIVERY.md#5-progress)";
if (namedProbe.some((text) => !namedActor.test(text)) || namedActor.test(pointerProbe) || namedActor.test("Actors in focus:") || namedActor.test("Next actor: see [Progress](docs/DELIVERY.md)") || namedActor.test("Next actor: docs/DELIVERY.md") || namedActor.test("Current actor: docs/DELIVERY.md") || namedActor.test("## 14. Implementation Priorities (Current Actor)") || namedActor.test("After finishing the current actor, pick the next actor, then build its screens.") || namedActor.test("| Current actor | docs/DELIVERY.md |") || namedActor.test("For the actor in focus: finish every screen before moving on.")) fail("check-delivery self-test failed (named actor)");
if (outsideProgress(`${progressProbe}## 6. After\nend`) !== "## 4. Order\nBuyer (next actor)\n## 6. After\nend" || !outsideProgress(`${progressProbe}# Appendix\nBuyer (next actor)`).endsWith("# Appendix\nBuyer (next actor)") || outsideProgress(progressProbe) !== "## 4. Order\nBuyer (next actor)\n") fail("check-delivery self-test failed (progress section)");
for (const f of [...agentFacing, ".codex/scripts/session-start.mjs", "requirements.md", "README.md", "docs/PRD.md", "docs/SRS.md", "docs/STUDIO_ORG.md"]) {
  const text = existsSync(join(root, f)) ? read(f) : "";
  const line = (f === "docs/DELIVERY.md" ? outsideProgress(text) : text).split(/\r?\n/).find((l) => namedActor.test(l));
  if (line) fail(`${f} names the actor in focus; link to docs/DELIVERY.md § 5 Progress instead: ${line.trim().slice(0, 120)}`);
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
