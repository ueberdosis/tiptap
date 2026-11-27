---
'@tiptap/extension-table': minor
---

Tables get a `borders` attribute (`top`, `bottom`, `start`, `end`, `insideH`, `insideV`, as Word's `w:tblBorders`) and cells a `borders` attribute (`top`, `bottom`, `start`, `end`), each side a CSS border shorthand, changed side by side with `setTableBorders()` and, for the selected cells, `setCellBorders()`. A value that is not a border shorthand, such as one with `;` or an unclosed parenthesis, is ignored and never removes a side. They render as `--tt-table-border-*` on the table and `--tt-table-cell-border-*` on the cell, which win over a style's `--tt-table-style-cell-border-*` and the stylesheet's defaults in `--tt-table-default-cell-border-*`. In the editor, cells on the edge of their table list those sides in `data-tt-cell-edge`, so the stylesheet can give them the table's outer border. `CELL_BORDER_VALUES` holds the chain per side.
