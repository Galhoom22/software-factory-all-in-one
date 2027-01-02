#!/usr/bin/env node
/**
 * Zero-dependency stdio MCP server for Software Factory (SF-57).
 * Framing: one JSON-RPC message per line, as the MCP stdio transport requires. Tools only — no second constitution.
 *
 *   node mcp/server.mjs
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { LIST, readList } from "../scripts/kit-files.mjs";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST_PATH = path.join(KIT, "routing-manifest.json");
const KIT_VERSION = JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8")).version;
// Two eras of MCP. Since this revision every request names its version in _meta and there is no handshake.
const MODERN_VERSION = "2026-07-28";
const META = "io.modelcontextprotocol/";
// Before it, a client opened with initialize. These are the revisions spoken that way, newest first (echo the client's if supported).
const PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
let negotiated = PROTOCOL_VERSIONS[0]; // until initialize says otherwise

const STAGE_FILES = {
  "00": "00-USAGE.md",
  "01": "01-STEPS.md",
  "02": "02-DELIVERY.md",
  "03": "03-PROTOTYPE.md",
  "04": "04-FEATURE_SDLC.md",
  "05": "05-PROMPTS.md",
  "06": "06-LESSONS.md",
  "07": "07-judgment/README.md",
  "08": "08-IMPLEMENTATION-DAY.md",
  "09": "09-CI-CD.md",
};

/** The sections that say when a stage is done, by the start of their headings; a step of 01 carries its own "Done" line. A heading that is gone is an error, not a shorter gate. */
const GATES = {
  "00": ["Quick checklist"],
  "01": [],
  "02": ["The only loop", "An actor is one complete scope", "Design the actor's UI in one run", "Going to production", "After production", "Production bar"],
  "03": ["Rules for Both Tracks", "State Checklist", "Checks", "Screen Workflow", "What It Must Show"],
  "04": ["Checklist", "Quality gate", "7. Verification", "8. Review & CI", "10. Definition of Done"],
  "08": ["Always on", "Lesson capture", "Closeout", "Review in this pipeline", "Final reply shape"],
  "09": ["Principles (do not weaken)", "Planning repository CI", "Backend", "Frontend", "Shared on every implementation PR", "CD (", "Foundations before the first production release", "Day closeout", "API readiness by environment", "Agent checklist"],
};

// What the guides link to and an agent may read: the packs, the templates and the kit's own documents at the root.
const ALLOWED_ROOTS = [
  "07-judgment",
  "technologies",
  "markets",
  "business-domains",
  "company",
  "agents",
  "design-patterns",
  "architecture-patterns",
  "system-design",
  "code-quality",
  "languages",
  "freelance",
  "coverage",
  "mcp",
  "templates",
  "examples",
  "scripts",
];

function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error("routing-manifest.json is missing, so this copy of the kit is incomplete. Restore it with: npx software-factory-all-in-one@latest update --in-place");
  }
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function textResult(text, isError = false) {
  return {
    content: [{ type: "text", text }],
    isError: isError || undefined,
  };
}

// A trigger that starts with a letter or digit must start a word; short ones (≤4 chars) must
// also end it, plural allowed. So "cap" never fires inside "capture", "deploy" still finds
// "deployment", and ".net" still finds "asp.net" but not "api.example.net".
// shortcut: a punctuation-led trigger accepts a 1–3 letter prefix ("asp", "vb"), so a bare
// "foo.net" still matches; list such prefixes explicitly if that ever misroutes.
// A phrase whose last word has one or two letters ends whole too: "log in" is not in "log inventory".
function mentions(hay, needle, whole = needle.length <= 4 || / [a-z0-9]{1,2}$/.test(needle)) {
  const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const start = /^[a-z0-9]/.test(needle) ? "(^|[^a-z0-9])" : "(^|[^a-z0-9.])(?:[a-z]{1,3})?";
  const end = whole ? "(?:s|es)?(?![a-z0-9])" : "";
  return new RegExp(`${start}${esc}${end}`).test(hay);
}

/** A plural trigger also fires on its singular: "seats" finds "seat". Words such as "css", "status" and "redis" are no plurals. */
const mentionsOne = (hay, needle) => /^[a-z]{2,}[^\W_siuw]s$/.test(needle) && mentions(hay, needle.slice(0, -1), true);

/**
 * What makes a change sensitive, whatever guide its other words rank first: who gets in, what someone pays, whose data it is.
 * Each kind brings the guide that knows it, and all of them the "Security- or money-sensitive" row of ARCHITECTURE.md § 1.
 */
const PEOPLE = String.raw`(?:customer|user|patient|employee|member|subscriber|client|candidate|applicant|student|pupil|guest|donor|tenant|resident|driver|contact|lead|visitor|buyer|seller|staff|people|person|child|children|kid|account holder|teacher|parent|teammate|colleague|coworker)(?:'s|s'|s)?`;
const SENSITIVE = [
  ["07-judgment/threat-modeling.md", new RegExp(String.raw`\b(?:hid(?:e|es|ing|den) (?:[\w'-]+ ){1,5}from (?!(?:[\w-]+ ){0,2}(?:pages?|screens?|menus?|headers?|footers?|search|sitemaps?|google|mobile|phones?|views?|navigation|nav|sidebars?|urls?|lists?|tables?|home\w*|dashboards?|sites?|websites?|apps?)\b)|oauth ?2?|oidc|openid|saml|ldap|sso|single sign[- ]on|passkeys?|webauthn|mfa|multi-factor|otps?|one-time (?:codes?|passwords?)|magic links?|jwts?|(?:access|api|bearer|refresh|session) tokens?|auth|authn|authz|authenticat\w*|authori[sz]\w*|(?:sign|log)(?:s|ed|ged|ing|ging)?[- ]?(?:(?:in|up)s?\b(?! (?:sheets?|books?))|ons?\b(?! (?:the|a) )|outs?\b(?! (?:the|a|all|to|every) ))|two[- ](?:step|factor)|2fa|age (?:check|gate|verification)|verify (?:\w+(?:'s?)? ){1,3}(?:age|identity)|(?:private|secret|shareable|sharing|invite) links?|(?:manage|share|link|merge|own) (?:\w+(?:'s?)? ){0,2}accounts?|captcha|remember me|(?:stay|keep (?:me|users?|them|people)) (?:signed|logged) in|secret keys?|private keys?|signing keys?|permissions?|access (?:rights?|levels?|control|requests?)|guest access|(?:let|allow|admit) (?:in (?:the |all |any )?(?:${PEOPLE}|strangers|anyone|everyone)|(?:the |all |any |our )?(?:${PEOPLE}|strangers|anyone|everyone|them) (?:back )?in\b(?! \w))|(?:ban|suspend|block|deactivat|reactivat|invit|impersonat)\w* (?:an? |the |another |other |new )?(?:${PEOPLE}|friends?|accounts?)|(?:accounts?|profiles?) for (?:(?:our|the|my|all|new|other|every|each) )*(?:${PEOPLE}|minors|teens?|teenagers)|(?:kids'?|children's|child) accounts?|(?:my|your|his|her|their|card|door|security) pins?(?! (?:to|on|board))|pin codes?|(?:private|public|visible|hidden|restricted|read-only) (?:to|from) |(?:hide|show)\w* .* (?:for|from|to) (?:guests?|visitors?|members?|admins?|staff|strangers|anonymous)|(?:account|user) types?|only (?:\w+ ){1,3}(?:can|may|should|could) (?:see|view|read|edit|open|access|delete|remove|change|approve|download|export))\b`)],
  ["07-judgment/payments.md", /\b(?:tip (?:the |a |an |their |your |our )+(?:drivers?|waiters?|staff|couriers?|sellers?|creators?|hosts?|guides?)|(?:leave|give|send) (?:\w+ ){0,2}a tip\b(?! (?:about|on|of|for using))|add a tip to (?:the |an? |their )?(?:order|bill|fare|total|ride|payment)|payments?|checkout|billing|money|free trials?|(?:multiple|multi|several|different|local|foreign)[- ]?currenc(?:y|ies)|donat\w*|crypto(?:currenc(?:y|ies))?|bitcoin|auctions?|(?:split|pay|settle)\w* (?:the |a |their |my |your )?bills?|(?:affiliate|referral) (?:\w+ )?(?:program(?:me)?s?|rewards?|links?|fees?)|cash(?! flow)|payroll|salar(?:y|ies)|wages?|earnings|payouts?|commissions?|(?:employee|staff|worker|driver|seller) (?:compensation|bonus(?:es)?|pay)|compensation (?:plans?|packages?|changes?)|(?:chang|updat|set|rais|lower|edit|increas|decreas|reduc|calculat|recalculat|comput|round|import|correct|convert|adjust|appl|add|fix|waiv)\w*\b.*\b(?:prices?|pricing|fees?|tax(?:es)?|vat|discounts?|account balances?|wallet balances?|currenc(?:y|ies)|exchange rates?|(?:order|cart|invoice|basket|grand) totals?)|gift cards?|store credit|loyalty points|deposits?|down payments?|instal?lments?|escrow|payouts?|cards? (?:is|was|are|were|gets?|got) (?:declined|refused|rejected|expired)|declined (?:cards?|payments?)|purchases?|receipts?|vouchers?|refunds?|ibans?|bank (?:accounts?|details|transfers?)|card (?:numbers?|details)|(?:wallet|account|outstanding|remaining) balances?|(?:free )?trial (?:period|ends?)|cash on delivery|tipping|tips? (?:options?|jars?|amounts?|(?:for|to) (?:the |a |an )?(?:driver|waiter|staff|courier|seller|creator)s?))\b/],
  ["07-judgment/data-protection.md", new RegExp(String.raw`\b(?:(?:under|below) the age of |(?:${PEOPLE}|minors|teens?|teenagers|anyone|everyone|those|aged) (?:who are |that are |aged )?(?:under|below) \d|(?:kids|minors|teens|teenagers|pupils) (?:to|can|may) |log\w* (?:[\w'-]+ ){0,4}(?:request|response) (?:body|bodies|payloads?|headers?)|(?:request|response) (?:body|bodies|payloads?|headers?) (?:in|into|to) (?:the |our )?(?:\w+ )?logs?|(?:let|allow) (?:kids|minors|teens|teenagers|pupils|children(?! (?:components?|nodes?|elements?|props?|process\w*|routes?|rows?|items?|override|inherit|render|overflow|wrap|shrink|grow|stretch|fill)\b))\b|(?:let|allow|help|enable) (?:[\w'-]+ ){1,4}(?:message|text|dm|call|contact|chat with|talk to) (?:(?:the|their|our|your|all|other|every|each|a|an) )*${PEOPLE}\b(?! (?:service|api|endpoint|module|function|hook|interface|component|store)s?\b)|(?:screen|rank|scor|rat|shortlist|evaluat|assess|reject|profil|monitor|grad)(?:e|es|ing|s)? (?!limit|for |of |to |where |with |that )(?:[\w'-]+ ){0,3}(?:candidate|applicant|employee|student|pupil|tenant|borrower|patient)s?|notes? (?:of|about|on) (?:(?:the|their|our|your|my|all|other|every|each|a|an) )*${PEOPLE}|${PEOPLE} (?:health |clinical |private )?notes?|${PEOPLE} (?:personal |private |full |home |email |mailing |contact |billing |shipping |search |browsing |order |purchase |medical |exam |test |first |last )*(?:names?|grades?|results?|e-?mails?|e-?mail addresses|phones?|phone numbers?|address(?:es)?|data|details|records?|lists?|profiles?|locations?|birthdays?|birth dates?|info|information|photos?|documents?|histor(?:y|ies))|(?:grades?|results?|records?|data|details|names?|photos?|address(?:es)?|profiles?|documents?|locations?) of (?:(?:the|their|our|your|my|all|other|every|each) )*${PEOPLE}|(?:e-?mail|home|postal|mailing|street|delivery|billing|shipping|residential|ip) address(?:es)?|(?:phone|mobile|telephone|whatsapp) numbers?|dates? of birth|birth ?da(?:y|te)s?|full names?|(?:my|your|his|her|their|our customers') (?:e-?mails?|address(?:es)?|profiles?|data|accounts?)|(?<!\bon )(?:my|your|his|her|their|our customers') phones?|(?:my|your|his|her|their|our|live|current|precise|exact|gps|real-time) (?:current |live |exact )?locations?|(?:private|direct) messages?|(?:chats?|messages|messaging) (?:between|with) |(?:phone|video|voice) calls?|record\w* (?:\w+ )?(?:calls?|conversations?)|(?:marketing|promotional) (?:e-?mails?|messages?|sms)|newsletters?|cookies? (?:consent|banners?|notices?|polic(?:y|ies)|settings?|tracking)|(?:tracking|session|third-party|login) cookies?|(?:google |web |visitor |user )analytics|chat histor(?:y|ies)|selfies?|personal(?:ly identifiable)? (?:data|details|info|information|records?|files?|documents?)|(?:upload|stor|pars|shar|delet|collect|read)\w*\b.*\b(?:cvs?|resumes?|contracts?(?! tests?)|signatures?|medical \w+|health \w+)|(?:export|import|download|shar|sync|migrat|copy|copi|scrap|collect|stor|track|anonymi[sz]|merg|delet|eras|sell)\w*\b.*\b${PEOPLE}(?! (?:interface|stor(?:y|ies)|guide|manual|experience|settings?|preferences?|components?|librar(?:y|ies)|code|side))|(?:blood|lab|dna|genetic|medical|drug) (?:tests?|results?|records?|reports?|histor(?:y|ies))|prescriptions?|passports?|national ids?|id cards?|social security|ssns?|biometric\w*|(?:face|facial|voice|iris) (?:recognition|scans?|scanning|id|login|unlock)|fingerprints?|gps|geofenc\w*|kyc|geolocation|locations? (?:track|shar)\w*|(?:track|shar|record|follow)\w* (?:the |a |every )?(?:location|whereabouts)s?|hipaa|ccpa)\b`)],
];

