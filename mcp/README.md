# Factory MCP server (SF-57)

Zero-dependency stdio MCP server so agents load kit paths on demand instead of dumping directories.

## Run

```bash
node mcp/server.mjs
```

Point the harness at this file inside the kit repository or the product's vendored `software-factory-all-in-one/mcp/server.mjs`.

**Transport:** stdio, one JSON-RPC message per line, nothing but MCP messages on stdout; `initialize` echoes the client's protocol version when it is one of `2025-11-25`, `2025-06-18`, `2025-03-26` or `2024-11-05`, and answers `2025-11-25` otherwise. Sources: MCP specification 2025-11-25, [Transports § stdio](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) and [Lifecycle § Version negotiation](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) (checked 2026-12-16). `scripts/check-cli.mjs` drives the server exactly that way.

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
