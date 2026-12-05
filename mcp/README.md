# Factory MCP server (SF-57)

Zero-dependency stdio MCP server so agents load kit paths on demand instead of dumping directories.

## Run

```bash
node mcp/server.mjs
```

Point the harness at this file inside the kit repository or the product's vendored `software-factory-all-in-one/mcp/server.mjs`.

## Tools

| Tool | Purpose |
|------|---------|
| `factory_route_task` | Paths for the current step from `routing-manifest.json` + ARCHITECTURE routes |
| `factory_get_guide` | One allowlisted guide/pack/method file |
| `factory_check_gate` | Done / gate checklist for stages `00`–`09` |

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

Adjust the path to the kit root you have open. Harness-specific notes: [`agents/cursor/README.md`](../agents/cursor/README.md), [`agents/claude-code/README.md`](../agents/claude-code/README.md), [`agents/openai-codex/README.md`](../agents/openai-codex/README.md).

`ARCHITECTURE.md` remains the text router when MCP is off.
