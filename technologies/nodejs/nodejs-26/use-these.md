# Node.js 26 — use these

Prefer on Node.js **26.x** unless the product pins an older LTS line.

| Prefer | Why / source |
|--------|--------------|
| `Temporal` for dates and times | Enabled by default in 26; a robust alternative to `Date` ([26.0.0 release notes](https://nodejs.org/en/blog/release/v26.0.0)) |
| `Map.prototype.getOrInsert()` / `getOrInsertComputed()`, `Iterator.concat()` | New in V8 14.6 (same page) |
| `module.registerHooks()` | `module.register()` is runtime-deprecated (DEP0205) ([Deprecations](https://nodejs.org/api/deprecations.html)) |
| `readableType` with `Duplex.toWeb()` | Passing `type` is runtime-deprecated (DEP0201) (same page) |
| `KeyObject` (not `CryptoKey`) with `node:crypto` APIs | Passing a `CryptoKey` is runtime-deprecated and will throw (DEP0203) (same page) |
| An explicit `authTagLength` for short GCM tags | Short tags without it are end-of-life (DEP0182) (same page) |
| `node example.ts` for erasable TypeScript, with `tsc --noEmit` in CI | Type stripping needs no flags; Node.js does not type-check ([Running TypeScript natively](https://nodejs.org/en/learn/typescript/run-natively)) |
| `node:test` | Built-in test runner with mocking ([Test runner](https://nodejs.org/api/test.html)) |
| `--env-file` for local configuration | No dependency for `.env` loading ([Command-line options](https://nodejs.org/api/cli.html)) |
| `npm ci`, lockfiles, `--ignore-scripts` (then `npm rebuild <package>@<version>` for reviewed native builds), `npm audit` in CI | Supply-chain defence ([Security best practices](https://nodejs.org/en/learn/getting-started/security-best-practices)) |
| `crypto.timingSafeEqual` for secret comparison | Constant-time comparison of equal-length inputs; it throws on different lengths and does not make the surrounding code timing-safe ([crypto](https://nodejs.org/api/crypto.html)) |
