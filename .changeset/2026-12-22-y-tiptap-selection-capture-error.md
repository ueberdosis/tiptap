---
'@tiptap/y-tiptap': patch
---

An error while capturing the local selection before a Yjs transaction no longer freezes collaboration. Before, the Yjs document stayed inside that transaction: the editor stopped showing remote changes and stopped sending its own, and could later write its outdated content back over newer edits. The error is now logged with `console.warn`, and the selection is not restored for that transaction.
