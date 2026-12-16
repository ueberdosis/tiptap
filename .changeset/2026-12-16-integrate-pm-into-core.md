---
'@tiptap/core': major
'@tiptap/ai-toolkit': major
'@tiptap/extension-table': major
'@tiptap/static-renderer': major
---

`@tiptap/pm` is removed. The core ProseMirror modules are now re-exported as subpath exports from `@tiptap/core/pm/*`:

- `@tiptap/core/pm/commands`
- `@tiptap/core/pm/dropcursor`
- `@tiptap/core/pm/gapcursor`
- `@tiptap/core/pm/history`
- `@tiptap/core/pm/keymap`
- `@tiptap/core/pm/model`
- `@tiptap/core/pm/schema-list`
- `@tiptap/core/pm/state`
- `@tiptap/core/pm/transform`
- `@tiptap/core/pm/view`

`prosemirror-tables` is now a direct dependency of `@tiptap/extension-table` and `@tiptap/static-renderer`. `prosemirror-inputrules` and `prosemirror-changeset` are no longer re-exported. Import those packages directly if your application uses them.

Update imports and remove `@tiptap/pm` from `package.json`:

```diff
- import { Plugin, PluginKey } from '@tiptap/pm/state'
+ import { Plugin, PluginKey } from '@tiptap/core/pm/state'

- import { TableMap } from '@tiptap/pm/tables'
+ import { TableMap } from 'prosemirror-tables'
```

The Codemod Registry package `@tiptap/codemod-v3-to-v4` updates `@tiptap/pm/*` imports and removes `@tiptap/pm` from `package.json`.
