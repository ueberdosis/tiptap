---
'@tiptap/y-tiptap': minor
---

Collaborative editors now sync node attributes set to `null` even when the attribute has a different default or no default.

Upgrade all collaborating clients before relying on this behavior. An older client can remove the attribute when it edits the node. If the attribute has no default, the entire node and its contents can be deleted for everyone during sync.
