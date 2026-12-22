---
'@tiptap/y-tiptap': patch
---

Collaborative editors with `enableContentCheck` or `onInvalidContent` stay editable when the shared document becomes empty, for example after undoing the first edit. An empty document no longer emits `contentError` or calls `onInvalidContent`.
