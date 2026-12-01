# Java 25 (LTS) — version slice

**Release:** JDK **25**, GA 2025-09-16, LTS — [JDK 25](https://openjdk.org/projects/jdk/25/) · [support roadmap](https://www.oracle.com/java/technologies/java-se-support-roadmap.html)  
**Final in 25:** scoped values (JEP 506), module import declarations (511), compact source files and instance main methods (512), flexible constructor bodies (513), the key derivation function API (510), compact object headers as a product option (519), and ahead-of-time command-line ergonomics and method profiling (514, 515).  
**Newer non-LTS lines:** JDK 26 (2026-03-17) and JDK 27 (2026-09-15; G1 the default collector in all environments, compact object headers by default, post-quantum hybrid key exchange) — [JDK 26](https://openjdk.org/projects/jdk/26/), [JDK 27](https://openjdk.org/projects/jdk/27/)  
**Checked:** 2026-12-01

**Also note:** features marked Preview or Incubator in these lists (structured concurrency, lazy constants, the Vector API, primitive types in patterns) are not final. When Java 29 LTS ships, add a new slice.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Java 25 |
| [`stop-using.md`](stop-using.md) | Legacy or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Java: open this slice **and** re-read the JDK release page for the product's pinned line.
