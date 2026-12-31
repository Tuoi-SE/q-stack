---
name: open-pr
description: "Step 7 of 7. Look for damage elsewhere, open the pull request and report. The user merges."
disable-model-invocation: true
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/skills/**)
license: "MIT. Copyright (c) 2026 Matt Pocock. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

When something outside the diff depends on what changed, read `../blast-radius/SKILL.md` and follow it.

Call the Skill tool with "pr" for the body, push the branch and open the pull request. If one is already open, update its body. Without a remote, leave the branch and give the body in the report.

Never merge. The user merges.

## Report

Lead with what changes for the user. Give each claim its evidence or a label (measured, inferred, or guess). List what you did not verify. Never hand the human a check you could run.

When the user had to correct you, a fix failed twice, or the real app broke where the tests passed, offer `/q-stack:retro`. When it is the second time for the same mistake, offer `/q-stack:correct` instead.

## Where you are

End your reply with these two lines. Mark a skipped step `–`.

> **Q-Stack** ✓ grill · ✓ spec · ✓ tickets · ✓ build · ✓ prove · ✓ review · ✓ open-pr
> **Next:** read the pull request and merge it.
