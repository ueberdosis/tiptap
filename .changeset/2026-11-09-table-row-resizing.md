---
'@tiptap/extension-table': minor
---

Add the `rowResizable` option to tables: drag the bottom edge of a row's cells to change its height. As in Word, a dragged row gets at least the new height, and an exact row stays exact. The row shows the new height while dragging, through a small stylesheet the extension adds unless the editor's `injectCSS` is off. The editor has the class `row-resize-cursor` while a handle shows.
