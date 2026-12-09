/**
 * The CSS custom property that carries the exact height a row stores itself.
 *
 * The row writes it inline: its height when the rule is `exact`, `none` when the row has a
 * height of another rule, which also turns off a table style's exact height. Without a height
 * of its own, a row resets it to `initial`, so a table nested in an exact row is not clipped
 * to the outer row. Set `ROW_STYLE_EXACT_HEIGHT_PROPERTY` in a stylesheet instead.
 */
export const ROW_EXACT_HEIGHT_PROPERTY = '--tt-table-row-exact-height'

/**
 * The CSS custom property for the exact height of rows that set no height of their own, such
 * as the rows of a table style.
 *
 * Set it on a row or a table together with `height`. Reset it to `initial` on each `table`,
 * so a nested table does not inherit it from the cell it is in.
 */
export const ROW_STYLE_EXACT_HEIGHT_PROPERTY = '--tt-table-style-row-exact-height'

/**
 * The exact height a cell clips its content to, as a CSS value: the row's own exact height,
 * then a style's. It is invalid when neither is set, so `calc()` with it is too.
 */
export const ROW_EXACT_HEIGHT_VALUE = `var(${ROW_EXACT_HEIGHT_PROPERTY}, var(${ROW_STYLE_EXACT_HEIGHT_PROPERTY}))`

/**
 * The CSS custom property for the top and bottom padding of a cell together.
 *
 * A row's height includes its cells' padding, so a cell clips its content at the row height
 * minus this. Set it where the cell padding is set. Defaults to `0px`.
 */
export const CELL_PADDING_BLOCK_PROPERTY = '--tt-table-cell-padding-block'

/**
 * The CSS custom property for the part of a cell's top and bottom borders that counts towards
 * the row height.
 *
 * With `border-collapse: collapse`, a cell holds half of each border it shares, so `1px` for
 * 1px borders. With `separate`, it holds both borders whole. Defaults to `0px`.
 */
export const CELL_BORDER_BLOCK_WIDTH_PROPERTY = '--tt-table-cell-border-block-width'
