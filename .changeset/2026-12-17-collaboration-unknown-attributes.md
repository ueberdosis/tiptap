---
'@tiptap/y-tiptap': minor
---

With `enableContentCheck` enabled, collaborative editors now pause editing and emit `contentError` when they encounter unknown node or mark attributes. This can happen when opening existing documents that still contain attributes from removed or reconfigured extensions.

Collaborative editors no longer store mark attributes that are `null` by default and left unset. A newer app version can add optional mark attributes without pausing editors on older versions.

Before upgrading, check that your schema supports the attributes in stored documents or migrate those documents.
