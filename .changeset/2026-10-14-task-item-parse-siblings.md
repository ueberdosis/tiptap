---
'@tiptap/extension-list': patch
'@tiptap/core': patch
---

Task items parsed from HTML keep every child, instead of only the content of the first `div`, so a paragraph before or after that `div` is no longer dropped. Task text written directly in an imported checkbox label stays visible even when the item also contains a `div`; generated checkbox accessibility text is still skipped. Custom attribute parsers on a node no longer receive elements matched by its ignored parse rules.
