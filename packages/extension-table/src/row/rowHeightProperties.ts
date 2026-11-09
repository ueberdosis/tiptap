/**
 * The CSS custom property that carries the height of a row with an exact height.
 *
 * A row sets it, and the content wrapper of its cells reads it to clip what does not fit
 * (see the `clipToRowHeight` option of `TableCell` and `TableHeader`). A stylesheet can set
 * it on a row too, for example for a table style. Unset means the row is not exact.
 */
export const ROW_EXACT_HEIGHT_PROPERTY = '--tt-table-row-exact-height'

/**
 * The CSS custom property for the top and bottom padding of a cell together.
 *
 * A row's height includes its cells' padding, so a cell clips its content at the row height
 * minus this. Set it where the cell padding is set. Defaults to `0px`.
 */
export const CELL_PADDING_BLOCK_PROPERTY = '--tt-table-cell-padding-block'
