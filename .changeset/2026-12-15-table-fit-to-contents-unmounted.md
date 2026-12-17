---
'@tiptap/extension-table': patch
---

`fitTableToContents()` in the Table extension returns `false` instead of throwing an error when the editor is not mounted.
