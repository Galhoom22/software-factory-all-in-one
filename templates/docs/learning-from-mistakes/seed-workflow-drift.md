# A green seed smoke test missed failing product checks

**Date:** 2026-12-18 · **Area:** Planning CI

## Symptom

A seed passed its smoke test with a failing hub command or a requirement missing its owner. Either defect failed the product workflow.

## Root cause

The smoke test ran only a subset of the workflow. Activation and update each repeated just one command.

## Resolution

Run the same local checks on fresh, activated, converted and refreshed products.

## Lesson

Test the generated repository in the states its users actually reach.

## Prevention

Pair changes to the generated workflow with a negative case for the affected check. Kit lesson: `software-factory-all-in-one/06-LESSONS.md` ("Exercise the generated workflow").

## Automated verification

`node software-factory-all-in-one/scripts/check-seed.mjs` runs both hub commands and checks requirement owners. In a disposable kit, make the hub command exit 77 or remove the owner from the sample functional requirement. Each change must turn the smoke test red.
