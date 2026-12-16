---
'@tiptap/core': minor
'@tiptap/pm': patch
'@tiptap/extension-list': patch
'@tiptap/extension-drag-handle': patch
---

Add external view lifecycle support in `@tiptap/core`, switch `updateAttributes` to `AttrStep` updates, align `prosemirror-view` to `1.44.3`, and prepare `TaskItem` and `DragHandle` for React ProseMirror rendering.

- Added `attachView`, `detachView`, `configurePlugins`, `subscribeViewSync`, `getDispatchTransaction`, `getTransformPastedHTML`, and `getEditorViewAttributes` on `Editor`, and guarded the unmounted `editor.view` proxy against React/JS inspection keys.
- Updated `updateAttributes` and `NodeView.updateAttributes` to use `tr.setNodeAttribute` (`AttrStep`) so leaf NodeViews keep their identity across attribute updates.
- Updated `prosemirror-view` to `1.44.3` in `@tiptap/pm`.
- Tagged `TaskItem`'s built-in node view so framework integrations can render native `<li>` elements without overriding custom extensions.
- Updated `DragHandlePlugin` to mount against the plugin `view.dom` directly during view initialization.
