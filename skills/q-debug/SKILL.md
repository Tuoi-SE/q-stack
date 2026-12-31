---
name: q-debug
description: Find and fix the cause of a bug by reproducing it first. Use when something is broken, throws, returns wrong data, fails now and then, or got slow.
---

# q-debug

## 1. One command that shows the bug

Before forming a theory, get one command that you have run and that fails with the symptom the user described. Prefer an HTTP request to the running app with a test database, then a smaller test. Remove passwords and tokens from any output you show.

- **Now and then:** repeat it, add load or shift the timing until it fails often enough to measure.
- **Slow:** the command is a measurement. Record the number before touching anything.
- **Only in production:** ask for logs or a captured request. Never experiment on production.

If you cannot reproduce it, say what you tried and what you need. Do not guess a fix.

Then cut the case down until everything left is needed for the failure.

## 2. Find the cause

Write down three possible causes. For each, state what you would see if it were true. Test the cheapest one first, changing one thing at a time. Mark temporary logs with one unique tag so they can be found again.

Follow the wrong value back to the first place it became wrong, and fix it there. An extra null check where it crashed is a fix only if null is a legitimate value there. Look for the same mistake in other callers.

After two failed fixes, stop. Write down what both of them assumed and test that assumption directly.

## 3. Fix and prove

1. Turn the reproduction into a test at the level where the bug really happens. If no test can reach it there, say so; that is a finding of its own.
2. Watch it fail, apply the fix, watch it pass.
3. Prove that the test catches this bug by taking the fix away:

   ```bash
   node .qstack/qcheck.mjs prove api --revert src/orders.ts
   ```

   If the fix is already committed, use `--swap` with the old line.
4. Run the original command from step 1 again.
5. Remove the temporary logs. Run `node .qstack/qcheck.mjs`.

If the project has no `.qstack` folder, run its own tests instead and suggest `q-init`.

Report the cause in one or two sentences, how you know, the fix, the test, and the qcheck result. If it still fails after two attempts, report `NOT VERIFIED`.
