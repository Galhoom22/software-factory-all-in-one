#!/usr/bin/env node
// Deprecated alias retained for existing CI. Removing a referenced script requires a MAJOR release (SF-16).
// Use scripts/check-structure.mjs instead (same checks plus judgment-index and README-facts checks).
console.warn("check-playbook-freshness.mjs is deprecated — run scripts/check-structure.mjs");
await import("./check-structure.mjs");
