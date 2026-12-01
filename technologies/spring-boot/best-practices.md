# Spring Boot — best practices (modern baseline)

Defaults for agents writing **Spring Boot** services under this pack, with the [`java/`](../java/README.md) pack. Version notes live in [`spring-boot-4.2/`](spring-boot-4.2/README.md).

## 1. Structure ([Structuring your code](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html))

- Never use the default package; put the main application class in a root package above the rest of the code.
- To enforce structure by domain, use Spring Modulith.

## 2. Configuration ([Externalized configuration](https://docs.spring.io/spring-boot/reference/features/external-config.html))

- Externalise configuration through properties, YAML, environment variables and command-line arguments, which Spring Boot reads in a documented order; bind them to typed `@ConfigurationProperties` classes.
- Keep secrets out of packaged property files; inject them from the environment or a secret store.

## 3. Actuator ([Actuator endpoints](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html))

- By default only the `health` endpoint is exposed over HTTP and JMX. Before widening `management.endpoints.web.exposure.include`, make sure the endpoints hold no sensitive data, or put them behind a firewall or Spring Security.
- When the application is public, secure the endpoints.
- Values from `/env`, `/configprops` and `/quartz` are fully sanitised (`******`) by default; leave `show-values` at `never` in production.

## 4. Security ([Spring Security](https://docs.spring.io/spring-boot/reference/web/spring-security.html))

- With Spring Security on the classpath, web applications are secured by default with a single generated user. That generated password is for development only: define the real security configuration before production.

## 5. Threads ([Task execution and scheduling](https://docs.spring.io/spring-boot/reference/features/task-execution-and-scheduling.html))

- On Java 21+, `spring.threads.virtual.enabled=true` switches the auto-configured task executor and scheduler to virtual threads. A non-web app whose remaining threads are virtual can exit after start-up, so set `spring.main.keep-alive=true` when it must keep running ([SpringApplication](https://docs.spring.io/spring-boot/reference/features/spring-application.html)).

## 6. Testing ([Testing](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html))

- Use auto-configured test slices to load only the configuration a test needs, and Testcontainers for real databases and brokers in integration tests.
