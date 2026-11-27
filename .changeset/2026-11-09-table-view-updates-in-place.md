---
'@tiptap/extension-table': minor
---

Update the table's attributes in place instead of recreating `TableView` when they change, so elements a subclass adds next to the table, such as controls or overlays, stay. A custom `View` gets `renderHTMLAttributes` in its options for this. Without it, the view is recreated as before.

This changes existing `TableView` subclasses that pass all constructor arguments on to `super`: they now update in place too, and their constructor no longer runs again when the table's attributes change. A subclass that reads `node.attrs` in its constructor, or overrides `update` and relies on `super.update` returning `false` for changed attributes, must now handle the change in `update`. Subclasses can override the protected `applyAttributes` for that.

A style on the table node no longer replaces the style set with `Table.configure({ HTMLAttributes })` in the editor. Both apply, and the node's wins where both set the same property, as in `getHTML()`.
