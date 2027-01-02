---
'@tiptap/core': patch
---

Changes to extension storage made in `addExtensions` now persist in `editor.storage`, lifecycle hooks, and schemas built with `getSchema` instead of being discarded. Storage changes made in commands are now also visible in an attribute's `parseHTML`.
