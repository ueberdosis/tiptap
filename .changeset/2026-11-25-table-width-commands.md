---
'@tiptap/extension-table': minor
---

New commands for the width of the table around the selection: `fitTableToContainer()` makes it as wide as its container and keeps the columns' proportions, `distributeColumns()` gives every column the same width, and `fitTableToContents()` makes each column as wide as its content. A table too wide for its container gets a width of 100%, so its content wraps. Where even the longest words do not fit, the table stays inside its container and those words overflow their cells. `fitTableToContents()` measures the table under `can()` too, and returns `false` when the table fits its contents already. `fitTableToContents()` fits from the content widths of the columns, which `editor.storage.table.measureTableColumns` measures. An extension that draws a table in several elements, such as one per page, can replace it, for example with widths it measured ahead of time. `columnWidthsToFit()` computes the fitted widths from such a measurement.
