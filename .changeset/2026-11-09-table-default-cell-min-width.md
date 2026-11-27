---
'@tiptap/extension-table': minor
---

Add the `defaultCellMinWidth` option to tables: the minimum width of a column without a stored width, such as each column of a new table. Set it wider than `cellMinWidth` to give new tables room while columns can still be resized narrower. It defaults to `cellMinWidth`, so tables render as before. A table with a relative `width` ignores it, because there a column without a width gets the average width of the others.
