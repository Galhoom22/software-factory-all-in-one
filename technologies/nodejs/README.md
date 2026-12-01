# Node.js — technology pack

**Pinned slice for new work in this pack:** **Node.js 26 LTS** ("Lithium"; current **v26.14.0**, 2026-11-30 — [release index](https://nodejs.org/dist/index.json), [release status](https://nodejs.org/en/about/previous-releases)). Production applications should use only Active LTS or Maintenance LTS releases, and LTS typically means 30 months of critical fixes. Docs checked **2026-12-01**.  
**Official home:** [Node.js documentation](https://nodejs.org/api/) · [Security best practices](https://nodejs.org/en/learn/getting-started/security-best-practices) · [Don't block the event loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop) · [Permission model](https://nodejs.org/api/permissions.html) · [Deprecations](https://nodejs.org/api/deprecations.html)

**Context7:** not connected in the session that created this pack; resolve "Node.js" on first use and record the ID upstream.

## When to open this pack

- Writing or reviewing **server-side JavaScript or TypeScript on Node.js**: APIs, workers, CLIs, build tools — with [`javascript/`](../javascript/README.md) or [`typescript/`](../typescript/README.md).
- Choosing a Node.js line for production, and hardening a Node.js service.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated nodejs.org URLs (dated) |
| [`best-practices.md`](best-practices.md) | Runtime, security, performance and testing defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Node.js form |
| [`nodejs-26/`](nodejs-26/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **The release cycle changes from Node.js 27:** releases become annual, and every major moves to LTS after its six-month Current phase (plus six months of Alpha). Up to Node.js 26, odd-numbered releases ended after six months and even-numbered ones became LTS ([release status](https://nodejs.org/en/about/previous-releases)).
- Pin the Node.js line in the product's SRS and CI (`engines`, `.nvmrc` or the container image).
- Framework packs ([`nextjs/`](../nextjs/README.md) and others) say which Node.js lines they support; satisfy both.

## Related

- Language: [`javascript/`](../javascript/README.md), [`typescript/`](../typescript/README.md)
- Packages over reinvention (npm): [`07-judgment/packages.md`](../../07-judgment/packages.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
