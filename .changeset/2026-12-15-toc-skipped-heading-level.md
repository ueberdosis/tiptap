---
'@tiptap/extension-table-of-contents': patch
---

A heading after a skipped heading level now stays under the closest earlier heading with a lower level, so `<h1>A</h1><h3>B</h3><h2>C</h2>` lists C at level 2, not next to A.
