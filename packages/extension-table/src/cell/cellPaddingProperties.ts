// The three layers and the chain that reads them, kept together so the chain cannot miss a
// layer. Read by the integration's stylesheet and by the clip of an exact row alike.

/**
 * The CSS custom properties of a table's or a cell's own padding, per side. The extension
 * writes them inline: a table's `cellPadding` on the `<table>`, a cell's `padding` on the
 * cell. They inherit, so a cell overrides only its own sides.
 */
export const CELL_PADDING_PROPERTIES = {
  top: '--tt-table-cell-padding-top',
  right: '--tt-table-cell-padding-right',
  bottom: '--tt-table-cell-padding-bottom',
  left: '--tt-table-cell-padding-left',
} as const

/**
 * The CSS custom properties a styling system, such as a named table style, sets on the
 * cells, per side. The extension never writes them. They lose to the table's and the
 * cell's own padding.
 */
export const CELL_PADDING_STYLE_PROPERTIES = {
  top: '--tt-table-style-cell-padding-top',
  right: '--tt-table-style-cell-padding-right',
  bottom: '--tt-table-style-cell-padding-bottom',
  left: '--tt-table-style-cell-padding-left',
} as const

/**
 * The CSS custom properties of the integration's default padding, per side, set on
 * `table` in its stylesheet. Everything else wins over them.
 */
export const CELL_PADDING_DEFAULT_PROPERTIES = {
  top: '--tt-table-default-cell-padding-top',
  right: '--tt-table-default-cell-padding-right',
  bottom: '--tt-table-default-cell-padding-bottom',
  left: '--tt-table-default-cell-padding-left',
} as const

type Side = keyof typeof CELL_PADDING_PROPERTIES

const chain = (side: Side) =>
  `var(${CELL_PADDING_PROPERTIES[side]}, var(${CELL_PADDING_STYLE_PROPERTIES[side]}, var(${CELL_PADDING_DEFAULT_PROPERTIES[side]}, 0px)))`

/**
 * The CSS value a cell is padded with, per side: the cell's or the table's own padding,
 * then a style's, then the integration's default, then `0px`. The extension clips an exact
 * row with the same values, so pad `td` and `th` with them, the same way for `right`,
 * `bottom` and `left`:
 *
 * ```css
 * .tiptap table {
 *   --tt-table-cell-padding-top: initial;
 *   --tt-table-style-cell-padding-top: initial;
 *   --tt-table-default-cell-padding-top: 6px;
 * }
 *
 * .tiptap td,
 * .tiptap th {
 *   padding-top: var(--tt-table-cell-padding-top, var(--tt-table-style-cell-padding-top, var(--tt-table-default-cell-padding-top, 0px)));
 * }
 * ```
 *
 * The `initial` values keep a nested table from inheriting the padding of the cell it is
 * in. A table's own padding is inline, so it still wins over them.
 */
export const CELL_PADDING_VALUES = {
  top: chain('top'),
  right: chain('right'),
  bottom: chain('bottom'),
  left: chain('left'),
} as const
