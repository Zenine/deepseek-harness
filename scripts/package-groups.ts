/**
 * Compare the `packages/README.md` hierarchy table with the group directories
 * that exist. Only the English table is read: the pairing gate already requires
 * the Chinese counterpart to carry the same rows and link targets.
 */

import { globSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

/** The hierarchy table's home, relative to the repository root. */
export const GROUP_TABLE_PATH = 'packages/README.md'

/** A hierarchy row: the leading `[`<group>/`](<group>/README.md)` cell. */
const GROUP_ROW = /^\|\s*\[`([a-z0-9-]+)\/`\]\(\1\/README\.md\)/gm

/**
 * Read the group names the table claims.
 * @param readme - `packages/README.md` contents.
 * @returns every group directory name with a row.
 */
export function listedGroups(readme: string): Set<string> {
  const groups = new Set<string>()
  for (const [, group] of readme.matchAll(GROUP_ROW)) {
    if (group !== undefined) groups.add(group)
  }
  return groups
}

/** Directory names of every `packages/<group>/`. */
export function groupDirectories(): string[] {
  return globSync('packages/*', { cwd: root, withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
}

/**
 * Compare the table against the directories on disk.
 * @param readme - `packages/README.md` contents.
 * @param groups - group directory names under `packages/`.
 * @returns groups missing a row, and rows naming no directory, both sorted.
 */
export function findGroupTableDrift(
  readme: string,
  groups: Iterable<string>,
): { unlisted: string[]; stale: string[] } {
  const listed = listedGroups(readme)
  const actual = new Set(groups)
  return {
    unlisted: [...actual].filter(group => !listed.has(group)).sort(),
    stale: [...listed].filter(group => !actual.has(group)).sort(),
  }
}
