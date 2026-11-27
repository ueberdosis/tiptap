// The layers of a cell's borders and the chain that reads them, kept together so the chain
// cannot miss a layer.
import type { BordersChange } from '../utils/borders.js'

/**
 * The CSS custom properties of a table's own borders, as Word's `w:tblBorders`. The
 * extension writes them inline on the `<table>` from its `borders` attribute. Each holds a
 * border shorthand such as `1px solid #000`. The outer sides go to the cells on that edge
 * of the table, `insideH` and `insideV` to the sides between cells.
 */
export const TABLE_BORDER_PROPERTIES = {
  top: '--tt-table-border-top',
  bottom: '--tt-table-border-bottom',
  start: '--tt-table-border-start',
  end: '--tt-table-border-end',
  insideH: '--tt-table-border-inside-h',
  insideV: '--tt-table-border-inside-v',
} as const

/**
 * The CSS custom properties of a cell's own borders, as Word's `w:tcBorders`. The extension
 * writes them inline on the cell from its `borders` attribute, as border shorthands.
 */
export const CELL_BORDER_PROPERTIES = {
  top: '--tt-table-cell-border-top',
  bottom: '--tt-table-cell-border-bottom',
  start: '--tt-table-cell-border-start',
  end: '--tt-table-cell-border-end',
} as const

/**
 * The CSS custom properties a styling system, such as a named table style, sets on the
 * cells, per side, already resolved for the cell's place in the table. The extension never
 * writes them. They lose to the table's and the cell's own borders.
 */
export const CELL_BORDER_STYLE_PROPERTIES = {
  top: '--tt-table-style-cell-border-top',
  bottom: '--tt-table-style-cell-border-bottom',
  start: '--tt-table-style-cell-border-start',
  end: '--tt-table-style-cell-border-end',
} as const

/**
 * The CSS custom properties of the integration's default cell borders, per side, set on
 * `table` in its stylesheet. Everything else wins over them.
 */
export const CELL_BORDER_DEFAULT_PROPERTIES = {
  top: '--tt-table-default-cell-border-top',
  bottom: '--tt-table-default-cell-border-bottom',
  start: '--tt-table-default-cell-border-start',
  end: '--tt-table-default-cell-border-end',
} as const

/** The borders of a table, per side, as CSS border shorthands. */
export type TableBorders = Partial<Record<keyof typeof TABLE_BORDER_PROPERTIES, string>>

/** The borders of a cell, per side, as CSS border shorthands. */
export type CellBorders = Partial<Record<keyof typeof CELL_BORDER_PROPERTIES, string>>

/**
 * A change to a table's borders, per side: a border shorthand sets the side, `null` removes
 * it so the cells fall back to a style's or the stylesheet's border, and a side left out
 * stays as it is.
 */
export type TableBordersChange = BordersChange<TableBorders>

/**
 * A change to a cell's borders, per side: a border shorthand sets the side, `null` removes
 * it so the cell takes the table's again, and a side left out stays as it is.
 */
export type CellBordersChange = BordersChange<CellBorders>

type Side = keyof typeof CELL_BORDER_PROPERTIES

// Which of the table's inside borders a side between two cells takes.
const INSIDE = { top: 'insideH', bottom: 'insideH', start: 'insideV', end: 'insideV' } as const

const chain = (side: Side, table: keyof typeof TABLE_BORDER_PROPERTIES) =>
  `var(${CELL_BORDER_PROPERTIES[side]}, var(${TABLE_BORDER_PROPERTIES[table]}, var(${CELL_BORDER_STYLE_PROPERTIES[side]}, var(${CELL_BORDER_DEFAULT_PROPERTIES[side]}, none))))`

/**
 * The CSS value of each side of a cell's border, highest first: the cell's own, the
 * table's, a style's, the integration's default, then `none`. `edge` is the value for a side
 * on the edge of the table, which takes the table's outer border. `inside` is the value for
 * a side between two cells, which takes the table's `insideH` or `insideV`.
 *
 * In the editor, the extension marks the sides of a cell on the edge of its table in
 * `data-tt-cell-edge` (see `CELL_EDGE_ATTRIBUTE`), so a stylesheet picks the value with it:
 *
 * ```css
 * .tiptap td,
 * .tiptap th {
 *   border-top: var(--tt-table-cell-border-top, var(--tt-table-border-inside-h, var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))));
 * }
 *
 * .tiptap :is(td, th)[data-tt-cell-edge~='top'] {
 *   border-top: var(--tt-table-cell-border-top, var(--tt-table-border-top, var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))));
 * }
 * ```
 *
 * `start` and `end` are logical sides, so they belong to `border-inline-start` and
 * `border-inline-end`.
 */
export const CELL_BORDER_VALUES = {
  top: { edge: chain('top', 'top'), inside: chain('top', INSIDE.top) },
  bottom: { edge: chain('bottom', 'bottom'), inside: chain('bottom', INSIDE.bottom) },
  start: { edge: chain('start', 'start'), inside: chain('start', INSIDE.start) },
  end: { edge: chain('end', 'end'), inside: chain('end', INSIDE.end) },
} as const
