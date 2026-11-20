---
'@tiptap/extension-table': minor
---

A table's new `rowResizeBelowContent` attribute, set with the `setRowResizeBelowContent` command, lets its rows be dragged smaller than their content. Such a row gets an exact height, and with `clipToRowHeight` on, its content is clipped. Without it, a dragged row is never smaller than its content, as in Word.
