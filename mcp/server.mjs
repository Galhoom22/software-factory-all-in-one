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

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST_PATH = path.join(KIT, "routing-manifest.json");
const KIT_VERSION = JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8")).version;
// Handshake revisions this tools-only server speaks, newest first (MCP lifecycle: echo the client's if supported).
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
];

function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    return { generated_at: null, entries: [] };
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
function mentions(hay, needle, whole = needle.length <= 4) {
  const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const start = /^[a-z0-9]/.test(needle) ? "(^|[^a-z0-9])" : "(^|[^a-z0-9.])(?:[a-z]{1,3})?";
  const end = whole ? "(?:s|es)?(?![a-z0-9])" : "";
  return new RegExp(`${start}${esc}${end}`).test(hay);
}

function routeTask(args) {
  const task = String(args.task_description || args.task || "").toLowerCase();
  const stack = String(args.stack || "").toLowerCase();
  const market = String(args.market || "").toLowerCase();
  // "How to react to an outage" names no technology; "move from React to Vue" does.
  const hay = `${task} ${stack} ${market}`.replace(/\b(to|we|you|they|can|could|should|must|will) react(?= to\b)/g, "$1");
  const words = ` ${hay.replace(/[^a-z0-9]+/g, " ")} `;
  const manifest = loadManifest();
  const scored = [];
  for (const e of manifest.entries || []) {
    let score = 0;
    const why = [];
    for (const t of e.triggers || []) {
      const needle = String(t).toLowerCase();
      if (needle && mentions(hay, needle)) {
        score += needle.length > 4 ? 3 : 1;
        why.push(t);
      }
    }
    // An edition pack never wins on what it shares with its parent ("laravel" must not pick laravel-go, ".net" not .NET MAUI).
    const shared = e.shared_with_parent || [];
    if (e.parent && why.every((t) => shared.includes(String(t).toLowerCase()))) score = 0;
    if (stack && e.category === "technologies" && e.slug === stack) {
      score += 10;
      why.push(`stack:${stack}`);
    }
    // A technology the task names in full ("react", not "reactive"), by slug or by its product name ("ASP.NET Core"), outranks words its row shares with everyday tasks. "go" is left out: it is also a verb.
    if (e.category === "technologies" && e.slug !== "go") {
      const name = e.title.split(" — ")[0].replace(/\s*\(.*$/, "").toLowerCase();
      if (words.includes(` ${e.slug.replace(/-/g, " ")} `) || mentions(hay, name, true)) score += 6;
    }
    if (market && e.category === "markets" && e.slug === market) {
      score += 8;
      why.push(`market:${market}`);
    }
    if (score > 0) scored.push({ ...e, score, why: [...new Set(why)].slice(0, 6) });
  }
  const isTech = (e) => Number(e.category === "technologies");
  scored.sort((a, b) => b.score - a.score || isTech(b) - isTech(a));

  const always = ["ARCHITECTURE.md", "07-judgment/README.md"];
  // Whole words with their real inflections, so "debug" counts and "dayjs" or "planet" do not.
  const day = /\b(?:implement(?:s|ed|ing|ation)?|(?:de)?bug(?:s|ged|ging)?|bugfix(?:es)?|refactor(?:s|ed|ing)?|features?|days?)\b/;
  const planning = /\b(?:plan(?:s|ned|ning)?|requirements?|new product|seed(?:s|ed|ing)?|init|initiali[sz](?:e|ed|es|ing|ation))\b/;
  const cicd = /\b(?:ci|cd|cicd|pipelines?|deploy(?:s|ed|ing|ment|ments)?)\b/;
  if (day.test(task)) always.push("08-IMPLEMENTATION-DAY.md");
  if (planning.test(task)) always.push("00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md");
  if (cicd.test(task)) always.push("09-CI-CD.md");
  if (/\b(?:security|payments?|money|pii|compliance)\b/.test(task)) {
    always.push("07-judgment/compliance-ethics-risk.md");
  }

  const picked = [];
  const seen = new Set();
  for (const p of always) {
    if (seen.has(p)) continue;
    seen.add(p);
    picked.push({ path: p, why: "ARCHITECTURE route / always" });
  }
  for (const e of scored) {
    if (picked.length >= 8) break;
    if (seen.has(e.path)) continue;
    seen.add(e.path);
    picked.push({ path: e.path, why: e.why.join(", "), token_estimate: e.token_estimate });
  }

  return textResult(
    JSON.stringify(
      {
        protocol: "Load-on-Demand Budget (SF-58)",
        next: "Open at most 2–3 matched packs after ARCHITECTURE.md; summarize into the product doc before the next step.",
        paths: picked,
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
  const methodOk = /^(00|01|02|03|04|05|06|08|09)-/.test(top) || top === "ARCHITECTURE.md" || top === "AGENTS.md";
  if (!methodOk && !ALLOWED_ROOTS.includes(top) && top !== "07-judgment") {
    return textResult(`Category root not allowlisted: ${top}`, true);
  }
  if (!fs.existsSync(joined.abs) || !fs.statSync(joined.abs).isFile()) {
    return textResult(`Not found: ${joined.rel}`, true);
  }
  const text = fs.readFileSync(joined.abs, "utf8");
  const max = 120_000;
  const body = text.length > max ? `${text.slice(0, max)}\n\n…[truncated for MCP payload]…` : text;
  return textResult(`# ${joined.rel}\n\n${body}`);
}

function checkGate(args) {
  const stage = String(args.stage || "").replace(/^stage[-_]?/i, "");
  const key = stage.padStart(2, "0").slice(0, 2);
  const file = STAGE_FILES[key];
  if (!file) return textResult(`Unknown stage "${args.stage}" — use 00..09`, true);
  const abs = path.join(KIT, file);
  if (!fs.existsSync(abs)) return textResult(`Missing ${file}`, true);
  const text = fs.readFileSync(abs, "utf8");
  const lines = text.split(/\r?\n/);
  const bullets = [];
  let capturing = false;
  for (const line of lines) {
    if (/^#{1,3} .*(Done|Definition of Done|Gate|Checklist|Before you finish|Acceptance)/i.test(line)) {
      capturing = true;
      bullets.push(line);
      continue;
    }
    if (capturing && /^#{1,3} /.test(line) && !/Done|Gate|Checklist|Acceptance/i.test(line)) {
      if (bullets.length > 3) break;
      capturing = false;
    }
    if (capturing && /^\s*[-*] /.test(line)) bullets.push(line.trim());
  }
  if (bullets.length < 3) {
    // Fall back: first 80 lines after H1
    const excerpt = lines.slice(0, 80).join("\n");
    return textResult(`# Gate ${key} — ${file}\n\n_No dedicated Done section found; excerpt:_\n\n${excerpt}`);
  }
  return textResult(`# Gate ${key} — ${file}\n\n${bullets.join("\n")}`);
}

const TOOLS = [
  {
    name: "factory_route_task",
    description:
      "Return the exact kit file paths for the current step (Load-on-Demand). Pass task_description plus optional stack and market slugs.",
    inputSchema: {
      type: "object",
      properties: {
        task_description: { type: "string" },
        stack: { type: "string" },
        market: { type: "string" },
      },
      required: ["task_description"],
    },
  },
  {
    name: "factory_get_guide",
    description:
      "Fetch one judgment guide, technology/market/domain pack, or method doc. Prefer category+slug or a relative path from the kit root.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string" },
        slug: { type: "string" },
        path: { type: "string" },
      },
    },
  },
  {
    name: "factory_check_gate",
    description: "Return the Definition of Done / gate checklist for method stage 00–09.",
    inputSchema: {
      type: "object",
      properties: { stage: { type: "string" } },
      required: ["stage"],
    },
  },
];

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
        serverInfo: { name: "software-factory-all-in-one", version: KIT_VERSION },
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
    const args = msg.params?.arguments || {};
    let result;
    try {
      if (name === "factory_route_task") result = routeTask(args);
      else if (name === "factory_get_guide") result = getGuide(args);
      else if (name === "factory_check_gate") result = checkGate(args);
      else result = textResult(`Unknown tool: ${name}`, true);
    } catch (err) {
      result = textResult(String(err?.message || err), true);
    }
    return { jsonrpc: "2.0", id: msg.id, result };
  }
  if (msg.method === "ping") {
    return { jsonrpc: "2.0", id: msg.id, result: {} };
  }
  if (msg.id !== undefined) {
    return {
      jsonrpc: "2.0",
      id: msg.id,
      error: { code: -32601, message: `Method not found: ${msg.method}` },
    };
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
    const reply = handle(msg);
    if (msg.id === undefined) return null; // a notification never gets a reply
    // A request must get an answer: a notification-only method sent with an id is not a valid request.
    return reply ?? { jsonrpc: "2.0", id: msg.id, error: { code: -32600, message: "Invalid Request" } };
  } catch (err) {
    return msg.id === undefined ? null : { jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: String(err?.message || err) } };
  }
}
