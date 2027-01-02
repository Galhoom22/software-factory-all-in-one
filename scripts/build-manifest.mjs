#!/usr/bin/env node
/**
 * Build routing-manifest.json for routable kit surfaces (SF-58).
 * Usage: node scripts/build-manifest.mjs [--check]
 *   --check  exit 1 if on-disk manifest differs from a fresh build (CI).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LIST, PRIVATE, PUBLISHED, RECORDS, fingerprint, kitVersion, listText, placedPrint, publishedPrints } from "./kit-files.mjs";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(KIT, "routing-manifest.json");
const CHECK = process.argv.includes("--check");
// A misspelled --check would rewrite the file and look like a pass.
if (process.argv.slice(2).some((a) => a !== "--check")) {
  console.error("build-manifest: usage: node scripts/build-manifest.mjs [--check]; nothing was written");
  process.exit(2);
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
// Words a router row uses to form its sentence, or that fit almost any task; they say nothing about the topic.
const ROW_FILLER = new Set(
  ("about add adding added adds after already always any app application are ask asked asks away before being between build building call can capability change changed " +
    "changes changing choosing could did doing done especially external feature first full get handed handing how humans its itself just long lower may might " +
    "miss more moves moving much must name named near need needing needs new not only over pass present produced product project provide " +
    "putting says second service setting several similar standing stays that through touches two used was which whose work working you").split(" "),
);

// How people ask for a guide in everyday words, when its title and router row use others ("log in" for a trust boundary).
// The router matches words, not meaning, so a request worded another way finds nothing. A word starts a word in the
// task ("upload" finds "uploading"); four letters or fewer must match whole. scripts/check-cli.mjs holds the tasks that must arrive.
const ASKED_AS = {
  // The tools by the names people call them; "Claude" or "Gemini" alone is more often a model to build with.
  "agents/claude-code/README.md": ["claude code"],
  "agents/cursor/README.md": ["grok build", "for grok", "configure grok", "use grok", "cursor rules", "cursor ide", "for cursor"],
  "agents/codebuddy/README.md": ["codebuddy"],
  "agents/gemini/README.md": ["gemini cli"],
  "agents/google-antigravity/README.md": ["antigravity"],
  "agents/tongyi-lingma/README.md": ["lingma"],
  "agents/trae/README.md": ["trae"],
  "agents/github-copilot/README.md": ["copilot"],
  "agents/openai-codex/README.md": ["codex"],
  "agents/opencode/README.md": ["opencode"],
  "agents/windsurf/README.md": ["windsurf", "devin"],
  "00-USAGE.md": ["how do i start", "where do i start", "get started", "getting started"],
  "01-STEPS.md": ["prd", "brd", "srs", "requirements document", "new repository", "new repo", "product idea"],
  "02-DELIVERY.md": ["monorepo", "mono repo", "how many repo", "one repo", "single repo", "two repo", "three repo", "separate repo", "separate the backend", "separate the frontend", "separate backend", "separate frontend", "split the frontend and the backend", "split the backend and the frontend", "split frontend and backend into", "split the frontend and backend into", "one codebase", "single codebase", "same codebase", "without github", "have no github", "not on github", "not use github"],
  "03-PROTOTYPE.md": ["prototype", "wireframe", "mockup", "mock-up", "clickable"],
  "04-FEATURE_SDLC.md": ["definition of done", "acceptance criteria", "feature spec"],
  "09-CI-CD.md": ["github actions", "build pipeline", "roll back", "rollback", "build is red", "build is failing", "build fails", "failing build", "broken build", "build takes", "slow build", "slow builds", "build is slow"],
  "07-judgment/adversarial-pr-review.md": ["merge conflict", "review comments", "review this plan", "attack the plan", "find holes in the plan"],
  "07-judgment/system-design.md": ["over-engineer", "overengineer", "under-engineer", "underengineer", "future-proof", "future proof", "handle more users", "handle growth", "grow with us", "right size", "expected load", "load and growth", "forecast load", "forecast growth"],
  "07-judgment/ai-engineering.md": ["ai", "llm", "gpt", "with claude", "with gemini", "chatbot", "chat bot", "train a model", "fine-tun", "machine learning", "embedding", "language model", "agent memory", "assistant memory", "add long-term memory", "add long term memory", "implement long-term memory", "implement long term memory", "build long-term memory", "build long term memory", "long-term memory to", "long term memory to", "memory between sessions", "memory across sessions", "assistant remember", "assistant to remember", "bot remember", "bot to remember"],
  "07-judgment/ai-system-design.md": ["ai", "llm", "gpt", "chatbot", "chat bot", "language model"],
  "07-judgment/api-design.md": ["endpoint", "rest api", "pagination", "status code", "graphql", "rate limit", "openapi", "swagger", "api docs", "api documentation", "document our api", "document my api", "documentation for the api", "document the api", "docs for the api", "public api", "an api for", "api for partners", "throttl", "how many requests"],
  "07-judgment/architecture-patterns.md": ["monolith", "microservice"],
  "07-judgment/creative-direction.md": ["look nicer", "look better", "look modern", "look professional", "looks ugly", "looks boring", "looks generic", "looks bad", "looks old", "looks outdated", "redesign", "every other website", "visual identity", "landing page", "home page", "homepage", "beautiful", "original design", "design a logo", "create a logo", "new logo", "brand identity"],
  "07-judgment/research-and-decide.md": ["worth building", "worth it", "should we build", "should i build", "market research", "research the market", "decision paper", "pros and cons", "compare the options", "alternatives to", "feasib", "business case", "will it work", "who would buy", "who would pay"],
  "07-judgment/ownership.md": ["intellectual property", "copyright", "trademark", "trade mark", "patent", "clone of", "a clone", "like uber", "similar to", "looks like another", "copy the design", "copy another", "copy their", "copied from", "licence of", "license of", "open source licen", "gpl", "agpl", "who owns the", "own the rights", "product name", "app name", "sue us", "lawsuit", "legal trouble", "cease and desist", "takedown", "stolen"],
  "07-judgment/booking.md": ["reservation", "reserve", "booked", "double-book", "time slot", "calendar", "can book", "can't book", "book a", "book the same", "appointment"],
  "07-judgment/change-sizing.md": ["estimate", "estimation", "story point", "user stor", "split", "break down", "epic", "how long", "sprint", "backlog"],
  "07-judgment/ci-hardening.md": ["github actions", "workflow file"],
  "07-judgment/code-quality.md": ["refactor", "clean code", "readable", "simplify"],
  "07-judgment/codebase-health.md": ["dead code", "unused code", "technical debt", "tech debt", "clean the code", "clean up the code", "clean up our code", "messy code", "code is messy", "code is a mess", "spaghetti code", "legacy code", "duplicated code", "duplicate code", "same mistake", "repeated mistake"],
  "07-judgment/competitor-recon.md": ["competitor", "competition"],
  "07-judgment/compliance-ethics-risk.md": ["privacy policy", "terms of service", "gdpr", "legal", "the terms for", "terms and conditions", "terms of use", "scrape", "scraping", "copy the design", "copy another", "copy their"],
  "07-judgment/context-window.md": ["new chat", "next session", "handoff"],
  "07-judgment/cross-surface-compatibility.md": ["web and mobile", "mobile and web"],
  "07-judgment/data-pipelines.md": ["csv", "excel", "spreadsheet", "bulk import", "import data", "export", "etl"],
  "07-judgment/data-protection.md": ["privacy", "gdpr", "encrypt", "delete account", "delete their account", "account deletion", "delete my account", "personal data", "personal information", "phone number", "medical record", "health data", "date of birth", "a cookie", "in cookies", "use cookies", "consent", "backup", "back up", "leaked", "hacked", "breach", "old records", "old data", "retention", "restore the data", "restore data", "restore yesterday", "recover deleted", "undelete", "database password", "rotate the key", "rotate our key", "rotate the secret", "rotate our secret"],
  "07-judgment/session-secret-rotation.md": ["signing key", "signing secret", "session secret", "app key", "jwt secret"],
  "07-judgment/database-engineering.md": ["seed the database", "sample data", "seed data", "migration", "slow query", "query", "postgres", "mysql", "sql", "index the", "an index", "deadlock", "race condition", "a column", "database column", "rename the column", "drop the column", "without downtime", "same record", "same row", "overwrite each other", "overwriting each other", "each other's changes", "time zone", "timezone", "daylight saving"],
  "07-judgment/delegation.md": ["subagent", "sub-agent", "another agent", "parallel agents", "second agent"],
  "07-judgment/freelance.md": ["freelanc", "upwork", "fiverr", "client proposal", "a proposal", "bid on"],
  "07-judgment/dsa-performance.md": ["slow", "bundle is", "bundle size", "too much memory", "web vitals", "lighthouse score", "page speed", "loading time", "memory leak", "memory keeps growing", "out of memory", "performance", "faster", "speed up", "optimize", "optimise", "images are too big", "large images", "image size", "compress", "n+1", "load test", "traffic spike", "peak traffic", "friday traffic", "more traffic", "heavy traffic", "high traffic", "thousands of users", "millions of users", "too many users", "many users at", "users at the same time", "slowly", "laggy", "lagging", "sluggish", "takes forever", "taking forever", "takes ages", "too long to load", "too long to open", "too long to respond", "seconds to load", "seconds to open"],
  "07-judgment/human-code-review.md": ["pull request", "code review", "review this pr", "review the pr", "review a pr", "review my", "review the code", "before i merge"],
  "07-judgment/incident-response.md": ["incident", "outage", "hacked", "breach", "production is down", "site is down", "website is down", "app is down", "server is down", "api is down", "site down", "website down", "app down", "server down", "api down", "went down", "goes down", "data loss", "lost our data", "lost the data", "postmortem", "roll back", "rollback", "monitoring", "alerting", "error tracking", "crash report", "alert me", "alert us", "an alert when", "tell me when something breaks"],
  "07-judgment/integration-engineering.md": ["third-party", "third party", "sms", "send email", "welcome email", "confirmation email", "email notification", "email digest", "daily email", "weekly email", "monthly email", "an email when", "push notification", "oauth", "webhook", "whatsapp", "telegram", "instagram", "facebook page", "tiktok", "text message", "slack message", "salesforce", "integrate with", "sync with", "sign in with", "log in with", "connect the app to", "connect to", "sync our", "notify me", "notify us", "shipping label", "s3", "add a map", "a map with", "on a map", "google maps", "connect our", "zoom", "google meet", "discord", "slack bot", "to spam", "spam folder", "email not", "emails not", "mail not", "emails do not", "emails don't"],
  "07-judgment/languages.md": ["translate", "translation", "right-to-left", "rtl", "i18n", "locali", "multilingual", "bilingual"],
  "07-judgment/library-publishing.md": ["publish a package", "npm publish", "to npm", "to pypi", "sdk"],
  "07-judgment/markets.md": ["privacy policy", "gdpr", "new country", "launch in", "customers in", "expand to", "sell in"],
  "07-judgment/mobile-release.md": ["app store", "play store", "testflight"],
  "07-judgment/packages.md": ["dependency", "dependencies", "outdated package", "outdated librar", "npm outdated", "npm package", "composer package", "a package for", "add a package", "install a package", "which library", "upgrade", "license", "licence"],
  "07-judgment/payment-gateways.md": ["stripe", "paypal", "apple pay", "google pay", "wallet"],
  "07-judgment/payments.md": ["stripe", "paypal", "apple pay", "google pay", "money back", "subscription", "invoice", "coupon", "pay for", "credit card", "refund", "pricing plan", "their plan", "user's plan", "pay", "payout", "payroll", "bank transfer", "transfer money", "chargeback", "withdraw", "donation", "in euros", "to euros", "in dollars", "to dollars", "charge a", "charge the", "charge customers", "charge users", "charged", "overcharge", "double charge", "paid twice", "unpaid", "not paid", "late fee"],
  "07-judgment/pricing.md": ["pricing", "price list", "price", "how much to charge", "should we charge", "should i charge", "discount", "nobody buys", "no one buys", "price of", "subscription price", "raise our price", "raise the price", "paywall", "free plan", "free tier"],
  "07-judgment/product-images.md": ["screenshot", "og image", "og:image", "share card", "share image", "link preview", "preview card", "hero image", "app icon", "favicon", "product photo", "product image", "product picture", "stock photo", "alt text", "feature graphic", "a picture of", "a picture for", "an image for", "image for our", "images for", "pictures for", "generate an image", "generate a picture", "ai image", "social image"],
  "07-judgment/product-video.md": ["a video", "the video", "our video", "promo video", "demo video", "launch video", "explainer video", "product video", "marketing video", "video for", "video of", "trailer", "teaser", "app preview", "screen recording", "record a demo", "short film", "reel", "tiktok", "youtube", "voiceover", "voice-over", "subtitles", "captions", "render videos", "edit the video", "animated clip"],
  "07-judgment/playwright-e2e.md": ["e2e", "end-to-end", "end to end", "browser test"],
  "07-judgment/realtime.md": ["websocket", "real time", "real-time", "live update", "live chat", "chat between", "group chat", "in-app chat", "message each other", "badge live", "updates live", "update live", "without refreshing", "without reloading", "typing indicator", "who is online", "online status", "video call", "voice call"],
  "07-judgment/sad-adr.md": ["adr", "record why", "decision record", "architecture decision"],
  "07-judgment/seo-geo.md": ["seo", "google search", "show up in google", "show up on google", "appear in google", "appear on google", "rank higher", "rank in google", "rank on google", "rank first", "google ranking", "site is not on google", "website is not on google", "find our website", "find our site", "find my website", "find my site", "search engine", "sitemap", "meta tag", "landing page"],
  "07-judgment/stack-selection.md": ["which framework", "what framework", "best framework", "best stack", "best database", "best programming language", "which stack", "what stack", "tech stack", "which programming language", "what programming language", "which database should", "what database should", "which technology", "which technologies"],
  "07-judgment/test-environments.md": ["docker", "container", "staging", "local development", "new laptop", "new computer", "new machine", "https", "certificate", "ssl"],
  "07-judgment/threat-modeling.md": ["login", "audit log", "audit trail", "log in", "sign in", "sign up", "password", "authentication", "authorization", "permission", "upload", "access control", "admin page", "admin panel", "admin dashboard", "admin area", "their own", "his own", "her own", "who changed", "who edited", "who deleted", "change history", "two-factor", "2fa", "oauth", "single sign-on", "sso", "passkey", "jwt", "roles", "user role", "admin role", "grant", "revoke", "access to", "who can see", "who can edit", "only admins", "only the owner", "api key", "user session", "login session", "session cookie", "session timeout", "log users out", "logs users out", "logs them out", "logs people out", "logs me out", "logged them out", "logged me out", "sign out", "another user's", "another customer's", "someone else's", "each other's", "public link", "share link", "impersonat", "invite user", "invite member", "from bots", "block spam", "spam account", "spam comment"],
  "07-judgment/verification-engineering.md": ["flaky", "fails sometimes", "sometimes fails", "reproduce", "regression"],
  "code-quality/error-handling/README.md": ["exception", "error code", "error message", "retry", "retries", "crash"],
  "code-quality/logging-and-configuration/README.md": ["logging", "environment variable", "config file"],
  "code-quality/secure-coding/README.md": ["injection", "xss", "csrf", "sanitize", "sanitise", "password", "vulnerab"],
  "code-quality/testability-and-tests/README.md": ["unit test", "write a test", "add a test", "test coverage", "write tests", "add tests", "tdd", "mocking"],
  "company/business-analyst/README.md": ["brd", "srs", "business requirement", "acceptance criteria", "user stor"],
  "company/customer-success/README.md": ["help center", "help centre", "faq", "support ticket", "onboard", "feedback", "bad review", "customer review"],
  "company/devops-engineer/README.md": ["docker", "container", "kubernetes", "server", "vps", "nginx", "infrastructure", "aws", "azure", "hosting", "buy a domain", "domain name", "subdomain", "domain for", "domain does not", "domain doesn't", "domain is not", "domain expired", "my domain", "our domain", "connect the domain", "connect a domain", "point the domain", "dns"],
  "company/frontend-engineer/README.md": ["component library", "design system", "reusable component", "work offline", "works offline", "offline mode", "without internet", "progressive web app", "pwa"],
  "company/finance-legal/README.md": ["pricing", "price", "tax", "contract with", "contract for", "should we charge", "should i charge", "how much to charge", "terms of service", "investor"],
  "company/growth-marketer/README.md": ["marketing", "first users", "first customers", "get users", "find users", "find customers", "get customers", "launch plan", "launch the product", "launch on", "product hunt", "show hn", "promote", "nobody knows", "go to market", "analytics", "a/b test", "newsletter", "cold email", "email digest", "weekly email", "monthly email", "email campaign", "mailing list", "bulk email", "unsubscribe", "blog post", "social media", "run ads", "ads on", "conversion"],
  "company/product-manager/README.md": ["prd", "roadmap", "backlog", "prioriti", "pricing"],
  "company/security-engineer/README.md": ["security review", "security audit", "security of", "penetration test", "pentest"],
  "company/ux-ui-designer/README.md": ["accessib", "keyboard navigation", "with the keyboard", "without a mouse", "color contrast", "colour contrast", "a11y", "wcag", "screen reader", "blind people", "blind user", "blind person", "color blind", "colour blind", "colorblind", "deaf", "ui", "ux", "user interface", "confusing", "hard to use", "usability", "design system", "onboarding flow", "onboarding screen", "user flow", "empty state", "buttons bigger", "bigger button", "text bigger", "font size", "look nicer", "look better", "look modern", "looks ugly", "looks bad", "looks old", "looks outdated", "new icon", "design an icon", "app icon", "create a logo", "design a logo", "new logo", "redesign", "layout", "dark mode", "dark theme", "small screen", "tablet", "phones", "wireframe", "figma", "which color", "what color", "color palette", "which font", "what font", "brand color", "brand colour"],
  "system-design/asynchronism/README.md": ["background job", "queue", "cron", "scheduled job", "worker", "nightly", "every night"],
  "system-design/caching/README.md": ["cache"],
  "07-judgment/cli-tools.md": ["write a script", "command line tool", "command-line tool"],
  "technologies/go/README.md": ["golang"],
  "technologies/pwa/README.md": ["pwa", "progressive web app", "work offline", "works offline", "offline mode", "offline page", "without internet", "service worker", "installable web", "installable site", "installable app", "install the site", "install our site", "install the web app", "on their home screen", "to the home screen", "to their home screen", "phone's home screen", "add to home screen", "web app manifest", "web push"],
  "technologies/webextensions/README.md": ["chrome extension", "browser extension", "firefox extension", "edge extension"],
};

/** A language pack is asked for as "support Arabic" or "in Arabic"; the bare name ("a French restaurant") is not such a request. */
function askedAs(rel) {
  const language = /^languages\/([a-z]\w*)\/README\.md$/.exec(rel)?.[1];
  if (language) return ["support", "add", "in", "to", "into"].map((word) => `${word} ${language}`).concat(`${language} version`, `${language} translation`);
  return ASKED_AS[rel];
}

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
      .filter((s) => s && s !== "readme"),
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
    ...(askedAs(rel) && { asked_as: askedAs(rel) }),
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
    const m = line.match(/\|\s*(.+?)\s*\|\s*\[?`?([a-z0-9._/-]+\.md)`?/i);
    if (!m) continue;
    const triggerPhrase = m[1].replace(/\*\*/g, "").trim();
    const file = m[2].replace(/^\.?\/?/, "");
    const key = file.includes("/") ? file : `07-judgment/${file}`;
    map[key] = triggerPhrase
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter((w) => w.length > 2 && !ROUTE_STOPWORDS.has(w) && !ROW_FILLER.has(w))
      .slice(0, 12);
  }
  return map;
}

