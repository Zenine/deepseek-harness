/**
 * Prove the group-table check rejects both drift directions and accepts the
 * repository's own table, so a real omission cannot pass as a parsing miss.
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  findGroupTableDrift,
  groupDirectories,
  GROUP_TABLE_PATH,
  listedGroups,
} from './package-groups.ts'

const root = resolve(import.meta.dirname, '..')

const TABLE = [
  '| Group | Role | Release expectation |',
  '|---|---|---|',
  '| [`core/`](core/README.md) | Product API spine | Product — stable API |',
  '| [`session-query/`](session-query/README.md) | Session retrieval | Product — stable API |',
].join('\n')

describe('listedGroups', () => {
  it('reads hyphenated group names from table rows', () => {
    expect([...listedGroups(TABLE)].sort()).toEqual(['core', 'session-query'])
  })

  it('ignores prose links that are not hierarchy rows', () => {
    const prose = 'See [`core/`](core/README.md) for the spine.\n'
    expect(listedGroups(prose).size).toBe(0)
  })

  it('ignores a row whose link target names another group', () => {
    const mismatched = '| [`core/`](util/README.md) | Product API spine | Product |'
    expect(listedGroups(mismatched).size).toBe(0)
  })
})

describe('findGroupTableDrift', () => {
  it('reports a directory with no row', () => {
    expect(findGroupTableDrift(TABLE, ['core', 'session-query', 'mcp'])).toEqual({
      unlisted: ['mcp'],
      stale: [],
    })
  })

  it('reports a row naming no directory', () => {
    expect(findGroupTableDrift(TABLE, ['core'])).toEqual({
      unlisted: [],
      stale: ['session-query'],
    })
  })

  it('accepts a table that matches the directories', () => {
    expect(findGroupTableDrift(TABLE, ['session-query', 'core'])).toEqual({
      unlisted: [],
      stale: [],
    })
  })
})

describe('the repository table', () => {
  it('lists every group directory and no others', () => {
    const readme = readFileSync(resolve(root, GROUP_TABLE_PATH), 'utf8')
    expect(findGroupTableDrift(readme, groupDirectories())).toEqual({ unlisted: [], stale: [] })
  })
})
