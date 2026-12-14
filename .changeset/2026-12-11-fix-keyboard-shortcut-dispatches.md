---
'@tiptap/core': patch
---

Fix `keyboardShortcut` so each dispatch in a shortcut handler sees the edits made by earlier dispatches.
