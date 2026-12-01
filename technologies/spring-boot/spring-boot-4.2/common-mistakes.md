# Spring Boot 4.2 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Exposing every Actuator endpoint | Environment, configuration and heap data reach attackers | Expose only what you need and secure it ([Actuator](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)) |
| Turning on `show-values` to debug and leaving it | Secrets shown unmasked in `/env` and `/configprops` | Keep it at `never` (same page) |
| Shipping with the generated Spring Security user | Anyone who sees the log can sign in | Define the production security configuration ([Spring Security](https://docs.spring.io/spring-boot/reference/web/spring-security.html)) |
| Full application context in every test | Slow, brittle tests | Test slices; Testcontainers for integration ([Testing](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)) |
| Running on a Java version outside Boot's range | Start-up failures or unsupported behaviour | Java 17–27 ([System requirements](https://docs.spring.io/spring-boot/system-requirements.html)) |
