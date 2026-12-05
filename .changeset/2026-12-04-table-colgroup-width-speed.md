---
'@tiptap/extension-table': patch
---

Parsing wide tables whose cells have no `colwidth` attribute is no longer quadratic, so a pasted or converted table with thousands of columns loads in milliseconds instead of seconds.
