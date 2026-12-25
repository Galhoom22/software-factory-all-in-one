# Coverage — AI agent / IDE harnesses

**What this is:** honest **% readiness** of the factory to drive **popular coding agents and AI IDEs** (US + China + cloud chat) so each harness produces factory-grade results.

**What this is not:** a second constitution. Product `AGENTS.md` remains the only full rulebook. Packs under [`software-factory-all-in-one/agents/`](../agents/README.md) teach **how to drive** each harness.

**Score meaning:** discovery pointer (if any) + harness pack depth + prompts/lessons wiring + proven CI discovery checks. Same rubric as [`README.md`](README.md).

Last audit: **2026-12-08**.

---

## How agents must use this file

1. Owner asks “what % are we on Cursor / Codex / Trae / Antigravity / ChatGPT?” → open **this file**, report mark + %, pack path, deepen vs add.
2. Owner names a new harness or pastes official docs → create/deepen `agents/<slug>/` the same session in the factory repository (an upstream pull request when the kit is vendored); bump this table; freshness + SF-14.
3. **Candor:** do not claim high % from AGENTS.md alone when the harness has no pointer/pack.

---

Kit-native progressive disclosure: optional [`mcp/server.mjs`](../mcp/server.mjs) (SF-57) + Load-on-Demand Budget in [`ARCHITECTURE.md`](../ARCHITECTURE.md) (SF-58). The agent says what a task means, and the route follows that, not only the words (SF-76).

## Scorecard by harness

### Global / US-led

| Harness | Mark | % | Pack / discovery | Biggest gap |
|---------|------|---|------------------|-------------|
| **Cursor**, now **Grok Build** (IDE + Agent + Cloud Agents) | ✅ | **94** | `agents/cursor/` + `.cursor/rules` | Cloud Agents day-loop lessons |
| **OpenAI Codex** (CLI / IDE / Desktop) | ✅ | **93** | `agents/openai-codex/` + `.codex/` | Desktop-specific edge lessons |
| **Claude Code** | ✅ | **90** | `agents/claude-code/` + `CLAUDE.md` | Skills absorb boundaries (judgment exists) |
| **ChatGPT** (web / app teaching + design) | ✅ | **78** | `agents/chatgpt/` (no native discovery file) | Project memory / custom GPT template |
| **Gemini** (CLI / Code Assist, organization accounts) | ✅ | **86** | `agents/gemini/` + `GEMINI.md` | Code Assist vs CLI split depth |
| **GitHub Copilot** | ✅ | **85** | `agents/github-copilot/` + copilot-instructions | Coding-agent PR DoD examples |
| **Devin Desktop** (formerly Windsurf) | ✅ | **84** | `agents/windsurf/` + `.windsurf/rules` | Devin Local session lessons |
| **Google Antigravity** | ⚠️ | **75** | `agents/google-antigravity/` (App/CLI/IDE/SDK drive pack) | Preview churn; no separate discovery file beyond Project + AGENTS.md |
| **OpenCode** (terminal coding agent CLI) | ⚠️ | **74** | `agents/opencode/` + optional project `opencode.json` permissions (owner-installed example, not seeded) | Live permission-probe proof on a real repo |
| **VS Code + generic agent hosts** | ⚠️ | **35** | Copilot pack partial | Host-agnostic “any VS Code agent” pack |

### China-led / China-strong

| Harness | Mark | % | Pack / discovery | Biggest gap |
|---------|------|---|------------------|-------------|
| **Trae** (ByteDance IDE) | ⚠️ | **72** | `agents/trae/` (rules + AGENTS.md import) | MCP/SOLO depth; edition edge lessons |
| **Tongyi Lingma** (Alibaba plugin) | ⚠️ | **70** | `agents/tongyi-lingma/` (`.lingma/rules` recipe) | No native AGENTS.md import — Always rule points at AGENTS.md |
| **CodeBuddy** (Tencent) | ⚠️ | **34** | `agents/codebuddy/` skeleton | Domestic vs international edition craft |
| **DeepSeek** (model/API layer) | ⚠️ | **40** | `agents/deepseek/` skeleton | Host-wiring recipes (Cursor/CLI/Trae) |
| **Qoder** (Alibaba agentic IDE) | ❌ | **8** | Atlas only | Pack when owner pastes official docs |
| **Baidu Comate / 文心快码** | ❌ | **5** | Atlas only | Pack on demand |
| **iFlow / other CN CLI agents** | ❌ | **5** | Atlas only | Pack on demand |

### Cross-cutting (all harnesses)

| Capability | Mark | % | Home |
|------------|------|---|------|
| Single rulebook | ✅ | **95** | `AGENTS.template.md`; for an implementation repository `implementation/AGENTS.template.md` |
| Multi-harness discovery pack | ✅ | **93** | `templates/agent-discovery/` |
| Always-Current freshness | ✅ | **95** | `07-judgment/playbook-freshness` + CI |
| First-session prompts | ✅ | **90** | `05-PROMPTS.md` |
| Harness lesson (no shared rule files) | ✅ | **92** | `06-LESSONS.md` |

### Rollup

| Metric | Value |
|--------|-------|
| Harnesses with packs | **13** |
| **Weighted harness readiness** (scorecard rows, equal weight) | **~60%** |
| **Studio-default strength** (Cursor + Codex + Claude Code) | **~92%** |
| **Honest message** | Discovery + rulebook are strong; Antigravity / Trae / Lingma are **drive packs** (2026-12-05) — still below Cursor/Codex depth and subject to preview churn. Do not confuse ~92% studio-default with the breadth rollup above. |

---

## Priority upgrade backlog

| Priority | Upgrade | Raises |
|----------|---------|--------|
| 1 | ChatGPT custom-GPT / project template for AGENT_START | ChatGPT % |
| 2 | CodeBuddy / DeepSeek host-wiring deepen | CN harness % |
| 3 | Qoder pack on owner URL paste | Qoder row |
| 4 | Host-wiring recipes for DeepSeek behind Cursor/CLI | DeepSeek % |

---

## Related

| Need | Home |
|------|------|
| Pack craft | [`../agents/README.md`](../agents/README.md) |
| Discovery templates | [`../templates/agent-discovery/`](../templates/agent-discovery/) |
| Agents CI inventory | [`03-agents-ci-tooling.md`](03-agents-ci-tooling.md) |
| Software industry surfaces | [`07-software-surfaces.md`](07-software-surfaces.md) |
| Freshness | [`../07-judgment/playbook-freshness.md`](../07-judgment/playbook-freshness.md) |
