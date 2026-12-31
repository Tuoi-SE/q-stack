# 2. Combine the two packs instead of writing new skills

Date: 2026-12-31. Status: accepted for version 0.3, narrowed by [decision 3](0003-one-flow.md). Replaces decision 1.

## Context

Version 0.1 was five new skills and a check script, inspired by the two packs. In the first benchmark round it brought no benefit and cost about four times as much as plain Claude Code. The owner wants the original skills, combined, and not new ones.

Both packs are MIT, so copying is allowed as long as the notices stay.

## Decision

- Copy the skills word for word. Change only names that would otherwise point nowhere.
- Where both packs do the same job, make one skill from the text of both. Only joining lines are new.
- From Matt, take what his plugin ships. His `misc` folder is frozen and `in-progress` is unfinished.
- From Lauren, take her Claude Code version. Leave out what needs a separate tool: `make-bot-ui`, `ketchup-video`, `statechart` and the two formal verification skills. Leave out the guide; `ask-q-stack` does its job.
- `code-review` becomes `deep-review`. In Claude Code the old name can start the built-in command instead (mattpocock/skills issue 483).
- Matt's and Lauren's `teach` do different jobs. His keeps the name, hers becomes `explain`.
- Remove the five `q-*` skills, `qcheck` and the hook. They stay in the history at commit 695f2f9.

## Consequences

- Updates from the two packs must be merged by hand.
- Where the authors disagree, the merged text follows the more careful one: agree with the user on what to test, and report review findings before fixing them.
- Unproven: whether the merged set does better than either pack, or than none.
