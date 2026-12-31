---
'@tiptap/extension-list': patch
---

Empty bullet list items now stay list items after a Markdown round trip. A list that starts with an empty item is written as a bare `-`, and an empty nested item written as `- &nbsp;` is read back as empty.
