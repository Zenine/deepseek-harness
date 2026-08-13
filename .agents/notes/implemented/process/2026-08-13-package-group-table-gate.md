# Agent Note: The package-group table is gated

Status: implemented

English | [中文](2026-08-13-package-group-table-gate.zh.md)

## Problem

`packages/README.md` holds the hierarchy table, and its closing line requires a new group to add a row. Nothing checked it. Two groups reached the repository without one, and one of them shipped with no group README at all, so the package/ctx-key map every group README owes did not exist for it.

The existing documentation gates could not catch this. `verify-package-paths` reports a reference to a path that no longer exists; an omission cites nothing, so there is no reference to resolve. `verify-md-links` has the same limit. Absence is invisible to every check the repository had.

## Decision

`verify-package-groups` compares the table's rows against the `packages/*/` directories and fails on drift in either direction: a directory with no row, or a row naming no directory. It runs in `doc-sync` beside the other documentation gates.

`scripts/package-groups.ts` holds the comparison as pure functions so `scripts/package-groups.spec.ts` can exercise both drift directions directly; `scripts/verify-package-groups.ts` is the command that reads the file and the directory listing.

Only the English table is parsed. The pairing gate already requires the Chinese counterpart to match its table row count and every link target, so a row present in one language and absent in the other fails there.

## Testing

`scripts/package-groups.spec.ts` covers each drift direction, the accepting case, and the repository's own table. It also pins the two ways a row can fail to count: prose that links a group README without being a table row, and a row whose link target names a different group than its label.

## Alternatives considered

**Parse both language tables.** Rejected: it duplicates what `verify-translation-pairing` structurally enforces, and it would report the same omission twice.

**Extend `verify-package-paths`.** Rejected: that gate answers "does this cited path still exist", scoped deliberately to drift rather than typos or unbuilt output. Absence is the opposite question and belongs to its own check with its own message.

**Generate the table.** Rejected: the role and release-expectation columns are editorial judgment, not derivable from the tree. A generator would either drop them or invent them.

## Consequences

A new group now fails `doc-sync` until it has a row, which is where the requirement was already written down. The check is deliberately shallow: it verifies that a group is listed, not that its stated role or release expectation is accurate, and it does not read group READMEs for their package/ctx-key maps. Those remain review's responsibility.
