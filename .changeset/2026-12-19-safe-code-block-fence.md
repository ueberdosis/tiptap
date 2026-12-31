---
'@tiptap/extension-code-block': patch
---

Code blocks whose content contains a backtick fence are now serialized with a longer fence, so the Markdown parses back into the same code block instead of being split apart.
