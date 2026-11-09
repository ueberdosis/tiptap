---
'@tiptap/extension-table': patch
---

Fix `addColumnBefore`, `addColumnAfter`, `mergeCells`, `splitCell`, `mergeOrSplit` and `fixTables` breaking the table when they run in a chain after another command, such as `chain().addRowAfter().addColumnAfter()`.
