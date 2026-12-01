# Node.js 26 — stop using these

Sources: [26.0.0 release notes](https://nodejs.org/en/blog/release/v26.0.0), [Deprecations](https://nodejs.org/api/deprecations.html), [Security best practices](https://nodejs.org/en/learn/getting-started/security-best-practices).

**Rule for agents:** do not introduce the left column in new code.

## Removed in 26

| Stop using | Use instead |
|------------|-------------|
| `http.ServerResponse.prototype.writeHeader()` | `ServerResponse.prototype.writeHead()` |
| The legacy `_stream_wrap`, `_stream_readable`, `_stream_writable`, `_stream_duplex`, `_stream_transform`, `_stream_passthrough` modules | `node:stream` |
| `--experimental-transform-types` | Erasable TypeScript syntax with type stripping, or a build step |
| Short GCM authentication tags without `authTagLength` (DEP0182, end-of-life) | An explicit `authTagLength` |

## Runtime-deprecated in 26

| Stop using | Use instead |
|------------|-------------|
| `module.register()` (DEP0205) | `module.registerHooks()` |
| `options.type` on `Duplex.toWeb()` (DEP0201) | `readableType` |
| A `CryptoKey` passed to `node:crypto` APIs (DEP0203) | A `KeyObject` |
| `KeyObject.from()` with a non-extractable `CryptoKey` (DEP0204) | Nothing: it will throw in a future version — redesign the key flow before upgrading |

## Unsafe habits

| Stop using | Use instead |
|------------|-------------|
| Experimental features in production | Stable APIs |
| `npm install` in CI | `npm ci` |
| Version ranges for production dependencies | Exact, locked versions |
| `===` to compare secrets | `crypto.timingSafeEqual` |
| Merging untrusted JSON into shared objects | `Object.create(null)` lookups and explicit field copying |
| Synchronous file and crypto calls in request handlers | Asynchronous APIs, or work offloaded from the event loop |
