---
'@tiptap/extension-table': minor
---

Add a `backgroundColor` attribute to table cells and headers. It holds a CSS color or `null`, renders as an inline `background-color`, and is parsed from the cell's `background-color` style. Set it with `setCellAttributes({ backgroundColor })`. Pasted HTML and HTML loaded with `setContent()` now keep a cell's background color, which the editor dropped before.
