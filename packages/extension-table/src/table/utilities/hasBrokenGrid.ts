import type { TableMap } from '@tiptap/core/pm/tables'

/**
 * Whether a table has no usable grid until the editor repairs it, such as rows that cover
 * different numbers of columns. Column widths that do not match the cells do not count.
 *
 * @param map - The map of the table.
 * @returns True when the grid is broken.
 */
export function hasBrokenGrid(map: TableMap): boolean {
  return !!map.problems?.some(problem => problem.type !== 'colwidth mismatch')
}
