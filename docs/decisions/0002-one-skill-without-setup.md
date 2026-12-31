# 2. One small skill that needs no setup

Date: 2026-12-31. Status: accepted for version 0.2.

## Context

Q-Stack 0.1 asks people to set up a project before they see anything. The most installed skills in the two packs we learned from are short, work at once and stand alone.

`break-it` plants bugs in a copy of the project and shows which ones the tests miss. We compared it with asking in plain words. Claude Sonnet 5.6, one run each, bugs missed out of bugs planted:

| Prompt | App with fake-database tests | App with API tests | USD per run |
|---|---|---|---|
| "Are my tests good enough?" | 5 of 5 | 4 of 6 | 0.10, 0.12 |
| "Can I trust these tests to catch real bugs? Find out…" | 10 of 11 | 8 of 15 | 0.13, 0.16 |
| `break-it`, first version, 349 words | 5 of 5 | 3 of 5 | 0.16, 0.17 |
| `break-it`, 221 words | 9 of 10 | 6 of 10 | 0.16, 0.15 |

Each run chose its own bugs, so the scores cannot be compared with each other. The verdicts can: all four agreed on both apps.

## Decision

- Ship the short version and describe it as a shortcut, because the model already knows how to do this.
- Work in a copy, not in place. The user's files cannot be left broken, and no script is needed.
- Put it first in the README. The other five skills stay as they are.

## Consequences

- The skill adds a habit and a fixed report, not an ability. If people do not use it, remove it.
- It has not been tried on a large project, where copying and repeated test runs may be slow, or on a weaker model.
