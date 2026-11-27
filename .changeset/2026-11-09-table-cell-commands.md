---
'@tiptap/extension-table': minor
---

Add a `setCellAttributes` command to set several attributes on the selected cells at once, and a `clearCells` command to empty the selected cells while keeping the cells and their attributes.

`setCellAttribute` now runs through `setCellAttributes`, so its behavior changes. An attribute the cell does not define returns `false` (it used to return `true` and write nothing). A call that changes nothing returns `false`. `null` resets the attribute to its default, which is 1 for `colspan` and `rowspan`.
