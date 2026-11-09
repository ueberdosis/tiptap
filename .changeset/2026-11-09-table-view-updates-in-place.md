---
'@tiptap/extension-table': minor
---

Update the table's attributes in place instead of recreating `TableView` when they change, so elements a subclass adds next to the table, such as controls or overlays, stay. A custom `View` gets `renderHTMLAttributes` in its options for this. Without it, the view is recreated as before.
