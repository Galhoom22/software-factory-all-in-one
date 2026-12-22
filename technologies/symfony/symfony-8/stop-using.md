# Symfony 8 — stop using these

Sources: [Best practices](https://symfony.com/doc/current/best_practices.html), [Setup](https://symfony.com/doc/current/setup.html), [Releases](https://symfony.com/releases).

**Rule for agents:** do not introduce the left column in new Symfony 8 apps (unless product LTS pin says otherwise).

## Versions / stack

| Stop using | Use instead |
|------------|-------------|
| PHP **&lt; 8.4** on Symfony **8.2** | PHP 8.4+ |
| Staying on **8.1** (support ends January 2027) | **8.2.*** stable, or LTS **7.4.*** |
| Pinning a **beta or dev** minor in production | The current stable minor |
| Ignoring LTS vs stable choice | Document 8.2 stable vs 7.4 LTS in product SRS |
| Replacing Laravel with Symfony silently | ADR + product decision |

## Structure / DI

| Stop using | Use instead |
|------------|-------------|
| App-level bundles for internal code | `App\` namespaces |
| Public services + `$container->get()` habit | Private services + constructor/action DI |
| Env vars for app behavior toggles | Parameters / constants as BP describes |
| Secrets in plain `.env` committed | Symfony secrets / real secret store |

## Deprecated in 8.2 ([upgrade guide](https://github.com/symfony/symfony/blob/8.2/UPGRADE-8.2.md))

| Stop using | Use instead |
|------------|-------------|
| Extending `ServicesResetter` | Implement `ServicesResetterInterface` |
| Autowiring `Symfony\Component\EventDispatcher\EventDispatcherInterface` | `Symfony\Contracts\EventDispatcher\EventDispatcherInterface` |
| Signed URLs with no expiry (`UriSigner::sign()`) | Pass an expiry, or set `framework.uri_signer.expiration` |
| Changing a session value in place without `set()` | Call `set()` after the change |
| Setting `migrate_from` **on** a hasher whose own algorithm is `plaintext`, `pbkdf2` or a message digest: its list is never used | Make the new hasher `auto` and list the old one in **its** `migrate_from`, old digests included. Keep that entry until every old hash is upgraded; without it those users cannot sign in ([passwords](https://symfony.com/doc/current/security/passwords.html)) |
| The `framework.ide` option and hinclude fragments | `SYMFONY_IDE`; ESI or inline fragments |

## Controllers / forms / security

| Stop using | Use instead |
|------------|-------------|
| Fat controllers with business logic | Services + thin controllers |
| Validation only on form fields | Constraints on the underlying object |
| Many firewalls without two real user systems | Single firewall |
| Hand-rolled asset bundler when AssetMapper fits | AssetMapper (or document Encore/UX choice) |

## Frontend (Symfony BP default)

| Stop using | Use instead |
|------------|-------------|
| Assuming Webpack Encore is mandatory on new 8.x apps | AssetMapper first per BP; Encore only if chosen |

---
