# TypeScript 7.1 — common mistakes

## Config

- Forgetting explicit `rootDir` / `types` after adopting TS 6+/7 defaults — empty ambient types or wrong emit layout.
- Copying a bundler `tsconfig` into a Node library (or the reverse) — wrong `moduleResolution`.
- Upgrading to TS 7 while eslint/Volar still import the old API — install the documented side-by-side 6.x package instead of disabling lint.
- Assuming 7.1's new API ends the need for TS 6: check the peer range of each tool (typescript-eslint 8.77 still stops below 6.1).
- Running `tsc --runExternalCode` on code you do not trust: content mappers (7.1) are programs that the compiler runs, so treat them like any build plugin.

## Types

- Using `any` to “finish the ticket” and letting it spread through props and DTOs.
- Overusing `enum` where a string-literal union + narrowing is clearer.
- Casting with `as` instead of narrowing; especially after `JSON.parse`.
- "Does not satisfy the constraint" after moving to 7.1: inside a distributive conditional type the parameter is now one member of the union, not the whole union. Drop a constraint you do not need, or check the second type too; do not cast.
- Confusing `interface` merging with accidental global pollution.

## Modules

- Forgetting `import type` under `verbatimModuleSyntax` (runtime import of types-only symbols).
- Still using `asserts` on imports instead of `with`.
- Path aliases without updating `paths` after removing `baseUrl`.

## Agent habits

- Trusting chat memory for “latest TypeScript” instead of typescriptlang.org / Context7 this session.
- Silently bumping the product’s `typescript` major without ADR.
- Opening only this pack and inventing React/Next APIs — open those packs too.
- Treating TS 7 as “new language syntax” — it is primarily a **native toolchain**; language defaults come from the 6.0 line.
