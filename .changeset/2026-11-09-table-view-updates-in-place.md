---
'@tiptap/extension-table': minor
---

The Table extension now updates a table's attributes in place instead of recreating its `TableView`, so elements a subclass adds next to the table, such as controls, stay. A `TableView` subclass that reads `node.attrs` in its constructor should now handle attribute changes in `update` or the protected `applyAttributes`.
