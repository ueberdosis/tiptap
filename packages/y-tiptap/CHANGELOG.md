# @tiptap/y-tiptap

## 3.3.3

### Patch Changes

- 32e22c1: Prevent viewing historical snapshots from changing or deleting live shared content.
- 3636dd5: When blocks carry a unique attribute such as an id, a remote edit in the paragraph you are typing in no longer moves your cursor. Before, two people typing in the same paragraph at once could get their text interleaved.
- 15a8416: Place the cursor after the Markdown marker and space when undoing automatic formatting in a collaborative editor.
- 03af223: Keep gap cursors and table cell selections when another user edits the shared document, and restore them on undo and redo.

## 3.3.2

### Patch Changes

- 75b9f54: Keep concurrent typing with the original paragraph text after a split at the start or a paste before it in the same parent. Keep the paragraph ID when the paste leaves the original text in a paragraph in that parent.

## 3.3.1

### Patch Changes

- 2e7519a: Preserve deleted elements' original attributes and text when comparing collaboration snapshots.
- 89ae1c9: Make typing in large collaborative documents faster by skipping unchanged content that comes before the edit.

## 3.3.0

### Minor Changes

- eb65009: `yCursorPlugin` now publishes a `lastSelection` awareness field with each collaborative field's latest selection and whether its editor is focused. Unlike `cursor`, it stays after the editor loses focus, so other clients can still read the selection. `lastSelection` is now reserved and can't be used as the cursor field.

## 3.2.0

### Minor Changes

- 71e4c46: Add the `onInvalidContent` sync option. When it is set, shared content that does not fit the editor schema stays in the shared document instead of being deleted. The editor shows what it can, pauses editing and sends no changes until compatible content arrives.

## 3.1.0

### Minor Changes

- c91966e: Remove persistent position migrations to stop structural edits and undo or redo from adding migration history to collaborative documents. Saved relative positions no longer follow content that structural edits replace or move.
  
  Existing migration entries are deleted when an editor opens and when later Yjs updates arrive. Yjs can reclaim their stored data when garbage collection is enabled. Document content and other shared data are unchanged. Upgrade all collaborating clients to stop older clients from writing new entries.
  
  Documents that the server refuses to load need cleanup on the server before a client can repair them. With Yjs garbage collection disabled, deleting entries does not reclaim their stored data.

## 3.0.12

### Patch Changes

- 43fb708: Restore the behavior from 3.0.9 and earlier for shared content that does not fit the editor schema. The editor stays editable again and removes or adjusts the content it cannot display, instead of becoming read-only.

## 3.0.11

### Patch Changes

- d45d341: Omit empty `attrs` objects when serializing marks to ProseMirror JSON.
- 9869a4b: Preserve cursor positions and selections when undoing and redoing list changes or deletions. Requires Yjs 13.6.13 or later.

## 3.0.10

### Patch Changes

- 3fd922c: Keep relative text and node positions attached through structural edits, node moves, and undo or redo across collaborating clients.
- 3fd922c: Improve TypeScript definitions for document synchronization, shared cursors, undo, redo, and document conversions.
- 3fd922c: Improve collaboration performance and keep comments, highlights, caret positions, and remote caret details intact during remote edits.
- 3fd922c: Preserve shared content when a client cannot display its nodes or marks, and pause that client's editing until compatible content is available.

  Headless document creation rejects empty content when the schema requires child nodes.
