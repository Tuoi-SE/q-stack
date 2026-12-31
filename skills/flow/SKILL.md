---
name: flow
description: "Take a piece of work from request to pull request: understand, split, build, prove on the real app, review, hand over. Runs on its own and stops for the user at most three times."
disable-model-invocation: true
license: "MIT. Copyright (c) 2026 Matt Pocock. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

# Flow

Restate the user's goal and the smallest change that meets it. Then pick the size, and say which one and why in one line:

| Size | When | Steps |
|---|---|---|
| **Small** | One or two files with an obvious approach | 3, 4, 6. Add 5 when it changes money, sign-in, or data that is already stored (a migration, a bulk update) |
| **Medium** | Fits in this session | 1, 3, 4, 5, 6 |
| **Large** | Needs several sessions | All |

Open a todolist with one entry per step. When the work outgrows its size, move up and do the steps you skipped. Step 4 is never skipped.

**Stop for the user three times:** at the end of step 1, at the end of step 2, and before the merge. Between them, reversible work proceeds without asking. Always pause for irreversible writes: force-push to shared branches, deploys, data deletion, customer messages.

"Don't stop", "going to bed", "run until done" → take your own recommendation at the first two stops and list each decision in the report. The merge still waits.

## 1. Understand

Call the Skill tool twice, for "grilling" and "domain-modeling". A question you could settle by running something → run it instead of asking. When that takes throwaway code, call the Skill tool with "prototype".

**Stop** until the user confirms you have reached a shared understanding.

## 2. Split

Read `../to-spec/SKILL.md` and follow it, then `../to-tickets/SKILL.md`.

**Stop** until the user approves the breakdown.

## 3 to 5. Build, prove, review

- **Small or medium** → read `../implement/SKILL.md` and follow it.
- **Something is broken** → call the Skill tool with "diagnosing-bugs" for the fix, then follow `../implement/SKILL.md` from "Prove it works".
- **Large** → read `../implement-spec/SKILL.md` and follow it.

## 6. Hand over

When something outside the diff depends on what changed, read `../blast-radius/SKILL.md` and follow it.

Call the Skill tool with "pr" for the body, push the branch and open the pull request. Without a remote, leave the branch and give the body in the report.

**Stop.** The user merges.

## Report

Lead with what changes for the user. Give each claim its evidence or a label (measured, inferred, or guess). List what you did not verify. Never hand the human a check you could run.

When the user had to correct you, a fix failed twice, or the real app broke where the tests passed, offer `/retro`. When it is the second time for the same mistake, offer `/correct` instead.
