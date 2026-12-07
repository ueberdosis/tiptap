---
'@tiptap/extension-table': patch
---

Fix the table commands that add columns, merge or split cells, or repair tables. They broke the table when they ran in a chain after another command. `fixTables()` now applies its repair, which it used to drop.
