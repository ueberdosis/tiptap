---
'@tiptap/static-renderer': patch
---

Normalize line breaks in image alt text when rendering Markdown. Images with no alt now render as `![](src)` instead of `![null](src)`.
