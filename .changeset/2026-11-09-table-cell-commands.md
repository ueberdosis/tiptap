---
'@tiptap/extension-table': minor
---

Add `setCellAttributes()` to set several attributes on the selected cells at once, and `clearCells()` to empty the selected cells.

`setCellAttribute()` now sets the value on every selected cell and returns `false` when nothing changes. Setting an attribute to `null` resets it to its default.
