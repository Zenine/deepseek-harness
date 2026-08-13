# Agent Note: lefthook's own install script is denied

Status: implemented

English | [中文](2026-08-13-deny-lefthook-self-install.zh.md)

## Problem

`scripts/install-lefthook.mjs` is this repository's hook installer, and it refuses to touch a `core.hooksPath` it does not own: an inherited system, global, or local value stops the install unless `DSH_LEFTHOOK_ALLOW_HOOKS_PATH_OVERRIDE=1` names it explicitly. That guard protected nothing, because the `lefthook` package ships its own `postinstall` running `lefthook install -f` in `INIT_CWD`, and `pnpm-workspace.yaml` allow-listed it. pnpm runs a dependency's install script before the workspace root's, so every `pnpm install` rewrote the resolved hooks directory before the guard could decline it.

A contributor whose machine sets `core.hooksPath` globally therefore lost their own hooks to this repository's dependency. `lefthook install -f` renames the occupant to `<hook>.old` and writes its shim in place, across every repository that shares the directory. The overwrite is silent from the guard's perspective: the guard still reports its refusal and exits non-zero, so the install fails *and* the hooks are already replaced.

`lefthook`'s script cannot be disabled by environment: it returns early only when `CI` is truthy, so no local setting suppresses it.

## Decision

`allowBuilds` denies `lefthook`. Its binary stays usable because the package resolves the platform executable in `get-exe.js` when it is called, not during installation, so `scripts/install-lefthook.mjs` still finds `node_modules/.bin/lefthook` and installs the same three hooks into the worktree-local directory it owns.

The repository keeps exactly one hook installer, and it is the guarded one.

## Testing

`scripts/install-lefthook.spec.ts` covers the guard. The denial itself is covered by the install running with a global `core.hooksPath` present: the workspace hooks directory is rebuilt and the global directory is left untouched.

## Alternatives considered

**Order the guard first.** Rejected: script order is pnpm's, not ours. A dependency's `postinstall` precedes the workspace root's, so no guard placed in this repository can run first.

**Suppress lefthook's script with an environment variable.** Rejected: `postinstall.js` honors only `CI`, which contributors must not set locally, and which would suppress unrelated behavior.

**Fix it upstream in lefthook.** Not exclusive with this change and worth doing, but a dependency release cannot protect contributors today, and denying an install script we do not need is correct regardless of what upstream decides.

## Consequences

The guard now means what it says: no `pnpm install` in this repository can modify a hooks directory the contributor owns. The cost is a dependency whose documented self-installation is deliberately inert here, which is a maintenance fact to keep in mind when upgrading `lefthook` — a future version that moves binary resolution into its install script would need this entry revisited.
