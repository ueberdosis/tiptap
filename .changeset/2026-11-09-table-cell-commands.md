---
'@tiptap/extension-table': minor
---

The Table extension can now set several attributes on the selected cells at once and empty the selected cells. Setting one cell attribute no longer skips a whole cell selection because one of its cells already has the value, and it returns `false` for an attribute the cells do not define or an equal `colwidth` array.
