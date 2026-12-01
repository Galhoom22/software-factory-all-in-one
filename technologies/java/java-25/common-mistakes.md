# Java 25 (LTS) — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Shipping on a non-LTS line without an upgrade plan | It is superseded within six months | Use the LTS, or record a six-monthly upgrade plan in an ADR ([support roadmap](https://www.oracle.com/java/technologies/java-se-support-roadmap.html)) |
| Using a preview feature in production | `--enable-preview` builds that break on the next release | Final features only ([JDK 25](https://openjdk.org/projects/jdk/25/)) |
| Dynamic SQL built from input | SQL injection | Parameterised statements ([Guideline 3-2](https://www.oracle.com/java/technologies/javase/seccodeguide.html)) |
| Deserialising data from clients | Remote code execution through gadget chains | Avoid it; otherwise filter untrusted serial data (Guidelines 8-1, 8-6) |
| Unbounded work driven by input (huge collections, regular expressions, decompression) | Denial of service | Bound sizes and time (Guideline 1-1) |
| Logging tokens, passwords or personal data | Leaks through log stores | Do not log highly sensitive information (Guideline 2-2) |
| Exposing internal mutable state through getters | Callers change invariants | Defensive copies (Guideline 6-2) |
| A non-exhaustive `switch` over a type that should be sealed | A new case compiles silently | Sealed types with pattern matching, one case per leaf subtype that needs its own handling and no `default`, so a new subtype is a compile error; over a sealed interface or abstract sealed class add no covering ancestor case; a concrete sealed class also needs a case for its own instances, and prefer an abstract sealed root when every new subtype must be flagged; a `non-sealed` subtype stays open, so keep branches sealed or final where new descendants must be caught ([JLS § 8.1.1.2](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html), [JLS § 14.11.1.1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-14.html), [Pattern matching for switch](https://docs.oracle.com/en/java/javase/25/language/pattern-matching-switch.html)) |
