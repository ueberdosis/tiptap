---
'@tiptap/static-renderer': patch
---

Do not fall back to rendering the raw attribute when an attribute's `renderHTML` returns `null` or `undefined`, matching `@tiptap/core`'s `getRenderedAttributes` behavior.
