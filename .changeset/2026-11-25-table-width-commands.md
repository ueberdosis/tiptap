---
'@tiptap/extension-table': minor
---

New commands for the width of the table around the selection: `fitTableToPage()` makes it as wide as its container and keeps the columns' proportions, `distributeColumns()` gives every column the same width, and `fitTableToContents()` makes each column as wide as its content. An extension that draws a table in several elements, such as one per page, can set `editor.storage.table.findTableElements`, and `fitTableToContents` measures all of them as one table.
