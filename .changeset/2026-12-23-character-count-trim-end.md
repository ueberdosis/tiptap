---
'@tiptap/extensions': patch
---

`CharacterCount` now trims initial content that exceeds the limit from the end, keeping the beginning of the text instead of cutting it off.
