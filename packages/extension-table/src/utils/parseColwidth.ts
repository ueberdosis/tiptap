// The limits browsers clamp `colSpan`, `span` and `rowSpan` to, so a huge value cannot hang parsing
const MAX_COLSPAN = 1000
const MAX_ROWSPAN = 65534

const ROW_GROUPS = new Set(['THEAD', 'TBODY', 'TFOOT'])

interface WidthCache {
  tables: WeakSet<Element>
  cells: WeakMap<Element, number[] | null>
}

let cache: WidthCache | null = null

/**
 * Returns the cache for the current parse. A table is parsed synchronously, so the cache is
 * dropped in the next microtask and a later parse sees changes to the table.
 */
function getCache(): WidthCache {
  if (!cache) {
    cache = { tables: new WeakSet(), cells: new WeakMap() }
    queueMicrotask(() => {
      cache = null
    })
  }

  return cache
}

/**
 * Reads a span attribute the way prosemirror-tables does, with 1 for a missing or invalid value.
 */
function readSpan(element: Element, name: 'colspan' | 'rowspan' | 'span', max: number): number {
  const span = parseInt(element.getAttribute(name) ?? '', 10)

  return span > 0 ? Math.min(span, max) : 1
}

/**
 * Reads a width attribute in pixels, with 0 for a missing or invalid value.
 */
function readWidth(element: Element): number {
  const width = parseInt(element.getAttribute('width') ?? '', 10)

  return width > 0 ? width : 0
}

/**
 * Reads one width per grid column from the table's own `<colgroup>`s, not from nested tables.
 * A `<colgroup>` without `<col>` children stands for `span` columns of its own width.
 */
function readColumnWidths(table: Element): number[] {
  return Array.from(table.children)
    .filter(child => child.tagName === 'COLGROUP')
    .flatMap(colgroup => {
      const cols = Array.from(colgroup.children).filter(col => col.tagName === 'COL')
      const spans = cols.length > 0 ? cols : [colgroup]

      return spans.flatMap(span =>
        Array.from({ length: readSpan(span, 'span', MAX_COLSPAN) }, () => readWidth(span)),
      )
    })
}

/**
 * Reads the table's own rows in DOM order, the order ProseMirror parses them in.
 */
function readRows(table: Element): Element[] {
  return Array.from(table.children).flatMap(child => {
    if (child.tagName === 'TR') {
      return [child]
    }

    if (ROW_GROUPS.has(child.tagName)) {
      return Array.from(child.children).filter(row => row.tagName === 'TR')
    }

    return []
  })
}

/**
 * Finds the grid columns of every cell in a table and caches their widths. A cell starts at the
 * first column that neither an earlier cell in its row nor a rowspan from an earlier row covers.
 * Reads each row once, so parsing a table stays linear in its cells.
 *
 * @param table - The table element
 * @param cells - The cache to fill
 */
function mapCellWidths(table: Element, cells: WidthCache['cells']): void {
  const columnWidths = readColumnWidths(table)
  // The last row each grid column is covered by, from rowspans of earlier rows
  const coveredUntil: number[] = []

  readRows(table).forEach((row, rowIndex) => {
    let column = 0

    Array.from(row.children).forEach(cell => {
      if (cell.tagName !== 'TD' && cell.tagName !== 'TH') {
        return
      }

      while ((coveredUntil[column] ?? -1) >= rowIndex) {
        column += 1
      }

      const colspan = readSpan(cell, 'colspan', MAX_COLSPAN)
      const lastRow = rowIndex + readSpan(cell, 'rowspan', MAX_ROWSPAN) - 1
      const widths = Array.from(
        { length: colspan },
        (_, offset) => columnWidths[column + offset] ?? 0,
      )

      cells.set(cell, widths.some(width => width > 0) ? widths : null)

      for (let offset = 0; offset < colspan; offset += 1) {
        coveredUntil[column + offset] = lastRow
      }

      column += colspan
    })
  })
}

/**
 * reads the widths of the `<col>` elements matching a cell's columns from the table's `<colgroup>`
 *
 * @param element - The table cell/header DOM element
 * @returns - One width in pixels per column the cell spans, 0 where a column has none, or null
 * if none of them has one
 */
function parseColgroupWidth(element: HTMLElement): number[] | null {
  const table = element.closest('table')

  if (!table) {
    return null
  }

  const { tables, cells } = getCache()

  if (!tables.has(table)) {
    tables.add(table)
    mapCellWidths(table, cells)
  }

  return cells.get(element) ?? null
}

/**
 * Parse the column width/s of a table cell/header from an HTML element.
 * it prefers the `colwidth` attribute and if not-provided falls back to the `width` attribute
 * of the matching `<col>` elements in the table's `<colgroup>`.
 *
 * @param element - The table cell/header DOM element
 * @returns - An array of column widths in pixels or null
 */
export function parseColwidth(element: HTMLElement): number[] | null {
  const colwidth = element.getAttribute('colwidth')

  if (colwidth) {
    return colwidth.split(',').map(width => parseInt(width, 10))
  }

  return parseColgroupWidth(element)
}
