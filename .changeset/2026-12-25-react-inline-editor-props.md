---
'@tiptap/react': patch
---

React editors no longer update on every render when `editorProps` is written inline and its values have not changed.

In these editors, a `placeholder` function that reads React state now shows the new text on the next transaction, not on the next render.
