---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
license: "MIT. Copyright (c) 2026 Matt Pocock. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

If you are on the default branch, create a branch first.

If the change crosses a function boundary, call the Skill tool with "codebase-design" first and sketch the shape.

Before you change behaviour, call the Skill tool with "tdd".

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

## Prove it works

Verify every output by checking the real thing directly: run the feature, read the actual value, inspect the diff. Proxies (file mtimes, self-reports, cached output, "it compiles") do not count. When a check fails, suspect the observation method before the system.

Script the check when you can. A deterministic script that reruns the comparison beats a one-time look. Keep its output where the human can see it, and commit it only when the trail must be auditable later.

Tests alone are not sufficient verification. Read the project's verification skill (`.claude/skills/verify-*/SKILL.md`), launch the app, drive the changed behaviour the way a user does, and capture the action and the resulting state. With none, drive the app directly and offer `/create-verification-skill` once in your report. "Inconclusive" or wrong-surface is not a pass. Flag it.

When two fixes that share one premise have failed the same check, suspect the premise, not the fixes. Write the premise down and test it before the next fix. If that fix fails too, stop and report what you tried.

## Commit and review

Once done, commit your work to the current branch.

Then call the Skill tool with "deep-review" to review all commits made in this session. Skip it only when the change is one or two files with an obvious approach and changes no money, sign-in, or data that is already stored (a migration, a bulk update), and say that you skipped it. Commit any fixes on top, and prove them again.
