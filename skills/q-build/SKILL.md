---
name: q-build
description: Write or change code in small slices, each proven by a test that was seen to fail. Use when implementing a feature, a planned change or a refactor in a project that has a .qstack folder.
---

# q-build

If `.qstack/checks.json` is missing, ask the user to run `q-init` first.

## 1. Pick the path

Say which one you chose and the fact that decided it. The user can overrule. Move to a heavier path when you learn something new; never to a lighter one without saying so.

| Path | When | Steps |
|---|---|---|
| Fast | One place, clear request, an existing check covers it | build, qcheck |
| Standard | Several modules, or no check covers it | `q-plan` if a decision is open, build, qcheck, `q-review` |
| High risk | Sign-in, permissions, money, stored data, public API, concurrency, secrets | `q-plan` with approval, build, qcheck, `q-review` |

## 2. One slice at a time

1. Read the code you will touch and everything that calls it. Follow its existing patterns.
2. Write one test for one requirement. Run it and watch it fail for the reason you expect.
3. Write the least code that makes it pass.
4. Run the related checks: `node .qstack/qcheck.mjs api`. Then take the next slice.

**What the test must do**

- Observe behaviour the way a caller does. For an API that means an HTTP request to the running app with the real test database, then a second request to see the effect.
- Take expected values from the requirement, never from the code under test.
- Mock only what you do not own and cannot run, such as a payment provider. Copy the mock's answers from its documentation or a recorded response, and name every mock in the report.

**Refactoring:** no behaviour changes. First make sure a test covers the current behaviour, adding one if needed. Do not mix it with a feature.

Stay inside the request. Mention other problems you find; do not fix them.

## 3. Prove the tests

After the last edit to any test, break the behaviour each new test protects:

```bash
node .qstack/qcheck.mjs prove api --swap src/orders.ts "stock < quantity" "false"
```

The script restores the file. Read the failure it prints: it must be about the behaviour, not a crash or a missing import. The script asks for at least one proof; you owe one for each new test. If the check still passes on broken code, the test is wrong. Fix the test.

## 4. Finish

Run `node .qstack/qcheck.mjs` with no arguments. Only its `VERIFIED` line lets you say the work is done.

If it fails, find the cause and try again, at most twice. Then stop and report `NOT VERIFIED` with the reason. Never delete, skip or loosen a test or a check to get a pass. If one is truly wrong, show why and ask.

Report in the user's language, briefly:

- What changed for the people using it.
- Each requirement with the test that proves it, or `NOT VERIFIED`.
- Every warning from qcheck, every mock, and everything a person still has to check.

Commit only if the user asked.
