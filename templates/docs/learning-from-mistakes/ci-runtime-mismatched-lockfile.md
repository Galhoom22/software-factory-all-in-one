# CI language version did not match the lockfile

**Date:** YYYY-MM-DD · **Area:** GitHub Actions / Composer

## Symptom

Local tests passed; CI failed installing dependencies or running the suite with obscure Symfony/platform errors.

## Root cause

The Actions workflow pinned an older PHP (or Node) from memory or an outdated SRS line, while `composer.lock` / engine fields already required a newer runtime.

## Resolution

Set CI to the runtime the lockfile actually needs; re-verify after every major lock bump; keep SRS §2 and the workflow in the same commit when the pin moves.

## Lesson

CI runtime follows the lockfile, not training data. Format gates (Pint/prettier) are the same class of failure — run them locally before opening the day PR.

## Prevention

The CI workflow reads the runtime from the project (`composer.json` `require.php`, `package.json` `engines` or `.nvmrc`) instead of a literal typed from memory, and the SRS pin moves in the same commit. When `.nvmrc` exists, the job also compares the running `node --version` with that file and fails on a mismatch: `engine-strict=true` only rejects an install that a package's `engines` range forbids, so a project pinned in `.nvmrc` alone still installs and runs on the wrong runtime. Kit lesson: `software-factory-all-in-one/06-LESSONS.md` ("CI language version follows the lockfile").

## Automated verification

The CI job runs the platform check before the suite (`composer check-platform-reqs`, or `npm ci` with `engine-strict=true`), so a runtime the lockfile does not accept fails the install step with a clear message instead of an obscure test error. Where `.nvmrc` exists, one step compares `node --version` with that file first; prove it fails by setting `.nvmrc` to another major version, then restore it.
