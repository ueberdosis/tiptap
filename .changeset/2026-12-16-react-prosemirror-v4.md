---
'@tiptap/react': major
'@tiptap/extension-drag-handle-react': minor
---

Migrate `@tiptap/react` to `@handlewithcare/react-prosemirror` with a unified V4 API.

### What changed

- Added `<EditorView editor={editor}>` to render the React ProseMirror editor and provide `EditorContext` to children.
- Updated `<EditorContent />` to render inside `<EditorView>` without an `editor` prop. Rendering `<EditorContent />` outside `<EditorView>` now throws an error.
- Replaced portal-based React NodeViews and MarkViews with native React ProseMirror views while keeping `ReactNodeViewRenderer` and `ReactMarkViewRenderer` inside extension `addNodeView()` and `addMarkView()` definitions.
- Removed legacy provider and internal exports: `EditorProvider`, `EditorConsumer`, `Tiptap`, `useTiptap`, `useTiptapState`, `useCurrentEditor`, `ReactNodeView`, `ReactMarkView`, `PureEditorContent`, `EditorContentProps.innerRef`, and `ReactNodeViewRendererOptions.update`.
- Made `editor` optional in `useEditorState`, `BubbleMenu`, `FloatingMenu`, and `DragHandle` when rendered inside `<EditorView>`.
- Added `useEditorEffect`, `useEditorEventCallback`, and the `reorderSiblings` command.
- Updated `useEditor` to support SSR on initial render without requiring `immediatelyRender: false`.

### Migration notes

1. Install `react-reconciler` (`>=0.26.1 <=0.33.0`) if your package manager does not install peer dependencies automatically.
2. Wrap `<EditorContent />` (and any toolbars, menus, or drag handles) inside `<EditorView editor={editor}>`:

```tsx
const editor = useEditor({ extensions, content })

return (
  <EditorView editor={editor}>
    <Toolbar />
    <EditorContent />
  </EditorView>
)
```

3. Replace `EditorProvider` and `Tiptap` with `useEditor` + `<EditorView>` + `<EditorContent />`, and replace `useCurrentEditor()` / `useTiptap()` with `useEditorContext()`.
4. Replace `EditorContent`'s `innerRef` prop with standard `ref`, and remove any `update` option passed to `ReactNodeViewRenderer` (React now handles NodeView updates declaratively).
