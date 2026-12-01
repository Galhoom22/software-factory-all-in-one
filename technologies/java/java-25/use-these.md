# Java 25 (LTS) — use these

Prefer on JDK **25** unless the product ADR pins another line. Each row names the release where the feature became final.

| Prefer | Final in | Why / source |
|--------|----------|--------------|
| Records for data carriers | 16 | Concise, shallowly immutable value types; copy mutable components such as lists defensively ([JEP 395](https://openjdk.org/jeps/395)) |
| Sealed interfaces and classes | 17 | Closed hierarchies the compiler can check ([JEP 409](https://openjdk.org/jeps/409)) |
| Pattern matching for `switch` and record patterns | 21 | Exhaustive, readable branching ([JDK 21](https://openjdk.org/projects/jdk/21/)) |
| Sequenced collections (`getFirst`, `getLast`, `reversed`) | 21 | One API for ordered collections (same page) |
| Virtual threads for blocking I/O at scale | 21 | Thread-per-request without huge pools (JEP 444) |
| Scoped values instead of `ThreadLocal` for immutable context | 25 | Safer, cheaper context passing (JEP 506, [JDK 25](https://openjdk.org/projects/jdk/25/)) |
| Flexible constructor bodies (validate before `super(…)`) | 25 | Fail fast on bad arguments (JEP 513) |
| Module import declarations | 25 | Shorter imports for module-based APIs (JEP 511) |
| Compact source files and instance `main` for scripts and teaching | 25 | Less ceremony for small programs (JEP 512) |
| The key derivation function API | 25 | Standard KDFs (JEP 510) |
| Parameterised SQL, input validation, serial filters | — | Oracle secure-coding guidelines 3-2, 5-1, 8-6 ([guidelines](https://www.oracle.com/java/technologies/javase/seccodeguide.html)) |
