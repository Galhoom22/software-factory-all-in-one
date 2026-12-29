#!/usr/bin/env node
/**
 * Codex SessionStart hook: inject hard rails into model context.
 * Prints JSON with additionalContext (Codex SessionStart schema).
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { stdout, stderr } = spawnSync(process.execPath, [join(root, "scripts", "check-todo.mjs")], { cwd: root, encoding: "utf8", timeout: 15_000 });

const additionalContext = [
  "{{PRODUCT}} planning repo — Codex SessionStart rails:",
  "- Scope: planning docs + project-ui prototype only. No real backend/app code outside project-ui/.",
  "- Delivery: There is no MVP delivery mode. Actor loop only (docs/DELIVERY.md, SF-02). Actor in focus: docs/DELIVERY.md § 5 Progress.",
  "- Rules: docs/AGENT_START.md then AGENTS.md. Replies in {{REPLY_LANGUAGE}}. No secrets, no real personal data, no force-push, no history rewrite.",
  "- Prototype: before UI edits read project-ui/PRODUCT.md, DESIGN.md, .cursor/rules/project-ui-design.mdc; then npm test + npm run check:ui.",
  "- Done bar: run node scripts/check-delivery.mjs, check-agents.mjs, check-scope.mjs (and project-ui checks if UI changed) before commit/push.",
  "- Prefer smallest correct change; keep every affected document current in the same stage.",
  "- Where the work stands (docs/TODO.md). Tick a step with its proof in the same commit. Never say that the product is finished before check-todo.mjs --done prints FINISHED and somebody who did not do the work has read the proofs:",
  `${stdout ?? ""}${stderr ?? ""}`.trim() || "  scripts/check-todo.mjs did not answer; read docs/TODO.md",
].join("\n");

process.stdout.write(
  JSON.stringify({
    continue: true,
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext,
    },
  }),
);

