---
'@tiptap/core': minor
'@tiptap/pm': patch
'@tiptap/extension-list': patch
'@tiptap/extension-drag-handle': patch
---

You can now attach and detach your own ProseMirror view, render task items as native list items, and use drag handles with externally managed views.

Framework integrations can keep leaf node views mounted when their attributes change. UniqueID generates a new ID when you clear one with `updateAttributes`.

`@tiptap/pm` now uses `prosemirror-view` 1.44.3.
