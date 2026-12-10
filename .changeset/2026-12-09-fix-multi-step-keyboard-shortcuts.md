---
'@tiptap/core': patch
---

Fix `keyboardShortcut` so list joins keep their caret placement and get their own undo step. Shortcuts that make several edits now apply each edit at the right position.
