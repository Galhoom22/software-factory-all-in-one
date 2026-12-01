# Java — technology pack

**Pinned slice for new work in this pack:** **Java 25 LTS** (GA 2025-09-16; the next LTS is Java 29 — [Oracle Java SE support roadmap](https://www.oracle.com/java/technologies/java-se-support-roadmap.html), [OpenJDK JDK 25](https://openjdk.org/projects/jdk/25/)). JDK **27** (GA 2026-09-15) is the newest feature release and is non-LTS ([OpenJDK JDK project](https://openjdk.org/projects/jdk/)). Docs checked **2026-12-01**.  
**Official home:** [OpenJDK](https://openjdk.org/) · [JDK 25](https://openjdk.org/projects/jdk/25/) · [JDK 26](https://openjdk.org/projects/jdk/26/) · [JDK 27](https://openjdk.org/projects/jdk/27/) · [Secure Coding Guidelines for Java SE](https://www.oracle.com/java/technologies/javase/seccodeguide.html)

**Context7:** not connected in the session that created this pack; resolve "Java" on first use and record the ID upstream.

## When to open this pack

- Writing or reviewing **Java** code: back-end services (with [`spring-boot/`](../spring-boot/README.md)), libraries, Android code bases still in Java (check `minSdk` and desugaring first: newer APIs such as `SequencedCollection` need API level 35 — [SequencedCollection](https://developer.android.com/reference/java/util/SequencedCollection)).
- Choosing a Java line: LTS for products, a newer feature release only with an ADR and an upgrade plan.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated OpenJDK and Oracle URLs (dated) |
| [`best-practices.md`](best-practices.md) | Modern Java defaults and the secure-coding fundamentals |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Java form |
| [`java-25/`](java-25/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Oracle's roadmap marks 25 as LTS and 26, 27 and 28 as non-LTS; non-LTS releases are superseded by the next feature release, so a product on them must upgrade every six months ([support roadmap](https://www.oracle.com/java/technologies/java-se-support-roadmap.html)).
- Features marked **preview** or **incubator** in a JEP are not final and need an ADR; preview features need `--enable-preview`, and incubator modules need `--add-modules` (for example `jdk.incubator.vector`) at compile and run time ([jdk.incubator.vector](https://docs.oracle.com/en/java/javase/25/docs/api/jdk.incubator.vector/module-summary.html)).
- Framework packs (for example [`spring-boot/`](../spring-boot/README.md)) state their supported Java range; satisfy both.

## Related

- Framework: [`spring-boot/`](../spring-boot/README.md)
- Kotlin on the JVM: [`kotlin/`](../kotlin/README.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
