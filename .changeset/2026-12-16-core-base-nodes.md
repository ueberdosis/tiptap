---
'@tiptap/core': major
'@tiptap/starter-kit': major
'@tiptap/markdown': minor
---

Move `Document`, `Paragraph`, and `Text` into `@tiptap/core` as built-in base nodes (`DocumentExtension`, `ParagraphExtension`, `TextExtension`) and remove the separate `@tiptap/extension-document`, `@tiptap/extension-paragraph`, and `@tiptap/extension-text` packages.

### Migration notes

- Remove `@tiptap/extension-document`, `@tiptap/extension-paragraph`, and `@tiptap/extension-text` from your dependencies (automated by `@tiptap/codemod-v3-to-v4`).
- `DocumentExtension`, `ParagraphExtension`, and `TextExtension` are now included automatically in `Editor`, `getSchema`, `generateHTML`, `generateJSON`, `generateText`, `static-renderer`, and `MarkdownManager`.
- To extend or configure them, import `DocumentExtension`, `ParagraphExtension`, or `TextExtension` from `@tiptap/core` and pass them in `extensions`. They replace the built-in defaults without duplicate warnings.
- To configure the built-in `ParagraphExtension` without importing it, use `coreExtensionOptions: { paragraph: ... }` on `Editor`.
- To disable `ParagraphExtension` completely, set `enableCoreExtensions: { paragraph: false }` on `Editor` (or pass `{ includeParagraph: false }` to `getSchema`, `resolveExtensions`, or `MarkdownManager`).
- Remove `document`, `paragraph`, and `text` options from `StarterKit.configure(...)`, as `StarterKit` no longer bundles these nodes.
