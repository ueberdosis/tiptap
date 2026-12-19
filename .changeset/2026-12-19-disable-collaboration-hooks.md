---
'@tiptap/core': patch
---

When invalid initial content triggers `onContentError` and the handler calls `disableCollaboration()`, extension hooks run once instead of twice, commands from the collaboration extension are removed, and input rules work again.
