---
name: flow
description: "Run all the steps for me: grill, spec, tickets, build, prove, review, open-pr. Skips the ones the work is too small for, and stops for the user at most three times."
disable-model-invocation: true
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/skills/**)
license: "MIT. Copyright (c) 2026 Matt Pocock. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

# Flow

Restate the user's goal and the smallest change that meets it. Then pick the size, and say which one and why in one line:

| Size | When | Steps |
|---|---|---|
| **Small** | One or two files with an obvious approach | build → prove → open-pr. Add review when it changes money, sign-in, or data that is already stored (a migration, a bulk update) |
| **Medium** | Fits in this session | grill → build → prove → review → open-pr |
| **Large** | Needs several sessions | grill → spec → tickets → build-all → open-pr |

Copy the steps into the todolist tool first, one item each, named after the step. Keep it current, so the user sees which step is running. With no such tool, print the line below before the first tool call of every step. For each step, read `../<step>/SKILL.md` and follow it, then go on yourself.

Whenever you stop, end with where you are. `✓` is finished, `▶` is running, `–` is skipped for this size:

> **Q-Stack** ✓ grill · – spec · – tickets · ▶ build · prove · review · open-pr

When the work outgrows its size, move up and do the steps you skipped. Never skip prove.

**Stop for the user three times:** when grill reaches a shared understanding, when tickets has a breakdown to approve, and before the merge. Between them, reversible work proceeds without asking. Always pause for irreversible writes: force-push to shared branches, deploys, data deletion, customer messages.

"Don't stop", "going to bed", "run until done" → take your own recommendation at the first two stops and list each decision in the report. The merge still waits.

After review, fix the findings worth fixing, commit, and prove them again.
