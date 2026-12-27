---
'@tiptap/core': patch
'@tiptap/markdown': patch
---

Markdown keeps wrapped task labels together without a leading newline. In mixed lists, it preserves whitespace in wrapped code spans, leading tabs in fenced code, and child tasks after code blocks.
