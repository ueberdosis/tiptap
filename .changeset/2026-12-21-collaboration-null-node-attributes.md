---
'@tiptap/y-tiptap': patch
---

Collaborative editors now sync node attributes set to `null` when the attribute has a non-null default. Before, other users saw the default value instead.
