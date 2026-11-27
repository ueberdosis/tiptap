---
'@tiptap/extension-table': minor
---

New commands for the width of the table around the selection: `fitTableToContainer()` makes it as wide as its container and keeps the columns' proportions, `distributeColumns()` gives every column the same width, and `fitTableToContents()` makes each column as wide as its content. `fitTableToContents()` fits from the content widths of the columns, which `editor.storage.table.measureTableColumns` measures. An extension that draws a table in several elements, such as one per page, can replace it, for example with widths it measured ahead of time. `columnWidthsToFit()` computes the fitted widths from such a measurement.
