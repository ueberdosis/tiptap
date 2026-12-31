---
'@tiptap/react': patch
'@tiptap/vue-3': patch
---

React and Vue node views now get current `HTMLAttributes` when node attributes change, for example after an undo. In React, attributes that the `attrs` function no longer returns are removed from the wrapper element.
