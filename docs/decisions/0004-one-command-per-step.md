# 4. One command per step

Date: 2026-12-31. Status: accepted for version 0.4. Changes [decision 3](0003-one-flow.md).

## Context

With `flow` the user could not see which step was running, or which part was Matt's and which was Lauren's. Proving the change on the real app is the main thing Lauren's pack adds, and it was a paragraph inside `implement` with no command of its own.

## Decision

- Seven steps, one command each: `grill`, `spec`, `tickets`, `build`, `prove`, `review`, `open-pr`.
- Each step ends with a line that shows the position and the next command. `where` works it out again from the branch, the tickets and the pull request. There is no state file: it could disagree with the repo.
- `flow` stays, and reads the same step files. It puts the steps in the task list, as Lauren's `poteto-mode` does, so the running step should be visible. Our headless trials had no task list, and there `flow` showed its position only when it stopped.
- Skills that read other files of the pack carry an `allowed-tools` line for that folder. Without it Claude Code refuses the read, because the pack lies outside the user's project. Our trial of `flow` ran into this.
- `prove` and `open-pr` are new names for text that was inside `implement` and `flow`.

| Old name | New name |
|---|---|
| `grill-with-docs` | `grill` |
| `to-spec`, `to-tickets` | `spec`, `tickets` |
| `implement` | `build`, then `prove` |
| `implement-spec` | `build-all` |
| `deep-review` | `review` |
| `setup-q-stack` | `setup` |
| `ask-q-stack` | `where` |

- `grilling`, `domain-modeling`, `codebase-design` and `pr` are hidden from the `/` menu. The steps call them.

## Consequences

- The names no longer match the two packs. [Attribution](../attribution.md) maps them.
- Someone who types the steps by hand can skip `prove`. The line shows it as not done.