/** The company role a task is asked in: "as a product manager, …", "you are our QA engineer", "Frontend developer: …". A user story ("As a … I want") names a reader of the product. */
const LEVEL = String.raw`(?:(?:an?|the|our|my|senior|lead|principal|staff|experienced|expert) )*`;
const ROLES = [
  ["product-manager", "product (?:manager|owner|lead)|pm"],
  ["business-analyst", "(?:business|systems?|business systems?) analyst"],
  ["ux-ui-designer", "(?:ux|ui|ux/ui|ui/ux|product|web|interaction|visual) designer|designer"],
  ["software-architect", "(?:(?:software|solutions?|systems?|technical|cloud) )?architect"],
  ["frontend-engineer", "(?:front[- ]?end|ui|react|web) (?:engineer|developer|dev)"],
  ["backend-engineer", "(?:back[- ]?end|api|server) (?:engineer|developer|dev)"],
  ["devops-engineer", "(?:devops|cloud|platform|infrastructure|site reliability) (?:engineer|developer|expert|specialist)|devops|sre"],
  ["qa-engineer", "(?:qa|test|quality|quality assurance|test automation) (?:engineer|lead|analyst|specialist)|(?:software )?tester|qa"],
  ["security-engineer", "(?:(?:app|application|information|cyber) ?)?security (?:engineer|expert|specialist|analyst|auditor|reviewer)|pen(?:etration)?[- ]?tester"],
  ["growth-marketer", "(?:(?:growth|product|digital|content) )?marketer|(?:growth|marketing) (?:manager|lead|specialist|expert)"],
  ["customer-success", "(?:customer (?:success|support|service)|support) (?:manager|agent|lead|specialist|representative|engineer)"],
  ["finance-legal", "lawyer|legal (?:counsel|advis[eo]r)|accountant|(?:finance|financial) (?:manager|analyst|advis[eo]r)|cfo|(?:finance|financial|legal) director|head of (?:finance|legal)"],
].map(([slug, names]) => [slug, new RegExp(String.raw`(?:\b(?:as|like|be|you are|you're|role of|role:|play|playing) ${LEVEL}(?:${names})\b|^\s*(?:${names})\s*[:,–—-] )(?!,? *(?:i|we) (?:want|need|can|could|should|would))`)]);

const SENSITIVE_GUIDES = [...["payments", "payment-gateways", "threat-modeling", "data-protection"].map((slug) => `07-judgment/${slug}.md`), "code-quality/secure-coding/README.md"];

/** Words that every application has a use for. They support a match and never make one: "add search to the orders page" is no SEO task. */
const EVERYDAY = new Set(("account actions activity again allowed always answers asked based basics batch before behind better build building business category chain change changelog channels check choosing claim clean client clients collection comments company complete content context core country current customer customise data day decision decisions description design designing different domain domains education effects email exist existing extensions fields figures filters first fresh goals growing growth help home https human image images import improvement instructions intake items job jobs language large launch layer lessons level library line listing looks machine manager market measured media message method mobile modern multi network notes one operations order output outside owner package packages page pages paths person personal phone platform practices preparing prevent primary product professionalism project projects property proposal public quality quick reads release remember reply request requests review roles rounds rules running sales screen search selection separate service session settings settle shipping ships show site sites skill skills social software something stage standard start state states steps stock store stores stories studio subscriber success support system systems table tables team template templates text themes things time tool tools travel trigger unclear united upload user users view visual web window works writes writing written wrong").split(" "));

/** Patterns named with an ordinary word: "prices in the visitor's currency" asks for no Visitor pattern. */
const ORDINARY_NAMES = new Set(["bridge", "builder", "command", "communication", "mediator", "state", "strategy", "visitor"]);

/** Words find a route, only the reader knows the meaning: each answer names the routes that the words did not bring, with what makes them necessary. */
const ALSO_IF = {
  prototype: "it designs or changes a screen that exists only as a clickable design in the planning repository",
  prototype_bug: "it repairs such a screen (these two sections, in place of the whole implementation day)",
  sensitive: "it changes who gets in or who sees what, what somebody pays or gets, or anything kept about a person",
  implement: "it changes or repairs the code of an application, whatever words describe the fault",
  day: "it is a work day in a team repository, with a day list or tickets, a pull request and a closeout",
  design: "people will look at the result, and it should be theirs and not like everybody else's",
  decide: "somebody has to choose whether, what, for whom, at what price or with which technology, or the factory has no guide for the subject",
  cicd: "it builds, tests or publishes automatically, or puts a version in front of users",
  plan: "it starts a new product",
  status: "it asks what is done or left, says to go on, or you are about to say that the product is finished",
};

/**
 * What a list of words cannot know, the caller says (SF-76): what work the task is, and what goes wrong for somebody when it is done badly.
 * The words may add to that answer; they never take a safeguard out of it.
 */
const WORK = {
  code: ["an application is added to, changed or repaired, whatever words describe the fault", ["implement"]],
  text: ["only words that people read are corrected or reworded", []],
  design: ["people look at the result: a web page, a screen, a visual identity; say code as well when a program stands behind it", ["design"]],
  decision: ["somebody has to choose: worth it or not, for whom, which price, technology or way; also any research", ["decide"]],
  prototype: ["a screen that exists only as a clickable design or a sketch", ["prototype"]],
  new_product: ["a whole new product starts", ["plan"]],
  release: ["something is built, tested, deployed or published, or a server is set up", ["cicd"]],
  document: ["a paper, a plan, an estimate or a review", []],
  status: ["the person asks how far the product is, what is left or whether it is finished, or says to go on", ["status"]],
};
const TOUCHES = {
  access: ["who can open, see, change, approve or run something, or gets in: a role, a key, a code, a link, a check, a door, a person who left, anything reachable from outside", "07-judgment/threat-modeling.md"],
  money: ["an amount that somebody pays, gets, owes or is quoted: a price, tax, discount, fee, wage or balance, what a plan includes, something charged twice or not at all", "07-judgment/payments.md"],
  people: ["anything about a person: name, contact, picture, place, health, school, work, what they did, bought or wrote; showing, sending, copying, keeping or deleting it, writing to them, or a decision about them", "07-judgment/data-protection.md"],
  none: ["none of the three, also when the work goes wrong"],
};

/** The caller's words for one of these lists, as an array or as "access, money". */
function stated(value, name, known) {
  const said = (Array.isArray(value) ? value : value === undefined || value === null ? [] : [value]).flatMap((v) => String(v).toLowerCase().split(/[\s,]+/)).filter(Boolean);
  const unknown = said.filter((v) => !Object.hasOwn(known, v));
  if (unknown.length) throw new Error(`${name} takes ${Object.keys(known).join(", ")}; got ${unknown.join(", ")}`);
  return [...new Set(said)];
}

