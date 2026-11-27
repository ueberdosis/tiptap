---
'@tiptap/extension-table': minor
---

Cells and header cells get a `verticalAlign` attribute, `top`, `middle` or `bottom`, rendered as an inline `vertical-align`. It is parsed from the style or the `valign` attribute, and Word's `center` counts as `middle`. A cell node you extended with its own `verticalAlign` attribute keeps yours, which replaces the built-in one.
