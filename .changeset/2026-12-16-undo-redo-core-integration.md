---
'@tiptap/core': major
'@tiptap/extensions': major
'@tiptap/starter-kit': major
'@tiptap/extension-collaboration': minor
---

Move undo/redo history into `@tiptap/core` as `UndoRedoExtension` and enable it by default.

### Breaking changes

- `@tiptap/extensions` no longer exports `UndoRedo`, `UndoRedoOptions`, or the `@tiptap/extensions/undo-redo` subpath. Import `UndoRedoExtension` and `UndoRedoOptions` from `@tiptap/core` instead.
- `@tiptap/starter-kit` no longer includes or accepts the `undoRedo` option because undo/redo is now a built-in core extension.
- Configure built-in history options via `coreExtensionOptions: { undoRedo: { depth, newGroupDelay } }` or disable it via `enableCoreExtensions: { undoRedo: false }`.

### Collaboration

- `@tiptap/extension-collaboration` now declares `disableCoreExtensions: ['undoRedo']`, so you no longer need `StarterKit.configure({ undoRedo: false })` when using Collaboration.
