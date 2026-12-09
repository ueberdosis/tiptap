---
'@tiptap/extension-table': minor
---

The Table extension has new commands for the width of a table: `fitTableToContainer()` makes it as wide as its container, `distributeColumns()` gives every column the same width, and `fitTableToContents()` makes each column as wide as its content. An extension that draws a table across several elements, such as one per page, can replace the measurement through `editor.storage.table.measureTableColumns`.
