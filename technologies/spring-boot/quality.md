# Spring Boot — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`spring-boot-4.2/`](spring-boot-4.2/README.md); Java craft lives in [`java/quality.md`](../java/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Spring Boot shape |
|------|-------------------|
| Names reveal intent | Packages by domain; controllers, services and repositories named for the domain |
| Functions do one thing | Thin controllers; transactional logic in services |
| Configuration is typed | `@ConfigurationProperties` classes, not scattered `@Value` strings |
| Errors are part of the design | One error-response format mapped from exceptions |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Domain packages under one root package; Spring Modulith to enforce boundaries | The default package; packages by technical layer only |
| Constructor injection, which Spring Boot recommends ([Spring beans and dependency injection](https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html)) | Field injection |
| Only the Actuator endpoints you need, secured | `exposure.include=*` on a public app |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Spring already provides dependency injection, transactions and events; do not hand-build parallel mechanisms.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — Actuator exposure reviewed, no generated security in production, typed configuration.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-check the system requirements for the pinned line this session.
