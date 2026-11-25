---
'@tiptap/extension-table': minor
---

Tables get a `cellPadding` attribute and cells a `padding` attribute, per side in pixels, set with `setTableCellPadding()` and, for the selected cells side by side, `setCellPadding()`. They render as `--tt-table-cell-padding-top`, `-right`, `-bottom` and `-left` on the table and the cell, which the stylesheet pads the cells with. An exact row clips its content inside the top and bottom padding. This replaces `--tt-table-cell-padding-block`.
