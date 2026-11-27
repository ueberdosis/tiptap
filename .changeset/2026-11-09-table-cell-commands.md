---
'@tiptap/extension-table': minor
---

Add a `setCellAttributes` command to set several attributes on the selected cells at once, and a `clearCells` command to empty the selected cells while keeping the cells and their attributes.

`setCellAttribute` now runs through `setCellAttributes`, so its behavior changes. An attribute the cell does not define returns `false` (it used to return `true` and write nothing), and so does setting an array such as `colwidth` to the value it already has. With a cell selection, every selected cell now gets the value, also when the first selected cell already has it (it used to return `false` and change nothing then). `null` resets the attribute to its default, which is 1 for `colspan` and `rowspan`.
