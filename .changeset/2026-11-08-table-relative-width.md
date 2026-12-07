---
'@tiptap/extension-table': minor
---

The Table extension can now give a table a `width` in percent of its container, set with `insertTable({ width: 100 })`, so the table follows the width of the page or editor. Resizing a column keeps the table's width, and resizing the last column changes it up to the container's edge. HTML tables with a percent width, such as tables pasted from Word, now keep that width as a relative table.
