---
'@tiptap/react': patch
---

`useEditorState` selectors no longer get the previous editor or `null` after the editor changes, for example on the first load with `immediatelyRender: false` or after the `useEditor` deps change.
