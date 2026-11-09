---
'@tiptap/extension-table': patch
---

Fix `addColumnBefore`, `addColumnAfter`, `mergeCells`, `splitCell` and `mergeOrSplit` breaking the table when they run in a chain after another command, such as `chain().addRowAfter().addColumnAfter()`.
