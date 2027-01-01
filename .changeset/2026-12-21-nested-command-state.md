---
'@tiptap/core': patch
---

Commands called one after another inside a `.command()` callback now see the changes made by the earlier ones. For example, `unsetBold()` followed by `toggleBold()` makes the text bold again.
