# 3. One flow, and only the skills it needs

Date: 2026-12-31. Status: accepted for version 0.3. Narrows [decision 2](0002-combine-the-two-packs.md). Names and steps changed in [decision 4](0004-one-command-per-step.md).

## Context

Decision 2 put 75 skills side by side. Nothing said which to use when. Both packs also had their own flow, and the skill that drives the real app was not used by any step that builds, fixes or reviews.

## Decision

- Add `flow`. Steps 1 and 2 are Matt's. Step 4 is Lauren's. The others use both.
- Pick the steps by size. "Skip the plan for one or two files" is Lauren's rule. "Spec and tickets only for several sessions" is Matt's. The size table is ours, and so is "always review money, stored data and sign-in".
- `implement`, `implement-spec`, `diagnosing-bugs` and `deep-review` now use the project's `verify-*` skill.
- Keep 32 skills. The rest are at commit [9e4e9ec](https://github.com/Tuoi-SE/q-stack/tree/9e4e9ec/skills).

Where the authors disagree:

| Question | Matt | Lauren | Chosen |
|---|---|---|---|
| Who decides | The user, and the agent waits | The agent, and the user corrects later | Matt, at three points. Between them, Lauren |
| Who writes the code | The agent in the session | Always another agent | Matt. On one sample bug both were right, for 0.13 and 0.33 USD |
| How many models | One | Several vendors | One |

## Consequences

- Without `poteto-mode` and `arena`, the Cursor adapter is no longer needed. Its few remaining names were replaced in the text.
- Without `triage`, tickets no longer get triage labels.
- Unproven: whether the flow makes an agent more often right.
