---
'@tiptap/markdown': major
---

Each editor now parses markdown on its own. Mounting another editor no longer changes how existing editors parse markdown, drops their content, or slows parsing down.

The `marked` option now accepts a `new Marked()` instance without a type cast.

This is a breaking change:

- `editor.markdown.instance` is now a private `Marked` instance by default. It cannot be called as a function. Call `parse()` on it instead:

  ```diff
  - editor.markdown.instance(markdown)
  + editor.markdown.instance.parse(markdown)
  ```

- Configuration applied to the global `marked` export is no longer picked up. Pass `marked` explicitly to keep using it:

  ```ts
  import { marked } from 'marked'

  marked.use(myPlugin)

  Markdown.configure({ marked })
  ```
