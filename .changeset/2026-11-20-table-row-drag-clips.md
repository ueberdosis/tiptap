---
'@tiptap/extension-table': minor
---

The new `rowResizeBelowContent` option lets a row be dragged smaller than its content. The row then gets an exact height, and with `clipToRowHeight` on, its content is clipped. Without it, a dragged row is never smaller than its content, as in Word.
