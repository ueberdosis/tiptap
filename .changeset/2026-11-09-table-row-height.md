---
'@tiptap/extension-table': minor
---

Add a `height` attribute to table rows with Word's three rules: `{ rule: 'auto' }`, `{ rule: 'atLeast', value }` and `{ rule: 'exact', value }`, in pixels. It is parsed from the row's `height` style or attribute, in pixels, points, inches, centimeters or millimeters, and the rule from `data-tt-height-rule` or Word's `mso-height-rule: exactly`. Copied HTML has `mso-height-rule: exactly` on exact rows, so Word pastes them as exact rows. This sets a `clipboardSerializer` on the editor, and ProseMirror uses only the first one it finds: a `clipboardSerializer` in `editorProps` or in an earlier plugin turns the Word rule off, and a later plugin's `clipboardSerializer` is no longer used. Rows without a height render as before. Turn on `clipToRowHeight` on `TableCell` and `TableHeader` to clip content that does not fit in a row with an exact height. A table style sets an exact height for rows without their own in `--tt-table-style-row-exact-height`.

HTML rows with a height used to lose it. They now keep it as a minimum height, so a `<tr style="height: 40px">` that was loaded before renders at least 40 pixels tall after the update.
