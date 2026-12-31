# 1. Five skills and a script, not a pipeline

Date: 2026-12-30. Status: replaced by [decision 2](0002-combine-the-two-packs.md).

## Context

The failure to stop first is "tests pass, the app is still broken" on Node.js APIs. The first brief proposed thirteen skills. A usable tool comes first, research later.

A published experiment found no detectable benefit from a stop hook that only asks for a passing test run. In every false completion in that arm, the agent's own tests had passed ([overclaim](https://github.com/h-a-forster/overclaim), small sample).

## Decision

- Merge the thirteen candidates into five skills. Verification is a script, because a skill that verifies is the same model marking its own work.
- The script asks for more than a pass: a new or changed test must be seen to fail on broken code, and it warns when no check uses a real database.
- The hook never runs project commands. It compares the recorded result with the current code, so it stays fast and cannot start a deployment by accident.
- The hook gives up after two reminders and tells the user. A guard that can trap the agent would be switched off.
- `q-init` is started only by the user. The other four can also be chosen by the model.

## Consequences

- The mechanism is a guard against mistakes, not against cheating.
- One proof is enough for all tests changed in a session. Asking for one per test would need a parser for each test runner.
- The benefit is unmeasured. The first 20 real tasks decide what is added or removed.
