# Factory MCP server (SF-57)

Zero-dependency stdio MCP server so agents load kit paths on demand instead of dumping directories.

## Run

```bash
node mcp/server.mjs
```

Point the harness at this file inside the kit repository or the product's vendored `software-factory-all-in-one/mcp/server.mjs`.

**Transport:** stdio, one JSON-RPC message per line, nothing but MCP messages on stdout.

**Protocol versions:** the server speaks both eras of MCP, so old and new clients work without a setting.

| The client | What it gets |
|------------|--------------|
| Names `2026-07-28` in the `_meta` of each request | An answer to that request alone, without a handshake; `server/discover` names the version, the tools and the instructions. Another version there gets the error `-32022` with the one that works |
| Opens with `initialize` | Its own version back when that is `2025-11-25`, `2025-06-18`, `2025-03-26` or `2024-11-05`, and `2025-11-25` otherwise |

Sources: MCP specification 2026-07-28, [stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio), [Versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) and [Discovery](https://modelcontextprotocol.io/specification/2026-07-28/server/discover); for the handshake, [Lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) of 2025-11-25 (checked 2026-12-24). `scripts/check-cli.mjs` drives the server both ways.

## Tools

| Tool | Purpose |
|------|---------|
| `factory_route_task` | The caller says what the task means: `work` (`code`, `design`, `decision`, `text`, `prototype`, `new_product`, `release`, `document`, `status`) and `touches` (`access`, `money`, `people`, `none`). Words only add to that, because no word list knows that "let the night porter open any room" is a question of access; without the two, `ask_first` asks for them when the words leave it open (SF-76). The answer: paths for the current step from `routing-manifest.json` + ARCHITECTURE routes. `always` marks the documents that ARCHITECTURE § 1 says to always read, `in: product` one in the product's own repository, `section` a document of which only that heading is needed. A task with several wishes ("fix the search and deploy it") is judged wish by wish, and the answer holds the routes of all of them. `match` is `weak` when only chance words matched: then choose by meaning from the router table. It is `routine`, without paths, only for a small change of a text in a shape that the router can read to the last word ("fix a typo in the footer"; SF-70). `also_if` names the routes that the words did not bring, each with the condition that makes it necessary: the reader knows what a task means, a word list does not. `checklists` names the numbered lists of the feature (SF-86), which the agent walks to the end before it says done |
| `factory_get_guide` | One guide, pack, template or method file by its path; a folder opens its README. `section` returns one heading instead of the whole file, and an unknown one lists the headings. A long file comes in parts: each names the `from_line` of the next |
| `factory_check_gate` | The done criteria of stages `00`–`04`, `08` and `09`; `05`–`07` are references and have none |

The tools only read files of this kit, and say so (`readOnlyHint`), so a client can allow them without asking each time. `initialize` and `server/discover` return `instructions` that tell the agent where to start. Source: [MCP schema 2026-07-28](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/schema/2026-07-28/schema.ts), `DiscoverResult` and `ToolAnnotations` (checked 2026-12-24).

**A task did not find its guide?** Add the words people use to `ASKED_AS` in [`scripts/build-manifest.mjs`](../scripts/build-manifest.mjs), rebuild the index, and add the task to [`scripts/check-cli.mjs`](../scripts/check-cli.mjs) (SF-64).

## Config sketch

```json
{
  "mcpServers": {
    "software-factory": {
      "command": "node",
      "args": ["software-factory-all-in-one/mcp/server.mjs"]
    }
  }
}
```

Adjust the path to the kit root you have open. Without a vendored kit, the same server starts from npm: `"command": "npx", "args": ["-y", "software-factory-all-in-one@latest", "mcp"]`; if a client cannot start `npx`, use the `node` form. Harness-specific notes: [`agents/cursor/README.md`](../agents/cursor/README.md), [`agents/claude-code/README.md`](../agents/claude-code/README.md), [`agents/openai-codex/README.md`](../agents/openai-codex/README.md).

When MCP is off, `node software-factory-all-in-one/bin/cli.mjs route '<the task>' --work=code --touches=access,people` prints the same routes in a shell, and `ARCHITECTURE.md` remains the text router.
