/**
 * Hold the `packages/README.md` hierarchy table to the directories that exist.
 * Every `packages/<group>/` must have a row, and every row must name a real
 * group, so a new group cannot ship without the package/ctx-key map its README
 * owes.
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  findGroupTableDrift,
  groupDirectories,
  GROUP_TABLE_PATH,
  listedGroups,
} from './package-groups.ts'

const root = resolve(import.meta.dirname, '..')
const readme = readFileSync(resolve(root, GROUP_TABLE_PATH), 'utf8')
const { unlisted, stale } = findGroupTableDrift(readme, groupDirectories())

if (unlisted.length > 0 || stale.length > 0) {
  console.error(`verify-package-groups failed: ${GROUP_TABLE_PATH} does not match packages/\n`)
  for (const group of unlisted) {
    console.error(`  packages/${group}/ has no row — add it with its role and release expectation`)
  }
  for (const group of stale) {
    console.error(`  row \`${group}/\` names no directory — the group moved or was renamed`)
  }
  console.error('\nGroup READMEs own the package/ctx-key map; see packages/README.md.')
  process.exit(1)
}

console.log(`verify-package-groups: ${String(listedGroups(readme).size)} groups listed and present.`)
