---
name: q-init
description: Set up Q-Stack in a project. Finds the commands that check it, makes sure one test calls the running API with a real database, and installs the qcheck script.
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_SKILL_DIR}/qcheck.mjs" install)
---

# q-init

The result is a `.qstack/` folder whose checks have all been run once, including at least one that would notice a broken app.

## 1. Look, do not ask

Stop if this is not a Git repository. Find the package manager, scripts, CI jobs, how the app starts, which database it uses, and how tests get a database. Run each candidate command (types, lint, tests, build) once. Keep the ones that pass. List the ones that fail and why; do not fix them now.

## 2. Find or write the real test

A real test starts the app, sends an HTTP request, and uses the same database engine as production. If a mock, an in-memory stand-in or a different engine replaces the database, it is not real.

If none exists, write one:

- Pick the endpoint whose failure would hurt most. Ask the user only if the code does not show it.
- Send a write. Then read it back with a second request. A handler that answers 200 without saving must fail this test.
- Start the app the way production does, on a free port, with the project's own migrations. Use the project's test runner. Add no dependency without asking.
- Clean up what the test created.

**Database safety.** Tests write and delete. Use a database made for tests: a container, a temporary one, or one with `test` in its name on this machine. Never run against an address from `.env`, a shared server or production. If no safe database is available, stop and ask for one.

**If the real test fails because the app is already broken,** that is the most useful thing this setup can find. Keep the test, change no application code, finish step 3, and skip step 4. Report the bug first and ask whether to fix it with `q-debug`.

## 3. Install

```bash
node "${CLAUDE_SKILL_DIR}/qcheck.mjs" install
```

Write `.qstack/checks.json`, fastest check first:

```json
{
  "checks": [
    { "id": "types", "run": "npm run typecheck" },
    { "id": "unit", "run": "npm test" },
    { "id": "api", "run": "npm run test:api", "real": true, "timeout": 300 },
    { "id": "email", "manual": "Open the test inbox and read the welcome email" }
  ]
}
```

- `real` is only for a check that meets step 2.
- `manual` is for something only a person can judge. It never counts as passed.
- Leave out anything that changes files, deploys or calls a paid service.

## 4. Prove it

Break one line that matters, such as the one that saves the record:

```bash
node .qstack/qcheck.mjs prove api --swap src/orders.ts "await db.insert(order)" "await Promise.resolve()"
```

The script restores the file by itself. If the check still passes on broken code, the test is useless: fix it and prove it again. Then run `node .qstack/qcheck.mjs`.

## 5. Report

Say which checks were kept, which were left out and why, what the real test covers, and which important endpoints it does not cover. Suggest running the same script in CI. Do not commit.
