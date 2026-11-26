---
'@tiptap/extension-table': minor
---

Add a `height` attribute to table rows with Word's three rules: `{ rule: 'auto' }`, `{ rule: 'atLeast', value }` and `{ rule: 'exact', value }`, in pixels. It is parsed from the row's `height` style or attribute, in pixels or points, and from `data-tt-height-rule`. Rows without a height render as before. Turn on `clipToRowHeight` on `TableCell` and `TableHeader` to clip content that does not fit in a row with an exact height. A table style sets an exact height for rows without their own in `--tt-table-style-row-exact-height`.
