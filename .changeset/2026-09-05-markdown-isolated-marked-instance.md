---
'@tiptap/markdown': patch
---

Opening another editor no longer changes how the current editor reads Markdown. Each editor starts with the current global `marked` settings and uses its own parser by default.