/** "Leave closed" in ARCHITECTURE.md § 1: a task on one of these routes alone gets none of these files, whatever words it shares with them. */
const CLOSED = {
  plan: /^(?:04-|08-|coverage\/)/,
  prototype: /^(?:08-|09-)/,
  prototype_bug: /^(?:08-|09-|technologies\/)/,
  implement: /^(?:01-|03-|08-|coverage\/)/,
  day: /^(?:01-|03-|coverage\/)/,
  design: /^(?:0[0-4]-|08-|coverage\/)/,
  decide: /^(?:04-|08-|coverage\/)/,
  cicd: /^0[1-3]-/,
};

/** Verbs that open a wish of their own behind "and", "then" or a comma. The second kind are nouns too ("likes and share buttons"), so they need a word such as "the" or "it" behind them. */
const VERBS = "add|allow|build|configure|connect|convert|correct|create|deploy|develop|enable|encrypt|fix|hide|implement|improve|install|integrate|introduce|launch|let|locali[sz]e|make|migrate|optimi[sz]e|prevent|protect|publish|refactor|remove|rename|repair|resolve|reword|rewrite|send|set ?up|ship|speed up|translate|upgrade|write";
const NOUN_VERBS = "back|bring|change|charge|check|clean|close|collect|delete|design|draw|edit|estimate|export|give|import|merge|move|open|plan|put|refund|release|replace|review|run|show|start|store|support|sync|take|test|track|turn|update|use";
const OPENS = String.raw`(?:(?:${VERBS})\b|(?:${NOUN_VERBS})(?= (?:the|a|an|it|its|them|this|that|these|those|all|every|my|our|your|their|new|some|up|to)\b|[.!?]*$))`;
const NEXT_WISH = new RegExp(String.raw`\s*[;\n]+\s*|(?<=[.!?])\s+|(?:,? (?:and|then|also|plus)|,)(?: (?:and|then|also|please|now|finally|just))* (?=${OPENS})`, "gi");
const ENDS_IN_VERB = new RegExp(String.raw`(?:^|\s)(?:${VERBS}|${NOUN_VERBS})$`, "i");

