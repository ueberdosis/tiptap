---
'@tiptap/core': patch
'@tiptap/extension-table': patch
---

Consecutive Markdown tables now round-trip without inserting extra blank lines or empty paragraphs between them, including when nested inside list items.
