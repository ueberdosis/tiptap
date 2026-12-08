import type { TableMap } from '@tiptap/pm/tables'

/**
 * Whether a table has no clean grid, such as a row with missing cells, until the editor repairs
 * it. Column widths that do not match the cells do not break the grid.
 */
export function hasBrokenGrid(map: TableMap): boolean {
  return !!map.problems?.some(problem => problem.type !== 'colwidth mismatch')
}
