---
'@tiptap/core': patch
---

Avoid throwing when `isiOS()` runs without a `document` or `navigator`, such as inside a Web Worker.
