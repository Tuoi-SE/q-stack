# Licensing and attribution

Not legal advice. Licence texts were read on 2026-12-30.

## Licences

| Source | Licence | Notes |
|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/LICENSE) | MIT, © 2026 Matt Pocock | Covers the repository |
| [pstack](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/LICENSE) | MIT, © 2026 Lauren Tan | Own licence file inside `pstack/` |
| [cursor/plugins](https://github.com/cursor/plugins/tree/af458a9b16b38f5777f6961c27cd628910380dfa), rest of the repo | README says MIT | No licence file at the root. Check the individual plugin before taking anything outside `pstack/` |
| [humanlayer/humanlayer](https://github.com/humanlayer/humanlayer/blob/main/LICENSE) | Apache-2.0, has a `NOTICE` file | Source of the visual section in Matt's `pr` skill, copied "almost word for word" by its own credits file |

## What this requires

- **MIT:** copies or substantial portions must carry the copyright line and the permission notice.
- **Apache-2.0:** redistribution also needs the licence text, notices of changed files, and the relevant parts of `NOTICE`.
- **Ideas and methods** are generally not covered by copyright. Q-Stack credits them anyway.

## Rules for Q-Stack

1. Write every skill from scratch. Do not paste and edit upstream text.
2. If copying is ever justified, keep the notice in a `THIRD_PARTY_NOTICES` file and name the source file and commit in the same change.
3. Do not take text from Matt's `pr` skill. It would bring in Apache-2.0 obligations through an intermediate MIT file.
4. Do not suggest that either author endorses Q-Stack.
5. When a Q-Stack skill uses an idea from the table below, keep its row current.

## Ideas used

All skill text and code in Q-Stack was written for Q-Stack. These ideas came from the two sources.

| Idea | Source | Used in |
|---|---|---|
| Facts are looked up, decisions are asked; independent questions go together with a recommendation | Matt, `grilling` | q-plan |
| Work in slices from request to database | Matt, `to-tickets`, `tdd` | q-plan, q-build |
| Add the new form, move users over, then remove the old form | Matt, `to-tickets` | q-plan |
| Compare two different designs, judged by what callers must know | Lauren Tan, `architect` | q-plan |
| Expected values from an independent source; mocks copied from real answers | Matt, `tdd` | q-build, q-review |
| Cover current behaviour before refactoring | Lauren Tan, refactoring playbook | q-build |
| Break the code to prove the check notices | Matt, `setup-ts-deep-modules`, `diagnosing-bugs` | qcheck `prove`, break-it |
| No theory before a command that shows the bug; several falsifiable causes; tagged logs | Matt, `diagnosing-bugs` | q-debug |
| Fix where the value first goes wrong; question the assumption shared by failed fixes | Lauren Tan, `principle-fix-root-causes`, `principle-attack-the-premise` | q-debug |
| Review requirements separately, in a fresh context | Matt, `code-review` | q-review |
| A finding needs a run that shows it | Lauren Tan, `interrogate` | q-review |
| A project-local check that is run before it is handed over | Lauren Tan, `create-verification-skill` | q-init |

Matt's repository credits earlier work by John Ousterhout, Michael Feathers, Martin Fowler, Eric Evans and the authors of *The Pragmatic Programmer* for several of these ideas.

## Q-Stack's own licence

MIT, compatible with both sources. The name is not unique: [hani-q/qstack](https://github.com/hani-q/qstack), an unrelated set of agent skills, was found on 2026-12-31.
