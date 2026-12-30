---
'@tiptap/extension-link': patch
---

`isAllowedUri` now checks the full address of a pasted link, including its protocol. Pasting a rejected URL no longer creates a link with an empty `href`.
