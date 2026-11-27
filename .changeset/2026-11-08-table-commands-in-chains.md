---
'@tiptap/extension-table': patch
---

Fix `addColumnBefore`, `addColumnAfter`, `mergeCells`, `splitCell`, `mergeOrSplit` and `fixTables` breaking the table when they run in a chain after another command, such as `chain().addRowAfter().addColumnAfter()`. `fixTables` also repairs the tables now: it used to compute the repair and drop it.
