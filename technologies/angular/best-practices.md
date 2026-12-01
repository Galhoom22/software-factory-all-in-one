# Angular — best practices (modern baseline)

Defaults for agents writing **Angular** under this pack, with the [`typescript/`](../typescript/README.md) pack. Version notes live in [`angular-22/`](angular-22/README.md).

## 1. Style and structure ([Style guide](https://angular.dev/style-guide))

- When in doubt, prefer consistency with the existing code.
- Separate words in file names with hyphens; name a file's test with `.spec` at the end; match file names to the TypeScript identifier inside; give a component's TypeScript, template and styles the same file name.
- Put application code under `src`, bootstrap in `main.ts`, group closely related files together, organise by **feature area**, and keep one concept per file.
- Prefer the **`inject()` function** over constructor-parameter injection.
- Keep components and directives focused on presentation and keep complex logic out of templates; mark template-only members `protected` and unchanging ones `readonly`; prefer `class` and `style` bindings over `ngClass` and `ngStyle`; name event handlers for what they do, not for the triggering event; keep lifecycle methods simple and implement the lifecycle-hook interfaces.

## 2. Reactivity ([Signals](https://angular.dev/guide/signals), [Zoneless](https://angular.dev/guide/zoneless))

- Hold state in **signals**; derive values with `computed()`, which is lazily evaluated and memoised, so expensive derivations such as filtering arrays are safe there.
- **Zoneless change detection is the default from v21**; check that `provideZoneChangeDetection` does not override it. Before removing `zone.js` from an existing app, migrate code that waits on `NgZone.onStable`, `onMicrotaskEmpty` or `onUnstable`, which stop emitting without zones, and code that tests `NgZone.isStable`, which is then always `true` ([Zoneless](https://angular.dev/guide/zoneless)).
- Build forms with **Signal Forms** for type-safe fields and automatic two-way binding ([Signal Forms](https://angular.dev/guide/forms/signals/overview)).

## 3. Templates ([Control flow](https://angular.dev/guide/templates/control-flow))

- Use the built-in `@if`, `@else` and `@for` blocks; always give `@for` a `track` expression (for example `track item.id`) so Angular performs the minimum DOM operations.

## 4. Security ([Security](https://angular.dev/best-practices/security))

- Angular sanitises and escapes untrusted values bound into the DOM; **never build templates by concatenating user input**, and avoid the unsafe DOM APIs reached through `document` or `ElementRef`.
- Use the `bypassSecurityTrust…` functions only for values already sanitised by trusted code — they disable Angular's sanitisation.
- Configure a **Content Security Policy** and enable **Trusted Types** enforcement.
- Use `HttpClient`'s built-in protection against cross-site request forgery and cross-site script inclusion. It needs the server: the server must set the XSRF cookie and verify the header on every eligible request, and prefix JSON responses for XSSI ([Security](https://angular.dev/best-practices/security)).
- Keep Angular libraries up to date: updates fix security defects.

## 5. Accessibility ([Accessibility](https://angular.dev/best-practices/a11y))

- Bind ARIA attributes directly (`[aria-label]`), use native elements first, and test with assistive technology.
