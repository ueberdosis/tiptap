---
'@tiptap/y-tiptap': minor
---

With `enableContentCheck` enabled, collaborative editors now pause editing and emit `contentError` when they encounter unknown node or mark attributes. This can happen when opening existing documents that still contain attributes from removed or reconfigured extensions.

Before upgrading, check that your schema supports the attributes in stored documents or migrate those documents.
