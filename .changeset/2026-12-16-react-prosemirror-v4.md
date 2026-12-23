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
- Updated `@tiptap/react` peer dependencies to require React 18 or 19 (`^18.0.0 || ^19.0.0`) and a matching `react-reconciler` version (`>=0.27.0 <=0.33.0`).
- Supported server-side rendering in `<EditorView>` and `<EditorContent>` when passed an `Editor` instance, while `useEditor` continues to defer creation on the server when `window` is unavailable.

### Migration notes

1. Upgrade to React 18 or 19 and install the `react-reconciler` version that matches your React version. Versions are not interchangeable. For example, React 18.0 uses `0.27.0`, React 18.1 uses `0.28.0`, React 18.2+ uses `0.29.0`, and React 19.x uses `0.32.0` or `0.33.0`.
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

3. Replace `EditorProvider` and `Tiptap` with `useEditor`, `<EditorView>`, and `<EditorContent />`, and replace `useCurrentEditor()` and `useTiptap()` with `useEditorContext()`.
4. Replace `EditorContent`'s `innerRef` prop with standard `ref`, and remove any `update` option passed to `ReactNodeViewRenderer` (React now handles NodeView updates declaratively).
