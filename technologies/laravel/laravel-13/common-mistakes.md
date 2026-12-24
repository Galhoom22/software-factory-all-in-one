# Laravel 13 — common mistakes

## Upgrade / config

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Composer still on `^12` while coding “13 style” | Attributes / AI SDK / CSRF rename missing | `laravel/framework: ^13`, Pest 4 / PHPUnit 12 per [upgrade](https://laravel.com/docs/13.x/upgrade) |
| Forgetting `PreventRequestForgery` in `withoutMiddleware` tests | Tests exclude wrong class; CSRF surprises | Update test middleware lists |
| Flipping session serialization to `json` without warning | All sessions invalidated | Plan re-auth or keep `php` temporarily |
| Caching Eloquent models without allow-list | Deserialization blocked / security footgun | Arrays or explicit `serializable_classes` |
| Custom cache driver missing `touch` | Contract break | Implement `touch($key, $seconds)` |

## HTTP / auth

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Validating in the controller “just this once” | Drift + untested rules | Form Request |
| Returning Eloquent models as JSON for FE contract | Extra attrs, N+1, shape drift | API Resource / contract DTO |
| Sanctum SPA tested as API token only | Login “doesn’t stick” | Stateful SPA test helpers |
| Policy returns 403 that confirms existence | IDOR oracle | Product rule: foreign → 404 JSON |
| No published `config/cors.php` for a cookie SPA | Framework default sends `Access-Control-Allow-Origin: *` with credentials off; the browser blocks Sanctum cookies | `php artisan config:publish cors`: name the SPA origin(s) from env, `supports_credentials: true`; test a preflight from that origin |
| Download name unreadable in the SPA | `Content-Disposition` is not a CORS-safelisted response header | `'exposed_headers' => ['Content-Disposition']` |
| `Event::listen(Registered::class, SendEmailVerificationNotification::class)` in a provider | The framework already wires it (11+), so every user gets two verification emails | Delete the line; check `php artisan event:list`; assert the notification `assertSentToTimes(…, 1)` |
| A locale folder without `auth.php` / `passwords.php` (and any other framework file the app's errors use) | `__('auth.failed')` silently falls back to English for that locale | Add every framework translation file per shipped locale; test one auth error per locale |
| Returning `__($status)` from `Password::reset()` as is | `passwords.user` tells a stranger the email has no account | Map `Password::InvalidUser` to the invalid-token message |
| Matching an email address as typed on PostgreSQL | Text compares by exact letters, and so does a unique index ([PostgreSQL](https://www.postgresql.org/docs/current/citext.html)): a capital letter blocks sign-in and reset, and allows a second account | Lowercase on save and before every lookup, social sign-in included; lowercase the stored addresses in a migration that stops when two accounts collide, so a person decides; test with another letter case |
| The `signed` middleware on a link people open from an email | An expired link ends in a bare 403 page ([docs](https://laravel.com/docs/13.x/urls#responding-to-invalid-signed-routes)) | Render `InvalidSignatureException` as a page that offers a new link, or check the signature in the controller |

## Mail

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Trusting `{{ }}` in Markdown mail and notifications | It escapes HTML, not Markdown: a link or image that a user typed works in the email ([docs](https://laravel.com/docs/13.x/mail#writing-markdown-messages)) | `Markdown::withSecuredEncoding()` in `AppServiceProvider::boot` stops links and images, but typed bold, lists and headings still work. In the message template, print the text inside an HTML element, `<p>{{ $line }}</p>`, with its line breaks removed: Markdown leaves an HTML block alone up to the next blank line ([CommonMark](https://spec.commonmark.org/0.31.2/#html-blocks)). Test with a link, bold and a leading `#` typed into a name or title |
| Keeping the framework's own sign-up and reset emails | Neither is queued ([code](https://github.com/laravel/framework/blob/13.x/src/Illuminate/Auth/Notifications/ResetPassword.php)). With the mail service down, sign-up fails, and a reset fails only for an address that has an account, which reveals it | Send your own queued versions, with `ShouldBeEncrypted` on the one that carries the token. Test both with a mail server that cannot be reached and, if the queue is a service of its own, with that one down too |
| Looking the account up before a reset request reaches the queue | The framework makes a token and sends the email only for a known address ([code](https://github.com/laravel/framework/blob/13.x/src/Illuminate/Auth/Passwords/PasswordBroker.php)). When the queue is a service of its own and is down or slow, only a known address gets the error or the late answer | Queue the request itself, for every address, and let the job call the broker: everybody then gets the same answer, or the same error, in the same time, as [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) asks (checked 2026-12-22). Never use `sync` for it, the last fallback in the [failover example](https://laravel.com/docs/13.x/queues#queue-failover): that runs the job inside the request. The job needs the attempts of the next row too, and an alert when the last one fails and it lands in [`failed_jobs`](https://laravel.com/docs/13.x/queues#dealing-with-failed-jobs). No pause between attempts may be shorter than the broker's `throttle`, or the next attempt sends nothing ([code](https://github.com/laravel/framework/blob/13.x/src/Illuminate/Auth/Passwords/DatabaseTokenRepository.php)). Rate limits come first and treat every address alike (SECURITY RC-01, AU-03), and a late request is checked like a late email (below). Test with that service down and with it slow, and compare the answer and its time for a known and an unknown address |
| One queue for links and long jobs | A link that somebody waits for stands behind a two-minute job, and attempts within the same second all meet the same outage | An `urgent` queue for those emails, `$backoff = [60, 600]`, and a worker started with `--queue=urgent,default --tries=3` ([priorities](https://laravel.com/docs/13.x/queues#queue-priorities), [attempts](https://laravel.com/docs/13.x/queues#max-job-attempts-and-timeout)). Without `--tries`, or `$tries` on the email, there is one attempt and the pauses never apply. A worker without `--queue` serves only the connection's default queue, so keep the names in code and check the command in a test. The order counts only when a worker takes its next job ([code](https://github.com/laravel/framework/blob/13.x/src/Illuminate/Queue/Worker.php)): a link still waits for the job that is running. Where that is too long, give `urgent` a [worker of its own](https://laravel.com/docs/13.x/queues#running-multiple-queue-workers) |
| Trusting a queued email to be still true | While it waits, its link is replaced, its date moves, its reader opts out or its record is deleted | `shouldSend()` ([docs](https://laravel.com/docs/13.x/notifications#determining-if-a-queued-notification-should-be-sent)) compares the fact the email was made for, stored in the email: "is some reminder due" also says yes to a newer one. `DeleteWhenMissingModels` ([docs](https://laravel.com/docs/13.x/queues#ignoring-missing-models)) for the deleted record. Test with the real worker, `queue:work --stop-when-empty --sleep=0` |
| A signed `GET` that confirms an address for whoever opens it | The framework's own route also asks for `auth` ([docs](https://laravel.com/docs/13.x/verification#the-email-verification-handler)). Without it, a mail filter that opens the link confirms the address | Link to a page whose button sends the same signed query as a `POST`. The signature covers host, path and query, not the method ([code](https://github.com/laravel/framework/blob/13.x/src/Illuminate/Routing/UrlGenerator.php)) |

## Queues / data

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| `dispatch()` inside the same DB transaction as `create()` | Job runs before commit; missing model | Dispatch after commit |
| Ignoring missing-model behavior on notifications | Unexpected fails vs deletes | `#[DeleteWhenMissingModels]` / property |
| New data in a queued class, released while jobs wait | A stored job has no value for it and restoring skips it ([code](https://github.com/laravel/framework/blob/13.x/src/Illuminate/Queue/SerializesModels.php)), so reading the typed property is an error | Let the old worker empty the queue before the release, or give the property a default that the code handles |
| Leaving `password_reset_tokens` out of account deletion | The table is keyed by the address, so no foreign key clears it, and expired rows stay until `auth:clear-resets` runs ([docs](https://laravel.com/docs/13.x/passwords#deleting-expired-tokens)) | `Password::deleteToken($user)` in the deletion and the command in the scheduler; then search every table for the address in a test |
| N+1 on index endpoints | Slow staging; fine on laptop with 3 rows | Eager load; assert query count when hot |

## AI / search

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Calling AI providers from the frontend | Secrets + PII leakage | Backend AI SDK + queue |
| Treating embedding model swaps as free | Incomparable vectors | Stamp model id; re-embed |
| Skipping fictional golden set after prompt/model change | Silent quality regression | Product AI.md / day pipeline rule |

## Agent / CI

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Memorizing “Laravel latest” | Wrong major docs | Open [docs/13.x](https://laravel.com/docs/13.x) / Context7 13.x this session |
| Using PHP 8.6-only APIs in an app that still runs on PHP 8.3–8.5 | Fatal error on that server | Raise `php` in `composer.json` and on every server first; Laravel 13 supports 8.3–8.6 |
| Skipping Pint / feature tests locally | Red CI | Local = CI commands |
