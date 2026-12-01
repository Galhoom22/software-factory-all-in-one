# Java 25 (LTS) — stop using these

Sources: [Secure Coding Guidelines for Java SE](https://www.oracle.com/java/technologies/javase/seccodeguide.html), [JDK 21](https://openjdk.org/projects/jdk/21/), [JDK 25](https://openjdk.org/projects/jdk/25/), [JDK 26](https://openjdk.org/projects/jdk/26/).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| Hand-written value classes with getters, `equals` and `hashCode` | Records |
| `instanceof` chains and visitor hierarchies for closed types | Sealed types with pattern-matching `switch` |
| `ThreadLocal` for immutable request context | Scoped values |
| Large platform-thread pools for blocking I/O | Virtual threads |
| String-concatenated SQL | Parameterised statements (Guideline 3-2) |
| Deserialising untrusted data without a filter | Serial filters, or a data-only format (Guideline 8-6) |
| Sensitive data in exception messages or logs | Purged messages (Guidelines 2-1, 2-2) |
| Returning internal mutable collections or arrays | Copies or unmodifiable views (Guideline 6-2) |
| Preview or incubator APIs in production code | Final APIs of the pinned LTS |
| The Applet API (removed in JDK 26, JEP 504) | — |
