# Node.js — best practices (modern baseline)

Defaults for agents writing **Node.js** services under this pack. Version notes live in [`nodejs-26/`](nodejs-26/README.md).

## 1. Runtime choice

- Run production on an **Active LTS or Maintenance LTS** line, never a Current release; from Node.js 27 every major becomes LTS, so choose by release status, not by odd or even number ([release status](https://nodejs.org/en/about/previous-releases), [release schedule](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule)).
- Do not use **experimental features in production**: they can change in breaking ways and are not securely stable ([Security best practices](https://nodejs.org/en/learn/getting-started/security-best-practices)).

## 2. The event loop ([Don't block the event loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop))

- Node.js runs JavaScript on one event loop and expensive tasks such as file I/O on a small worker pool; block neither, or every client waits.
- Avoid synchronous APIs in servers; offload heavy computation to workers, or partition it into small steps.
- Beware vulnerable regular expressions (ReDoS) and very large `JSON.parse` / `JSON.stringify` calls, which block the loop.

## 3. Security ([Security best practices](https://nodejs.org/en/learn/getting-started/security-best-practices))

- **HTTP denial of service:** put a reverse proxy in front, configure server timeouts, and limit open sockets per host and in total.
- **Malicious third-party modules:** install with `npm ci` so the lockfile is enforced, use lockfiles that pin every direct and transitive dependency, pin exact immutable versions, disable install scripts (`--ignore-scripts`) and run the ones a native package needs only after reviewing them, for example with `npm rebuild <package>@<version>`; it runs the scripts of every installed copy matching that name and version and of their bundled dependencies, so review all of those first ([npm rebuild](https://docs.npmjs.com/cli/v11/commands/npm-rebuild/), [npm scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts/)), and automate vulnerability checks such as `npm audit` in CI.
- **Prototype pollution:** create lookup objects with `Object.create(null)` and never merge untrusted JSON into shared objects; freeze prototypes where it helps.
- **Timing attacks:** compare secrets with `crypto.timingSafeEqual`.
- **Leaking files when publishing:** review `npm publish --dry-run` and keep ignore files or a `files` allow-list.
- The **permission model** (`--permission`, stable) restricts what the process can access, but it **does not protect against malicious code**, which can bypass it ([Permission model](https://nodejs.org/api/permissions.html)).

## 4. Modules and TypeScript

- Write ECMAScript modules (`import` / `export`) for new code ([ECMAScript modules](https://nodejs.org/api/esm.html)).
- From v22.18.0, Node.js runs `.ts` files that use only erasable syntax with no flags (type stripping); it does **not** type-check, so run `tsc --noEmit` in CI ([Running TypeScript natively](https://nodejs.org/en/learn/typescript/run-natively)). Node ignores `tsconfig.json`, so path aliases that pass `tsc` can still fail at run time ([TypeScript](https://nodejs.org/api/typescript.html)).

## 5. Testing and configuration

- The built-in test runner `node:test` provides `describe` / `it`, mocking and reporters without extra dependencies ([Test runner](https://nodejs.org/api/test.html)).
- Load development settings with `--env-file` instead of a dependency, and keep real secrets out of files in the repository ([Command-line options](https://nodejs.org/api/cli.html)).
