---
name: prove
description: "Step 5 of 7. Prove the change on the real app, because tests can pass while the app is broken."
disable-model-invocation: true
license: "MIT. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

Verify every output by checking the real thing directly: run the feature, read the actual value, inspect the diff. Proxies (file mtimes, self-reports, cached output, "it compiles") do not count. When a check fails, suspect the observation method before the system.

Script the check when you can. A deterministic script that reruns the comparison beats a one-time look. Keep its output where the human can see it, and commit it only when the trail must be auditable later.

Tests alone are not sufficient verification. Read the project's verification skill (`.claude/skills/verify-*/SKILL.md`), launch the app, drive the changed behaviour the way a user does, and capture the action and the resulting state. With none, drive the app directly and offer `/q-stack:create-verification-skill` once in your report. "Inconclusive" or wrong-surface is not a pass. Flag it.

When two fixes that share one premise have failed the same check, suspect the premise, not the fixes. Write the premise down and test it before the next fix. If that fix fails too, stop and report what you tried.

Commit any fix. With a local issue tracker, tick the acceptance criteria you proved in the ticket, and set its status to `done` when all are ticked. On GitHub or GitLab the pull request closes it.

**Reply:** what you proved, each with the command and its output, and what stays unproven.

## Where you are

End your reply with these two lines. Mark a finished step `✓`, the next one `▶`, and a skipped one `–`. Name the ticket when there is one, such as `build 2/5`.

> **Q-Stack** ✓ grill · ✓ spec · ✓ tickets · ✓ build · ✓ prove · ▶ review · open-pr
> **Next:** `/q-stack:review`

With tickets left, review waits until the last one: mark `▶ build 2/5` and name `/q-stack:build <next ticket>`. For one or two files with an obvious approach, skip review and name `/q-stack:open-pr`, unless the change touches money, sign-in, or data that is already stored (a migration, a bulk update).
