---
'@tiptap/core': patch
---

After `disableCollaboration()` is called from `onContentError`, extension hooks run once instead of twice, commands from the collaboration extension are removed, and input rules work again.
