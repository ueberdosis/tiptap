---
'@tiptap/extension-table': minor
---

A table's new `rowResizeBelowContent` attribute, set with the `setRowResizeBelowContent` command, lets its rows be dragged smaller than their content. Such a row gets an exact height, and with `clipToRowHeight` on, its content is clipped. Without it, a dragged row gets at least the dragged height, as in Word, unless it was exact before. Turning the attribute off turns every exact row of the table into an at least row with the same value, also rows that were loaded or set with a command, not only dragged ones.
