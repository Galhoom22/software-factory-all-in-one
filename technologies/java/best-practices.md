# Java — best practices (modern baseline)

Defaults for agents writing **Java** under this pack. Feature status comes from the OpenJDK release pages; security rules come from Oracle's [Secure Coding Guidelines for Java SE](https://www.oracle.com/java/technologies/javase/seccodeguide.html) (version 11.1, November 2026). Version notes live in [`java-25/`](java-25/README.md).

## 1. Release line

- Build products on the **LTS** line (Java 25 today) unless an ADR accepts upgrading every six months ([support roadmap](https://www.oracle.com/java/technologies/java-se-support-roadmap.html)).
- Use only **final** features in production code; preview features need `--enable-preview`, incubator modules need `--add-modules`, and both can change.

## 2. Modern language (final features)

- Model data with **records** and closed hierarchies with **sealed** types, then handle them with **pattern matching for `switch`** and **record patterns** (final since JDK 21 — [JDK 21](https://openjdk.org/projects/jdk/21/)).
- Use **sequenced collections** (`getFirst()`, `getLast()`, `reversed()`) for ordered collections (JDK 21).
- Use **virtual threads** for high-concurrency blocking I/O instead of large platform-thread pools (JDK 21, JEP 444).
- Use **scoped values** instead of `ThreadLocal` for immutable data shared down a call tree, **flexible constructor bodies** to validate arguments before calling `super(…)`, and **module import declarations** where they simplify imports (final in JDK 25 — [JDK 25](https://openjdk.org/projects/jdk/25/)).

## 3. Secure coding ([Oracle guidelines](https://www.oracle.com/java/technologies/javase/seccodeguide.html))

- **Fundamentals:** prefer designs that obviously have no flaws, establish trust boundaries, restrict privileges, encapsulate, and secure third-party code (Guidelines 0-0 to 0-8).
- **Denial of service:** beware operations that use disproportionate resources (1-1).
- **Confidential information:** purge sensitive information from exceptions and do not log highly sensitive data (2-1, 2-2).
- **Injection:** avoid dynamic SQL — use parameterised statements — and take care generating XML and HTML (3-2, 3-3).
- **Input:** validate inputs, including output from untrusted objects (5-1, 5-2).
- **Mutability:** prefer immutable value types and return copies of mutable values (6-1, 6-2).
- **Serialization:** avoid serialization for security-sensitive classes, treat deserialization like object construction, and **filter untrusted serial data** (8-1, 8-3, 8-6).

## 4. Tooling

- Pin the JDK in the build (toolchains) and CI; run tests and static analysis on every change.
