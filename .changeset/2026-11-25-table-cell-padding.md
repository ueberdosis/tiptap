---
'@tiptap/extension-table': minor
---

Tables get a `cellPadding` attribute and cells a `padding` attribute, per side in pixels, set with `setTableCellPadding()` and, for the selected cells side by side, `setCellPadding()`. They render as `--tt-table-cell-padding-top`, `-right`, `-bottom` and `-left` on the table and the cell, which win over a style's `--tt-table-style-cell-padding-*` and the stylesheet's defaults in `--tt-table-default-cell-padding-*`. `CELL_PADDING_VALUES` holds that chain per side for the stylesheet's padding rule, and an exact row clips its content inside the same top and bottom padding. This replaces `--tt-table-cell-padding-block`.
