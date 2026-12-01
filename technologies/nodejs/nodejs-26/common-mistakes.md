# Node.js 26 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Running production on a Current release | Short support and unexpected breaking changes | Active or Maintenance LTS only, chosen by release status rather than odd or even number ([release status](https://nodejs.org/en/about/previous-releases)) |
| CPU-heavy work, synchronous I/O, huge `JSON.parse` or a vulnerable regular expression in a request path | The event loop blocks and every client waits | Offload or partition the work; review regular expressions ([event loop guide](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)) |
| No server timeouts and no reverse proxy | Slow or idle connections exhaust the server | Proxy in front; timeouts and socket limits ([Security](https://nodejs.org/en/learn/getting-started/security-best-practices)) |
| Install scripts allowed from every dependency | A compromised package runs code during install | `--ignore-scripts` and reviewed exceptions (same page) |
| Trusting the permission model to contain untrusted code | Malicious code can bypass it | Use it as defence in depth only ([Permission model](https://nodejs.org/api/permissions.html)) |
| Assuming `node file.ts` checks types | Type errors reach production | `tsc --noEmit` in CI ([Running TypeScript natively](https://nodejs.org/en/learn/typescript/run-natively)) |
| Publishing a package without checking its file list | Secrets or private files on npm | `npm publish --dry-run`, ignore files or a `files` allow-list ([Security](https://nodejs.org/en/learn/getting-started/security-best-practices)) |
| Upgrading to 26 without checking removals | Crashes from removed `_stream_*` modules or `writeHeader()` | Read the 26.0.0 deprecations and removals first ([release notes](https://nodejs.org/en/blog/release/v26.0.0)) |