/** The "Always read" documents of the task table in ARCHITECTURE.md § 1, so the router and the table can never disagree. */
const ROUTES = {
  plan: "Plan a new product",
  prototype: "Design or change a screen",
  prototype_bug: "Fix a bug in an existing",
  implement: "Implement a feature",
  day: "Run or close out a work day",
  design: "Make something that people look at",
  decide: "Decide or research",
  sensitive: "Security- or money-sensitive",
  cicd: "Set up or change CI/CD",
  role: "Do the work of a company role",
  status: "Say how far a product is",
};
/** The heading an anchor leads to, as it stands in the document, so that a search for it finds it. */
function headingAt(rel, anchor) {
  const slug = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");
  const headings = [...fs.readFileSync(path.join(KIT, rel), "utf8").matchAll(/^#{1,6} +(.+?)\s*$/gm)].map(([, text]) => text);
  const heading = headings.find((text) => slug(text) === anchor);
  if (!heading) throw new Error(`ARCHITECTURE.md § 1 links to ${rel}#${anchor}, which has no such heading`);
  return heading;
}
function routesFromArchitecture() {
  const rows = fs.readFileSync(path.join(KIT, "ARCHITECTURE.md"), "utf8").split(/\r?\n/).filter((l) => l.startsWith("| "));
  return Object.fromEntries(
    Object.entries(ROUTES).map(([id, task]) => {
      const row = rows.find((l) => l.startsWith(`| ${task}`));
      // A link to a folder of packs is a choice that its selector guide makes, not a document to always read.
      const links = [...(row?.split(" | ")[1] ?? "").matchAll(/\]\(([^)#]+\.md)(?:#([^)]+))?\)/g)].filter((m) => !m[1].endsWith("README.md"));
      if (!links.length) throw new Error(`ARCHITECTURE.md § 1 has no "Always read" documents for: ${task}`);
      // Documents of the product itself stand there as plain paths: they are not in the kit.
      const own = [...row.split(" | ")[1].matchAll(/`(docs\/[^`]+\.md)`/g)].map((m) => ({ path: m[1], in: "product" }));
      return [id, [...own, ...links.map(([, rel, anchor]) => ({ path: rel, ...(anchor && { section: headingAt(rel, anchor) }) }))]];
    }),
  );
}

/** The numbered checklists: the table in feature-checklists.md names each, where it stands and the words that call for it. */
function checklists() {
  const index = "07-judgment/feature-checklists.md";
  const rows = [...fs.readFileSync(path.join(KIT, index), "utf8").matchAll(/^\| ([a-z-]+) \| (here|\[`([a-z-]+\.md)`\]\([^)]*\)) \| (.+?) \|\r?$/gm)];
  const lists = rows.map(([, name, , file, words]) => ({ name, path: file ? `07-judgment/${file}` : index, section: `Checklist: ${name}`, words: words.split(", ") }));
  for (const { path: p, section } of lists) {
    const part = fs.readFileSync(path.join(KIT, p), "utf8").replace(/\r\n/g, "\n").split(`\n## ${section}\n`)[1]?.split(/\n## /)[0] ?? "";
    const numbers = [...part.matchAll(/^(\d+)\. /gm)].map(([, n]) => Number(n));
    if (numbers.length < 10 || numbers.some((n, i) => n !== i + 1)) throw new Error(`${p} needs the section "${section}" with at least 10 points, numbered from 1 without a gap`);
  }
  const named = new Set(lists.map((l) => `${l.path} ${l.section}`));
  for (const f of fs.readdirSync(path.join(KIT, "07-judgment")).filter((name) => name.endsWith(".md")))
    for (const [, section] of fs.readFileSync(path.join(KIT, "07-judgment", f), "utf8").matchAll(/^## (Checklist: .+?)\r?$/gm))
      if (!named.has(`07-judgment/${f} ${section}`)) throw new Error(`07-judgment/${f} has "${section}", which the table in ${index} does not name`);
  return lists;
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

  // "Judgment", "pack" and "agent" stand in dozens of titles, so they tell no guide from another and would bring them all.
  const uses = new Map();
  for (const t of entries.flatMap((e) => e.triggers)) uses.set(t, (uses.get(t) ?? 0) + 1);
  for (const e of entries) e.triggers = e.triggers.filter((t) => uses.get(t) <= 8);

  // A guide the router cannot reach by its own row is invisible to agents that route by task.
  const unrouted = entries.filter((e) => e.category === "judgment" && e.slug !== "router" && !router[e.path]?.length);
  if (unrouted.length) throw new Error(`no router row read for: ${unrouted.map((e) => e.path).join(", ")}`);

  const known = new Set(entries.map((e) => e.path));
  const lost = Object.keys(ASKED_AS).filter((p) => !known.has(p));
  if (lost.length) throw new Error(`ASKED_AS names a path that is not routed: ${lost.join(", ")}`);

  entries.sort((a, b) => a.path.localeCompare(b.path));
  const routes = routesFromArchitecture();
  return {
    version: 1,
    generated_by: "scripts/build-manifest.mjs",
    decision: "SF-58",
    entry_count: entries.length,
    routes,
    checklists: checklists(),
    entries,
  };
}

/** The kit's own files, as git tracks them. The npm package has no git, so seed.mjs copies by this list and nothing else. */
const FILES = path.join(KIT, LIST);
function trackedFiles() {
  const r = spawnSync("git", ["ls-files", "-z"], { cwd: KIT, encoding: "utf8", maxBuffer: 1 << 26 });
  const files = r.status === 0 ? r.stdout.split("\0").filter(Boolean) : [];
  if (!files.includes("ARCHITECTURE.md")) return null;
  const secret = files.filter((f) => PRIVATE.test(f));
  if (secret.length) {
    console.error(`build-manifest: git tracks private files, and the kit would ship them: ${secret.join(", ")}. Remove them from git; nothing was written`);
    process.exit(1);
  }
  return [...new Set([...files, LIST])].sort();
}
const files = trackedFiles();

/** What a release ships goes on record for good, so a later update knows it from what a person changed. A version still in work ships nothing. */
function unrecorded() {
  if (!files || /unreleased|unknown/.test(kitVersion(KIT))) return [];
  const record = publishedPrints(KIT);
  return files.filter((f) => !RECORDS.includes(f) && fs.existsSync(path.join(KIT, f))).map((f) => placedPrint(f, fingerprint(path.join(KIT, f)))).filter((print) => !record.has(print));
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
  if (files && (!fs.existsSync(FILES) || files.some((f) => !fs.existsSync(path.join(KIT, f))) || fs.readFileSync(FILES, "utf8").replace(/\r\n/g, "\n") !== listText(KIT, files))) {
    console.error("check-routing-manifest: scripts/kit-files.txt does not match the files git tracks — git add your new files and removals, then run node scripts/build-manifest.mjs");
    process.exit(1);
  }
  if (unrecorded().length) {
    console.error(`check-routing-manifest: ${PUBLISHED} lacks files of this release, so a later update would take them for a person's — run node scripts/build-manifest.mjs`);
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
const added = unrecorded();
if (added.length) {
  const record = path.join(KIT, PUBLISHED);
  const [head] = fs.readFileSync(record, "utf8").split(/\r?\n/);
  fs.writeFileSync(record, `${[head, ...[...publishedPrints(KIT), ...added].sort()].join("\n")}\n`);
}
if (files) fs.writeFileSync(FILES, listText(KIT, files));
console.log(`build-manifest: wrote ${manifest.entry_count} entries → routing-manifest.json`);
