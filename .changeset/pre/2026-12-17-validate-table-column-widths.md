---
'@tiptap/extension-table': patch
---

Prevent invalid column widths in JSON from adding CSS declarations to tables. Column widths must be finite, non-negative numbers. Zero still marks a column without a set width.