/** Quoted words are a text to put somewhere, not a wish: change the headline to "Plan it and build it". */
const QUOTES = /["“][^"“”]*["”]|(?<!\w)['‘][^'‘’]*['’](?!\w)/g;

/**
 * The separate wishes of a task, so that one never switches off the route of another: "update the readme and add a search bar" is code too.
 * "Design and build a page" is one wish, and so is "when somebody signs in, show a banner".
 */
function wishesOf(task) {
  const wishes = [];
  let from = 0;
  const quotes = [...task.matchAll(QUOTES)].map((q) => [q.index, q.index + q[0].length]);
  for (const { 0: joint, index } of task.matchAll(NEXT_WISH)) {
    if (quotes.some(([start, end]) => index > start && index < end)) continue;
    const left = task.slice(from, index).trim();
    if (/^,|^ [a-z]/i.test(joint) && (ENDS_IN_VERB.test(left) || /^(?:when|whenever|if|after|before|once|as|while|until)\b/i.test(left))) continue;
    if (left) wishes.push(left);
    from = index + joint.length;
  }
  return [...wishes, task.slice(from).trim()].filter(Boolean);
}

// The small changes of a text that need no guide. Each shape is read to the last word of the wish, and names what holds words that somebody only reads.
// A name, a value or a setting is not in PLACE, and neither is a word that nobody thought of: the task then gets the usual answer.
const DETERMINER = "an?|the|our|my|your|this|that|these|those|some|all|any|its|every|each";
const DET = `(?:(?:${DETERMINER}) ){0,3}`;
const MODIFIERS = String.raw`(?:(?!(?:${DETERMINER}|and|or|of|in|on|at|for|to|from|which)\b)[\w'’-]+ )`;
const TEXT = "(?:texts?|wording|copy|labels?|headlines?|(?:sub)?headings?|(?:sub)?titles?|captions?|taglines?|slogans?|placeholders?|tooltips?|greetings?)";
const PLACE = `(?:${TEXT}|(?:home|landing|web)?pages?|screens?|menus?|menu items?|navbars?|sidebars?|footers?|sections?|paragraphs?|sentences?|tabs?|buttons?|banners?|pop-?ups?|dialogs?|modals?|forms?|cards?|hints?|messages?|notifications?|descriptions?|hero|empty states?|faqs?|articles?|posts?|blog|tutorials?|guides?|readme|docs|documentation|changelog|release notes|comments?|translations?|slides?|apps?|sites?|websites?|(?:welcome|reminder|invitation|thank[- ]you) e-?mails?)`;
// A header is on a page, or in a request that programs read ("the Content-Length header"), so it counts only with a word that says which.
const SPOT = `${DET}(?:${MODIFIERS}{0,4}?${PLACE}|(?:(?:page|site|website|app|home|main|top|section|dashboard|e-?mail) ){0,2}headers?)`;
const SPOTS = `(?: (?:in|on|of|at|for|from|under|above|below|inside|next to) ${SPOT}(?:(?:,| and|, and) ${SPOT}){0,5}){0,3}`;
const END = "(?: (?:please|thanks|thank you|for me|now|today|asap))*[ .!?]*$";
const SLIP = "(?:typos?|misspell(?:ings?|ed words?)|spelling|punctuation|grammar)(?: (?:mistakes?|errors?|issues?))?";
const QUOTED = `(?: ["'“‘][a-z ’'-]+["'”’])?`;
const ONLY_WORDS = `[a-z"'“”‘’ -]+`;
const CORRECTION = new RegExp(String.raw`^(?:(?:fix|correct|mend|repair|remove)(?:ing)?|there(?: is|'s| are)) ${DET}(?:(?:few|two|three|\d+|bad|small|little|minor|simple) )*${SLIP}(?:(?:,| and|, and) ${SLIP}){0,3}${QUOTED}${SPOTS}${QUOTED}${END}`);
// "Change the text on the login page"; the new words may stand behind "to" when they are only words.
const REWORDING = new RegExp(`^(?:(?:change|update|edit|reword|rewrite|rephrase|shorten|improve|polish|tweak|replace) ${DET}${MODIFIERS}{0,3}?${TEXT}(?! to speech)${SPOTS}|(?:reword|rephrase) ${SPOT}${SPOTS}|rename ${DET}${MODIFIERS}{0,3}?(?:buttons?|links?|tabs?|menus?|menu items?|sections?)${SPOTS}(?= to ))(?:(?: from ${ONLY_WORDS})? to ${ONLY_WORDS})?${END}`);
const TRANSLATION = new RegExp(`^(?:translate|locali[sz]e) ${SPOT}${SPOTS}(?: (?:in)?to [a-z, ]+)?${END}`);
/** Texts that bind or protect somebody, or that a program reads: a letter more or less there is no slip of the pen. */
const BINDING_TEXT = /\b(?:pric(?:es?|ing)|amounts?|fees?|totals?|rates?|tariffs?|privacy|legal|notices?|disclaimers?|warrant(?:y|ies)|licen[cs]es?|agreements?|polic(?:y|ies)|terms|contracts?|consent|cancellation|safety|emergency|dos(?:es?|ages?)|medic\w*|allerg\w*|code(?! comments?)|functions?|variables?|quer(?:y|ies)|config\w*|conditions?|calculations?|rules?|logic|api|endpoints?|columns?|keys?|urls?|routes?|env|tests?|migrations?|class(?:es)?|methods?|commands?|scripts?|https?|json|xml|yaml|csv|docker|kubernetes|git|commit|queue|metrics?|schemas?|selectors?|csp|cors|auth\w*|requests?|responses?|webhooks?|secrets?|tokens?)\b/;

/** The screens of a planning repository, not the design pattern of the same name. */
const aboutPrototype = (words, task = words.replace(QUOTES, " ")) => /\bproject-ui\b/.test(task) || /\b(?:mock-?ups?|wireframes?|clickable (?:design|demo|screens?|version))\b/.test(task) || (/\bprototypes?\b/.test(task) && !/\b(?:pattern|clon(?:e|es|ing)|objects?|javascript prototype|prototype chain)\b/.test(task));
/** Work on the product itself, named beside its prototype. */
const REAL_PART = String.raw`(?:back-?end|front-?end|apis?|endpoints?|servers?|databases?|migrations?|webhooks?|real (?!photos?|images?|names?|data|content|texts?|examples?|looking)\w+|production|implementation)`;
const WORK_DAY = /\b(?:(?:start|begin|finish|close|end|continue|run) (?:\w+ ){0,2}?(?:day|sprint)|(?:implementation|work) days?|today'?s (?:tasks?|stor(?:y|ies)|tickets?|work|list)|next (?:ticket|stor(?:y|ies)|issue|task)|close-?out|must-finish)\b/;
const onRealProduct = (words) => !/\b(?:project-ui|prototypes?|mock-?ups?|wireframes?|clickable)\b/.test(words) && (/\bimplement/.test(words) || new RegExp(String.raw`\b(?:build|develop|code|create|write|add|fix|repair|set up|connect|integrate|refactor|rewrite|start|update|upgrade|change|replace|remove|migrate|improve|optimi[sz]e)\b.*\b${REAL_PART}\b|^\s*(?:the |our )?${REAL_PART}(?: (?:app|code|product))?\s*$`).test(words));

/** "Are we done?", "what is left?", "continue": the product's list answers, not the memory of a chat. The whole wish, since "is the export done twice" is a fault. */
const STATUS = /^(?:so,? |ok(?:ay)?,? |and |hey,? )*(?:(?:are|have) we (?:(?:all|completely|really|fully|now) )?(?:done|finished|ready)(?: (?:yet|now|everything|(?:with|building) (?:it|this|everything|the (?:project|product|app|website|system))))?|did we finish(?: (?:it|everything|the (?:project|product|app|website|system)))?|is (?:it|this|everything|the (?:whole )?(?:project|product|app|website|system)) (?:(?:all|completely|really|fully|100%) )?(?:done|finished|complete|ready)(?: (?:yet|now))?|what(?:'s| is| else is) (?:still )?(?:left|missing|remaining|next|open)(?: to (?:do|build|finish))?|what (?:remains|comes next|do (?:we|i) do (?:now|next)|should (?:we|i) do (?:now|next))|where (?:are we|do we stand|did we (?:stop|leave off))(?: now)?|how far (?:are we|along are we)|(?:please )?(?:continue|go on|carry on|keep going|resume)(?: (?:the work|working|where we (?:stopped|left off)|with the (?:work|project|product|next step)))?)[\s.!?]*$/;

/** What the words of one wish bring: its routes, and the guides in the order of their score. */
function routeWish(original, { stack, market, manifest, inPrototype }) {
  const task = original.toLowerCase();
  // "How to react to an outage" names no technology; "move from React to Vue" does.
  // "Go" is a verb too: it names the language with a capital inside a sentence, after "in", "with" or "using", or before a kind of program.
  const namesGo = /^\s*go (?:rest|api|grpc|http|cli|web|backend|server|service|microservice|worker|module|package|library|program|code)\b/i.test(original) || /(?<![.!?:]\s|^)\bGo\b(?! (?:to|back|through|over|live|ahead)\b)|\b(?:in|with|using) go\b(?! to\b)/.test(original.trim());
  // A room is booked, cleaned and chatted in; the database of that name comes with Android, or with a capital inside a sentence.
  const namesRoom = /\b(?:android|kotlin|dao)\b|\broom (?:database|entit(?:y|ies)|migrations?)\b/.test(`${task} ${stack}`) || /[^.!?:\s]\s+Room\b/.test(original);
  const hay = `${task} ${stack} ${market}${namesGo ? " golang" : ""}`.replace(/\b(to|we|you|they|can|could|should|must|will) react(?= to\b)/g, "$1").replace(/\bpay(?= (?:down|off|attention)\b)/g, ""); // "pay down technical debt" moves no money
  const concerns = new Set(SENSITIVE.filter(([, asks]) => asks.test(task)).map(([guide]) => guide));
  const words = ` ${hay.replace(/[^a-z0-9]+/g, " ")} `;
  const wholeTask = task.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}+#]+$/gu, "");
  const scored = [];
  for (const e of manifest.entries || []) {
    if (e.slug === "android-room" && !namesRoom) continue;
    if (e.slug === "licensed-gambling-payment-integration" && !/\b(?:gambl\w*|casinos?|bet(?:s|ting)?|sportsbooks?|lotter(?:y|ies)|poker|wager\w*|igaming)\b/.test(task)) continue;
    let score = 0;
    let named = false;
    const why = [];
    for (const t of e.triggers || []) {
      const needle = String(t).toLowerCase();
      if (needle && (mentions(hay, needle) || mentionsOne(hay, needle))) {
        // A short word is a chance word in a sentence, and the whole wish when it stands alone: "seo".
        score += (needle.length > 4 || needle === wholeTask) && !EVERYDAY.has(needle) ? 3 : 1;
        why.push(t);
      }
    }
    // Everyday wording chosen for this guide says more than a word its title happens to share with the task.
    for (const t of e.asked_as || []) {
      if (!mentions(hay, t, e.category === "languages" || undefined)) continue; // "in German" is not in "in Germany"
      score += 4;
      named = true;
      why.push(t);
    }
    if (concerns.has(e.path)) {
      score += 4;
      named = true;
      why.push("sensitive");
    }
    // An edition pack never wins on what it shares with its parent ("laravel" must not pick laravel-go, ".net" not .NET MAUI).
    const shared = e.shared_with_parent || [];
    if (e.parent && why.every((t) => shared.includes(String(t).toLowerCase()))) score = 0;
    else if (e.parent) named = true; // "Android app with Room": the task has the word only this edition owns
    if (stack && e.category === "technologies" && e.slug === stack) {
      score += 10;
      named = true;
      why.push(`stack:${stack}`);
    }
    // A pattern, language or market asked for by its folder name stays too: "retry", "throttling".
    if (!["method", "agents"].includes(e.category) && e.slug.length > 4 && (!ORDINARY_NAMES.has(e.slug) || /\bpatterns?\b/.test(task)) && words.includes(` ${e.slug.replace(/-/g, " ")} `)) named = true;
    // A technology the task names in full ("react", not "reactive"), by slug or by its product name ("ASP.NET Core"), outranks words its row shares with everyday tasks. "go" counts only as a name: it is also a verb.
    if (e.category === "technologies" && (e.slug !== "go" || namesGo)) {
      const name = e.title.split(" — ")[0].replace(/\s*\(.*$/, "").toLowerCase();
      if (words.includes(` ${e.slug.replace(/-/g, " ")} `) || mentions(hay, name, true)) {
        score += 6;
        named = true;
      }
    }
    if (market && e.category === "markets" && e.slug === market) {
      score += 8;
      named = true;
      why.push(`market:${market}`);
    }
    if (score > 0) scored.push({ ...e, score, named, hits: why.map((t) => String(t).toLowerCase()), why: [...new Set(why)].slice(0, 6) });
  }
  const isTech = (e) => Number(e.category === "technologies");
  scored.sort((a, b) => b.score - a.score || isTech(b) - isTech(a));

  const routes = [];
  // Whole words with their real inflections, so "debug" counts and "dayjs" or "planet" do not.
  // A defect told in everyday words is one too, unless the thing to mend is a text, a price or a dispute.
  const defect = /\b(?:fix(?:es|ing)?(?! (?:prices?|costs?|fees?|rates?|bids?|terms?|widths?|heights?|sizes?|positions?|budgets?)\b)|repair(?:s|ing)?|resolv(?:e|es|ing)|(?:de)?bug(?:s|ged|ging)?|crash(?:es|ed|ing)?(?! course)|regressions?(?! (?:analysis|models?))|broken(?! down)|not working|(?:does|do) ?(?:n't|nt|not) work|does nothing|not (?:sending|loading|showing|saving|opening|updating|responding|arriving|displaying|rendering|syncing|connecting|printing|playing)|stopped working|freez(?:es|ing))\b/;
  // What a person sees when something is broken, without calling it a bug: "the page is blank after login", "emails arrive twice".
  const symptom = /\b(?:(?:do|does|did|ca|wo|is|are)(?:n'?t| not)(?: \w+ly)? (?:load|show|open|sav|send|respond|display|render|appear|updat|submit|clos|start|sync|play|print|scroll|connect|arriv|refresh)(?:e|ing)?|(?:is|are|looks?|shows?|displays?|returns?|gives?|gets?|calculates?) (?:the |a |an |me )?(?:wrong|incorrect|blank|misaligned|garbled|cut off|stuck)|(?:users?|customers?|clients?|people|everyone|nobody|no one|i|we|they) (?:suddenly |still |now )?(?:cannot|can ?not|can'?t|can(?= (?:log|sign|pay|open|save|check))|(?:is|are|am) (?:un|not )able to) (?:\w+ )?(?:log|sign|pay|open|save|see|send|check|upload|download|submit|reach|access|find|use|order|book)\b.*\b(?:since|today|yesterday|anymore|any more|any longer|now|this (?:morning|week)|after)\b|(?:is|are) not (?:aligned|centered|centred|visible|clickable|responding|readable)|(?:blank|white) screen|(?:arriv|sent|send|charg|appear|show|fir|runs?|trigger|sav)\w* twice|loses? (?:my|the|their|its|all|user|form|data)\b|disappear(?:s|ed)|flickers?|hangs|(?:by itself|for no reason|unexpectedly)|(?:out|closes|fails|stops) randomly|jumps (?:when|while|on|around)|(?:get(?:s|ting)?|see(?:ing)?|throws?|throwing|returns?) (?:an? )?(?:\w+ )?(?:errors?|exceptions?|[45]\d\d)|(?:http|status|error) [45]\d\d|[45]\d\d errors?|(?:type|reference|syntax|range|key|value|attribute)error|undefined is not|null pointer|(?:one|an?|1) (?:day|hour|month) (?:early|earlier|late|later|off|behind|ahead)|(?<!\b(?:when|if|after|until) .*)(?:fails|failing))\b/;
  const noCode = /\b(?:typos?|spelling|grammar|wording|readme|docs?|documents?|documentation|proposals?|contracts?|cvs?|resumes?|letters?|requirements|srs|prd|brd|polic(?:y|ies)|(?<!search )terms|merge conflicts?|conflicts?|disputes?|complaints?|disagreements?|pipelines?|ci)\b/;
  const day = /\b(?:implement(?:s|ed|ing|ation)?|(?:de)?bug(?:s|ged|ging)?|bugfix(?:es)?|refactor(?:s|ed|ing)?|features?|(?:next|this|start|pick up|work on|finish) (?:(?:the|my|a|this|next) )*(?:ticket|user story|story|sprint)|day \d+|(?:finish|close|close out|end|wrap up) (?:(?:the|my|our|this|today'?s) )*day|(?:work|coding|working) day)\b/;
  // "Change the subscription plan" is a payment task, not a plan to write.
  // "Seed the database", "initialize the client" and "requirements.txt" are not the start of a product either.
  const planning = /\b(?:(?:start|begin|continue|do|product|project|business|market) planning|planning (?:to (?:build|create|launch|start)|(?:an?|my|our|the|for) .*(?=\b(?:products?|apps?|applications?|platforms?|saas|websites?|startups?|business|marketplaces?|stores?|shops?|systems?|portals?)\b))|(?<!\b(?:subscription|pricing|price|paid|free|basic|premium|pro|billing|payment|annual|yearly|monthly|current|his|her|their|user'?s?'?) )plan(?:ned)?(?= .*\b(?:products?|apps?|applications?|platforms?|saas|websites?|sites?|startups?|business|marketplaces?|stores?|shops?|systems?|portals?)\b)|(?:write|draw up|draft|gather|collect|review|product|business|project|my)[ -](?:the |our |project[ -])?requirements\b(?!\.txt)|requirements for (?:my|our|the|a) new |(?:start|open|launch|plan|map out) (?:up )?(?:an? |my |our )?(?:new )?(?:online |own )*(?:business|company|startup|shop|store|marketplace)\b(?! (?:page|screen|settings|locator|details))|requirements (?:document|doc|gathering|analysis)|idea for|(?:app|product|startup|business) idea|^(?:i have an? )?(?:new )?idea\s*[:,–—-]\s*(?=\w)|\b(?:i|we) (?:want|would like) to (?:sell|offer|rent out|teach) (?:[\w'-]+ ){1,5}online\b|new (?:app|product|project|startup|website|saas)(?! (?:icons?|logos?|pages?|screens?|features?|buttons?|settings?|versions?|releases?|builds?|names?|titles?|descriptions?|colou?rs?|themes?|photos?|images?|pictures?|filters?|types?|fields?|categor(?:y|ies)|cards?|lists?|templates?|members?|managers?|permissions?|notifications?)\b)|(?:start|begin|create|build|make|scaffold|bootstrap|kick off|set up|generate|spin up) (?:an? |my |our )?(?:(?:new|fresh|greenfield|brand[- ]new) )+(?:(?!(?:pages?|screens?|features?|buttons?|forms?|components?|apis?|endpoints?|tests?|in|on|for|to|of|the|with|from|and|inside|our|this)\b)[\w'.#+-]+ ){1,4}(?:apps?|applications?|products?|projects?|startups?|websites?|sites?|saas|platforms?|marketplaces?|stores?|shops?)\b|(?:product|project|repo|repository) (?:init|initiali[sz]ation)|(?:seed|init|initiali[sz](?:e|ing)|seeding) (?:(?:a|the|our|my|this|new|private|planning) )*(?:product|project|repo|repository|kit|factory))\b/;
  // Going live is CI/CD work too: "ship the release to production", but not "calculate shipping" or "write a press release".
  const cicd = /\b(?:ci|cd(?! (?:prices?|players?|covers?|collections?|cases?|shops?|stores?|sales|roms?)\b)|cicd|(?:automatic(?:ally)?|nightly) (?:\w+ )?(?:builds?|publish\w*)|builds? every (?:night|day|commit|push)|continuous (?:integration|delivery|deployment)|(?<!data |etl |sales |hiring )pipelines?|deploy(?:s|ed|ing|ment|ments)?|(?<!press )releas(?:e|es|ed|ing)(?! (?:date|year|the (?:hold|funds?|money|payment|deposit|lock|memory|seats?|booking))\b)|(?:go|goes|going) live|publish\w* (?:the |a |our |my )?(?:(?:new|next|latest) )?(?:version|release|build)|to production|github actions?|(?:tests?|checks?|linters?|lint) (?:\w+ )?(?:on|for) every (?:push|commit|pull request|pr)|staging (?:servers?|environments?|sites?)|automat\w* (?:the |our |my )?(?:builds?|releases?|tests?)|(?:put|get|bring|take) (?:\w+ ){1,3}(?:online|live)|roll(?:ing)? ?back (?:to )?(?:the |a |our )?(?:last |previous |old |latest )*(?:versions?|build)|(?:to|on|in) the (?:app|play|google play) store)\b/;
  const prototypeUi = aboutPrototype(task);
  const polite = task.trim().replace(/^(?:(?:please|now|next|then|also|so|ok(?:ay)?|hey|hi|hello|(?:can|could|would) (?:you|we)|(?:we|i) (?:need|want|have|would like) (?:you )?to|i'd like (?:you )?to|help me(?: to)?|let'?s|go ahead and)\b,? *)+/, "");
  const wish = polite.replace(/^(?:when|whenever|if|after|before|once|as soon as)\b[^,]*, */, "");
  // A slip of the pen in a text the reader sees: no route and no guide, whatever subject the text has.
  // Other words in the same place are as small: "change the text on the login page". Words with which somebody buys, agrees or is warned are not, and neither are those that a search engine reads.
  const binding = /\b(?:check ?outs?|pay\w*|buy\w*|orders?|ordering|subscri\w*|purchas\w*|refunds?|billing|trials?|free|discounts?|cancel\w*|cookies?|gdpr|opt[- ]?(?:in|out)|unsubscribe|newsletters?|errors?|warnings?|alerts?|medical|health|claims?|guarantee\w*|delet\w*|security|databases?|tables?|records?|seo|meta|search|google|h[1-6])\b/.test(task);
  const plainText = wish.length <= 200 && !BINDING_TEXT.test(task); // a small change is told in a few words
  const slip = plainText && (CORRECTION.test(wish) || (REWORDING.test(wish) && !binding && !scored.some((e) => e.score >= 4 && (e.path === "07-judgment/seo-geo.md" || (e.named && isTech(e))))));
  const broken = defect.test(task) || symptom.test(task);
  const prototypeBug = prototypeUi && (broken || /\bfixed\b/.test(task));
  // To size, split or order work is not to do it.
  const sizing = /^(?:please )?(?:estimate|split|break down|prioriti[sz]e|plan)\b|^how long\b/.test(task) && !/\b(?:implement|build|fix|develop|code)\b/.test(task);
  // "Build a prototype and implement the backend" is work in two repositories.
  const besidePrototype = prototypeUi && task.split(/[,;]|[.!?]\s|\b(?:and|then|also|plus|before|after|while)\b/).some(onRealProduct);
  // "Build a prototype and show it to the client": what names no part of the real product is still about the prototype.
  const ofPrototype = inPrototype && !prototypeUi && !onRealProduct(task) && !(broken && new RegExp(String.raw`\b${REAL_PART}\b`).test(task));
  if (prototypeUi) routes.push(prototypeBug ? "prototype_bug" : "prototype", ...(besidePrototype ? ["implement"] : []));
  else if (ofPrototype) routes.push(...(broken ? ["prototype_bug"] : []));
  else if ((day.test(task) && !sizing) || (inPrototype && onRealProduct(task)) || (broken && !noCode.test(task) && !cicd.test(task))) routes.push("implement");
  // "I want to build a dog walking app": the thing built is a whole product, and not a part of one that is there already.
  const product = /\b(?:(?:i|we) (?:need|want|would like)|(?:i|we)'d like|(?:want|wants|would like|'d like|need|plan|planning|going|trying|help me|let'?s|how (?:do|can|would) i) (?:to )?(?:build|create|make|develop|launch|start)(?:ing)?|^(?:please )?(?:build|create|make|develop|launch|start)) (?:me |us )?(?:an?|my|our)(?: (?!page|screen|feature|button|form|component|api|test)[\w'#+-]+(?:\.[\w-]+)*){0,4}? (?:apps?|applications?|platforms?|marketplaces?|saas|websites?|web ?shops?|(?<!(?:redux|zustand|vuex|pinia|data|key|value|state|vector|session|feature|object) )stores?|shops?|startups?|games?|portals?|crm|erp)(?= (?:for|that|where|which|with|to|like|called|and|in|from|using)\b|[.,!?:]|$)/.test(task)
    && !/\b(?:in|to|for|of|inside|on) (?:our|the|this|my existing|our existing) (?:\w+ )?(?:app|application|site|website|product|platform|project|codebase|repo|dashboard)\b/.test(task);
  if (!prototypeBug && (planning.test(task) || product)) routes.push("plan");
  // The calendar day of a team has its own document; one piece of work does not need it.
  if (routes.includes("implement") && WORK_DAY.test(task)) routes.push("day");
  // Something new that people look at needs an idea; a broken page needs a repair.
  if (!broken && !prototypeUi && (/\b(?:(?:landing|home) ?pages?|(?:visual|brand) identity|redesign\w*|(?:design|create|draw|make) (?:me |us )?(?:an?|the|our|my|new) (?:new )?(?:logo|brand|poster|flyer|banner|website|web ?site|web ?page))\b/.test(task) || /\blooks? (?:nicer|better|modern|professional|beautiful|original|unique|ugly|boring|generic|old|outdated)\b/.test(task))) routes.push("design");
  if (/\b(?:worth (?:it|building|doing)|(?:should|shall) (?:i|we) (?:build|make|buy|use|choose|switch|launch|start|offer|charge)|market research|research the market|pros and cons|decision paper|business case|feasib\w*|(?:compare|weigh) (?:the |our |my )?(?:options|alternatives))\b/.test(task)) routes.push("decide");
  if (cicd.test(task)) routes.push("cicd");
  if (STATUS.test(polite) || STATUS.test(task.trim())) routes.push("status"); // with its condition: "when the user clicks Retry, resume" builds something
  // Money and access are sensitive whatever words the task uses: "add Stripe checkout" as much as "take payments".
  // How a thing looks changes no money and no access: "change the color of the checkout button".
  const looks = /^(?:please )?(?:change|make|set|update|adjust|increase|reduce|use|align|cent(?:er|re)|move|round)\b(?=.*\b(?:buttons?|pages?|screens?|forms?|icons?|headers?|footers?|labels?|links?|cards?|banners?|modals?|menus?|titles?|badges?|tabs?|rows?)\b).*(?:\b(?:colou?rs?|fonts?|spacing|paddings?|margins?|borders?|shadows?|sizes?|width|height|bigger|smaller|larger|wider|narrower|bold|rounded|centered|centred|blue|red|green|black|white)\b)|^(?:please )?(?:align|cent(?:er|re)) /.test(task)
    && !/\b(?:and|then|also|when|if|so|before|after|credit|debit|numbers?|store|save|sav(?:es|ing))\b|[,;&]/.test(task);
  // The same words in another language change none of it either: "translate the login page".
  const translates = plainText && TRANSLATION.test(wish) && !binding;
  // What it is painted on is a chance word too ("the payment button"): only the guides about looks, and a technology the task names, are left.
  if (translates) scored.splice(0, scored.length, ...scored.filter((e) => /^(?:07-judgment\/languages\.md|languages\/)/.test(e.path) || (e.named && isTech(e))));
  if (looks) scored.splice(0, scored.length, ...scored.filter((e) => /^(?:03-PROTOTYPE\.md|company\/ux-ui-designer\/|templates\/project-ui\/|technologies\/(?:css|tailwindcss)\/)/.test(e.path) || (e.named && isTech(e))));
  if (!looks && !translates && /\b(?:security|payments?|checkout|billing|refunds?|money|pii|compliance)\b/.test(task) || (!looks && scored.some((e) => e.named && SENSITIVE_GUIDES.includes(e.path)))) routes.push("sensitive");

  // Words find a guide, not meaning. Saying so keeps an agent from reading "no match" as "no guide exists".
  // "Add a refund button" builds something, so the guides for building come along.
  const builds = /^(?:add|set ?up|integrate|connect|build|create|make|enable|support|accept|take|wire|introduce|show|hide|extend|change|replace|remove|let|allow)\b/.test(wish);
  // So does "add a search bar": a part that only an application has.
  const part = /\b(?:apis?|endpoints?|webhooks?|pagination|infinite scroll|search (?:bar|box|page|field|filters?)|filters?|sorting|(?:csv|pdf|excel|xlsx|json) (?:exports?|imports?|files?|reports?|downloads?)|(?:export|import|download|upload|delete|save|share|back|submit) (?:button|page|screen|form|feature)|dark mode|dashboards?|pages?|screens?|forms?|buttons?|modals?|dialogs?|dropdowns?|menus?|tabs?|(?:push |email )?notifications?|file uploads?|caching|rate limit\w*|background jobs?|(?:database|db) (?:tables?|columns?|index(?:es)?)|migrations?|validation|comments? (?:section|feature)|roles?|audit logs?)\b/;
  // "Add a wishlist", "let customers cancel their order": what these verbs add is code, unless it is a paper, a plan or a person.
  const adds = /^(?:add|let(?! (?:me|us)\b)|allow(?! \d)|enable|show(?! (?:me|us|the team|how)\b)|hide|support|introduce)\b/.test(wish)
    && !/\b(?:decisions?|adrs?|risks?|milestones?|lessons?|agents?|skills?|tasks?|tickets?|issues?|boards?|jira|notion|trello|team|meetings?|agendas?|diagrams?|figures?|screenshots?|(?:git|feature|release) branch(?:es)?|commits?|pull requests?|prs?|licen[cs]es?|changelog|roadmap|personas?|stor(?:y|ies)|backlog|sprints?|budgets?|competitors?|markets?|guides?|packs?|slides?|decks?|presentations?|videos?|posts?|articles?|slogans?|brand|colou?rs?|clients?|freelancers?|employees?|colleagues?|developers?|designers?|testers?|engineers?|dependenc(?:y|ies)|packages?|librar(?:y|ies)|tests?|rules?|languages?|countr(?:y|ies))\b/.test(task);
  if (builds && !looks && !translates && !ofPrototype && !routes.some((id) => !["sensitive", "design", "decide"].includes(id)) && (routes.includes("sensitive") || part.test(task) || adds) && !noCode.test(task)) routes.unshift("implement");
  return { text: original, routes: slip ? [] : routes, guides: slip ? [] : scored, slip, light: slip || looks || translates };
}

/** Each list gives its first, then each its second: no wish of a task pushes out the guides of another. */
const inTurn = (lists) => Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => l.slice(i, i + 1))).flat();

function routeTask(args) {
  if (![args.task_description, args.task].some((words) => typeof words === "string" && words.trim())) return textResult('factory_route_task needs task_description: the task in plain words, such as "add a login page"', true);
  // People type "pls" and "can u" too.
  const work = stated(args.work, "work", WORK);
  const touches = stated(args.touches, "touches", TOUCHES);
  const touched = touches.filter((t) => t !== "none");
  const asked = String(args.task_description || args.task || "").trim().replace(/\b(?:pls|plz)\b/gi, "please").replace(/\b(can|could|would|will) u\b/gi, "$1 you");
  const task = asked.toLowerCase();
  const manifest = loadManifest();
  const prototypeUi = aboutPrototype(task);
  const context = { stack: String(args.stack || "").toLowerCase(), market: String(args.market || "").toLowerCase(), manifest, inPrototype: prototypeUi || work.includes("prototype") };
  const wishes = wishesOf(asked).map((wish) => routeWish(wish, context));
  // What is sensitive only together stays so: "take the list of customers and send it to the printer".
  const heavy = wishes.filter((w) => !w.light).map((w) => w.text);
  if (heavy.length > 1) {
    const { routes, guides } = routeWish(heavy.join(" and "), context);
    if (routes.includes("sensitive")) wishes.push({ text: "", routes: ["sensitive"], guides: guides.filter((e) => SENSITIVE_GUIDES.includes(e.path)) });
  }
  // The whole implementation day comes before a section of it, which it covers.
  // A text or a paper that shares words with code is no work on the application.
  const noCode = work.length > 0 && work.every((w) => ["text", "document", "decision", "design"].includes(w));
  const meant = [...work.flatMap((w) => (w === "prototype" && wishes.some((x) => x.routes.includes("prototype_bug")) ? [] : WORK[w][1])), ...(work.includes("code") && WORK_DAY.test(task.toLowerCase()) ? ["day"] : []), ...(touched.length ? ["sensitive"] : [])];
  // "I want to make an app, is it worth it?" is a question first: the whole planning method can wait for the answer.
  // The prototype has its own design guide, unless the same wish also covers a screen of the real product.
  const onlyPrototype = work.includes("prototype") && !work.includes("code") && !task.toLowerCase().split(/[,;]|[.!?]\s|\band\b/).some(onRealProduct);
  const onlyTalks = noCode && !work.includes("document");
  const routes = [...new Set([...meant, ...wishes.flatMap((w) => w.routes).filter((id) => !(noCode && ["implement", "day"].includes(id)) && !(onlyTalks && id === "plan") && !(id === "design" && work.length && work.every((w) => w === "text")) && !(work.length && id === "status"))].filter((id) => !(id === "design" && onlyPrototype)))].sort((a, b) => (b === "implement" && a === "prototype_bug") - (a === "implement" && b === "prototype_bug"));

  const roles = ROLES.filter(([, asks]) => asks.test(task)).slice(0, 2).map(([slug]) => slug);
  const routine = wishes.every((w) => w.slip) && !roles.length && !meant.length;
  const matched = !routine && (routes.length > 0 || roles.length > 0 || wishes.some((w) => w.guides[0]?.score >= 4));
  // Behind a clear winner or a route, a guide that shares one chance word only costs the agent attention. A guide the task names stays.
  for (const w of wishes) {
    const floor = matched ? Math.max(4, (w.guides[0]?.score ?? 0) / 2) : 2;
    w.guides = w.guides.filter((e) => e.named || e.score >= floor);
    // "Add checkout, an AI chat and table booking": each thing that a wish lists keeps its best guide, and no safeguard is left out for want of room.
    const parts = w.text.toLowerCase().split(/,|\b(?:and|with|plus)\b/);
    w.leaders = w.guides.filter((e) => (e.named && SENSITIVE_GUIDES.includes(e.path)) || parts.some((part) => e === w.guides.find((g) => g.hits.some((t) => mentions(part, t) || mentionsOne(part, t)))));
  }
  const byMeaning = touched.map((t) => ({ ...(manifest.entries || []).find((e) => e.path === TOUCHES[t][1]), why: [`touches: ${t}`] }));
  const leaders = new Set([...byMeaning, ...inTurn(wishes.map((w) => w.leaders)).filter((e) => !byMeaning.some((x) => x.path === e.path))]);
  const guides = [...leaders, ...inTurn(wishes.map((w) => w.guides.filter((e) => !leaders.has(e))))];
  const estimates = new Map((manifest.entries || []).map((e) => [e.path, e.token_estimate]));
  // The two general documents cost more than most guides, so only a task without a clear route is sent to them.
  const roleDocs = roles.length ? [...manifest.routes.role, ...roles.flatMap((slug) => [{ path: `company/${slug}/README.md` }, { path: `company/${slug}/playbook.md` }])] : [];
  const always = [...(matched || routine ? [] : [{ path: "07-judgment/README.md", section: "Router" }, { path: "ARCHITECTURE.md", section: "When the kit has no guide for it" }]), ...roleDocs, ...(noCode ? [] : byMeaning.map((e) => ({ path: e.path, subject: true }))), ...routes.flatMap((id) => manifest.routes[id])];
  const picked = [];
  const seen = new Set();
  for (const { path: p, section, in: where, subject } of always) {
    // Two sections of one document are two things to read; the whole document covers both.
    if (picked.some((x) => x.path === p && (!x.section || x.section === section))) continue;
    seen.add(p);
    // The estimate is for the whole document, so a route to one section leaves it out.
    // An agent that works in another repository of the product cannot guess where the planning documents lie.
    const at = where && path.join(KIT, "..", p);
    picked.push({ path: p, ...(where && { in: where }), ...(at && fs.existsSync(at) && { at }), ...(section ? { section } : where ? {} : { token_estimate: estimates.get(p) }), always: matched && !(noCode && !(touched.length && (section || work.includes("document"))) && p.startsWith("07-judgment/") && manifest.routes.sensitive.some((r) => r.path === p)), why: subject ? "touches" : "ARCHITECTURE.md § 1" });
  }
  // The route's own documents never crowd out the subject: "plan and implement Stripe payments" still gets the payment guides.
  const limit = matched ? Math.max(8, picked.length + Math.max(3, leaders.size)) : picked.length + 3; // behind a weak match stand only chance words
  for (const e of guides) {
    if (picked.length >= limit) break;
    if (seen.has(e.path) || (routes.length && routes.every((id) => CLOSED[id]?.test(e.path))) || (prototypeUi && !/\b(?:design|prototype) pattern\b/.test(task) && e.path === "design-patterns/prototype/README.md") || (!prototypeUi && e.path === "03-PROTOTYPE.md" && !/wireframe|mock-?up|clickable/.test(task))) continue;
    seen.add(e.path);
    picked.push({ path: e.path, why: e.why.join(", "), token_estimate: e.token_estimate });
  }

  // The numbered lists of the features that the task names. Words choose them; a list too many costs one look, a list too few costs the product.
  const applied = touched.map((t) => ({ money: "payments", access: "access", people: "personal-data" })[t]);
  const makes = !routine && (noCode ? work.some((w) => ["design", "document"].includes(w)) : routes.some((id) => ["implement", "day", "plan", "prototype", "design", "sensitive"].includes(id)) || work.includes("code"));
  const features = makes
    ? (manifest.checklists || [])
        .map(({ words, ...list }, i) => ({ ...list, i, hits: (applied.includes(list.name) ? 2 : 0) + wishes.filter((w) => !w.light).reduce((n, w) => n + words.filter((word) => mentions(w.text.toLowerCase(), word, true)).length, 0) }))
        .filter((l) => l.hits)
        .sort((a, b) => Number(a.name === "ui-ux") - Number(b.name === "ui-ux") || b.hits - a.hits || a.i - b.i)
        .slice(0, 4)
        .map(({ name, path: p, section }) => ({ name, path: p, section }))
    : [];

  const where = ({ path: p, section, in: repo }) => `${p}${section ? ` § ${section}` : ""}${repo ? " (in the product's repository)" : ""}`;
  const alsoIf = Object.entries(ALSO_IF)
    .filter(([id]) => !routes.includes(id) && !(prototypeUi && ["prototype", "prototype_bug"].includes(id)))
    .map(([id, when]) => ({ if: prototypeUi && id === "implement" ? "it also changes the product itself, not only its clickable design" : when, read: manifest.routes[id].map(where) }));

  // Without the caller's own answer the words decide alone, and they do not know what a task means: say so first.
  const open = routine || (routes.length === 1 && routes[0] === "status") ? [] : [...(touches.length || routes.includes("sensitive") ? [] : ["touches"]), ...(work.length || routes.some((id) => id !== "sensitive") ? [] : ["work"])];
  const choices = (known) => Object.fromEntries(Object.entries(known).map(([value, [when]]) => [value, when]));
  const askFirst = open.length && {
    question: "These words do not settle what the task means, and you know it. Answer this from the task before you read anything, then ask again with your answer.",
    ...(open.includes("touches") && { touches: choices(TOUCHES) }),
    ...(open.includes("work") && { work: choices(WORK) }),
  };

  return textResult(
    JSON.stringify(
      {
        protocol: "Load-on-Demand Budget (SF-58)",
        match: routine ? "routine" : matched ? "strong" : "weak",
        ...(askFirst && { ask_first: askFirst }),
        next: routine
          ? "A small change of a text needs no guide: make it in every language that the text has, and run the checks of the repository it is in. Follow a row of also_if only if it is true of the task."
          : routes.length === 1 && routes[0] === "status"
          ? "Do not answer from the memory of this chat. In the planning repository run node scripts/check-todo.mjs --done and answer from what it prints, in the person's words: what is done, what is on now, what follows, and what you need from them. Say that the product is finished only when it prints FINISHED and somebody who did not do the work has read the proofs. To go on with the work, do the step it calls now and read what that step names. If it says that the list is missing or still the pattern, write the list first, as the head of docs/TODO.md says."
          : matched
          ? `Open every path marked always, all ${picked.filter((p) => p.always).length} of them, before you search the code or write a plan: a plan made without them is a guess. Only the section, where one is named; a path marked in product is a file of the product's own repository, not of this kit. Then at most 2–3 of the others, the ones that fit the task by meaning; read one section of a long file with factory_get_guide's section argument. Close a guide that does not fit. They hold red lines and proven defaults; the idea and the solution are yours, and a better way than a default is welcome with one line that says why. Summarize into the product doc before the next step. The match is by words, and you know the meaning: follow every row of also_if that is true of the task. When the work is ready and before you report, open the section of 07-judgment/closing-questions.md that names your area (frontend, ui, ux, backend, database, business, product) and ask it of what you made.`
          : "No guide clearly matches these words, but you know the meaning: first follow every row of also_if that is true of the task. Then read the section \"Router\" of 07-judgment/README.md and choose by meaning (\"Load only what the task needs\" in ARCHITECTURE.md has the routes for whole stages). If no trigger is true, a routine task needs no guide; for a subject the kit does not know, research it on official sources and work it through the same method (\"When the kit has no guide for it\" in ARCHITECTURE.md).",
        ...(features.length && {
          checklists: features,
          checklists_how: `Numbered checklists for this feature: each number says what must hold, the usual mistake and the proof. Print them with "node <factory>/bin/cli.mjs checklist ${features.map((l) => l.name).join(" ")}", or read each section with factory_get_guide. Nobody has to ask for it: take what applies into the plan, and add --into=docs/checklists/<name>.md to get the product's own copy, where you turn ⬜ into ✅ with its proof as soon as a point is proved, ➖ with the reason or ⏳ with what it waits for. Nothing is done while a ⬜ stands. "checklist" alone lists the others; leave out a list that does not fit.`,
        }),
        paths: picked,
        also_if: alsoIf,
      },
      null,
      2,
    ),
  );
}

function safeJoin(rel) {
  const cleaned = rel.replace(/\\/g, "/").replace(/^\/+/, "");
  if (cleaned.includes("..") || path.isAbsolute(cleaned)) return null;
  const abs = path.resolve(KIT, cleaned);
  if (!abs.startsWith(KIT + path.sep) && abs !== KIT) return null;
  return { abs, rel: cleaned };
}

/** A link inside the kit must not lead out of it: compare where the file really is. */
function leavesKit(abs) {
  const rel = path.relative(fs.realpathSync(KIT), fs.realpathSync(abs));
  return rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel);
}

/** The kit's own files. A file that somebody keeps beside them is no guide, whatever folder it lies in. */
function shippedFiles() {
  let list = null;
  try {
    list = readList(KIT);
  } catch {} // damaged: the same answer as for a missing list
  if (!list) throw new Error(`${LIST} is missing or damaged, so this copy of the kit cannot tell its guides from other files. Restore it with: npx software-factory-all-in-one@latest update --in-place`);
  return [...list.keys()];
}

/** Where a path really is, from the kit root: its own spelling on disk, links followed. */
const realName = (abs) => path.relative(fs.realpathSync.native(KIT), fs.realpathSync.native(abs)).split(path.sep).join("/");

/** Markdown headings outside code fences: { line, level, text }. */
function headingsOf(lines) {
  let fence = "";
  return lines.flatMap((l, line) => {
    const f = l.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (f && !fence) fence = f[1];
    else if (f && f[1].startsWith(fence) && !f[2].trim()) fence = "";
    const h = !fence && l.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    return h ? [{ line, level: h[1].length, text: h[2] }] : [];
  });
}

/** The lines of the section whose heading holds the wanted words ("Router", "§ 5 Progress", "#5-progress"), down to the next heading of its level. */
function sectionOf(text, wanted) {
  const plain = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const lines = text.split(/\r?\n/);
  const headings = headingsOf(lines);
  const want = plain(wanted);
  const at = [(h) => h === want, (h) => `${h} `.startsWith(`${want} `), (h) => ` ${h} `.includes(` ${want} `)]
    .map((same) => headings.findIndex((h) => want && same(plain(h.text))))
    .find((i) => i >= 0);
  if (at === undefined) return { headings: headings.map((h) => `${"  ".repeat(h.level - 1)}- ${h.text}`) };
  const end = headings.slice(at + 1).find((h) => h.level <= headings[at].level)?.line ?? lines.length;
  return { start: headings[at].line, end };
}

/** Characters in one answer: about 15,000 tokens. */
const MAX_PART = 60_000;

function getGuide(args) {
  const category = String(args.category || "").replace(/\\/g, "/");
  const slug = String(args.slug || "").replace(/\\/g, "/");
  let rel;
  if (args.path) {
    rel = String(args.path).replace(/\\/g, "/");
  } else if (category && slug) {
    if (category === "judgment" || category === "07-judgment") rel = `07-judgment/${slug}.md`;
    else if (category === "method" || category === "stage") {
      const f = STAGE_FILES[slug.padStart(2, "0")] || STAGE_FILES[slug];
      if (!f) return textResult(`Unknown stage slug: ${slug}`, true);
      rel = f;
    } else rel = `${category}/${slug}/README.md`;
  } else {
    return textResult("Provide path, or category + slug", true);
  }

  const joined = safeJoin(rel);
  if (!joined) return textResult("Path refused (traversal)", true);
  const top = joined.rel.split("/")[0];
  const rootDocument = joined.rel === top && /\.(?:md|txt)$/.test(top);
  if (!rootDocument && !ALLOWED_ROOTS.includes(top)) {
    return textResult(`${joined.rel} is a file of the kit's own machinery, not a guide. If the task needs it, read it from the kit folder on disk.`, true);
  }
  if (fs.existsSync(joined.abs) && leavesKit(joined.abs)) return textResult("Path refused (leads outside the kit)", true);
  // Guides link to folders too: a folder opens its README, or lists what it holds.
  if (fs.existsSync(joined.abs) && fs.statSync(joined.abs).isDirectory()) {
    joined.rel = joined.rel.replace(/\/+$/, "");
    const readme = path.join(joined.abs, "README.md");
    if (!fs.existsSync(readme)) {
      const folder = `${realName(joined.abs)}/`;
      const names = [...new Set(shippedFiles().filter((f) => f.startsWith(folder)).map((f) => f.slice(folder.length).replace(/\/.*/, "/")))].map((name) => `- ${joined.rel}/${name}`);
      if (!names.length) return textResult(`Not found: ${joined.rel} is not part of the kit. Ask factory_route_task for the path.`, true);
      return textResult(`# ${joined.rel}/\n\n${names.join("\n")}`);
    }
    if (leavesKit(readme)) return textResult("Path refused (leads outside the kit)", true);
    joined.abs = readme;
    joined.rel += "/README.md";
  }
  if (!fs.existsSync(joined.abs) || !fs.statSync(joined.abs).isFile()) {
    return textResult(`Not found: ${joined.rel}. Ask factory_route_task for the path.`, true);
  }
  if (!shippedFiles().includes(realName(joined.abs))) return textResult(`Not found: ${joined.rel} is not part of the kit. Ask factory_route_task for the path.`, true);
  const text = fs.readFileSync(joined.abs, "utf8");
  const lines = text.split("\n");
  const { start, end, headings } = args.section ? sectionOf(text, String(args.section)) : { start: 0, end: lines.length };
  if (headings) return textResult(`No section "${args.section}" in ${joined.rel}. Its headings:\n${headings.join("\n")}`, true);
  // Clients cap one answer, so a long file or section comes in parts of whole lines that join back to the exact text.
  const from = args.from_line === undefined ? start + 1 : Number(args.from_line);
  if (!Number.isInteger(from) || from <= start || from > end) return textResult(`from_line must be a whole number from ${start + 1} to ${end} for ${joined.rel}${args.section ? ` "${args.section}"` : ""}`, true);
  let to = from - 1;
  for (let size = 0; to < end && (to < from || size + lines[to].length < MAX_PART); to++) size += lines[to].length + 1;
  const part = lines.slice(from - 1, to).join("\n");
  const scope = args.section ? "one section, " : "";
  if (from === start + 1 && to === end) return textResult(`# ${joined.rel}${args.section ? " (one section)" : ""}\n\n${args.section ? part.trimEnd() : part}`);
  const next = args.section ? "the same section and " : "";
  const rest = to < end ? `call again with ${next}from_line: ${to + 1} for the next part${!args.section && joined.rel.endsWith(".md") ? ", or with section for one heading" : ""}` : "this is the last part";
  return textResult(`# ${joined.rel} (${scope}lines ${from}-${to} of ${lines.length}; ${rest})\n\n${part}`);
}

function checkGate(args) {
  const stage = String(args.stage ?? "").trim().replace(/^stage[-_ ]?/i, "");
  const key = /^\d{1,2}$/.test(stage) ? stage.padStart(2, "0") : "";
  const file = STAGE_FILES[key];
  if (!file) return textResult(`Unknown stage "${args.stage}" — use 00..09`, true);
  // Prompts, lessons and the guide router are read while working; nothing is finished there.
  if (["05", "06", "07"].includes(key)) {
    return textResult(`# Gate ${key} — ${file}\n\nThis document is a reference, not a stage of work, so it has no gate. Use 03 for a screen, 04 for a feature, 08 for a day and 09 for CI.`);
  }
  const abs = path.join(KIT, file);
  if (!fs.existsSync(abs)) return textResult(`Missing ${file}`, true);
  if (leavesKit(abs)) return textResult("Path refused (leads outside the kit)", true);
  const text = fs.readFileSync(abs, "utf8");
  const lines = text.split(/\r?\n/);
  const headings = headingsOf(lines);
  const lost = GATES[key].filter((name) => !headings.some((h) => h.text.startsWith(name)));
  if (lost.length) return textResult(`${file} has no section "${lost.join('", "')}"; read the document with factory_get_guide`, true);
  const gate = [];
  const shown = new Set();
  headings.forEach((h, i) => {
    const section = lines.slice(h.line + 1, headings[i + 1]?.line);
    const isGate = GATES[key].some((name) => h.text.startsWith(name));
    // A step of the plan carries its own "Done" line instead of a section.
    const kept = isGate ? section : section.filter((l) => /^\s*- \*\*Done:\*\*/.test(l));
    if (!kept.some((l) => l.trim())) return;
    // Two tracks may each have "Checks", so a gate keeps the headings above it.
    for (let level = 2; level < h.level; level++) {
      const above = headings.slice(0, i).findLast((x) => x.level <= level);
      if (above?.level !== level || shown.has(above)) continue;
      shown.add(above);
      gate.push(`${"#".repeat(level)} ${above.text}`, "");
    }
    shown.add(h);
    gate.push(`${"#".repeat(h.level)} ${h.text}`, kept.join("\n").trim(), "");
  });
  if (!gate.length) return textResult(`No gate found in ${file}; read it with factory_get_guide`, true);
  return textResult(`# Gate ${key} — ${file}\n\n${gate.join("\n").trimEnd()}`);
}

const described = (known) => Object.entries(known).map(([value, [when]]) => `${value}: ${when}.`).join(" ");

// The tools only read files of this kit, so a client need not ask before each call.
const annotations = { readOnlyHint: true, openWorldHint: false };
const TOOLS = [
  {
    name: "factory_route_task",
    description:
      "Return the exact kit file paths for the current step (Load-on-Demand). Pass the task in plain words, and say with work and touches what it means: the words alone do not show it. Optional: stack and market slugs.",
    inputSchema: {
      type: "object",
      properties: {
        task_description: { type: "string" },
        work: { type: "array", items: { type: "string", enum: Object.keys(WORK) }, description: `Every kind of work in the task. ${described(WORK)}` },
        touches: { type: "array", items: { type: "string", enum: Object.keys(TOUCHES) }, description: `Everything the task touches, also when it goes wrong; judge by meaning, not by words. ${described(TOUCHES)}` },
        stack: { type: "string" },
        market: { type: "string" },
      },
      required: ["task_description", "work", "touches"],
    },
    annotations,
  },
  {
    name: "factory_get_guide",
    description:
      "Fetch one guide, pack, template or method doc by its path from the kit root (or category + slug). Pass section to read one heading instead of the whole file. A long file comes in parts; each names the from_line of the next.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string" },
        slug: { type: "string" },
        path: { type: "string", description: "For example 07-judgment/payments.md; a folder opens its README" },
        section: { type: "string", description: "Words of a heading, for example Router; an unknown one returns the list of headings" },
        from_line: { type: "integer", minimum: 1, description: "Where the next part of a long file starts, as the part before it says" },
      },
    },
    annotations,
  },
  {
    name: "factory_check_gate",
    description: "Return the Definition of Done / gate checklist for method stage 00–09.",
    inputSchema: {
      type: "object",
      properties: { stage: { type: "string" } },
      required: ["stage"],
    },
    annotations,
  },
];

const SERVER_INFO = { name: "software-factory-all-in-one", version: KIT_VERSION };
const INSTRUCTIONS =
  "Engineering method and guides for AI agents. At the start of a task call factory_route_task with the task in plain words and with what it means (work, touches), then open the paths it marks always and at most 2-3 of the others with factory_get_guide. Before you call a stage done, call factory_check_gate. The product's own AGENTS.md and documents win over this kit.";
const errorReply = (id, code, message, data) => ({ jsonrpc: "2.0", id, error: { code, message, ...(data && { data }) } });

/** A request that carries its own version, as clients send it since 2026-07-28. Nothing is remembered from one to the next. */
function handleModern(msg) {
  const { [`${META}protocolVersion`]: version, [`${META}clientCapabilities`]: capabilities } = msg.params._meta;
  if (typeof version !== "string") return errorReply(msg.id, -32602, `_meta needs ${META}protocolVersion as a text`);
  if (version !== MODERN_VERSION) return errorReply(msg.id, -32022, "Unsupported protocol version", { supported: [MODERN_VERSION], requested: version });
  if (!capabilities || typeof capabilities !== "object") return errorReply(msg.id, -32602, `_meta needs ${META}clientCapabilities; {} is enough`);
  const complete = (result) => ({ jsonrpc: "2.0", id: msg.id, result: { resultType: "complete", ...result, _meta: { [`${META}serverInfo`]: SERVER_INFO, ...result._meta } } });
  // The tools are part of this version of the kit, so an answer stays right while the server runs.
  const cacheable = { ttlMs: 3_600_000, cacheScope: "public" };
  if (msg.method === "server/discover") return complete({ supportedVersions: [MODERN_VERSION], capabilities: { tools: {} }, instructions: INSTRUCTIONS, ...cacheable });
  if (msg.method === "subscriptions/listen") {
    // Nothing here ever changes: the server agrees to no kind of notification and ends the stream at once.
    const _meta = { [`${META}subscriptionId`]: msg.id };
    send({ jsonrpc: "2.0", method: "notifications/subscriptions/acknowledged", params: { _meta, notifications: {} } });
    return complete({ _meta });
  }
  const reply = ["tools/list", "tools/call"].includes(msg.method) ? handle(msg) : errorReply(msg.id, -32601, `Method not found: ${msg.method}`);
  return reply.error ? reply : complete({ ...reply.result, ...(msg.method === "tools/list" && cacheable) });
}

function handle(msg) {
  if (msg.method === "initialize") {
    const requested = msg.params?.protocolVersion;
    negotiated = PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0];
    return {
      jsonrpc: "2.0",
      id: msg.id,
      result: {
        protocolVersion: negotiated,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      },
    };
  }
  if (msg.method === "notifications/initialized" || msg.method === "initialized") {
    return null;
  }
  if (msg.method === "tools/list") {
    return { jsonrpc: "2.0", id: msg.id, result: { tools: TOOLS } };
  }
  if (msg.method === "tools/call") {
    const name = msg.params?.name;
    const args = msg.params?.arguments ?? {};
    const run = { factory_route_task: routeTask, factory_get_guide: getGuide, factory_check_gate: checkGate };
    if (!Object.hasOwn(run, name ?? "")) return errorReply(msg.id, -32602, `Unknown tool: ${name}; there are ${Object.keys(run).join(", ")}`);
    if (typeof args !== "object" || Array.isArray(args)) return errorReply(msg.id, -32602, "arguments is an object");
    let result;
    try {
      result = run[name](args);
    } catch (err) {
      result = textResult(String(err?.message || err), true);
    }
    return { jsonrpc: "2.0", id: msg.id, result };
  }
  if (msg.method === "ping") {
    return { jsonrpc: "2.0", id: msg.id, result: {} };
  }
  if (msg.id !== undefined) {
    return errorReply(msg.id, -32601, `Method not found: ${msg.method}`);
  }
  return null;
}

// MCP stdio: newline-delimited JSON-RPC on stdin/stdout; nothing else may reach stdout.
// The client closing its end (EPIPE) ends the session; it must not surface as an uncaught exception.
process.stdout.on("error", () => process.exit(0));
readline.createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    const reply = idlessError(-32700, "Parse error");
    if (reply) send(reply);
    return;
  }
  // A batch (an array) must be accepted under 2025-03-26; later revisions dropped batching, so accepting it is harmless.
  const replies = (Array.isArray(msg) ? msg : [msg]).map(dispatch).filter(Boolean);
  if (Array.isArray(msg)) {
    if (!msg.length) {
      const reply = idlessError(-32600, "Invalid Request");
      if (reply) send(reply);
    }
    else if (replies.length) send(replies);
  } else if (replies.length) send(replies[0]);
});

/**
 * An error whose request id cannot be recovered. MCP types a response id as string | number, never null; only
 * 2025-11-25 makes it optional, so earlier revisions get no reply (any shape would break their schema) and a
 * stderr note instead, which the stdio transport allows for logging.
 */
function idlessError(code, message) {
  if (negotiated >= "2025-11-25") return { jsonrpc: "2.0", error: { code, message } };
  process.stderr.write(`software-factory mcp: ${message} with no request id (not answered under ${negotiated})\n`);
  return null;
}

/** One request or notification; a malformed one gets Invalid Request and never stops the server. */
function dispatch(msg) {
  const validId = (id) => id === undefined || typeof id === "string" || (typeof id === "number" && Number.isFinite(id));
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string" || !validId(msg.id)) {
    const known = msg && typeof msg === "object" && msg.id !== undefined && validId(msg.id);
    return known ? { jsonrpc: "2.0", id: msg.id, error: { code: -32600, message: "Invalid Request" } } : idlessError(-32600, "Invalid Request");
  }
  try {
    if (msg.id === undefined) return null; // a notification never gets a reply, and none asks for anything here
    const isModern = msg.params?._meta && Object.hasOwn(Object(msg.params._meta), `${META}protocolVersion`);
    const reply = isModern ? handleModern(msg) : handle(msg);
    // A request must get an answer: a notification-only method sent with an id is not a valid request.
    return reply ?? { jsonrpc: "2.0", id: msg.id, error: { code: -32600, message: "Invalid Request" } };
  } catch (err) {
    return errorReply(msg.id, -32603, String(err?.message || err));
  }
}
