---
'@tiptap/core': patch
---

Content checks no longer reject valid tables containing `<tbody>`, `<thead>`, `<tfoot>` or `<colgroup>` elements when `enableContentCheck` is enabled.
