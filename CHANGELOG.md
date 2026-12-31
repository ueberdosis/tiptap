# Releases

## v3.35.4

### @tiptap/extension-bubble-menu

#### Patch Changes

- 1bcc99f: The bubble menu opens next to the text after select all, even when the first block has space above its text.

### @tiptap/extension-list

#### Patch Changes

- c0f203b: Code blocks inside ordered list items no longer gain a leading space each time Markdown is parsed, and are no longer dropped when they follow another paragraph in the item.

## v3.35.3

### @tiptap/core

#### Patch Changes

- 9468280: Pressing Enter with text selected inside a code block or heading in a list item no longer throws `TransformError: Inconsistent open depths` or leaves the selection deleted without splitting.
- 8edc4d2: `errorOnInvalidContent` now also rejects invalid nesting when the JSON content is an array of nodes.
- d9eb3e3: Make cut, focus, math, list, and text alignment commands respect earlier changes in the same command chain.

### @tiptap/extension-details

#### Patch Changes

- 01789f7: Preserve custom attributes when toggling a Details node with `persist: true`.

### @tiptap/extension-image

#### Patch Changes

- 9059f18: Escape double quotes and backslashes in link and image titles when serializing to Markdown, so the link or image is not lost on the next parse.

### @tiptap/extension-link

#### Patch Changes

- 9059f18: Escape double quotes and backslashes in link and image titles when serializing to Markdown, so the link or image is not lost on the next parse.

### @tiptap/extension-list

#### Patch Changes

- e17c4c0: Fixed Markdown serialization throwing on an empty ordered list item (for example `1. text\n2. `): the parsed item now gets an empty paragraph, as an empty bullet list item does
- d9eb3e3: Make cut, focus, math, list, and text alignment commands respect earlier changes in the same command chain.

### @tiptap/extension-mathematics

#### Patch Changes

- d9eb3e3: Make cut, focus, math, list, and text alignment commands respect earlier changes in the same command chain.

### @tiptap/extension-table-of-contents

#### Patch Changes

- d35bac7: A heading after a skipped heading level now stays under the closest earlier heading with a lower level, so `<h1>A</h1><h3>B</h3><h2>C</h2>` lists C at level 2, not next to A.

### @tiptap/extension-table

#### Patch Changes

- d187c3f: Prevent invalid column widths in JSON from adding CSS declarations to tables. Column widths must be finite, non-negative numbers. Zero still marks a column without a set width.

### @tiptap/extension-text-align

#### Patch Changes

- d9eb3e3: Make cut, focus, math, list, and text alignment commands respect earlier changes in the same command chain.

### @tiptap/extension-unique-id

#### Patch Changes

- be7390a: Sync generated IDs to the shared document when collaboration content first loads.

### @tiptap/markdown

#### Patch Changes

- 64345f3: Opening another editor no longer changes how the current editor reads Markdown. Each editor starts with the current global `marked` settings and uses its own parser by default.
- 960e922: Preserve HTML comment-only tokens as literal text in Markdown, including comments inside headings.

### @tiptap/react

#### Patch Changes

- e391586: Mount React node views with content faster on large documents in Chrome.
- 82b0e3f: Mounting or removing React node views no longer copies every registered portal for each node view. Documents with thousands of React node views load and update faster.

### @tiptap/static-renderer

#### Patch Changes

- bae243d: Normalize line breaks in image alt text when rendering Markdown. Images with no alt now render as `![](src)` instead of `![null](src)`.

### @tiptap/suggestion

#### Patch Changes

- bfa5786: Pressing Escape during IME composition no longer dismisses the active suggestion.

### @tiptap/y-tiptap

#### Patch Changes

- 32e22c1: Prevent viewing historical snapshots from changing or deleting live shared content.
- 3636dd5: When blocks carry a unique attribute such as an id, a remote edit in the paragraph you are typing in no longer moves your cursor. Before, two people typing in the same paragraph at once could get their text interleaved.
- 15a8416: Place the cursor after the Markdown marker and space when undoing automatic formatting in a collaborative editor.
- 03af223: Keep gap cursors and table cell selections when another user edits the shared document, and restore them on undo and redo.

## v3.35.2

### @tiptap/extension-drag-handle

#### Patch Changes

- 6b70f5f: Fix dragging short blocks by their handles when the handle overlaps a neighboring block.

### @tiptap/extension-unique-id

#### Patch Changes

- 75b9f54: Keep concurrent typing with the original paragraph text after a split at the start or a paste before it in the same parent. Keep the paragraph ID when the paste leaves the original text in a paragraph in that parent.

### @tiptap/y-tiptap

#### Patch Changes

- 75b9f54: Keep concurrent typing with the original paragraph text after a split at the start or a paste before it in the same parent. Keep the paragraph ID when the paste leaves the original text in a paragraph in that parent.

## v3.35.1

### @tiptap/core

#### Patch Changes

- 208701d: Fix a selection error and a misplaced caret when pressing Backspace right after focusing an editor on Android.

### @tiptap/extension-list

#### Patch Changes

- 6d1fefd: Courtesy titles such as "Ms." and "Dr." are no longer parsed as ordered-list markers. Numbered, lettered, and roman lists are unchanged.

### @tiptap/extension-ruby-text

#### Patch Changes

- ed287e8: Fix unsafe HTML parsing in the RubyText extension.

### @tiptap/markdown

#### Patch Changes

- 819a354: Move leading and trailing spaces outside Markdown mark delimiters so nested formatting survives saving and reloading.

## v3.35.0

### @tiptap/core

#### Patch Changes

- 5f8f50b: `nodeInputRule` with a capture group no longer inserts the last typed character twice when the rule runs on text input.

### @tiptap/extension-details

#### Minor Changes

- 052f4d0: Added the `openWithoutDelay` option. With it, a Details created open shows its content as soon as it is drawn, instead of one tick later, so code that measures right after drawing reads the full height. It is off by default and only has an effect together with `persist`.

### @tiptap/y-tiptap

#### Patch Changes

- 2e7519a: Preserve deleted elements' original attributes and text when comparing collaboration snapshots.
- 89ae1c9: Make typing in large collaborative documents faster by skipping unchanged content that comes before the edit.

## v3.34.0

### @tiptap/ai-toolkit

#### Minor Changes

- a188739: `getEditorContext` now describes the charts and diagrams of `@tiptap-pro/extension-diagrams`, so the AI can read, add and change them.

### @tiptap/core

#### Patch Changes

- fb349b4: Fix Backspace undo after automatic formatting when used with extensions such as UniqueID.
- 004ff1b: Correct `setContent` documentation

### @tiptap/extension-blockquote

#### Patch Changes

- ee6553b: Keep the caret at the join when Backspace merges a paragraph into the blockquote above it.

### @tiptap/extension-details

#### Patch Changes

- dd8cf4b: A Details node created open now stays open when its content changes right after it is created.

### @tiptap/extension-drag-handle-react

#### Patch Changes

- 471dd64: Declare `@types/react` as an optional peer dependency so React types resolve under pnpm's global virtual store.

### @tiptap/extension-find-and-replace

#### Minor Changes

- 07828ef: Added a `continuesNode` option. Textblocks it marks as continuing the textblock before them are searched as one text, so a phrase that runs from one into the next is found, highlighted and replaced.

### @tiptap/static-renderer

#### Patch Changes

- 1e695bd: Fix React type resolution when using pnpm’s global virtual store.

## v3.33.1

### @tiptap/core

#### Patch Changes

- 1005e79: Deleting a text selection that spans the whole document no longer leaves the deleted text's marks active, so text typed into the emptied editor is no longer bold, linked or otherwise marked.

### @tiptap/extension-find-and-replace

#### Patch Changes

- 09e8df1: The first `goToNextResult()` or `goToPreviousResult()` after a new search now selects the highlighted first result instead of skipping it.

### @tiptap/y-tiptap

#### Minor Changes

- eb65009: `yCursorPlugin` now publishes a `lastSelection` awareness field with each collaborative field's latest selection and whether its editor is focused. Unlike `cursor`, it stays after the editor loses focus, so other clients can still read the selection. `lastSelection` is now reserved and can't be used as the cursor field.

## v3.33.0

### @tiptap/extension-collaboration

#### Minor Changes

- 71e4c46: With `enableContentCheck: true`, shared content that does not fit the editor schema now emits `contentError` instead of being deleted. The editor pauses editing and sends no changes until compatible content arrives, so read-only users no longer send repairs that the server rejects.
  
  If you use `enableContentCheck` with collaboration and want the editor to keep repairing invalid content, turn the content check off.

### @tiptap/y-tiptap

#### Minor Changes

- 71e4c46: Add the `onInvalidContent` sync option. When it is set, shared content that does not fit the editor schema stays in the shared document instead of being deleted. The editor shows what it can, pauses editing and sends no changes until compatible content arrives.

## v3.32.3

### @tiptap/core

#### Patch Changes

- bbe4d6e: Clearing formatting on a nested list now turns every level into paragraphs, and `clearNodes()` works in a chain with other node commands.
- 88892f9: Stop removed resizable node views from responding to later editor updates.

### @tiptap/extension-bubble-menu

#### Patch Changes

- ec3df99: Bubble menus now update correctly after IME input, including Korean text

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- 96e074d: Fixed a performance issue where code highlighting updates were unnecessarily triggered by selection-only changes

### @tiptap/extension-floating-menu

#### Patch Changes

- ec3df99: Floating menus now update correctly after IME input, including Korean text

### @tiptap/extension-link

#### Patch Changes

- f175baf: Pasting a link without a protocol now uses the `defaultProtocol` option instead of always falling back to `http`.

### @tiptap/extensions

#### Patch Changes

- c7e799b: The Placeholder extension no longer leaves placeholders behind on empty nodes after the cursor moves away when `includeChildren` is enabled.

### @tiptap/react

#### Patch Changes

- 98251d3: Fix a React warning when a command like `setContent` creates React node views from inside an effect.
- 83f647d: Fixed the cursor no longer following clicks after an editor inside a shadow root was unmounted and remounted.

### @tiptap/vue-2

#### Patch Changes

- 83f647d: Fixed the cursor no longer following clicks after an editor inside a shadow root was unmounted and remounted.

### @tiptap/vue-3

#### Patch Changes

- 83f647d: Fixed the cursor no longer following clicks after an editor inside a shadow root was unmounted and remounted.

### @tiptap/y-tiptap

#### Minor Changes

- c91966e: Remove persistent position migrations to stop structural edits and undo or redo from adding migration history to collaborative documents. Saved relative positions no longer follow content that structural edits replace or move.
  
  Existing migration entries are deleted when an editor opens and when later Yjs updates arrive. Yjs can reclaim their stored data when garbage collection is enabled. Document content and other shared data are unchanged. Upgrade all collaborating clients to stop older clients from writing new entries.
  
  Documents that the server refuses to load need cleanup on the server before a client can repair them. With Yjs garbage collection disabled, deleting entries does not reclaim their stored data.

## v3.32.2

### @tiptap/html

#### Patch Changes

- 4bc08bc: Support Happy DOM 21.0.4 and later in version 21 while keeping support for Happy DOM 20.
- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/static-renderer

#### Patch Changes

- 4bc08bc: Nest marks in the same order as the editor, so text with a color and an underline renders `<span style="color: …"><u>…</u></span>`.
- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/y-tiptap

#### Patch Changes

- 4bc08bc: Restore the behavior from 3.0.9 and earlier for shared content that does not fit the editor schema. The editor stays editable again and removes or adjusts the content it cannot display, instead of becoming read-only.

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.32.2

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.32.2

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.32.2

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.32.2

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.32.2

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.32.2

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.32.2

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.32.2

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.32.2

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.32.2

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.32.2

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.32.2

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.32.2

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.32.2

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.32.2

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/extension-code-block@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.32.2

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/extension-text-style@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/extension-collaboration@3.32.2
  - @tiptap/extension-node-range@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.32.2
  - @tiptap/pm@3.32.2
  - @tiptap/react@3.32.2

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.32.2
  - @tiptap/pm@3.32.2
  - @tiptap/vue-2@3.32.2

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.32.2
  - @tiptap/pm@3.32.2
  - @tiptap/vue-3@3.32.2

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2
  - @tiptap/suggestion@3.32.2

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/extension-text-style@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-find-and-replace

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.32.2

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/extension-text-style@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2
  - @tiptap/suggestion@3.32.2

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.32.2

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-ruby-text

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.32.2

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/react

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/starter-kit

#### Patch Changes

- @tiptap/extension-dropcursor@3.32.2
  - @tiptap/extension-gapcursor@3.32.2
  - @tiptap/extension-list-item@3.32.2
  - @tiptap/extension-list-keymap@3.32.2
  - @tiptap/core@3.32.2
  - @tiptap/extension-blockquote@3.32.2
  - @tiptap/extension-bold@3.32.2
  - @tiptap/extension-bullet-list@3.32.2
  - @tiptap/extension-code@3.32.2
  - @tiptap/extension-code-block@3.32.2
  - @tiptap/extension-document@3.32.2
  - @tiptap/extension-hard-break@3.32.2
  - @tiptap/extension-heading@3.32.2
  - @tiptap/extension-horizontal-rule@3.32.2
  - @tiptap/extension-italic@3.32.2
  - @tiptap/extension-link@3.32.2
  - @tiptap/extension-list@3.32.2
  - @tiptap/extension-ordered-list@3.32.2
  - @tiptap/extension-paragraph@3.32.2
  - @tiptap/extension-strike@3.32.2
  - @tiptap/extension-text@3.32.2
  - @tiptap/extension-underline@3.32.2
  - @tiptap/extensions@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.32.2
  - @tiptap/pm@3.32.2

## v3.32.1

### @tiptap/core

#### Patch Changes

- 0c7c95f: Large transactions (for example a big paste with Link autolink enabled) are processed faster.
- 0c7c95f: Keep indented Markdown task-item continuation lines in the same paragraph instead of turning them into separate paragraphs or code blocks.
- 0c7c95f: Indent continuation lines when exporting Markdown task items so they stay inside the item when imported again.
- 0c7c95f: Keep Markdown task-item continuation lines in the same paragraph when the opening text resembles a heading or list, including tasks nested inside bullet lists.
- 0c7c95f: Preserve task-list continuation text with custom block tokenizers and tab indentation.
- 0c7c95f: `deleteSelection` keeps the marks of the deleted text again, so typing after deleting bold text is bold, like in ProseMirror.
- 0c7c95f: Markdown lexer tokens for a task list at the end of the input now match the source text when it has no final newline.
- @tiptap/pm@3.32.1

### @tiptap/extension-underline

#### Patch Changes

- 0c7c95f: Export underlined text as `<u>text</u>` in Markdown. Treat `++` as plain text when parsing, so C++ mentions keep their plus signs.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-list

#### Patch Changes

- 0c7c95f: Indent continuation lines when exporting Markdown task items so they stay inside the item when imported again.
- 0c7c95f: Fixed Markdown list items that start with a heading, quote or other non-paragraph block, which produced invalid documents. They now parse with a leading paragraph. Empty nested list items are written as `- &nbsp;`, so they no longer turn the parent item into a heading when read back.
- 0c7c95f: Pressing Delete on a selection that starts at the end of a list item now deletes the selected text instead of only joining the items.
- 0c7c95f: Keep the cursor after tables on Backspace and join nested list text correctly on Delete.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/static-renderer

#### Patch Changes

- 0c7c95f: Headings with bold, italic, or linked text now render to Markdown without extra commas between the words.
- 0c7c95f: Prevent attribute names, inline event handlers, and iframe srcdoc attributes from injecting executable HTML into static HTML output.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/markdown

#### Patch Changes

- 0c7c95f: Keep Markdown task-item continuation lines in the same paragraph when the opening text resembles a heading or list, including tasks nested inside bullet lists.
- 0c7c95f: Preserve task-list continuation text with custom block tokenizers and tab indentation.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/suggestion

#### Patch Changes

- 0c7c95f: Escape `allowedPrefixes` when building the suggestion prefix regex so `-`, `]`, `^`, and `\` are treated as literals.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-table

#### Patch Changes

- 0c7c95f: Apply custom table attributes when resizing is enabled and keep them current after attribute changes.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-highlight

#### Patch Changes

- 0c7c95f: Markdown like `a == b and c == d` is no longer imported as highlighted text.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/vue-3

#### Patch Changes

- 0c7c95f: Fix collaborative redo after plugins such as BubbleMenu or DragHandle are registered or removed.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/y-tiptap

#### Patch Changes

- 0c7c95f: Omit empty `attrs` objects when serializing marks to ProseMirror JSON.
- 0c7c95f: Preserve cursor positions and selections when undoing and redoing list changes or deletions. Requires Yjs 13.6.13 or later.

### @tiptap/extension-heading

#### Patch Changes

- 0c7c95f: Ensure Markdown parsing respects the configured `levels` option by falling back to paragraphs for unconfigured heading levels.
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/extension-code-block@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/extension-text-style@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/extension-collaboration@3.32.1
  - @tiptap/extension-node-range@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/suggestion@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/extension-text-style@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/extension-text-style@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/suggestion@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/html

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/react

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/extension-underline@3.32.1
  - @tiptap/extension-list@3.32.1
  - @tiptap/extension-heading@3.32.1
  - @tiptap/extension-blockquote@3.32.1
  - @tiptap/extension-bold@3.32.1
  - @tiptap/extension-code@3.32.1
  - @tiptap/extension-code-block@3.32.1
  - @tiptap/extension-document@3.32.1
  - @tiptap/extension-hard-break@3.32.1
  - @tiptap/extension-horizontal-rule@3.32.1
  - @tiptap/extension-italic@3.32.1
  - @tiptap/extension-link@3.32.1
  - @tiptap/extension-paragraph@3.32.1
  - @tiptap/extension-strike@3.32.1
  - @tiptap/extension-text@3.32.1
  - @tiptap/extensions@3.32.1
  - @tiptap/extension-list-item@3.32.1
  - @tiptap/extension-list-keymap@3.32.1
  - @tiptap/extension-bullet-list@3.32.1
  - @tiptap/extension-ordered-list@3.32.1
  - @tiptap/extension-dropcursor@3.32.1
  - @tiptap/extension-gapcursor@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/core@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/extension-list@3.32.1

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/extension-list@3.32.1

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/extension-list@3.32.1

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/extension-list@3.32.1

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/extension-list@3.32.1

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
- Updated dependencies [0c7c95f]
  - @tiptap/extension-list@3.32.1

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [0c7c95f]
  - @tiptap/extension-table@3.32.1

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [0c7c95f]
  - @tiptap/extension-table@3.32.1

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [0c7c95f]
  - @tiptap/extension-table@3.32.1

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [0c7c95f]
  - @tiptap/vue-3@3.32.1
  - @tiptap/extension-drag-handle@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.32.1
  - @tiptap/react@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.32.1
  - @tiptap/vue-2@3.32.1
  - @tiptap/pm@3.32.1

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.32.1

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.32.1

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.32.1

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.32.1

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.32.1

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.32.1

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.32.1

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.32.1

## v3.32.0

### @tiptap/markdown

#### Patch Changes

- 8e2a86f: A literal `!` directly before a link is now escaped when serializing to Markdown, so the link is no longer parsed back as an image.
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/pm

#### Patch Changes

- 8e2a86f: Update ProseMirror dependencies to their latest versions.

### @tiptap/react

#### Patch Changes

- 8e2a86f: Fix `useEditorState` overflowing the stack when a selector returns a value with circular references, such as `editor.state` after one stored mark replaces another.
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/core

#### Minor Changes

- 8e2a86f: Add the `schemaSpec` editor option to use an external ProseMirror schema structure with local extension behavior.

#### Patch Changes

- 8e2a86f: Fix list toggling between list types that use different item nodes. Nested lists are recursively converted when the target item schema supports nesting, and flattened into sibling items when it does not.
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0

### @tiptap/y-tiptap

#### Patch Changes

- 8e2a86f: Keep relative text and node positions attached through structural edits, node moves, and undo or redo across collaborating clients.
- 8e2a86f: Improve TypeScript definitions for document synchronization, shared cursors, undo, redo, and document conversions.
- 8e2a86f: Improve collaboration performance and keep comments, highlights, caret positions, and remote caret details intact during remote edits.
- 8e2a86f: Preserve shared content when a client cannot display its nodes or marks, and pause that client's editing until compatible content is available.
  
  Headless document creation rejects empty content when the schema requires child nodes.

### @tiptap/extension-collaboration

#### Patch Changes

- 8e2a86f: Keep collaborative editing, cursor presence, and drag handles compatible with the updated `@tiptap/y-tiptap` binding.
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- 8e2a86f: Keep collaborative editing, cursor presence, and drag handles compatible with the updated `@tiptap/y-tiptap` binding.
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-drag-handle

#### Patch Changes

- 8e2a86f: Keep collaborative editing, cursor presence, and drag handles compatible with the updated `@tiptap/y-tiptap` binding.
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/extension-collaboration@3.32.0
  - @tiptap/extension-node-range@3.32.0

### @tiptap/ai-toolkit

#### Patch Changes

- 8e2a86f: Keep collaborative editing, cursor presence, and drag handles compatible with the updated `@tiptap/y-tiptap` binding.

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/extension-code-block@3.32.0

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/extension-text-style@3.32.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/react@3.32.0
  - @tiptap/extension-drag-handle@3.32.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/extension-drag-handle@3.32.0
  - @tiptap/vue-2@3.32.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/extension-drag-handle@3.32.0
  - @tiptap/vue-3@3.32.0

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/suggestion@3.32.0

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/extension-text-style@3.32.0

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/extension-text-style@3.32.0

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/suggestion@3.32.0

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/html

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0
  - @tiptap/extension-blockquote@3.32.0
  - @tiptap/extension-code-block@3.32.0
  - @tiptap/extension-horizontal-rule@3.32.0
  - @tiptap/extension-link@3.32.0
  - @tiptap/extension-list@3.32.0
  - @tiptap/extensions@3.32.0
  - @tiptap/extension-bold@3.32.0
  - @tiptap/extension-code@3.32.0
  - @tiptap/extension-document@3.32.0
  - @tiptap/extension-hard-break@3.32.0
  - @tiptap/extension-heading@3.32.0
  - @tiptap/extension-italic@3.32.0
  - @tiptap/extension-paragraph@3.32.0
  - @tiptap/extension-strike@3.32.0
  - @tiptap/extension-text@3.32.0
  - @tiptap/extension-underline@3.32.0
  - @tiptap/extension-list-item@3.32.0
  - @tiptap/extension-list-keymap@3.32.0
  - @tiptap/extension-bullet-list@3.32.0
  - @tiptap/extension-ordered-list@3.32.0
  - @tiptap/extension-dropcursor@3.32.0
  - @tiptap/extension-gapcursor@3.32.0

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/pm@3.32.0
  - @tiptap/core@3.32.0

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [8e2a86f]
- Updated dependencies [8e2a86f]
  - @tiptap/core@3.32.0

### @tiptap/server-ai-toolkit

#### Patch Changes

- Updated dependencies [8e2a86f]
  - @tiptap/ai-toolkit@0.4.1

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.32.0

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.32.0

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.32.0

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.32.0

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.32.0

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.32.0

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.32.0

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.32.0

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.32.0

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.32.0

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.32.0

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.32.0

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.32.0

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.32.0

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.32.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.32.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.32.0

## v3.31.4

### @tiptap/extension-mathematics

#### Patch Changes

- 45e1e85: The mathematics extension no longer crashes the editor in older WebKit browsers and WKWebView.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/core

#### Patch Changes

- 45e1e85: Fix a `TypeError` thrown when the source editor is destroyed right after dragging content into another editor.
- 45e1e85: `splitBlock` no longer throws `TransformError: Inserted content deeper than insertion position` when the selection spans block boundaries (for example from the start of one paragraph into another block, or across an isolating node). The command now returns `false` when the split is not possible.
- 45e1e85: Prevent extra CSS declarations from being rendered from editor content.
- 45e1e85: Atom block directives (`:::name {…} :::`) indented by up to 3 spaces are now tokenized, matching CommonMark indentation rules for block constructs.
- 45e1e85: Numeric HTML entities (`&#39;`, `&#x27;`) are now decoded when parsing markdown, instead of showing up as literal text in the editor.
- 45e1e85: The editor element keeps `role="textbox"` after `setOptions()` when `editorProps.attributes` is set. Before, a re-render in React replaced the default role with the user attributes. Attributes passed as a function now get the default role as well.
- 45e1e85: Undoing an input rule restores the Markdown characters that triggered it when using Collaboration.
- 45e1e85: Bind `parseMarkdown` and `renderMarkdown` to the configured extension so hooks can read `this.options` and `this.name` without an Editor.
- 45e1e85: Pressing Enter before the text of a checked task item now leaves the new empty item unchecked and the item with the text checked. Attributes declared with `keepOnSplit: false` now reset on the new item, not on the one that keeps the text.
- 45e1e85: Stop joinItemForward and joinItemBackward from joining across isolating nodes.
- 45e1e85: Node views without a `contentDOM` no longer ignore selection mutations, so ProseMirror moves the caret back to a valid position when the browser places it inside the node view.
- @tiptap/pm@3.31.4

### @tiptap/markdown

#### Patch Changes

- 45e1e85: Fix Markdown serialization of inline code containing backticks
- 45e1e85: Bind `parseMarkdown` and `renderMarkdown` to the configured extension so hooks can read `this.options` and `this.name` without an Editor.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-code

#### Patch Changes

- 45e1e85: Fix Markdown serialization of inline code containing backticks
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-table

#### Patch Changes

- 45e1e85: Table cells exported to Markdown now escape literal pipe characters, so the cell content survives when the output is read back.
- 45e1e85: Multi-block table cells no longer leak a U+001F control character into Markdown.
- 45e1e85: Right-clicking a cell inside a multi-cell table selection no longer collapses that selection.
- 45e1e85: Prevent extra CSS declarations from being rendered from editor content.
- 45e1e85: Table cells and headers no longer render the default `colspan="1"` and `rowspan="1"` attributes. Cells that actually span still render them, matching how prosemirror-tables serializes spans.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-list

#### Patch Changes

- 45e1e85: Parsing large Markdown documents that contain ordered lists is much faster. A 578KB document went from about 19s to about 160ms.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-collaboration-caret

#### Patch Changes

- 45e1e85: Prevent extra CSS declarations from being rendered from editor content.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-highlight

#### Patch Changes

- 45e1e85: Prevent extra CSS declarations from being rendered from editor content.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-text-align

#### Patch Changes

- 45e1e85: Prevent extra CSS declarations from being rendered from editor content.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-text-style

#### Patch Changes

- 45e1e85: Prevent extra CSS declarations from being rendered from editor content.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-link

#### Patch Changes

- 45e1e85: Typing spaces after a link no longer extends the link, including multiple spaces inserted in one transaction. Formatting changes and undo/redo preserve existing linked whitespace.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/react

#### Patch Changes

- 45e1e85: Fix Enter and Shift-Enter inside React node views on iOS and Android.
- 45e1e85: React and Vue now use matching menu extension versions when installed from a specific release.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/static-renderer

#### Patch Changes

- 45e1e85: Render `<audio>` and `<video>` with a closing tag instead of self-closing them, so browsers no longer nest the following content inside the first audio element.
- 45e1e85: Rendering a node whose `renderHTML` returns several nested child elements no longer adds stray commas between them in the HTML string output.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-collaboration

#### Patch Changes

- 45e1e85: Undoing an input rule restores the Markdown characters that triggered it when using Collaboration.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/vue-2

#### Patch Changes

- 45e1e85: React and Vue now use matching menu extension versions when installed from a specific release.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/vue-3

#### Patch Changes

- 45e1e85: React and Vue now use matching menu extension versions when installed from a specific release.
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/extension-code-block@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/extension-text-style@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/extension-collaboration@3.31.4
  - @tiptap/extension-node-range@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/suggestion@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/extension-text-style@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/extension-text-style@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/suggestion@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/html

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/extension-code@3.31.4
  - @tiptap/extension-list@3.31.4
  - @tiptap/extension-link@3.31.4
  - @tiptap/extension-blockquote@3.31.4
  - @tiptap/extension-bold@3.31.4
  - @tiptap/extension-code-block@3.31.4
  - @tiptap/extension-document@3.31.4
  - @tiptap/extension-hard-break@3.31.4
  - @tiptap/extension-heading@3.31.4
  - @tiptap/extension-horizontal-rule@3.31.4
  - @tiptap/extension-italic@3.31.4
  - @tiptap/extension-paragraph@3.31.4
  - @tiptap/extension-strike@3.31.4
  - @tiptap/extension-text@3.31.4
  - @tiptap/extension-underline@3.31.4
  - @tiptap/extensions@3.31.4
  - @tiptap/extension-list-item@3.31.4
  - @tiptap/extension-list-keymap@3.31.4
  - @tiptap/extension-bullet-list@3.31.4
  - @tiptap/extension-ordered-list@3.31.4
  - @tiptap/extension-dropcursor@3.31.4
  - @tiptap/extension-gapcursor@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/core@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/extension-table@3.31.4

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/extension-table@3.31.4

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/extension-table@3.31.4

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-list@3.31.4

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-list@3.31.4

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-list@3.31.4

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-list@3.31.4

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-list@3.31.4

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-list@3.31.4

### @tiptap/extension-color

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-text-style@3.31.4

### @tiptap/extension-font-family

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/extension-text-style@3.31.4

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [45e1e85]
- Updated dependencies [45e1e85]
  - @tiptap/react@3.31.4
  - @tiptap/extension-drag-handle@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/vue-2@3.31.4
  - @tiptap/extension-drag-handle@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [45e1e85]
  - @tiptap/vue-3@3.31.4
  - @tiptap/extension-drag-handle@3.31.4
  - @tiptap/pm@3.31.4

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.31.4

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.31.4

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.31.4

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.31.4

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.31.4

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.31.4

## v3.31.3

### @tiptap/extension-collaboration-caret

#### Patch Changes

- 3653ac2: Fixed a bug which allowed potentially unsafe color values being sent by other clients. Those unsafe colors received from collaboration users are now ignored.
- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/react

#### Patch Changes

- 3653ac2: Fix a TypeScript error (TS2694) in the shipped type declarations when `skipLibCheck` is turned off.
- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [3653ac2]
  - @tiptap/react@3.31.3
  - @tiptap/extension-drag-handle@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.31.3

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.31.3

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.31.3

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.31.3

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.31.3

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.31.3

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.31.3

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.31.3

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.31.3

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.31.3

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.31.3

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.31.3

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.31.3

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.31.3

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.31.3

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/extension-code-block@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.31.3

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/extension-text-style@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/extension-collaboration@3.31.3
  - @tiptap/extension-node-range@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.31.3
  - @tiptap/pm@3.31.3
  - @tiptap/vue-2@3.31.3

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.31.3
  - @tiptap/pm@3.31.3
  - @tiptap/vue-3@3.31.3

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3
  - @tiptap/suggestion@3.31.3

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/extension-text-style@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-find-and-replace

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.31.3

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/extension-text-style@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3
  - @tiptap/suggestion@3.31.3

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.31.3

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-ruby-text

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.31.3

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/starter-kit

#### Patch Changes

- @tiptap/extension-dropcursor@3.31.3
  - @tiptap/extension-gapcursor@3.31.3
  - @tiptap/extension-list-item@3.31.3
  - @tiptap/extension-list-keymap@3.31.3
  - @tiptap/core@3.31.3
  - @tiptap/extension-blockquote@3.31.3
  - @tiptap/extension-bold@3.31.3
  - @tiptap/extension-bullet-list@3.31.3
  - @tiptap/extension-code@3.31.3
  - @tiptap/extension-code-block@3.31.3
  - @tiptap/extension-document@3.31.3
  - @tiptap/extension-hard-break@3.31.3
  - @tiptap/extension-heading@3.31.3
  - @tiptap/extension-horizontal-rule@3.31.3
  - @tiptap/extension-italic@3.31.3
  - @tiptap/extension-link@3.31.3
  - @tiptap/extension-list@3.31.3
  - @tiptap/extension-ordered-list@3.31.3
  - @tiptap/extension-paragraph@3.31.3
  - @tiptap/extension-strike@3.31.3
  - @tiptap/extension-text@3.31.3
  - @tiptap/extension-underline@3.31.3
  - @tiptap/extensions@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.31.3
  - @tiptap/pm@3.31.3

## v3.31.2

### @tiptap/pm

#### Patch Changes

- c56b4c9: Bump `prosemirror-view` to `^1.42.3`, which fixes an XSS vulnerability where pasting crafted HTML could run arbitrary JavaScript (GHSA-c8x8-7fp4-3x9w).

### @tiptap/core

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/extension-code-block@3.31.2

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/extension-text-style@3.31.2

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/extension-collaboration@3.31.2
  - @tiptap/extension-node-range@3.31.2

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/extension-drag-handle@3.31.2
  - @tiptap/react@3.31.2

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/extension-drag-handle@3.31.2
  - @tiptap/vue-2@3.31.2

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/extension-drag-handle@3.31.2
  - @tiptap/vue-3@3.31.2

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/suggestion@3.31.2

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/extension-text-style@3.31.2

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/extension-text-style@3.31.2

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/suggestion@3.31.2

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/html

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/react

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2
  - @tiptap/extension-blockquote@3.31.2
  - @tiptap/extension-code-block@3.31.2
  - @tiptap/extension-horizontal-rule@3.31.2
  - @tiptap/extension-link@3.31.2
  - @tiptap/extension-list@3.31.2
  - @tiptap/extensions@3.31.2
  - @tiptap/extension-bold@3.31.2
  - @tiptap/extension-code@3.31.2
  - @tiptap/extension-document@3.31.2
  - @tiptap/extension-hard-break@3.31.2
  - @tiptap/extension-heading@3.31.2
  - @tiptap/extension-italic@3.31.2
  - @tiptap/extension-paragraph@3.31.2
  - @tiptap/extension-strike@3.31.2
  - @tiptap/extension-text@3.31.2
  - @tiptap/extension-underline@3.31.2
  - @tiptap/extension-list-item@3.31.2
  - @tiptap/extension-list-keymap@3.31.2
  - @tiptap/extension-bullet-list@3.31.2
  - @tiptap/extension-ordered-list@3.31.2
  - @tiptap/extension-dropcursor@3.31.2
  - @tiptap/extension-gapcursor@3.31.2

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [c56b4c9]
  - @tiptap/pm@3.31.2
  - @tiptap/core@3.31.2

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.31.2

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.31.2

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.31.2

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.31.2

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.31.2

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.31.2

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.31.2

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.31.2

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.31.2

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.31.2

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.31.2

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.31.2

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.31.2

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.31.2

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.31.2

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.31.2

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.31.2

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.31.2

## v3.31.1

### @tiptap/core

#### Patch Changes

- 625b0cd: Fix freezes in framework-based node views on iOS and Android
- @tiptap/pm@3.31.1

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/extension-code-block@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/extension-text-style@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/extension-collaboration@3.31.1
  - @tiptap/extension-node-range@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/suggestion@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/extension-text-style@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/extension-text-style@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/suggestion@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/html

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/react

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/extension-blockquote@3.31.1
  - @tiptap/extension-bold@3.31.1
  - @tiptap/extension-code@3.31.1
  - @tiptap/extension-code-block@3.31.1
  - @tiptap/extension-document@3.31.1
  - @tiptap/extension-hard-break@3.31.1
  - @tiptap/extension-heading@3.31.1
  - @tiptap/extension-horizontal-rule@3.31.1
  - @tiptap/extension-italic@3.31.1
  - @tiptap/extension-link@3.31.1
  - @tiptap/extension-list@3.31.1
  - @tiptap/extension-paragraph@3.31.1
  - @tiptap/extension-strike@3.31.1
  - @tiptap/extension-text@3.31.1
  - @tiptap/extension-underline@3.31.1
  - @tiptap/extensions@3.31.1
  - @tiptap/extension-list-item@3.31.1
  - @tiptap/extension-list-keymap@3.31.1
  - @tiptap/extension-bullet-list@3.31.1
  - @tiptap/extension-ordered-list@3.31.1
  - @tiptap/extension-dropcursor@3.31.1
  - @tiptap/extension-gapcursor@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [625b0cd]
  - @tiptap/core@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.31.1
  - @tiptap/react@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.31.1
  - @tiptap/vue-2@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.31.1
  - @tiptap/vue-3@3.31.1
  - @tiptap/pm@3.31.1

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.31.1

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.31.1

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.31.1

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.31.1

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.31.1

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.31.1

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.31.1

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.31.1

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.31.1

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.31.1

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.31.1

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.31.1

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.31.1

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.31.1

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.31.1

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.31.1

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.31.1

## v3.31.0

### @tiptap/react

#### Minor Changes

- e7bf804: Align `selected` with ProseMirror node selections by default, expose text selections through `selectionInside`, and keep `selectedOnTextSelection` compatible.

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [e7bf804]
  - @tiptap/react@3.31.0
  - @tiptap/extension-drag-handle@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.31.0

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.31.0

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.31.0

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.31.0

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.31.0

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.31.0

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.31.0

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.31.0

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.31.0

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.31.0

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.31.0

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.31.0

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.31.0

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.31.0

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.31.0

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/extension-code-block@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.31.0

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/extension-text-style@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/extension-collaboration@3.31.0
  - @tiptap/extension-node-range@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.31.0
  - @tiptap/pm@3.31.0
  - @tiptap/vue-2@3.31.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.31.0
  - @tiptap/pm@3.31.0
  - @tiptap/vue-3@3.31.0

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0
  - @tiptap/suggestion@3.31.0

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/extension-text-style@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-find-and-replace

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.31.0

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/extension-text-style@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0
  - @tiptap/suggestion@3.31.0

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.31.0

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-ruby-text

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.31.0

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/starter-kit

#### Patch Changes

- @tiptap/extension-dropcursor@3.31.0
  - @tiptap/extension-gapcursor@3.31.0
  - @tiptap/extension-list-item@3.31.0
  - @tiptap/extension-list-keymap@3.31.0
  - @tiptap/core@3.31.0
  - @tiptap/extension-blockquote@3.31.0
  - @tiptap/extension-bold@3.31.0
  - @tiptap/extension-bullet-list@3.31.0
  - @tiptap/extension-code@3.31.0
  - @tiptap/extension-code-block@3.31.0
  - @tiptap/extension-document@3.31.0
  - @tiptap/extension-hard-break@3.31.0
  - @tiptap/extension-heading@3.31.0
  - @tiptap/extension-horizontal-rule@3.31.0
  - @tiptap/extension-italic@3.31.0
  - @tiptap/extension-link@3.31.0
  - @tiptap/extension-list@3.31.0
  - @tiptap/extension-ordered-list@3.31.0
  - @tiptap/extension-paragraph@3.31.0
  - @tiptap/extension-strike@3.31.0
  - @tiptap/extension-text@3.31.0
  - @tiptap/extension-underline@3.31.0
  - @tiptap/extensions@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.31.0
  - @tiptap/pm@3.31.0

## v3.30.6

### @tiptap/core

#### Patch Changes

- afb3fcc: Nested lists exported to Markdown now keep their hierarchy when the file is read back by other Markdown tools.
- @tiptap/pm@3.30.6

### @tiptap/extension-list

#### Patch Changes

- afb3fcc: Nested lists exported to Markdown now keep their hierarchy when the file is read back by other Markdown tools.
- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-youtube

#### Patch Changes

- afb3fcc: Pasting a YouTube iframe without a `src` attribute no longer crashes the editor. The embed is kept without a source.
- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/markdown

#### Patch Changes

- afb3fcc: Fix Markdown serialization of whitespace-only marked text.
- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/react

#### Patch Changes

- afb3fcc: Reduce overhead in React node views on documents with many nodes.
- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/extension-code-block@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/extension-text-style@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/extension-collaboration@3.30.6
  - @tiptap/extension-node-range@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/suggestion@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/extension-text-style@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/extension-text-style@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/suggestion@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/html

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/extension-list@3.30.6
  - @tiptap/extension-blockquote@3.30.6
  - @tiptap/extension-bold@3.30.6
  - @tiptap/extension-code@3.30.6
  - @tiptap/extension-code-block@3.30.6
  - @tiptap/extension-document@3.30.6
  - @tiptap/extension-hard-break@3.30.6
  - @tiptap/extension-heading@3.30.6
  - @tiptap/extension-horizontal-rule@3.30.6
  - @tiptap/extension-italic@3.30.6
  - @tiptap/extension-link@3.30.6
  - @tiptap/extension-paragraph@3.30.6
  - @tiptap/extension-strike@3.30.6
  - @tiptap/extension-text@3.30.6
  - @tiptap/extension-underline@3.30.6
  - @tiptap/extensions@3.30.6
  - @tiptap/extension-list-item@3.30.6
  - @tiptap/extension-list-keymap@3.30.6
  - @tiptap/extension-bullet-list@3.30.6
  - @tiptap/extension-ordered-list@3.30.6
  - @tiptap/extension-dropcursor@3.30.6
  - @tiptap/extension-gapcursor@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/core@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/extension-list@3.30.6

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/extension-list@3.30.6

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/extension-list@3.30.6

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/extension-list@3.30.6

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/extension-list@3.30.6

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/extension-list@3.30.6

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [afb3fcc]
  - @tiptap/react@3.30.6
  - @tiptap/extension-drag-handle@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.6
  - @tiptap/vue-2@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.6
  - @tiptap/vue-3@3.30.6
  - @tiptap/pm@3.30.6

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.30.6

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.30.6

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.30.6

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.30.6

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.30.6

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.30.6

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.30.6

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.30.6

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.30.6

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.30.6

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.30.6

## v3.30.5

### @tiptap/core

#### Patch Changes

- d0d499b: Fix a denial-of-service risk where crafted block or inline Markdown attributes could consume excessive CPU and block the browser or server event loop.
- @tiptap/pm@3.30.5

### @tiptap/extension-mention

#### Patch Changes

- d0d499b: Fix a denial-of-service risk where crafted block or inline Markdown attributes could consume excessive CPU and block the browser or server event loop.
- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/suggestion@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/extension-code-block@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/extension-text-style@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/extension-collaboration@3.30.5
  - @tiptap/extension-node-range@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/suggestion@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/extension-text-style@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/extension-text-style@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/html

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/react

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/extension-blockquote@3.30.5
  - @tiptap/extension-bold@3.30.5
  - @tiptap/extension-code@3.30.5
  - @tiptap/extension-code-block@3.30.5
  - @tiptap/extension-document@3.30.5
  - @tiptap/extension-hard-break@3.30.5
  - @tiptap/extension-heading@3.30.5
  - @tiptap/extension-horizontal-rule@3.30.5
  - @tiptap/extension-italic@3.30.5
  - @tiptap/extension-link@3.30.5
  - @tiptap/extension-list@3.30.5
  - @tiptap/extension-paragraph@3.30.5
  - @tiptap/extension-strike@3.30.5
  - @tiptap/extension-text@3.30.5
  - @tiptap/extension-underline@3.30.5
  - @tiptap/extensions@3.30.5
  - @tiptap/extension-list-item@3.30.5
  - @tiptap/extension-list-keymap@3.30.5
  - @tiptap/extension-bullet-list@3.30.5
  - @tiptap/extension-ordered-list@3.30.5
  - @tiptap/extension-dropcursor@3.30.5
  - @tiptap/extension-gapcursor@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [d0d499b]
  - @tiptap/core@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.5
  - @tiptap/react@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.5
  - @tiptap/vue-2@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.5
  - @tiptap/vue-3@3.30.5
  - @tiptap/pm@3.30.5

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.30.5

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.30.5

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.30.5

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.30.5

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.30.5

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.30.5

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.30.5

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.30.5

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.30.5

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.30.5

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.30.5

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.30.5

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.30.5

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.30.5

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.30.5

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.30.5

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.30.5

## v3.30.4

### @tiptap/core

#### Patch Changes

- 01d7af8: Prevent untrusted HTML attributes from changing an object's prototype when merged with `mergeAttributes`.
- @tiptap/pm@3.30.4

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/extension-code-block@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/extension-text-style@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/extension-collaboration@3.30.4
  - @tiptap/extension-node-range@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/suggestion@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/extension-text-style@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/extension-text-style@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/suggestion@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/html

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/react

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/extension-blockquote@3.30.4
  - @tiptap/extension-bold@3.30.4
  - @tiptap/extension-code@3.30.4
  - @tiptap/extension-code-block@3.30.4
  - @tiptap/extension-document@3.30.4
  - @tiptap/extension-hard-break@3.30.4
  - @tiptap/extension-heading@3.30.4
  - @tiptap/extension-horizontal-rule@3.30.4
  - @tiptap/extension-italic@3.30.4
  - @tiptap/extension-link@3.30.4
  - @tiptap/extension-list@3.30.4
  - @tiptap/extension-paragraph@3.30.4
  - @tiptap/extension-strike@3.30.4
  - @tiptap/extension-text@3.30.4
  - @tiptap/extension-underline@3.30.4
  - @tiptap/extensions@3.30.4
  - @tiptap/extension-list-item@3.30.4
  - @tiptap/extension-list-keymap@3.30.4
  - @tiptap/extension-bullet-list@3.30.4
  - @tiptap/extension-ordered-list@3.30.4
  - @tiptap/extension-dropcursor@3.30.4
  - @tiptap/extension-gapcursor@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [01d7af8]
  - @tiptap/core@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.4
  - @tiptap/react@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.4
  - @tiptap/vue-2@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.4
  - @tiptap/vue-3@3.30.4
  - @tiptap/pm@3.30.4

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.30.4

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.30.4

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.30.4

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.30.4

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.30.4

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.30.4

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.30.4

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.30.4

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.30.4

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.30.4

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.30.4

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.30.4

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.30.4

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.30.4

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.30.4

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.30.4

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.30.4

## v3.30.3

### @tiptap/extension-text-style

#### Patch Changes

- f434577: Unsetting one text style inside a blockquote no longer removes the other text styles in it.
- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-youtube

#### Patch Changes

- f434577: YouTube live URLs (`/live/<id>`) now embed the video.
- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/core

#### Patch Changes

- f434577: Fix JSX runtime to properly render nested sibling elements by spreading children arrays into DOMOutputSpec
- @tiptap/pm@3.30.3

### @tiptap/react

#### Patch Changes

- f434577: Fix ReactNodeViewRenderer crash when contentComponent is not available
- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/ai-toolkit

#### Minor Changes

- f434577: Add the `AiInsertReveal` extension (`@tiptap/ai-toolkit/streaming-reveal`) to fade in text as the AI streams it into a collaborative document.

### @tiptap/extension-color

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/extension-text-style@3.30.3

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [f434577]
- Updated dependencies [f434577]
  - @tiptap/extension-text-style@3.30.3
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [f434577]
- Updated dependencies [f434577]
  - @tiptap/extension-text-style@3.30.3
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-font-family

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/extension-text-style@3.30.3

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [f434577]
- Updated dependencies [f434577]
  - @tiptap/extension-text-style@3.30.3
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/extension-code-block@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/extension-collaboration@3.30.3
  - @tiptap/extension-node-range@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/suggestion@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/suggestion@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/html

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/extension-blockquote@3.30.3
  - @tiptap/extension-bold@3.30.3
  - @tiptap/extension-code@3.30.3
  - @tiptap/extension-code-block@3.30.3
  - @tiptap/extension-document@3.30.3
  - @tiptap/extension-hard-break@3.30.3
  - @tiptap/extension-heading@3.30.3
  - @tiptap/extension-horizontal-rule@3.30.3
  - @tiptap/extension-italic@3.30.3
  - @tiptap/extension-link@3.30.3
  - @tiptap/extension-list@3.30.3
  - @tiptap/extension-paragraph@3.30.3
  - @tiptap/extension-strike@3.30.3
  - @tiptap/extension-text@3.30.3
  - @tiptap/extension-underline@3.30.3
  - @tiptap/extensions@3.30.3
  - @tiptap/extension-list-item@3.30.3
  - @tiptap/extension-list-keymap@3.30.3
  - @tiptap/extension-bullet-list@3.30.3
  - @tiptap/extension-ordered-list@3.30.3
  - @tiptap/extension-dropcursor@3.30.3
  - @tiptap/extension-gapcursor@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/core@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/react@3.30.3
  - @tiptap/extension-drag-handle@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/server-ai-toolkit

#### Patch Changes

- Updated dependencies [f434577]
  - @tiptap/ai-toolkit@0.4.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.3
  - @tiptap/vue-2@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.3
  - @tiptap/vue-3@3.30.3
  - @tiptap/pm@3.30.3

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.30.3

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.30.3

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.30.3

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.30.3

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.30.3

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.30.3

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.30.3

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.30.3

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.30.3

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.30.3

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.30.3

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.30.3

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.30.3

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.30.3

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.30.3

## v3.30.2

### @tiptap/core

#### Patch Changes

- 214a140: Keep mixed JSX children as separate siblings in DOM output.
- 214a140: Fixed a bug where `editor.chain` and `editor.can` can not be accessed on editor initialization
- @tiptap/pm@3.30.2

### @tiptap/extension-image

#### Patch Changes

- 214a140: Fix resizable images staying hidden when the image is cached or fails to load.
- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/extension-code-block@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/extension-text-style@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/extension-collaboration@3.30.2
  - @tiptap/extension-node-range@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/suggestion@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/extension-text-style@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/extension-text-style@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/suggestion@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/html

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/react

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/extension-blockquote@3.30.2
  - @tiptap/extension-bold@3.30.2
  - @tiptap/extension-code@3.30.2
  - @tiptap/extension-code-block@3.30.2
  - @tiptap/extension-document@3.30.2
  - @tiptap/extension-hard-break@3.30.2
  - @tiptap/extension-heading@3.30.2
  - @tiptap/extension-horizontal-rule@3.30.2
  - @tiptap/extension-italic@3.30.2
  - @tiptap/extension-link@3.30.2
  - @tiptap/extension-list@3.30.2
  - @tiptap/extension-paragraph@3.30.2
  - @tiptap/extension-strike@3.30.2
  - @tiptap/extension-text@3.30.2
  - @tiptap/extension-underline@3.30.2
  - @tiptap/extensions@3.30.2
  - @tiptap/extension-list-item@3.30.2
  - @tiptap/extension-list-keymap@3.30.2
  - @tiptap/extension-bullet-list@3.30.2
  - @tiptap/extension-ordered-list@3.30.2
  - @tiptap/extension-dropcursor@3.30.2
  - @tiptap/extension-gapcursor@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [214a140]
- Updated dependencies [214a140]
  - @tiptap/core@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.2
  - @tiptap/react@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.2
  - @tiptap/vue-2@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.2
  - @tiptap/vue-3@3.30.2
  - @tiptap/pm@3.30.2

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.30.2

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.30.2

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.30.2

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.30.2

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.30.2

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.30.2

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.30.2

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.30.2

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.30.2

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.30.2

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.30.2

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.30.2

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.30.2

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.30.2

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.30.2

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.30.2

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.30.2

## v3.30.1

### @tiptap/extension-table

#### Patch Changes

- abc8828: Fixed table markdown pipe escaping so the extension loads on older Safari and iOS versions (WebKit before Safari 16.4).
- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/core

#### Patch Changes

- abc8828: Added new ProseMirror helpers that check whether a value is a specific ProseMirror type.
- @tiptap/pm@3.30.1

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/extension-table@3.30.1

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/extension-table@3.30.1

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/extension-table@3.30.1

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/extension-code-block@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/extension-text-style@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/extension-collaboration@3.30.1
  - @tiptap/extension-node-range@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/suggestion@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/extension-text-style@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/extension-text-style@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/suggestion@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/html

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/react

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/extension-blockquote@3.30.1
  - @tiptap/extension-bold@3.30.1
  - @tiptap/extension-code@3.30.1
  - @tiptap/extension-code-block@3.30.1
  - @tiptap/extension-document@3.30.1
  - @tiptap/extension-hard-break@3.30.1
  - @tiptap/extension-heading@3.30.1
  - @tiptap/extension-horizontal-rule@3.30.1
  - @tiptap/extension-italic@3.30.1
  - @tiptap/extension-link@3.30.1
  - @tiptap/extension-list@3.30.1
  - @tiptap/extension-paragraph@3.30.1
  - @tiptap/extension-strike@3.30.1
  - @tiptap/extension-text@3.30.1
  - @tiptap/extension-underline@3.30.1
  - @tiptap/extensions@3.30.1
  - @tiptap/extension-list-item@3.30.1
  - @tiptap/extension-list-keymap@3.30.1
  - @tiptap/extension-bullet-list@3.30.1
  - @tiptap/extension-ordered-list@3.30.1
  - @tiptap/extension-dropcursor@3.30.1
  - @tiptap/extension-gapcursor@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [abc8828]
  - @tiptap/core@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.1
  - @tiptap/react@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.1
  - @tiptap/vue-2@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.30.1
  - @tiptap/vue-3@3.30.1
  - @tiptap/pm@3.30.1

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.30.1

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.30.1

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.30.1

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.30.1

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.30.1

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.30.1

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.30.1

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.30.1

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.30.1

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.30.1

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.30.1

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.30.1

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.30.1

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.30.1

## v3.30.0

### @tiptap/vue-2

#### Minor Changes

- ceb0dac: **New Decorations API**
  
  Finally the decorations API is here! Even though Decorations itself are nothing new in ProseMirror, the new API makes it much easier to use them in Tiptap without leaving your extensions.
  
  Decorations change how the document looks without changing the document itself. Highlighting search results, marking spelling mistakes, showing collaborator cursors, putting a drag handle next to every block.
  
  Until now you had to write a ProseMirror plugin by hand for this, keep the decoration set in plugin state, and map it forward on every transaction. Extensions can now declare decorations directly with a new `addDecorations()` hook.
  
  ```js
  addDecorations() {
    return {
      create: ({ state }) =>
        // findMatches can be any function that returns an array of { from, to } ranges
        findMatches(state.doc).map(match =>
          Decoration.Inline(match.from, match.to, { class: 'highlight' }),
        ),
    }
  }
  ```
  
  There are three kinds. `Decoration.Inline()` styles a range of text. `Decoration.Node()` puts attributes on a block's DOM element. `Decoration.Widget()` renders your own element at a single position.
  
  Every extension that declares decorations is collected into one plugin, so several extensions can decorate the same document without fighting over it.
  
  **Doing less work on every keystroke**
  
  By default decorations are rebuilt whenever the document changes. That is fine for small documents and wasteful for large ones, so there are two ways to narrow it down.
  
  `shouldUpdate()` skips transactions you do not care about. If your decorations only depend on headings, ignore everything else.
  
  `update: 'changedRanges'` together with `createInRange()` only rescans the blocks that actually changed. On a long document this is the difference between scanning the whole thing on every keystroke and scanning one paragraph.
  
  For decorations driven by data outside the editor, like comments loaded from a server, use `update: 'manual'` and refresh them yourself with `editor.commands.updateDecorations()`.
  
  **React and Vue components as widgets**
  
  `ReactWidgetRenderer` and `VueWidgetRenderer` render a real component into a widget decoration, inside your existing app context. Providers, context and stores work as usual.
  
  Widgets take a `key`. Reuse the same key and the component instance stays mounted while the document changes around it, so local state such as an open menu, a counter or a half-typed input survives editing. Use a stable id from your own data, not a position or a list index, otherwise the component remounts and loses that state.
  
  Widgets also accept the ProseMirror options `side`, `relaxedSide`, `stopEvent` and `ignoreSelection`.
  
  **Documentation**
  
  - [Decorations](https://tiptap.dev/docs/editor/core-concepts/decorations)
  - [Decorations with React](https://tiptap.dev/docs/guides/decorations-react)
  - [Decorations with Vue](https://tiptap.dev/docs/guides/decorations-vue)
  - [API Documentation](https://tiptap.dev/docs/editor/api/decorations)

#### Patch Changes

- ceb0dac: Fix FloatingMenu not registering when the editor prop is provided synchronously, which prevented the menu from appearing
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-list

#### Minor Changes

- ceb0dac: `ListKeymap` now registers a `Tab` shortcut that sinks a top-level textblock into the previous list's last item. Pressing Tab at the start of a paragraph right after a bullet/ordered/task list moves the paragraph inside the last list item. The handler does nothing when the cursor is already inside a list item (`sinkListItem` keeps working), when there is no list before the paragraph, when the caret is mid-textblock, or when the selection is not a text selection (for example a gap cursor).
  
  `@tiptap/core` also exposes a new `getPreviousBlockSibling($pos)` helper that returns the block-level sibling before the cursor's textblock, or null at the first child of the block parent.

#### Patch Changes

- ceb0dac: Parse block math that follows an ordered list item without a blank line, both after the list and indented inside the item, instead of pulling it into the item's text.
- ceb0dac: TaskItem: the checkbox label now also fills the wrapping label element, so accessibility audits no longer flag it as empty.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/core

#### Minor Changes

- ceb0dac: `ListKeymap` now registers a `Tab` shortcut that sinks a top-level textblock into the previous list's last item. Pressing Tab at the start of a paragraph right after a bullet/ordered/task list moves the paragraph inside the last list item. The handler does nothing when the cursor is already inside a list item (`sinkListItem` keeps working), when there is no list before the paragraph, when the caret is mid-textblock, or when the selection is not a text selection (for example a gap cursor).
  
  `@tiptap/core` also exposes a new `getPreviousBlockSibling($pos)` helper that returns the block-level sibling before the cursor's textblock, or null at the first child of the block parent.
- ceb0dac: **New Decorations API**
  
  Finally the decorations API is here! Even though Decorations itself are nothing new in ProseMirror, the new API makes it much easier to use them in Tiptap without leaving your extensions.
  
  Decorations change how the document looks without changing the document itself. Highlighting search results, marking spelling mistakes, showing collaborator cursors, putting a drag handle next to every block.
  
  Until now you had to write a ProseMirror plugin by hand for this, keep the decoration set in plugin state, and map it forward on every transaction. Extensions can now declare decorations directly with a new `addDecorations()` hook.
  
  ```js
  addDecorations() {
    return {
      create: ({ state }) =>
        // findMatches can be any function that returns an array of { from, to } ranges
        findMatches(state.doc).map(match =>
          Decoration.Inline(match.from, match.to, { class: 'highlight' }),
        ),
    }
  }
  ```
  
  There are three kinds. `Decoration.Inline()` styles a range of text. `Decoration.Node()` puts attributes on a block's DOM element. `Decoration.Widget()` renders your own element at a single position.
  
  Every extension that declares decorations is collected into one plugin, so several extensions can decorate the same document without fighting over it.
  
  **Doing less work on every keystroke**
  
  By default decorations are rebuilt whenever the document changes. That is fine for small documents and wasteful for large ones, so there are two ways to narrow it down.
  
  `shouldUpdate()` skips transactions you do not care about. If your decorations only depend on headings, ignore everything else.
  
  `update: 'changedRanges'` together with `createInRange()` only rescans the blocks that actually changed. On a long document this is the difference between scanning the whole thing on every keystroke and scanning one paragraph.
  
  For decorations driven by data outside the editor, like comments loaded from a server, use `update: 'manual'` and refresh them yourself with `editor.commands.updateDecorations()`.
  
  **React and Vue components as widgets**
  
  `ReactWidgetRenderer` and `VueWidgetRenderer` render a real component into a widget decoration, inside your existing app context. Providers, context and stores work as usual.
  
  Widgets take a `key`. Reuse the same key and the component instance stays mounted while the document changes around it, so local state such as an open menu, a counter or a half-typed input survives editing. Use a stable id from your own data, not a position or a list index, otherwise the component remounts and loses that state.
  
  Widgets also accept the ProseMirror options `side`, `relaxedSide`, `stopEvent` and `ignoreSelection`.
  
  **Documentation**
  
  - [Decorations](https://tiptap.dev/docs/editor/core-concepts/decorations)
  - [Decorations with React](https://tiptap.dev/docs/guides/decorations-react)
  - [Decorations with Vue](https://tiptap.dev/docs/guides/decorations-vue)
  - [API Documentation](https://tiptap.dev/docs/editor/api/decorations)

#### Patch Changes

- ceb0dac: Fixed `insertContent`, `insertContentAt` and `setContent` failing when prosemirror-model is loaded more than once.
- Updated dependencies [ceb0dac]
  - @tiptap/pm@3.30.0

### @tiptap/starter-kit

#### Patch Changes

- ceb0dac: StarterKit now pins its bundled `@tiptap/*` dependencies to the exact version it was released with, so installing a specific StarterKit version gives you that version's extension set instead of the newest one.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/extension-list@3.30.0
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-blockquote@3.30.0
  - @tiptap/extension-list-item@3.30.0
  - @tiptap/extension-list-keymap@3.30.0
  - @tiptap/extension-bullet-list@3.30.0
  - @tiptap/extension-ordered-list@3.30.0
  - @tiptap/extension-bold@3.30.0
  - @tiptap/extension-code@3.30.0
  - @tiptap/extension-code-block@3.30.0
  - @tiptap/extension-document@3.30.0
  - @tiptap/extension-hard-break@3.30.0
  - @tiptap/extension-heading@3.30.0
  - @tiptap/extension-horizontal-rule@3.30.0
  - @tiptap/extension-italic@3.30.0
  - @tiptap/extension-link@3.30.0
  - @tiptap/extension-paragraph@3.30.0
  - @tiptap/extension-strike@3.30.0
  - @tiptap/extension-text@3.30.0
  - @tiptap/extension-underline@3.30.0
  - @tiptap/extensions@3.30.0
  - @tiptap/extension-dropcursor@3.30.0
  - @tiptap/extension-gapcursor@3.30.0

### @tiptap/react

#### Minor Changes

- ceb0dac: **New Decorations API**
  
  Finally the decorations API is here! Even though Decorations itself are nothing new in ProseMirror, the new API makes it much easier to use them in Tiptap without leaving your extensions.
  
  Decorations change how the document looks without changing the document itself. Highlighting search results, marking spelling mistakes, showing collaborator cursors, putting a drag handle next to every block.
  
  Until now you had to write a ProseMirror plugin by hand for this, keep the decoration set in plugin state, and map it forward on every transaction. Extensions can now declare decorations directly with a new `addDecorations()` hook.
  
  ```js
  addDecorations() {
    return {
      create: ({ state }) =>
        // findMatches can be any function that returns an array of { from, to } ranges
        findMatches(state.doc).map(match =>
          Decoration.Inline(match.from, match.to, { class: 'highlight' }),
        ),
    }
  }
  ```
  
  There are three kinds. `Decoration.Inline()` styles a range of text. `Decoration.Node()` puts attributes on a block's DOM element. `Decoration.Widget()` renders your own element at a single position.
  
  Every extension that declares decorations is collected into one plugin, so several extensions can decorate the same document without fighting over it.
  
  **Doing less work on every keystroke**
  
  By default decorations are rebuilt whenever the document changes. That is fine for small documents and wasteful for large ones, so there are two ways to narrow it down.
  
  `shouldUpdate()` skips transactions you do not care about. If your decorations only depend on headings, ignore everything else.
  
  `update: 'changedRanges'` together with `createInRange()` only rescans the blocks that actually changed. On a long document this is the difference between scanning the whole thing on every keystroke and scanning one paragraph.
  
  For decorations driven by data outside the editor, like comments loaded from a server, use `update: 'manual'` and refresh them yourself with `editor.commands.updateDecorations()`.
  
  **React and Vue components as widgets**
  
  `ReactWidgetRenderer` and `VueWidgetRenderer` render a real component into a widget decoration, inside your existing app context. Providers, context and stores work as usual.
  
  Widgets take a `key`. Reuse the same key and the component instance stays mounted while the document changes around it, so local state such as an open menu, a counter or a half-typed input survives editing. Use a stable id from your own data, not a position or a list index, otherwise the component remounts and loses that state.
  
  Widgets also accept the ProseMirror options `side`, `relaxedSide`, `stopEvent` and `ignoreSelection`.
  
  **Documentation**
  
  - [Decorations](https://tiptap.dev/docs/editor/core-concepts/decorations)
  - [Decorations with React](https://tiptap.dev/docs/guides/decorations-react)
  - [Decorations with Vue](https://tiptap.dev/docs/guides/decorations-vue)
  - [API Documentation](https://tiptap.dev/docs/editor/api/decorations)

#### Patch Changes

- ceb0dac: React node views no longer show the selected state when the selection covers a position the node view has moved away from.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/markdown

#### Patch Changes

- ceb0dac: Markdown with inline HTML such as an unclosed `<b>` tag no longer parses into an invalid document. The tag is dropped and its text is kept.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/static-renderer

#### Patch Changes

- ceb0dac: Fixed table cell and header spans in the React static renderer.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/pm

#### Patch Changes

- ceb0dac: Fix the `./schema-list` export map pointing `types` at `dist/schema/`, which is not emitted. Tools that read the `types` condition directly could not resolve `@tiptap/pm/schema-list`.

### @tiptap/extension-table

#### Patch Changes

- ceb0dac: Deleting the last row or column of a table no longer moves the cursor outside the table when there is content below it.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- ceb0dac: Fixed the React `DragHandle` breaking drag-and-drop when `onNodeChange` is an inline callback, by no longer re-registering its plugin when a callback's identity changes.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/react@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-drag-handle@3.30.0

### @tiptap/extension-mathematics

#### Patch Changes

- ceb0dac: Allow KaTeX 0.18 to be installed with the math extension
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-blockquote

#### Patch Changes

- ceb0dac: Fixed Backspace freezing after merging a paragraph into a blockquote.
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/vue-3

#### Minor Changes

- ceb0dac: **New Decorations API**
  
  Finally the decorations API is here! Even though Decorations itself are nothing new in ProseMirror, the new API makes it much easier to use them in Tiptap without leaving your extensions.
  
  Decorations change how the document looks without changing the document itself. Highlighting search results, marking spelling mistakes, showing collaborator cursors, putting a drag handle next to every block.
  
  Until now you had to write a ProseMirror plugin by hand for this, keep the decoration set in plugin state, and map it forward on every transaction. Extensions can now declare decorations directly with a new `addDecorations()` hook.
  
  ```js
  addDecorations() {
    return {
      create: ({ state }) =>
        // findMatches can be any function that returns an array of { from, to } ranges
        findMatches(state.doc).map(match =>
          Decoration.Inline(match.from, match.to, { class: 'highlight' }),
        ),
    }
  }
  ```
  
  There are three kinds. `Decoration.Inline()` styles a range of text. `Decoration.Node()` puts attributes on a block's DOM element. `Decoration.Widget()` renders your own element at a single position.
  
  Every extension that declares decorations is collected into one plugin, so several extensions can decorate the same document without fighting over it.
  
  **Doing less work on every keystroke**
  
  By default decorations are rebuilt whenever the document changes. That is fine for small documents and wasteful for large ones, so there are two ways to narrow it down.
  
  `shouldUpdate()` skips transactions you do not care about. If your decorations only depend on headings, ignore everything else.
  
  `update: 'changedRanges'` together with `createInRange()` only rescans the blocks that actually changed. On a long document this is the difference between scanning the whole thing on every keystroke and scanning one paragraph.
  
  For decorations driven by data outside the editor, like comments loaded from a server, use `update: 'manual'` and refresh them yourself with `editor.commands.updateDecorations()`.
  
  **React and Vue components as widgets**
  
  `ReactWidgetRenderer` and `VueWidgetRenderer` render a real component into a widget decoration, inside your existing app context. Providers, context and stores work as usual.
  
  Widgets take a `key`. Reuse the same key and the component instance stays mounted while the document changes around it, so local state such as an open menu, a counter or a half-typed input survives editing. Use a stable id from your own data, not a position or a list index, otherwise the component remounts and loses that state.
  
  Widgets also accept the ProseMirror options `side`, `relaxedSide`, `stopEvent` and `ignoreSelection`.
  
  **Documentation**
  
  - [Decorations](https://tiptap.dev/docs/editor/core-concepts/decorations)
  - [Decorations with React](https://tiptap.dev/docs/guides/decorations-react)
  - [Decorations with Vue](https://tiptap.dev/docs/guides/decorations-vue)
  - [API Documentation](https://tiptap.dev/docs/editor/api/decorations)

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/vue-2@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-drag-handle@3.30.0

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/extension-list@3.30.0

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/extension-list@3.30.0

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/extension-list@3.30.0

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/extension-list@3.30.0

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/extension-list@3.30.0

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/extension-list@3.30.0

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-code-block@3.30.0

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-text-style@3.30.0

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-collaboration@3.30.0
  - @tiptap/extension-node-range@3.30.0

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/suggestion@3.30.0

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-text-style@3.30.0

### @tiptap/extension-find-and-replace

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/extension-text-style@3.30.0

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0
  - @tiptap/suggestion@3.30.0

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-ruby-text

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/html

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/core@3.30.0
  - @tiptap/pm@3.30.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [ceb0dac]
- Updated dependencies [ceb0dac]
  - @tiptap/pm@3.30.0
  - @tiptap/vue-3@3.30.0
  - @tiptap/extension-drag-handle@3.30.0

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [ceb0dac]
  - @tiptap/extension-table@3.30.0

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [ceb0dac]
  - @tiptap/extension-table@3.30.0

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [ceb0dac]
  - @tiptap/extension-table@3.30.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.30.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.30.0

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.30.0

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.30.0

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.30.0

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.30.0

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.30.0

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.30.0

## v3.29.2

### @tiptap/react

#### Patch Changes

- 295e220: Fixed the caret jumping back to the previous block when pressing Enter inside a React node view.
- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-find-and-replace

#### Patch Changes

- 295e220: Ensure only the active find-and-replace result keeps the current-result highlight while navigating matches.
- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [295e220]
  - @tiptap/react@3.29.2
  - @tiptap/extension-drag-handle@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.29.2

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.29.2

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.29.2

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.29.2

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.29.2

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.29.2

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.29.2

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.29.2

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.29.2

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.29.2

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.29.2

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.29.2

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.29.2

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.29.2

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.29.2

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/extension-code-block@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.29.2

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/extension-text-style@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/extension-collaboration@3.29.2
  - @tiptap/extension-node-range@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.29.2
  - @tiptap/pm@3.29.2
  - @tiptap/vue-2@3.29.2

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.29.2
  - @tiptap/pm@3.29.2
  - @tiptap/vue-3@3.29.2

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2
  - @tiptap/suggestion@3.29.2

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/extension-text-style@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.29.2

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/extension-text-style@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2
  - @tiptap/suggestion@3.29.2

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.29.2

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-ruby-text

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.29.2

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/starter-kit

#### Patch Changes

- @tiptap/extension-dropcursor@3.29.2
  - @tiptap/extension-gapcursor@3.29.2
  - @tiptap/extension-list-item@3.29.2
  - @tiptap/extension-list-keymap@3.29.2
  - @tiptap/core@3.29.2
  - @tiptap/extension-blockquote@3.29.2
  - @tiptap/extension-bold@3.29.2
  - @tiptap/extension-bullet-list@3.29.2
  - @tiptap/extension-code@3.29.2
  - @tiptap/extension-code-block@3.29.2
  - @tiptap/extension-document@3.29.2
  - @tiptap/extension-hard-break@3.29.2
  - @tiptap/extension-heading@3.29.2
  - @tiptap/extension-horizontal-rule@3.29.2
  - @tiptap/extension-italic@3.29.2
  - @tiptap/extension-link@3.29.2
  - @tiptap/extension-list@3.29.2
  - @tiptap/extension-ordered-list@3.29.2
  - @tiptap/extension-paragraph@3.29.2
  - @tiptap/extension-strike@3.29.2
  - @tiptap/extension-text@3.29.2
  - @tiptap/extension-underline@3.29.2
  - @tiptap/extensions@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.29.2
  - @tiptap/pm@3.29.2

## v3.29.1

### @tiptap/react

#### Patch Changes

- 6d901e7: Fix caret placement after splitting a block rendered with a React NodeView.
- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [6d901e7]
  - @tiptap/react@3.29.1
  - @tiptap/extension-drag-handle@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.29.1

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.29.1

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.29.1

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.29.1

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.29.1

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.29.1

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.29.1

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.29.1

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.29.1

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.29.1

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.29.1

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.29.1

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.29.1

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.29.1

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.29.1

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/extension-code-block@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.29.1

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/extension-text-style@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/extension-collaboration@3.29.1
  - @tiptap/extension-node-range@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.29.1
  - @tiptap/pm@3.29.1
  - @tiptap/vue-2@3.29.1

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.29.1
  - @tiptap/pm@3.29.1
  - @tiptap/vue-3@3.29.1

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1
  - @tiptap/suggestion@3.29.1

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/extension-text-style@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-find-and-replace

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.29.1

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/extension-text-style@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1
  - @tiptap/suggestion@3.29.1

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.29.1

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-ruby-text

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.29.1

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/starter-kit

#### Patch Changes

- @tiptap/extension-dropcursor@3.29.1
  - @tiptap/extension-gapcursor@3.29.1
  - @tiptap/extension-list-item@3.29.1
  - @tiptap/extension-list-keymap@3.29.1
  - @tiptap/core@3.29.1
  - @tiptap/extension-blockquote@3.29.1
  - @tiptap/extension-bold@3.29.1
  - @tiptap/extension-bullet-list@3.29.1
  - @tiptap/extension-code@3.29.1
  - @tiptap/extension-code-block@3.29.1
  - @tiptap/extension-document@3.29.1
  - @tiptap/extension-hard-break@3.29.1
  - @tiptap/extension-heading@3.29.1
  - @tiptap/extension-horizontal-rule@3.29.1
  - @tiptap/extension-italic@3.29.1
  - @tiptap/extension-link@3.29.1
  - @tiptap/extension-list@3.29.1
  - @tiptap/extension-ordered-list@3.29.1
  - @tiptap/extension-paragraph@3.29.1
  - @tiptap/extension-strike@3.29.1
  - @tiptap/extension-text@3.29.1
  - @tiptap/extension-underline@3.29.1
  - @tiptap/extensions@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.29.1
  - @tiptap/pm@3.29.1

## v3.29.0

### @tiptap/extension-ruby-text

#### Minor Changes

- e9942fc: Add official RubyText extension for HTML ruby text annotations with non-editable annotations and mark-based document storage. The click-to-edit annotation editor can be replaced with a custom element via the `renderAnnotationEditor` option.

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/core

#### Patch Changes

- e9942fc: Fix a TypeScript build error in `isAndroid()` where comparing `navigator.platform` against the literal `'Android'` with `===` could fail to compile under some `lib.dom.d.ts` typings ("types have no overlap"). Switched to the same `.includes()` pattern already used by `isiOS()`, which is not affected by this TypeScript narrowing issue. No runtime behavior change.
- e9942fc: Fixed a bug where deleting an `AllSelection` (for example right after Ctrl/Cmd+A) left a lingering "phantom" selection highlight over the emptied document instead of a text cursor. `deleteSelection` now collapses the selection to a cursor.
- e9942fc: Fix input rules crashing when the matched text spans an inline atom node like a mention.
- e9942fc: Node view `getPos()` now returns `undefined` instead of throwing when the position cannot be resolved yet, for example when React 19 renders a node view component while the editor view is still updating.
- e9942fc: Fixed `onContentError` throwing when calling `editor.commands` from inside the handler on initial load with invalid content. The editor now has a usable state (seeded from the stripped fallback document) before `onContentError` fires.
- e9942fc: Fix `editor.$pos()` returning the wrong node inside container nodes, for example the list item instead of the list.
- e9942fc: Add `insertDefaultBlock` to insert the default textblock allowed at a position. It accepts an optional position, attributes, content, and selection-update option.
- Updated dependencies [e9942fc]
  - @tiptap/pm@3.29.0

### @tiptap/extension-find-and-replace

#### Minor Changes

- e9942fc: Added a new `@tiptap/extension-find-and-replace` extension. It searches the document for a term, highlights all matches with decorations, and replaces the current or all matches. Supports case-sensitive, whole-word, and RE2-compatible regex search, plus commands to jump between results. Regex search avoids catastrophic backtracking but does not support lookarounds or backreferences.

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/pm

#### Patch Changes

- e9942fc: Bump `prosemirror-model` to `^1.25.11`, fixing pasting content copied from the editor inserting extra empty paragraphs (a regression introduced in `prosemirror-view` 1.42.0).

### @tiptap/extension-hard-break

#### Patch Changes

- e9942fc: Fixed a bug where inserted hard breaks would not scroll the view on insertion via commands.
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-code-block

#### Patch Changes

- e9942fc: Fixed a bug where pressing `ArrowUp` in a code block that is the first node in the document did nothing, leaving no way to insert content above it. A new default block is now inserted above the code block, mirroring the existing `ArrowDown` behavior. The behavior can be disabled via the new `exitOnArrowUp` option.
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-table

#### Patch Changes

- e9942fc: Fix inserting a table with an empty cell or header (e.g. via `insertContent`/`insertContentAt`) throwing `RangeError: Invalid content for node tableCell/tableHeader: <>`. Empty `<td>`/`<th>` elements are now backfilled with the cell's default block content, matching the behavior you already get from `setContent`.
- e9942fc: Keep line breaks inside table cells when serializing to markdown. Hard breaks and paragraph breaks in a cell are now written as `<br>` instead of being collapsed into a space, so they survive a parse/serialize round trip.
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/markdown

#### Patch Changes

- e9942fc: Fixed blank lines being dropped after block elements (headings, tables, etc.) when parsing markdown. Blank lines were being absorbed into the block token instead of being preserved, causing content to lose a blank line on each parse/serialize cycle.
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/react

#### Patch Changes

- e9942fc: Fixed `useEditorState` not re-rendering components when `editor.setEditable()` changes the editor's editable state, since that call only emits an `update` event and never a `transaction`.
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/vue-3

#### Patch Changes

- e9942fc: Fix `<node-view-content as="tbody">` (and similar restricted-content elements) rendering with an extra wrapper `<div>` nested inside them, which broke tables in Vue node views. Note: keep `<node-view-content>` mounted (use `v-show`, not `v-if`) — conditionally remounting it can leave ProseMirror attached to the old element.
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-image

#### Patch Changes

- e9942fc: Fix resizable images not synchronizing rendered attributes after updates
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/static-renderer

#### Patch Changes

- e9942fc: Fix Markdown table serialization for merged cells by preserving the correct column layout for rowspan and colspan.
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-link

#### Minor Changes

- e9942fc: Typing or pasting Markdown link syntax like `[Tiptap](https://tiptap.dev)` or `[Tiptap](https://tiptap.dev "Rich text editor")` can now automatically be converted into a link. The behavior is opt-in, enable it with the new `markdownLinks` option.

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/extension-code-block@3.29.0

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/extension-text-style@3.29.0

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/extension-collaboration@3.29.0
  - @tiptap/extension-node-range@3.29.0

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/suggestion@3.29.0

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/extension-text-style@3.29.0

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/extension-text-style@3.29.0

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/suggestion@3.29.0

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/html

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/pm@3.29.0
  - @tiptap/react@3.29.0
  - @tiptap/extension-drag-handle@3.29.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [e9942fc]
  - @tiptap/pm@3.29.0
  - @tiptap/extension-drag-handle@3.29.0
  - @tiptap/vue-2@3.29.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/pm@3.29.0
  - @tiptap/vue-3@3.29.0
  - @tiptap/extension-drag-handle@3.29.0

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/extension-table@3.29.0

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/extension-table@3.29.0

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/extension-table@3.29.0

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.29.0

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.29.0

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.29.0

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.29.0

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.29.0

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.29.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.29.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.29.0

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.29.0

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.29.0

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.29.0

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.29.0

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.29.0

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.29.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
- Updated dependencies [e9942fc]
  - @tiptap/core@3.29.0
  - @tiptap/pm@3.29.0
  - @tiptap/extension-hard-break@3.29.0
  - @tiptap/extension-code-block@3.29.0
  - @tiptap/extension-link@3.29.0
  - @tiptap/extension-blockquote@3.29.0
  - @tiptap/extension-bold@3.29.0
  - @tiptap/extension-code@3.29.0
  - @tiptap/extension-document@3.29.0
  - @tiptap/extension-heading@3.29.0
  - @tiptap/extension-horizontal-rule@3.29.0
  - @tiptap/extension-italic@3.29.0
  - @tiptap/extension-list@3.29.0
  - @tiptap/extension-paragraph@3.29.0
  - @tiptap/extension-strike@3.29.0
  - @tiptap/extension-text@3.29.0
  - @tiptap/extension-underline@3.29.0
  - @tiptap/extensions@3.29.0
  - @tiptap/extension-list-item@3.29.0
  - @tiptap/extension-list-keymap@3.29.0
  - @tiptap/extension-bullet-list@3.29.0
  - @tiptap/extension-ordered-list@3.29.0
  - @tiptap/extension-dropcursor@3.29.0
  - @tiptap/extension-gapcursor@3.29.0

## v3.28.0

### @tiptap/extension-details

#### Patch Changes

- 8614730: Fix the cursor moving to the details summary after typing in content at the start of a document.
- @tiptap/core@3.28.0
  - @tiptap/extension-text-style@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-list

#### Patch Changes

- 8614730: Fix markdown parsing a line like `(216) 555-1234` as an ordered list. A number followed by `)` mid-line is no longer treated as a list marker.
- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/react

#### Patch Changes

- 8614730: Batch React node view portal store notifications that happen in the same microtask to avoid nested update depth warnings when many node views mount together.
- 8614730: Bind onMount and onUnmount event handlers when initializing an Editor with useEditor hook.
- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- 8614730: Bump @tiptap/y-tiptap version to ensure users use latest version
- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-collaboration

#### Patch Changes

- 8614730: Bump @tiptap/y-tiptap version to ensure users use latest version
- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-drag-handle

#### Patch Changes

- 8614730: Bump @tiptap/y-tiptap version to ensure users use latest version
- Updated dependencies [8614730]
  - @tiptap/extension-collaboration@3.28.0
  - @tiptap/core@3.28.0
  - @tiptap/extension-node-range@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-youtube

#### Minor Changes

- 8614730: Allow string `width` and `height` values like `'100%'` or `'20rem'` in the YouTube extension. Non-numeric values in parsed HTML are now preserved instead of being converted to numbers.

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-list@3.28.0

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-list@3.28.0

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-list@3.28.0

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-list@3.28.0

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-list@3.28.0

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-list@3.28.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [8614730]
- Updated dependencies [8614730]
- Updated dependencies [8614730]
  - @tiptap/react@3.28.0
  - @tiptap/extension-drag-handle@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-drag-handle@3.28.0
  - @tiptap/pm@3.28.0
  - @tiptap/vue-2@3.28.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-drag-handle@3.28.0
  - @tiptap/pm@3.28.0
  - @tiptap/vue-3@3.28.0

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.28.0

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.28.0

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.28.0

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.28.0

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.28.0

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.28.0

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.28.0

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.28.0

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.28.0

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.28.0

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/extension-code-block@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.28.0

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0
  - @tiptap/suggestion@3.28.0

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/extension-text-style@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.28.0

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/extension-text-style@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0
  - @tiptap/suggestion@3.28.0

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.28.0

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [8614730]
  - @tiptap/extension-list@3.28.0
  - @tiptap/extension-list-item@3.28.0
  - @tiptap/extension-list-keymap@3.28.0
  - @tiptap/extension-bullet-list@3.28.0
  - @tiptap/extension-ordered-list@3.28.0
  - @tiptap/extension-dropcursor@3.28.0
  - @tiptap/extension-gapcursor@3.28.0
  - @tiptap/core@3.28.0
  - @tiptap/extension-blockquote@3.28.0
  - @tiptap/extension-bold@3.28.0
  - @tiptap/extension-code@3.28.0
  - @tiptap/extension-code-block@3.28.0
  - @tiptap/extension-document@3.28.0
  - @tiptap/extension-hard-break@3.28.0
  - @tiptap/extension-heading@3.28.0
  - @tiptap/extension-horizontal-rule@3.28.0
  - @tiptap/extension-italic@3.28.0
  - @tiptap/extension-link@3.28.0
  - @tiptap/extension-paragraph@3.28.0
  - @tiptap/extension-strike@3.28.0
  - @tiptap/extension-text@3.28.0
  - @tiptap/extension-underline@3.28.0
  - @tiptap/extensions@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.28.0
  - @tiptap/pm@3.28.0

## v0.3.0

### @tiptap/ai-toolkit

#### Minor Changes

- 0fde1e8: Rename `@tiptap/server-ai-toolkit` to `@tiptap/ai-toolkit`. The former package remains available as a deprecated alias; update imports to use `@tiptap/ai-toolkit`.

### @tiptap/server-ai-toolkit

#### Minor Changes

- 0fde1e8: Rename `@tiptap/server-ai-toolkit` to `@tiptap/ai-toolkit`. The former package remains available as a deprecated alias; update imports to use `@tiptap/ai-toolkit`.

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/ai-toolkit@0.3.0

### @tiptap/extensions

#### Patch Changes

- 0fde1e8: Fixed the `Selection` extension leaving the native browser selection visible on blur, where it overlapped the selection decoration. The native selection is now cleared on blur and restored on focus.
- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-blockquote

#### Patch Changes

- 0fde1e8: Fix a crash when pressing backspace at the very start of the document with a leading image. The blockquote backspace handler dereferenced an undefined parent at the top (doc) level, throwing `TypeError: Cannot read properties of undefined (reading 'type')`. It now bails out so backspace is a no-op at the document start.
- 0fde1e8: Add `@tiptap/pm` as a peer dependency so bundlers resolve ProseMirror packages from the app instead of duplicating `prosemirror-model` inside `@tiptap/extension-blockquote`.
- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-table

#### Patch Changes

- 0fde1e8: Fix `<col width>` in a table's `<colgroup>` being ignored when parsing HTML. The width of the first column was always dropped because the cell index `0` failed a truthiness check, and header cells (`<th>`) never read the colgroup at all. Both table cells and table headers now fall back to the matching `<col>` element's `width` attribute when they have no `colwidth` attribute of their own.
- 0fde1e8: Fix pipe characters inside backtick inline code spans being incorrectly treated as table column delimiters in both leading-pipe and pipeless (no leading `|`) GFM tables. Cells containing expressions like `` `||` `` or `` `a || b` `` now parse correctly instead of splitting into extra columns and losing their code formatting.
- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-list

#### Patch Changes

- 0fde1e8: Fix a markdown parsing bug where a plain bullet (`- item`) nested under a task-list parent (`- [ ]`) was silently dropped from the parsed document. The task-list tokenizer's nested parser stopped at the first non-checkbox line and discarded everything after it; that remainder is now lexed and kept as sibling blocks (a bullet list or paragraph inside the parent task item), matching how mixed lists already behave at the top level.
- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/react

#### Patch Changes

- 0fde1e8: Add a `use client` directive so `@tiptap/react` can be imported from React Server Components without crashing. Core symbols re-exported through `@tiptap/react` now cross the client boundary too, so import them from `@tiptap/core` directly in server code.
- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extensions@3.27.4

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extensions@3.27.4

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extensions@3.27.4

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extensions@3.27.4

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extensions@3.27.4

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extensions@3.27.4

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [0fde1e8]
- Updated dependencies [0fde1e8]
  - @tiptap/extension-table@3.27.4

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [0fde1e8]
- Updated dependencies [0fde1e8]
  - @tiptap/extension-table@3.27.4

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [0fde1e8]
- Updated dependencies [0fde1e8]
  - @tiptap/extension-table@3.27.4

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extension-list@3.27.4

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extension-list@3.27.4

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extension-list@3.27.4

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extension-list@3.27.4

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extension-list@3.27.4

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/extension-list@3.27.4

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [0fde1e8]
  - @tiptap/react@3.27.4
  - @tiptap/extension-drag-handle@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.27.4

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/extension-code-block@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.27.4

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/extension-text-style@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/extension-collaboration@3.27.4
  - @tiptap/extension-node-range@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.27.4
  - @tiptap/pm@3.27.4
  - @tiptap/vue-2@3.27.4

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.27.4
  - @tiptap/pm@3.27.4
  - @tiptap/vue-3@3.27.4

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4
  - @tiptap/suggestion@3.27.4

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/extension-text-style@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.27.4

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/extension-text-style@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4
  - @tiptap/suggestion@3.27.4

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.27.4

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [0fde1e8]
- Updated dependencies [0fde1e8]
- Updated dependencies [0fde1e8]
- Updated dependencies [0fde1e8]
  - @tiptap/extensions@3.27.4
  - @tiptap/extension-blockquote@3.27.4
  - @tiptap/extension-list@3.27.4
  - @tiptap/extension-dropcursor@3.27.4
  - @tiptap/extension-gapcursor@3.27.4
  - @tiptap/extension-list-item@3.27.4
  - @tiptap/extension-list-keymap@3.27.4
  - @tiptap/extension-bullet-list@3.27.4
  - @tiptap/extension-ordered-list@3.27.4
  - @tiptap/core@3.27.4
  - @tiptap/extension-bold@3.27.4
  - @tiptap/extension-code@3.27.4
  - @tiptap/extension-code-block@3.27.4
  - @tiptap/extension-document@3.27.4
  - @tiptap/extension-hard-break@3.27.4
  - @tiptap/extension-heading@3.27.4
  - @tiptap/extension-horizontal-rule@3.27.4
  - @tiptap/extension-italic@3.27.4
  - @tiptap/extension-link@3.27.4
  - @tiptap/extension-paragraph@3.27.4
  - @tiptap/extension-strike@3.27.4
  - @tiptap/extension-text@3.27.4
  - @tiptap/extension-underline@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.27.4
  - @tiptap/pm@3.27.4

## v3.27.3

### @tiptap/core

#### Patch Changes

- 94de762: Fix `deleteSelection` to delete content across all selection ranges instead of only the first range. This restores multi-cell table selections and other custom selections with multiple ranges.
- @tiptap/pm@3.27.3

### @tiptap/extension-list

#### Patch Changes

- 94de762: Fix markdown parsing bugs where block elements right after an ordered list item (with no blank line in between) were wrongly treated as lazy continuation of the list item, instead of terminating the list the way other markdown parsers do:
  
  - Thematic breaks (`---`, `***`, `___`, `* * *`) were swallowed into the list item as literal paragraph text — along with every line after them. They now terminate the list and become a horizontal rule.
  - Fenced code blocks (```` ``` ```` and `~~~`) were nested inside the list item. They now terminate the list and become a top-level code block.
  - Unindented bullet markers (`- item`) were nested inside the ordered list item. They now terminate the ordered list and start a new top-level bullet list. Indented bullets still nest inside the item as before.
  
  An indented `***`/`___` inside item content is now also parsed as a horizontal rule inside the item instead of literal text. A `---` line directly below item paragraph text keeps its current behavior because it is a setext heading underline per CommonMark, not a thematic break.
- 94de762: Fix indented ordered list items (e.g. one leading space before the marker, as happens when a top-level ordered list is itself nested inside another list) losing inline formatting during markdown parsing. The custom ordered-list markdown tokenizer built its nested structure with a hardcoded base indentation of 0, so an item whose actual indentation was non-zero never matched, causing the tokenizer to silently produce zero items and bail out — falling back to a path that left the item's content as literal, unparsed text instead of running it through inline tokenization (bold, italic, etc. were lost). The base indentation is now taken from the first collected item instead of being hardcoded.
- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extensions

#### Patch Changes

- 94de762: Fixed placeholder flickering and disappearance on large documents. Replaced the viewport-based decoration scan with an incremental `StateField<DecorationSet>` that only re-computes decorations for top-level nodes touched by each transaction. This eliminates the dependency on DOM measurement (`posAtCoords`), `requestAnimationFrame` scheduling, and scroll listeners that caused flickering under collaboration, occlusion, and rapid edits.
- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/extension-code-block@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/extension-text-style@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/extension-collaboration@3.27.3
  - @tiptap/extension-node-range@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/suggestion@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/extension-text-style@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/extension-text-style@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/suggestion@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3

### @tiptap/html

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/react

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [94de762]
- Updated dependencies [94de762]
  - @tiptap/extension-list@3.27.3

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [94de762]
- Updated dependencies [94de762]
  - @tiptap/extension-list@3.27.3

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [94de762]
- Updated dependencies [94de762]
  - @tiptap/extension-list@3.27.3

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [94de762]
- Updated dependencies [94de762]
  - @tiptap/extension-list@3.27.3

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [94de762]
- Updated dependencies [94de762]
  - @tiptap/extension-list@3.27.3

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [94de762]
- Updated dependencies [94de762]
  - @tiptap/extension-list@3.27.3

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/extensions@3.27.3

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/extensions@3.27.3

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/extensions@3.27.3

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/extensions@3.27.3

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/extensions@3.27.3

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [94de762]
  - @tiptap/extensions@3.27.3

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.27.3
  - @tiptap/react@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.27.3
  - @tiptap/vue-2@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.27.3
  - @tiptap/vue-3@3.27.3
  - @tiptap/pm@3.27.3

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.27.3

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.27.3

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.27.3

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.27.3

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.27.3

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [94de762]
- Updated dependencies [94de762]
- Updated dependencies [94de762]
- Updated dependencies [94de762]
  - @tiptap/core@3.27.3
  - @tiptap/extension-list@3.27.3
  - @tiptap/extensions@3.27.3
  - @tiptap/extension-blockquote@3.27.3
  - @tiptap/extension-bold@3.27.3
  - @tiptap/extension-code@3.27.3
  - @tiptap/extension-code-block@3.27.3
  - @tiptap/extension-document@3.27.3
  - @tiptap/extension-hard-break@3.27.3
  - @tiptap/extension-heading@3.27.3
  - @tiptap/extension-horizontal-rule@3.27.3
  - @tiptap/extension-italic@3.27.3
  - @tiptap/extension-link@3.27.3
  - @tiptap/extension-paragraph@3.27.3
  - @tiptap/extension-strike@3.27.3
  - @tiptap/extension-text@3.27.3
  - @tiptap/extension-underline@3.27.3
  - @tiptap/extension-list-item@3.27.3
  - @tiptap/extension-list-keymap@3.27.3
  - @tiptap/extension-bullet-list@3.27.3
  - @tiptap/extension-ordered-list@3.27.3
  - @tiptap/extension-dropcursor@3.27.3
  - @tiptap/extension-gapcursor@3.27.3
  - @tiptap/pm@3.27.3

## v3.27.2

### @tiptap/extension-emoji

#### Patch Changes

- ceebb31: Fix arrow key navigation past emoji nodes in Firefox. Previously, pressing ArrowLeft with the cursor adjacent to an inline non-selectable emoji node at a paragraph boundary would not move the cursor in Firefox. The cursor now correctly skips over emoji nodes in both directions.
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/suggestion@3.27.2

### @tiptap/extension-file-handler

#### Patch Changes

- ceebb31: Add `consumePasteEvent` option to the file-handler extension. When `true`, `handlePaste` returns `true` even when HTML content is present in the clipboard, preventing paste rules from other extensions from creating duplicate content. Default is `false`.
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/extension-text-style@3.27.2

### @tiptap/extension-drag-handle

#### Patch Changes

- ceebb31: Fix NodeRangeSelection not being restored after drag-and-drop when Collaboration (Yjs) is enabled. Drop anchor positions are now tracked with Yjs relative positions and remapped across `isChangeOrigin` document rebuilds, and selection restore runs via `appendTransaction` after the drop transaction settles.
- ceebb31: Fix the drag handle when the editor renders zero-size widget decorations, such as the page chrome injected by the Pages extension. The handle now resolves to the correct block instead of failing to position or aligning to a decoration, and it stays above positioned page chrome so it remains clickable.
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/extension-collaboration@3.27.2
  - @tiptap/extension-node-range@3.27.2

### @tiptap/extension-link

#### Patch Changes

- ceebb31: Coerce `undefined` HTMLAttributes (`target`, `rel`, `class`) to `null` so ProseMirror does not emit "No value supplied for attribute" warnings when these options are explicitly set to `undefined`.
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-list

#### Patch Changes

- ceebb31: Fix a markdown parsing bug where a heading right after an ordered list item (with no blank line in between) got pulled into the list item as plain text, so you'd see a literal `###` inside the list instead of an actual heading. Headings now end the list and get parsed properly, the way other markdown parsers handle it. Indented headings inside a list item are also parsed as real headings now instead of literal text.
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-mathematics

#### Patch Changes

- ceebb31: Allow KaTeX 0.17
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/react

#### Patch Changes

- ceebb31: Change prop types of the Tiptap component so that either the `editor` or the `instance` fields are required
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-drag-handle-react

#### Patch Changes

- ceebb31: Fix React 19 strict mode compatibility by using useRef instead of useState for the portal element. Changing the `className` prop now updates the element in place without re-registering the drag handle plugin.
- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
  - @tiptap/extension-drag-handle@3.27.2
  - @tiptap/react@3.27.2
  - @tiptap/pm@3.27.2

### @tiptap/static-renderer

#### Patch Changes

- ceebb31: Fix the static renderer ignoring `unhandledNode` and `unhandledMark` for node or mark types missing from the schema; such content now falls back to those renderers instead of throwing in `Node.fromJSON`
- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/pm

#### Patch Changes

- ceebb31: Updated all ProseMirror packages to the latest publicly available versions

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
  - @tiptap/extension-drag-handle@3.27.2
  - @tiptap/pm@3.27.2
  - @tiptap/vue-2@3.27.2

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
  - @tiptap/extension-drag-handle@3.27.2
  - @tiptap/pm@3.27.2
  - @tiptap/vue-3@3.27.2

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/extension-list@3.27.2

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/extension-list@3.27.2

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/extension-list@3.27.2

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/extension-list@3.27.2

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/extension-list@3.27.2

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/extension-list@3.27.2

### @tiptap/core

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/extension-code-block@3.27.2

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/extension-text-style@3.27.2

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/extension-text-style@3.27.2

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/suggestion@3.27.2

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/html

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [ceebb31]
  - @tiptap/pm@3.27.2
  - @tiptap/core@3.27.2

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.27.2

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.27.2

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.27.2

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.27.2

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.27.2

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.27.2

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.27.2

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.27.2

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.27.2

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.27.2

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.27.2

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.27.2

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
- Updated dependencies [ceebb31]
  - @tiptap/extension-link@3.27.2
  - @tiptap/extension-list@3.27.2
  - @tiptap/pm@3.27.2
  - @tiptap/extension-list-item@3.27.2
  - @tiptap/extension-list-keymap@3.27.2
  - @tiptap/extension-bullet-list@3.27.2
  - @tiptap/extension-ordered-list@3.27.2
  - @tiptap/core@3.27.2
  - @tiptap/extension-code-block@3.27.2
  - @tiptap/extension-horizontal-rule@3.27.2
  - @tiptap/extensions@3.27.2
  - @tiptap/extension-blockquote@3.27.2
  - @tiptap/extension-bold@3.27.2
  - @tiptap/extension-code@3.27.2
  - @tiptap/extension-document@3.27.2
  - @tiptap/extension-hard-break@3.27.2
  - @tiptap/extension-heading@3.27.2
  - @tiptap/extension-italic@3.27.2
  - @tiptap/extension-paragraph@3.27.2
  - @tiptap/extension-strike@3.27.2
  - @tiptap/extension-text@3.27.2
  - @tiptap/extension-underline@3.27.2
  - @tiptap/extension-dropcursor@3.27.2
  - @tiptap/extension-gapcursor@3.27.2

## v3.27.1

### @tiptap/extension-drag-handle

#### Patch Changes

- a16901d: Respect margin properties passed via `dragImageProperties` on the drag preview. The clone reset its margin to `0` after copying styles, which discarded any margin the user explicitly requested. The reset now runs only when no margin property is listed in `dragImageProperties`, so the drag image can keep the same spacing as the live block.
- @tiptap/core@3.27.1
  - @tiptap/extension-collaboration@3.27.1
  - @tiptap/extension-node-range@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-list

#### Patch Changes

- a16901d: Fix ordered list parsing so under-indented continuation lines preserve their first character.
- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extensions

#### Patch Changes

- a16901d: Fix Placeholder flickering while a modal overlay is open. When the editor was occluded during a stream of transactions (e.g. remote collaboration edits), the viewport measurement fell back to a full-document range and repeatedly toggled the `data-placeholder` attribute on empty blocks. The viewport window is now frozen when the editor can't be measured reliably, so placeholders stay stable.
- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-drag-handle@3.27.1
  - @tiptap/pm@3.27.1
  - @tiptap/react@3.27.1

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-drag-handle@3.27.1
  - @tiptap/pm@3.27.1
  - @tiptap/vue-2@3.27.1

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-drag-handle@3.27.1
  - @tiptap/pm@3.27.1
  - @tiptap/vue-3@3.27.1

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-list@3.27.1

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-list@3.27.1

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-list@3.27.1

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-list@3.27.1

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-list@3.27.1

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extension-list@3.27.1

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extensions@3.27.1

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extensions@3.27.1

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extensions@3.27.1

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extensions@3.27.1

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extensions@3.27.1

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [a16901d]
  - @tiptap/extensions@3.27.1

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.27.1

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.27.1

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.27.1

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.27.1

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/extension-code-block@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.27.1

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/extension-text-style@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1
  - @tiptap/suggestion@3.27.1

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/extension-text-style@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.27.1

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/extension-text-style@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1
  - @tiptap/suggestion@3.27.1

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.27.1

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/react

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [a16901d]
- Updated dependencies [a16901d]
  - @tiptap/extension-list@3.27.1
  - @tiptap/extensions@3.27.1
  - @tiptap/extension-list-item@3.27.1
  - @tiptap/extension-list-keymap@3.27.1
  - @tiptap/extension-bullet-list@3.27.1
  - @tiptap/extension-ordered-list@3.27.1
  - @tiptap/extension-dropcursor@3.27.1
  - @tiptap/extension-gapcursor@3.27.1
  - @tiptap/core@3.27.1
  - @tiptap/extension-blockquote@3.27.1
  - @tiptap/extension-bold@3.27.1
  - @tiptap/extension-code@3.27.1
  - @tiptap/extension-code-block@3.27.1
  - @tiptap/extension-document@3.27.1
  - @tiptap/extension-hard-break@3.27.1
  - @tiptap/extension-heading@3.27.1
  - @tiptap/extension-horizontal-rule@3.27.1
  - @tiptap/extension-italic@3.27.1
  - @tiptap/extension-link@3.27.1
  - @tiptap/extension-paragraph@3.27.1
  - @tiptap/extension-strike@3.27.1
  - @tiptap/extension-text@3.27.1
  - @tiptap/extension-underline@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.27.1
  - @tiptap/pm@3.27.1

## v3.27.0

### @tiptap/extension-list

#### Minor Changes

- 6270b99: **Ordered lists now support the `type` attribute** (`a`, `A`, `i`, `I`).
  
  The `<ol>` `type` attribute is now fully preserved through the HTML round-trip:
  
  - `type="a"` → lowercase alphabetical markers
  - `type="A"` → uppercase alphabetical markers
  - `type="i"` → lowercase roman numeral markers
  - `type="I"` → uppercase roman numeral markers
  
  **Paste from external editors** (Google Docs, Word, LibreOffice) now correctly detects the list style — both from the HTML `type` attribute and from CSS `list-style-type` properties.
  
  **Plain text paste** of typed ordered list markers (e.g. `a. Item`, `I) Item`, `i. Item\nii. Item`) is detected and converted to the correct list type.
  
  **Markdown round-trip** preserves typed markers: parsing `a. Item` creates `type: "a"`, and serializing a typed list back to markdown uses the correct prefix (e.g. `I.`, `ii.`).
  
  **Joining** of adjacent lists now respects `type` — two lists with different types (e.g. default numeric and `type="a"`) are not merged.

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/core

#### Patch Changes

- 6270b99: **Ordered lists now support the `type` attribute** (`a`, `A`, `i`, `I`).
  
  The `<ol>` `type` attribute is now fully preserved through the HTML round-trip:
  
  - `type="a"` → lowercase alphabetical markers
  - `type="A"` → uppercase alphabetical markers
  - `type="i"` → lowercase roman numeral markers
  - `type="I"` → uppercase roman numeral markers
  
  **Paste from external editors** (Google Docs, Word, LibreOffice) now correctly detects the list style — both from the HTML `type` attribute and from CSS `list-style-type` properties.
  
  **Plain text paste** of typed ordered list markers (e.g. `a. Item`, `I) Item`, `i. Item\nii. Item`) is detected and converted to the correct list type.
  
  **Markdown round-trip** preserves typed markers: parsing `a. Item` creates `type: "a"`, and serializing a typed list back to markdown uses the correct prefix (e.g. `I.`, `ii.`).
  
  **Joining** of adjacent lists now respects `type` — two lists with different types (e.g. default numeric and `type="a"`) are not merged.
- 6270b99: `parseAttributes` now supports any word characters at the start of classes or id attributes.
- 6270b99: Fix `marksEqual` to compare mark arrays as multisets instead of index-by-index, so order of marks no longer affects the result. Broaden the type signature to accept ProseMirror `Mark` objects (where `type` is an object with a `name` property) alongside the existing JSON mark shape (`{ type: string }`).
- 6270b99: Fix a edge-case in `rewriteUnknownContent` to not fail on null-ish values inside marks or nodes.
- @tiptap/pm@3.27.0

### @tiptap/extension-link

#### Patch Changes

- 6270b99: Fix `isAllowedUri` accepting unknown protocols whose name contains a hyphen (e.g. `unknown-protocol://test`). The hyphen is a valid scheme character per RFC 3986, but the regex was built from a template literal where `\-` collapsed to `-`, leaving the terminator class `[^a-z+.-:]` to parse `.-:` as a character range that excluded `0-9` and `/` rather than `-`. With the proper double-escape, the regex correctly excludes `-` and unknown hyphenated schemes are rejected again.
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/suggestion

#### Minor Changes

- 6270b99: Add `props.mount(element)` for fully managed popup positioning. It mounts the popup into the configured `container` (default `document.body`), keeps it anchored to the cursor, and automatically repositions on scroll, resize, and layout shifts via Floating UI's `autoUpdate` — no manual listeners required. It returns an `unmount` function to call in `onExit`.
  
  This is additive and opt-in: mounting and positioning manually with `props.floatingUi` + `props.clientRect` remains supported as an escape hatch.
- 6270b99: Dismiss managed suggestion popups when the user clicks outside both the popup and the editor. Enabled by default for popups mounted via `props.mount`, and configurable with the new `dismissOnOutsideClick` option.
- 6270b99: Expose Floating UI positioning configuration through `SuggestionProps`. Consumers can now read `placement`, `offset`, `flip`, `container`, and a resolved `floatingUi` config to drive their own positioning loop.
- 6270b99: Add async suggestion lifecycle handling, including debounced async `items()`, in-flight request aborting, `initialItems`, a `loading` state, and a `minQueryLength` filter.

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/markdown

#### Patch Changes

- 6270b99: Fix parsing with injected Marked instances so custom markdown tokenizers registered via `marked.use(...)` are respected.
- 6270b99: Fix unrecognized HTML detection during markdown parsing to work without `window.DOMParser` or `HTMLUnknownElement`, so angle-bracket placeholders are preserved as literal text in SSR and Node environments.
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-drag-handle

#### Patch Changes

- 6270b99: Fix multi-block drags only removing the first block when nested mode is enabled
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/extension-collaboration@3.27.0
  - @tiptap/extension-node-range@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/server-ai-toolkit

#### Minor Changes

- 6270b99: Remove legacy exports: `GetSchemaAwarenessDataOptions`, `getSchemaAwarenessData` and `SchemaAwarenessData`

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-list@3.27.0

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-list@3.27.0

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-list@3.27.0

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-list@3.27.0

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-list@3.27.0

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-list@3.27.0

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/extension-code-block@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/extension-text-style@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/suggestion@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/extension-text-style@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/extension-text-style@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/suggestion@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/html

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/react

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/core@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-drag-handle@3.27.0
  - @tiptap/react@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-drag-handle@3.27.0
  - @tiptap/vue-2@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [6270b99]
  - @tiptap/extension-drag-handle@3.27.0
  - @tiptap/vue-3@3.27.0
  - @tiptap/pm@3.27.0

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.27.0

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.27.0

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.27.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.27.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.27.0

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.27.0

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.27.0

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.27.0

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.27.0

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.27.0

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.27.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
- Updated dependencies [6270b99]
  - @tiptap/extension-list@3.27.0
  - @tiptap/core@3.27.0
  - @tiptap/extension-link@3.27.0
  - @tiptap/extension-list-item@3.27.0
  - @tiptap/extension-list-keymap@3.27.0
  - @tiptap/extension-bullet-list@3.27.0
  - @tiptap/extension-ordered-list@3.27.0
  - @tiptap/extension-blockquote@3.27.0
  - @tiptap/extension-bold@3.27.0
  - @tiptap/extension-code@3.27.0
  - @tiptap/extension-code-block@3.27.0
  - @tiptap/extension-document@3.27.0
  - @tiptap/extension-hard-break@3.27.0
  - @tiptap/extension-heading@3.27.0
  - @tiptap/extension-horizontal-rule@3.27.0
  - @tiptap/extension-italic@3.27.0
  - @tiptap/extension-paragraph@3.27.0
  - @tiptap/extension-strike@3.27.0
  - @tiptap/extension-text@3.27.0
  - @tiptap/extension-underline@3.27.0
  - @tiptap/extensions@3.27.0
  - @tiptap/extension-dropcursor@3.27.0
  - @tiptap/extension-gapcursor@3.27.0
  - @tiptap/pm@3.27.0

## v3.26.1

### @tiptap/extension-node-range

#### Patch Changes

- a38c9c0: Fixed drag-and-drop duplicating blocks during collaboration. When a remote collaborator edited the document mid-drag, dropping left an empty copy of the dragged block at its original position. This fix also requires a version of `@tiptap/y-tiptap` that restores node range selections across remote updates.
- a38c9c0: Bump `@tiptap/y-tiptap` to version ^3.0.5
- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-drag-handle

#### Patch Changes

- a38c9c0: Restore the node range selection after dragging multiple blocks. Previously, dropping a multi-block drag left a text selection inside the moved content instead of keeping the dragged blocks selected.
- a38c9c0: Bump `@tiptap/y-tiptap` to version ^3.0.5
- Updated dependencies [a38c9c0]
- Updated dependencies [a38c9c0]
  - @tiptap/extension-node-range@3.26.1
  - @tiptap/extension-collaboration@3.26.1
  - @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-collaboration-caret

#### Patch Changes

- a38c9c0: Bump `@tiptap/y-tiptap` to version ^3.0.5
- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-collaboration

#### Patch Changes

- a38c9c0: Bump `@tiptap/y-tiptap` to version ^3.0.5
- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [a38c9c0]
- Updated dependencies [a38c9c0]
  - @tiptap/extension-drag-handle@3.26.1
  - @tiptap/pm@3.26.1
  - @tiptap/react@3.26.1

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [a38c9c0]
- Updated dependencies [a38c9c0]
  - @tiptap/extension-drag-handle@3.26.1
  - @tiptap/pm@3.26.1
  - @tiptap/vue-2@3.26.1

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [a38c9c0]
- Updated dependencies [a38c9c0]
  - @tiptap/extension-drag-handle@3.26.1
  - @tiptap/pm@3.26.1
  - @tiptap/vue-3@3.26.1

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.26.1

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.26.1

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.26.1

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.26.1

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.26.1

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.26.1

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.26.1

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.26.1

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.26.1

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.26.1

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.26.1

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.26.1

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.26.1

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.26.1

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.26.1

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/extension-code-block@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.26.1

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/extension-text-style@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1
  - @tiptap/suggestion@3.26.1

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/extension-text-style@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.26.1

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/extension-text-style@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1
  - @tiptap/suggestion@3.26.1

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.26.1

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.26.1

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/react

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/starter-kit

#### Patch Changes

- @tiptap/extension-dropcursor@3.26.1
  - @tiptap/extension-gapcursor@3.26.1
  - @tiptap/extension-list-item@3.26.1
  - @tiptap/extension-list-keymap@3.26.1
  - @tiptap/core@3.26.1
  - @tiptap/extension-blockquote@3.26.1
  - @tiptap/extension-bold@3.26.1
  - @tiptap/extension-bullet-list@3.26.1
  - @tiptap/extension-code@3.26.1
  - @tiptap/extension-code-block@3.26.1
  - @tiptap/extension-document@3.26.1
  - @tiptap/extension-hard-break@3.26.1
  - @tiptap/extension-heading@3.26.1
  - @tiptap/extension-horizontal-rule@3.26.1
  - @tiptap/extension-italic@3.26.1
  - @tiptap/extension-link@3.26.1
  - @tiptap/extension-list@3.26.1
  - @tiptap/extension-ordered-list@3.26.1
  - @tiptap/extension-paragraph@3.26.1
  - @tiptap/extension-strike@3.26.1
  - @tiptap/extension-text@3.26.1
  - @tiptap/extension-underline@3.26.1
  - @tiptap/extensions@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.26.1
  - @tiptap/pm@3.26.1

## v3.26.0

### @tiptap/extension-blockquote

#### Minor Changes

- 7fb19eb: Backspace at the start of a non-first child of a blockquote now lifts that child out, splitting the blockquote around it. A second backspace at the start of a top-level textblock whose previous sibling is a blockquote merges the textblock's inline content into the blockquote's last textblock instead of pulling the paragraph back inside.

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/server-ai-toolkit

#### Patch Changes

- 7fb19eb: Only add hash attributes to nodes, not to marks.

### @tiptap/extensions

#### Patch Changes

- 7fb19eb: Fix the `Selection` extension highlighting beyond the selected text on multi-line selections: the native browser selection is now hidden while the editor is blurred, so only the styled `.selection` decoration is shown.
- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### tiptap-demos

#### Patch Changes

- 7fb19eb: Fix the `Selection` extension highlighting beyond the selected text on multi-line selections: the native browser selection is now hidden while the editor is blurred, so only the styled `.selection` decoration is shown.

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [7fb19eb]
  - @tiptap/extensions@3.26.0

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [7fb19eb]
  - @tiptap/extensions@3.26.0

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [7fb19eb]
  - @tiptap/extensions@3.26.0

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [7fb19eb]
  - @tiptap/extensions@3.26.0

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [7fb19eb]
  - @tiptap/extensions@3.26.0

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [7fb19eb]
  - @tiptap/extensions@3.26.0

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.26.0

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.26.0

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.26.0

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.26.0

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.26.0

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.26.0

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.26.0

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.26.0

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.26.0

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/extension-code-block@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.26.0

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/extension-text-style@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/extension-collaboration@3.26.0
  - @tiptap/extension-node-range@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.26.0
  - @tiptap/pm@3.26.0
  - @tiptap/react@3.26.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.26.0
  - @tiptap/pm@3.26.0
  - @tiptap/vue-2@3.26.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.26.0
  - @tiptap/pm@3.26.0
  - @tiptap/vue-3@3.26.0

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0
  - @tiptap/suggestion@3.26.0

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/extension-text-style@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.26.0

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/extension-text-style@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0
  - @tiptap/suggestion@3.26.0

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.26.0

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.26.0

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/react

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [7fb19eb]
- Updated dependencies [7fb19eb]
  - @tiptap/extension-blockquote@3.26.0
  - @tiptap/extensions@3.26.0
  - @tiptap/extension-dropcursor@3.26.0
  - @tiptap/extension-gapcursor@3.26.0
  - @tiptap/extension-list-item@3.26.0
  - @tiptap/extension-list-keymap@3.26.0
  - @tiptap/core@3.26.0
  - @tiptap/extension-bold@3.26.0
  - @tiptap/extension-bullet-list@3.26.0
  - @tiptap/extension-code@3.26.0
  - @tiptap/extension-code-block@3.26.0
  - @tiptap/extension-document@3.26.0
  - @tiptap/extension-hard-break@3.26.0
  - @tiptap/extension-heading@3.26.0
  - @tiptap/extension-horizontal-rule@3.26.0
  - @tiptap/extension-italic@3.26.0
  - @tiptap/extension-link@3.26.0
  - @tiptap/extension-list@3.26.0
  - @tiptap/extension-ordered-list@3.26.0
  - @tiptap/extension-paragraph@3.26.0
  - @tiptap/extension-strike@3.26.0
  - @tiptap/extension-text@3.26.0
  - @tiptap/extension-underline@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.26.0
  - @tiptap/pm@3.26.0

## v3.25.0

### @tiptap/core

#### Patch Changes

- 711c2e3: Fix: dragging an inline/resizable image within the editor no longer creates a duplicate
  
  When the `Image` extension was configured with `inline: true` or `resize` enabled, dragging an image within the editor could insert a duplicate at the drop position instead of moving it. This happened because the browser's native image drag behavior could populate `dataTransfer.files`, causing the FileHandler extension to intercept the drop before ProseMirror's internal move logic could run.
- 711c2e3: Add `clearable` mark option (default `true`). `unsetAllMarks` now skips marks with `clearable: false`, so semantic marks like comments are not removed by "clear formatting".
- 711c2e3: Add `attrsEqual` and `marksEqual` utility functions to `@tiptap/core`. `attrsEqual` compares two attribute objects for equality regardless of key ordering. `marksEqual` compares two arrays of mark objects by type and attributes using `attrsEqual`.
- 711c2e3: Fix plain-text copy of table cell selections including content from unselected cells in between. Each selected range is now serialized independently and joined in document order, so dragging upward (reverse selection) also produces output in document order.
- Updated dependencies [711c2e3]
  - @tiptap/pm@3.25.0

### @tiptap/extension-file-handler

#### Patch Changes

- 711c2e3: Fix: dragging an inline/resizable image within the editor no longer creates a duplicate
  
  When the `Image` extension was configured with `inline: true` or `resize` enabled, dragging an image within the editor could insert a duplicate at the drop position instead of moving it. This happened because the browser's native image drag behavior could populate `dataTransfer.files`, causing the FileHandler extension to intercept the drop before ProseMirror's internal move logic could run.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/extension-text-style@3.25.0

### @tiptap/extension-image

#### Patch Changes

- 711c2e3: Fix: dragging an inline/resizable image within the editor no longer creates a duplicate
  
  When the `Image` extension was configured with `inline: true` or `resize` enabled, dragging an image within the editor could insert a duplicate at the drop position instead of moving it. This happened because the browser's native image drag behavior could populate `dataTransfer.files`, causing the FileHandler extension to intercept the drop before ProseMirror's internal move logic could run.
- 711c2e3: Fix `HTMLAttributes` not being applied to the editor DOM when `resize` is enabled. The `addNodeView` path was using only the resolved node attributes and skipping the user-configured `HTMLAttributes` option. Now it merges them consistently with how `renderHTML` already works.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-list

#### Minor Changes

- 711c2e3: `ListKeymap`'s Backspace handler now lifts the current list item before merging. At the start of a non-first list item, the item is lifted out of its wrapping list (splitting the list around it) instead of immediately joining its content into the previous item. A second Backspace then hits the existing "paragraph after a list" branch and merges the lifted textblock's content into the previous list's last item. Mirrors the two-step behavior introduced for blockquote in #7891.

#### Patch Changes

- 711c2e3: Fix delete at the end of a list item with a branching nested sublist. Nested items are hoisted to the parent list instead of being node-selected and deleted on the next keypress.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extensions

#### Minor Changes

- 711c2e3: Allow `emptyNodeClass` in the Placeholder extension to accept a function that returns a dynamic CSS class name per node

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/static-renderer

#### Patch Changes

- 711c2e3: Fix blockquote markdown rendering to add a trailing newline so subsequent content is not incorrectly included in the blockquote
- 711c2e3: Fix the types of the JSON static renderers (`renderJSONContentToReactElement` and `renderJSONContentToString`): you can now pass `JSONContent` directly and read node fields like `node.text` in your mappings without type errors or casts.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-table

#### Patch Changes

- 711c2e3: Fix `HTMLAttributes` not being applied to the `<table>` element when `resizable` is disabled (the default). The `TableView` node view (introduced in 3.23) bypassed `renderHTML` and never applied user-configured attributes like `class` or `data-*` to the rendered table element.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/pm

#### Patch Changes

- 711c2e3: Bump `prosemirror-tables` to `^1.8.0` so `findTable` is available from `@tiptap/pm`, and align the related ProseMirror dependencies with the versions required by `prosemirror-tables`.

### @tiptap/extension-unique-id

#### Patch Changes

- 711c2e3: Fix memory leak when destroying an editor before the collaboration provider syncs. The `synced` listener registered in `onCreate` was only removed once the event fired, so destroying the editor first left the `createIds` closure (and the whole editor it captures) referenced by the shared provider. The listener is now also detached on destroy, so the editor can be garbage collected.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-code

#### Patch Changes

- 711c2e3: Fixed a bug where typing a character before an inline code markdown shortcut (e.g. `a` followed by backtick-delimited code) would delete the preceding character. The preceding character is now preserved.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- 711c2e3: Fix crash when awareness state value is null or undefined (e.g. after a client disconnects)
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-collaboration

#### Patch Changes

- 711c2e3: Fixed `onContentError` not being triggered when invalid collaborative content is detected. The `filterTransaction` hook now allows the transaction through to keep ProseMirror state in sync with Yjs, ensuring the `contentError` event fires correctly.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/markdown

#### Patch Changes

- 711c2e3: Fix backslash-escape handling in the Markdown parser and serializer. Parsing a backslash-escaped markdown character (e.g. `\*`, `\_`, `\\`) now correctly produces a literal text node, instead of silently dropping the character. On serialization, characters that have special meaning in markdown inline syntax (`*`, `_`, `` ` ``, `[`, `]`, `\`, `~`) are now backslash-escaped in non-code text nodes to prevent them from being misinterpreted as formatting delimiters when the output is parsed again.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/vue-3

#### Patch Changes

- 711c2e3: Fix `VueNodeViewRenderer` thrashing the DOM when `contentDOM` is null for non-leaf nodes. The renderer now always creates a contentDOM element for non-leaf nodes (matching React's behavior), so ProseMirror has a valid element to render children into even when the NodeView component does not include `NodeViewContent` or renders it conditionally.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/vue-2

#### Patch Changes

- 711c2e3: Fix `VueNodeViewRenderer` thrashing the DOM when `contentDOM` is null for non-leaf nodes. The renderer now always creates a contentDOM element for non-leaf nodes (matching React's behavior), so ProseMirror has a valid element to render children into even when the NodeView component does not include `NodeViewContent` or renders it conditionally.
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/extension-code-block@3.25.0

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/extension-text-style@3.25.0

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/extension-collaboration@3.25.0
  - @tiptap/extension-node-range@3.25.0

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/suggestion@3.25.0

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/extension-text-style@3.25.0

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/suggestion@3.25.0

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0

### @tiptap/html

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/react

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/pm@3.25.0

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/extension-list@3.25.0

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/extension-list@3.25.0

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/extension-list@3.25.0

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/extension-list@3.25.0

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/extension-list@3.25.0

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/extension-list@3.25.0

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extensions@3.25.0

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extensions@3.25.0

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extensions@3.25.0

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extensions@3.25.0

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extensions@3.25.0

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extensions@3.25.0

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extension-table@3.25.0

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extension-table@3.25.0

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/extension-table@3.25.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [711c2e3]
  - @tiptap/pm@3.25.0
  - @tiptap/extension-drag-handle@3.25.0
  - @tiptap/react@3.25.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/pm@3.25.0
  - @tiptap/vue-2@3.25.0
  - @tiptap/extension-drag-handle@3.25.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/pm@3.25.0
  - @tiptap/vue-3@3.25.0
  - @tiptap/extension-drag-handle@3.25.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.25.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.25.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
- Updated dependencies [711c2e3]
  - @tiptap/core@3.25.0
  - @tiptap/extension-list@3.25.0
  - @tiptap/extensions@3.25.0
  - @tiptap/pm@3.25.0
  - @tiptap/extension-code@3.25.0
  - @tiptap/extension-blockquote@3.25.0
  - @tiptap/extension-bold@3.25.0
  - @tiptap/extension-code-block@3.25.0
  - @tiptap/extension-document@3.25.0
  - @tiptap/extension-hard-break@3.25.0
  - @tiptap/extension-heading@3.25.0
  - @tiptap/extension-horizontal-rule@3.25.0
  - @tiptap/extension-italic@3.25.0
  - @tiptap/extension-link@3.25.0
  - @tiptap/extension-paragraph@3.25.0
  - @tiptap/extension-strike@3.25.0
  - @tiptap/extension-text@3.25.0
  - @tiptap/extension-underline@3.25.0
  - @tiptap/extension-list-item@3.25.0
  - @tiptap/extension-list-keymap@3.25.0
  - @tiptap/extension-bullet-list@3.25.0
  - @tiptap/extension-ordered-list@3.25.0
  - @tiptap/extension-dropcursor@3.25.0
  - @tiptap/extension-gapcursor@3.25.0

## v3.24.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- 7bd09b7: Fix memory leak when destroying an editor while the collaboration provider stays alive (e.g. multiple editors sharing one provider). The extension's awareness `update` listener is now removed on destroy, so the editor can be garbage collected.
- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-collaboration

#### Patch Changes

- 7bd09b7: Fix a memory leak where destroying an editor while its Y.Doc/provider stays alive (e.g. multiple editors sharing one provider) left the editor uncollectable. Yjs' UndoManager registered a `doc.on('destroy', ...)` listener that was never removed, keeping the UndoManager — and through it the whole editor — reachable from the long-lived doc. Fixed upstream in `@tiptap/y-tiptap`; this bumps the dependency to pull in the fix.
- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/server-ai-toolkit

#### Patch Changes

- 7bd09b7: Exclude `toText` property when serializing the schema into a JSON object, because it is a function and functions are not serializable.

### @tiptap/pm

#### Patch Changes

- 7bd09b7: Add missing `@tiptap/pm/inputrules` export

### @tiptap/extension-details

#### Patch Changes

- 7bd09b7: Fix persisted details toggles when the details node is at the start of the document.
- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/extension-text-style@3.24.0

### @tiptap/markdown

#### Patch Changes

- 7bd09b7: Fix text inside unknown angle-bracket tags being silently swallowed during markdown parsing. HTML-like content such as `<enter existing CID here if available>` that does not map to any known element is now preserved as literal text instead of disappearing, which also prevents downstream `contentMatchAt` errors when complex schemas (Mention, Variable, Table) are in use.
- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/static-renderer

#### Patch Changes

- 7bd09b7: Honor the `textDirection` editor option in `renderToHTMLString`, `renderToMarkdown`, and `renderToReactElement`, and omit `null`/`undefined` attribute values instead of serializing them as the literal string `"null"`.
- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extensions

#### Patch Changes

- 7bd09b7: Fix placeholder flickering during collaborative editing and reduce scroll-time CPU usage by deferring viewport recomputation to rAF, adding an overscan margin, and throttling scroll updates
- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-table-of-contents

#### Minor Changes

- 7bd09b7: Add `generateTocIds`, a server-side utility that assigns `id` and `data-toc-id` attributes to anchor nodes in a Tiptap JSON document without needing an `Editor` instance.

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [7bd09b7]
- Updated dependencies [7bd09b7]
  - @tiptap/extension-collaboration@3.24.0
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/extension-node-range@3.24.0

### @tiptap/core

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/extension-code-block@3.24.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/extension-drag-handle@3.24.0
  - @tiptap/react@3.24.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/extension-drag-handle@3.24.0
  - @tiptap/vue-2@3.24.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/extension-drag-handle@3.24.0
  - @tiptap/vue-3@3.24.0

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/suggestion@3.24.0

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/extension-text-style@3.24.0

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/extension-text-style@3.24.0

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/suggestion@3.24.0

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/html

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/react

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/core@3.24.0

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/extensions@3.24.0

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/extensions@3.24.0

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/extensions@3.24.0

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/extensions@3.24.0

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/extensions@3.24.0

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [7bd09b7]
  - @tiptap/extensions@3.24.0

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.24.0

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.24.0

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.24.0

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.24.0

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.24.0

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.24.0

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.24.0

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.24.0

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.24.0

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.24.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.24.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.24.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [7bd09b7]
- Updated dependencies [7bd09b7]
  - @tiptap/pm@3.24.0
  - @tiptap/extensions@3.24.0
  - @tiptap/core@3.24.0
  - @tiptap/extension-code-block@3.24.0
  - @tiptap/extension-horizontal-rule@3.24.0
  - @tiptap/extension-link@3.24.0
  - @tiptap/extension-list@3.24.0
  - @tiptap/extension-dropcursor@3.24.0
  - @tiptap/extension-gapcursor@3.24.0
  - @tiptap/extension-blockquote@3.24.0
  - @tiptap/extension-bold@3.24.0
  - @tiptap/extension-code@3.24.0
  - @tiptap/extension-document@3.24.0
  - @tiptap/extension-hard-break@3.24.0
  - @tiptap/extension-heading@3.24.0
  - @tiptap/extension-italic@3.24.0
  - @tiptap/extension-paragraph@3.24.0
  - @tiptap/extension-strike@3.24.0
  - @tiptap/extension-text@3.24.0
  - @tiptap/extension-underline@3.24.0
  - @tiptap/extension-list-item@3.24.0
  - @tiptap/extension-list-keymap@3.24.0
  - @tiptap/extension-bullet-list@3.24.0
  - @tiptap/extension-ordered-list@3.24.0

## v3.23.6

### @tiptap/extension-drag-handle

#### Patch Changes

- 937ff2e: **DragHandle**: Added `dragImageProperties` option to limit which CSS properties are cloned for the drag image. By default all ~300+ computed styles are copied; setting this to a subset (e.g. `['color', 'background-color', 'font-size']`) reduces the cost when dragging selections with complex nodes.
- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/extension-collaboration@3.23.6
  - @tiptap/extension-node-range@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/core

#### Patch Changes

- 937ff2e: Fix deleteSelection to properly handle inline nodes with `text*` content. The selection is now expanded to include the entire inline node boundaries when deleting, preventing incorrect collapse of inline text nodes.
- @tiptap/pm@3.23.6

### @tiptap/extensions

#### Patch Changes

- 937ff2e: **Placeholder**: Replaced full-document `doc.descendants()` traversal with a cursor-resolved fast path for the default config and viewport-limited scanning for the non-default config, significantly reducing decoration overhead on large documents.
- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extension-drag-handle@3.23.6
  - @tiptap/react@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extension-drag-handle@3.23.6
  - @tiptap/vue-2@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extension-drag-handle@3.23.6
  - @tiptap/vue-3@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/extension-code-block@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/extension-text-style@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/suggestion@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/extension-text-style@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/extension-text-style@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/suggestion@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6

### @tiptap/html

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/react

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/pm@3.23.6

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extensions@3.23.6

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extensions@3.23.6

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extensions@3.23.6

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extensions@3.23.6

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extensions@3.23.6

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [937ff2e]
  - @tiptap/extensions@3.23.6

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.23.6

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.23.6

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.23.6

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.23.6

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.23.6

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.23.6

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.23.6

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.23.6

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.23.6

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.23.6

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.23.6

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [937ff2e]
- Updated dependencies [937ff2e]
  - @tiptap/core@3.23.6
  - @tiptap/extensions@3.23.6
  - @tiptap/extension-blockquote@3.23.6
  - @tiptap/extension-bold@3.23.6
  - @tiptap/extension-code@3.23.6
  - @tiptap/extension-code-block@3.23.6
  - @tiptap/extension-document@3.23.6
  - @tiptap/extension-hard-break@3.23.6
  - @tiptap/extension-heading@3.23.6
  - @tiptap/extension-horizontal-rule@3.23.6
  - @tiptap/extension-italic@3.23.6
  - @tiptap/extension-link@3.23.6
  - @tiptap/extension-list@3.23.6
  - @tiptap/extension-paragraph@3.23.6
  - @tiptap/extension-strike@3.23.6
  - @tiptap/extension-text@3.23.6
  - @tiptap/extension-underline@3.23.6
  - @tiptap/extension-dropcursor@3.23.6
  - @tiptap/extension-gapcursor@3.23.6
  - @tiptap/extension-list-item@3.23.6
  - @tiptap/extension-list-keymap@3.23.6
  - @tiptap/extension-bullet-list@3.23.6
  - @tiptap/extension-ordered-list@3.23.6
  - @tiptap/pm@3.23.6

## v3.23.5

### @tiptap/markdown

#### Patch Changes

- 7bf0e73: Fix extra mark tokens after inline atom nodes during Markdown serialization
- 7bf0e73: Fix adjacent marks of the same type with different attributes being merged during Markdown serialization
- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/core

#### Patch Changes

- 7bf0e73: Fix $pos() returning correct node for non-text atom nodes instead of doc node
- 7bf0e73: fix(nodeview): eliminate unnecessary re-renders, add opt-in position tracking
  
  NodeViews no longer re-render when decorations or position change without
  content changes. Added `trackNodeViewPosition` option — when enabled, the
  component re-renders on every position shift so calls to `getPos()` stay
  current in render output. Removed the internal `nodeViewPositionRegistry`.
  Added shallow prop comparison in `ReactRenderer.updateProps()`.
- @tiptap/pm@3.23.5

### @tiptap/react

#### Patch Changes

- 7bf0e73: Respect explicit `immediatelyRender: true` in client-side Next.js. Previously, when running under Next.js (`window.next` present), the `immediatelyRender` option was forced to `false` even when the user explicitly passed `true`, breaking client-only Next.js apps that rely on the editor existing on the first render. The hook now only forces `false` when actual SSR is detected (`typeof window === 'undefined'`), or when running under Next.js with no explicit value.
- 7bf0e73: fix(nodeview): eliminate unnecessary re-renders, add opt-in position tracking
  
  NodeViews no longer re-render when decorations or position change without
  content changes. Added `trackNodeViewPosition` option — when enabled, the
  component re-renders on every position shift so calls to `getPos()` stay
  current in render output. Removed the internal `nodeViewPositionRegistry`.
  Added shallow prop comparison in `ReactRenderer.updateProps()`.
- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/vue-2

#### Patch Changes

- 7bf0e73: fix(nodeview): eliminate unnecessary re-renders, add opt-in position tracking
  
  NodeViews no longer re-render when decorations or position change without
  content changes. Added `trackNodeViewPosition` option — when enabled, the
  component re-renders on every position shift so calls to `getPos()` stay
  current in render output. Removed the internal `nodeViewPositionRegistry`.
  Added shallow prop comparison in `ReactRenderer.updateProps()`.
- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/vue-3

#### Patch Changes

- 7bf0e73: fix(nodeview): eliminate unnecessary re-renders, add opt-in position tracking
  
  NodeViews no longer re-render when decorations or position change without
  content changes. Added `trackNodeViewPosition` option — when enabled, the
  component re-renders on every position shift so calls to `getPos()` stay
  current in render output. Removed the internal `nodeViewPositionRegistry`.
  Added shallow prop comparison in `ReactRenderer.updateProps()`.
- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-drag-handle-react

#### Patch Changes

- 7bf0e73: Fix missing forwarding of getReferencedVirtualElement in DragHandle React component
- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/react@3.23.5
  - @tiptap/extension-drag-handle@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/extension-code-block@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/extension-text-style@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/extension-collaboration@3.23.5
  - @tiptap/extension-node-range@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/suggestion@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/extension-text-style@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/extension-text-style@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/suggestion@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/html

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [7bf0e73]
  - @tiptap/vue-2@3.23.5
  - @tiptap/extension-drag-handle@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [7bf0e73]
  - @tiptap/vue-3@3.23.5
  - @tiptap/extension-drag-handle@3.23.5
  - @tiptap/pm@3.23.5

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.23.5

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.23.5

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.23.5

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.23.5

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.23.5

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.23.5

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.23.5

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.23.5

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.23.5

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.23.5

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.23.5

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.23.5

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.23.5

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.23.5

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.23.5

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.23.5

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.23.5

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [7bf0e73]
- Updated dependencies [7bf0e73]
  - @tiptap/core@3.23.5
  - @tiptap/extension-blockquote@3.23.5
  - @tiptap/extension-bold@3.23.5
  - @tiptap/extension-code@3.23.5
  - @tiptap/extension-code-block@3.23.5
  - @tiptap/extension-document@3.23.5
  - @tiptap/extension-hard-break@3.23.5
  - @tiptap/extension-heading@3.23.5
  - @tiptap/extension-horizontal-rule@3.23.5
  - @tiptap/extension-italic@3.23.5
  - @tiptap/extension-link@3.23.5
  - @tiptap/extension-list@3.23.5
  - @tiptap/extension-paragraph@3.23.5
  - @tiptap/extension-strike@3.23.5
  - @tiptap/extension-text@3.23.5
  - @tiptap/extension-underline@3.23.5
  - @tiptap/extensions@3.23.5
  - @tiptap/extension-list-item@3.23.5
  - @tiptap/extension-list-keymap@3.23.5
  - @tiptap/extension-bullet-list@3.23.5
  - @tiptap/extension-ordered-list@3.23.5
  - @tiptap/extension-dropcursor@3.23.5
  - @tiptap/extension-gapcursor@3.23.5
  - @tiptap/pm@3.23.5

## v0.1.3

### @tiptap/server-ai-toolkit

#### Patch Changes

- 48ddc1e: Relax peer dependency requirements so that the library is compatible with any version of Tiptap 3

## v3.23.4

### @tiptap/extensions

#### Patch Changes

- 0f05ae7: Add a new `autoTrim` option to `CharacterCount` which can be used to allow exceeding the character limit and either trim or validate the content length manually
- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-character-count

#### Patch Changes

- Updated dependencies [0f05ae7]
  - @tiptap/extensions@3.23.4

### @tiptap/extension-dropcursor

#### Patch Changes

- Updated dependencies [0f05ae7]
  - @tiptap/extensions@3.23.4

### @tiptap/extension-focus

#### Patch Changes

- Updated dependencies [0f05ae7]
  - @tiptap/extensions@3.23.4

### @tiptap/extension-gapcursor

#### Patch Changes

- Updated dependencies [0f05ae7]
  - @tiptap/extensions@3.23.4

### @tiptap/extension-history

#### Patch Changes

- Updated dependencies [0f05ae7]
  - @tiptap/extensions@3.23.4

### @tiptap/extension-placeholder

#### Patch Changes

- Updated dependencies [0f05ae7]
  - @tiptap/extensions@3.23.4

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.23.4

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.23.4

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.23.4

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.23.4

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.23.4

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.23.4

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.23.4

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.23.4

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.23.4

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/extension-code-block@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.23.4

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/extension-text-style@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/extension-collaboration@3.23.4
  - @tiptap/extension-node-range@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.4
  - @tiptap/pm@3.23.4
  - @tiptap/react@3.23.4

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.4
  - @tiptap/pm@3.23.4
  - @tiptap/vue-2@3.23.4

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.4
  - @tiptap/pm@3.23.4
  - @tiptap/vue-3@3.23.4

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4
  - @tiptap/suggestion@3.23.4

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/extension-text-style@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.23.4

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/extension-text-style@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4
  - @tiptap/suggestion@3.23.4

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.23.4

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.23.4

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/react

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [0f05ae7]
  - @tiptap/extensions@3.23.4
  - @tiptap/extension-dropcursor@3.23.4
  - @tiptap/extension-gapcursor@3.23.4
  - @tiptap/extension-list-item@3.23.4
  - @tiptap/extension-list-keymap@3.23.4
  - @tiptap/core@3.23.4
  - @tiptap/extension-blockquote@3.23.4
  - @tiptap/extension-bold@3.23.4
  - @tiptap/extension-bullet-list@3.23.4
  - @tiptap/extension-code@3.23.4
  - @tiptap/extension-code-block@3.23.4
  - @tiptap/extension-document@3.23.4
  - @tiptap/extension-hard-break@3.23.4
  - @tiptap/extension-heading@3.23.4
  - @tiptap/extension-horizontal-rule@3.23.4
  - @tiptap/extension-italic@3.23.4
  - @tiptap/extension-link@3.23.4
  - @tiptap/extension-list@3.23.4
  - @tiptap/extension-ordered-list@3.23.4
  - @tiptap/extension-paragraph@3.23.4
  - @tiptap/extension-strike@3.23.4
  - @tiptap/extension-text@3.23.4
  - @tiptap/extension-underline@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

### @tiptap/server-ai-toolkit

#### Patch Changes

- @tiptap/core@3.23.4
  - @tiptap/pm@3.23.4

## v3.23.3

### @tiptap/extension-link

#### Patch Changes

- 968675d: Bumped linkify to ^4.3.3 to improve link recognition & fix a bug with chinese character encoding breaking the links when followed by parentheses
- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.23.3

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.23.3

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.23.3

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.23.3

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.23.3

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.23.3

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.23.3

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.23.3

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.23.3

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.23.3

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.23.3

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.23.3

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.23.3

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.23.3

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.23.3

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/extension-code-block@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.23.3

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/extension-text-style@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/extension-collaboration@3.23.3
  - @tiptap/extension-node-range@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-drag-handle-react

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.3
  - @tiptap/pm@3.23.3
  - @tiptap/react@3.23.3

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.3
  - @tiptap/pm@3.23.3
  - @tiptap/vue-2@3.23.3

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.3
  - @tiptap/pm@3.23.3
  - @tiptap/vue-3@3.23.3

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3
  - @tiptap/suggestion@3.23.3

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/extension-text-style@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.23.3

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/extension-text-style@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3
  - @tiptap/suggestion@3.23.3

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.23.3

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.23.3

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/react

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [968675d]
  - @tiptap/extension-link@3.23.3
  - @tiptap/extension-dropcursor@3.23.3
  - @tiptap/extension-gapcursor@3.23.3
  - @tiptap/extension-list-item@3.23.3
  - @tiptap/extension-list-keymap@3.23.3
  - @tiptap/core@3.23.3
  - @tiptap/extension-blockquote@3.23.3
  - @tiptap/extension-bold@3.23.3
  - @tiptap/extension-bullet-list@3.23.3
  - @tiptap/extension-code@3.23.3
  - @tiptap/extension-code-block@3.23.3
  - @tiptap/extension-document@3.23.3
  - @tiptap/extension-hard-break@3.23.3
  - @tiptap/extension-heading@3.23.3
  - @tiptap/extension-horizontal-rule@3.23.3
  - @tiptap/extension-italic@3.23.3
  - @tiptap/extension-list@3.23.3
  - @tiptap/extension-ordered-list@3.23.3
  - @tiptap/extension-paragraph@3.23.3
  - @tiptap/extension-strike@3.23.3
  - @tiptap/extension-text@3.23.3
  - @tiptap/extension-underline@3.23.3
  - @tiptap/extensions@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

### @tiptap/server-ai-toolkit

#### Patch Changes

- @tiptap/core@3.23.3
  - @tiptap/pm@3.23.3

## v3.23.2

### @tiptap/extension-twitch

#### Patch Changes

- 8b210e7: Fix Twitch and YouTube embeds losing their canonical video, clip, channel, or playlist URL when HTML content is loaded back into the editor.
- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-youtube

#### Patch Changes

- 8b210e7: Fix Twitch and YouTube embeds losing their canonical video, clip, channel, or playlist URL when HTML content is loaded back into the editor.
- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/core

#### Patch Changes

- 8b210e7: Fix `&quot;` HTML entity encoding in `getHTML()` output for inline style attributes. Adds a `getStyleProperty` utility to `@tiptap/core` and migrates `Color`, `BackgroundColor`, `FontFamily`, `FontSize`, `LineHeight`, and `Highlight` extensions to use it (#7016)
- @tiptap/pm@3.23.2

### @tiptap/extension-text-style

#### Patch Changes

- 8b210e7: Fix `&quot;` HTML entity encoding in `getHTML()` output for inline style attributes. Adds a `getStyleProperty` utility to `@tiptap/core` and migrates `Color`, `BackgroundColor`, `FontFamily`, `FontSize`, `LineHeight`, and `Highlight` extensions to use it (#7016)
- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-highlight

#### Patch Changes

- 8b210e7: Fix `&quot;` HTML entity encoding in `getHTML()` output for inline style attributes. Adds a `getStyleProperty` utility to `@tiptap/core` and migrates `Color`, `BackgroundColor`, `FontFamily`, `FontSize`, `LineHeight`, and `Highlight` extensions to use it (#7016)
- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/react

#### Patch Changes

- 8b210e7: Default `immediatelyRender` to `false` in SSR environments instead of throwing an error
  
  Previously, omitting `immediatelyRender` in an SSR environment (e.g. Next.js) would throw an error in development and silently return `null` in production. This was a common source of crashes, especially when AI-generated code set up the editor without explicitly passing `immediatelyRender: false`. The hook now defaults `immediatelyRender` to `true`, but automatically sets it to `false` when SSR is detected, logging a warning in development instead of throwing.
- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/vue-3

#### Patch Changes

- 8b210e7: Fix a `useEditor` unmount crash by avoiding replacement of Vue-managed DOM nodes during teardown.
- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/server-ai-toolkit

#### Minor Changes

- 8b210e7: Initial open-source release of the Server AI Toolkit package

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/extension-code-block@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/extension-text-style@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/extension-collaboration@3.23.2
  - @tiptap/extension-node-range@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/suggestion@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/extension-text-style@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/extension-text-style@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/suggestion@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-table-of-contents

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/html

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-color

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/extension-text-style@3.23.2

### @tiptap/extension-font-family

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/extension-text-style@3.23.2

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/react@3.23.2
  - @tiptap/extension-drag-handle@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/vue-3@3.23.2
  - @tiptap/extension-drag-handle@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.2
  - @tiptap/vue-2@3.23.2
  - @tiptap/pm@3.23.2

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.23.2

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.23.2

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.23.2

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.23.2

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.23.2

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.23.2

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.23.2

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.23.2

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.23.2

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.23.2

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.23.2

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.23.2

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.23.2

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.23.2

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.23.2

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [8b210e7]
  - @tiptap/core@3.23.2
  - @tiptap/extension-blockquote@3.23.2
  - @tiptap/extension-bold@3.23.2
  - @tiptap/extension-code@3.23.2
  - @tiptap/extension-code-block@3.23.2
  - @tiptap/extension-document@3.23.2
  - @tiptap/extension-hard-break@3.23.2
  - @tiptap/extension-heading@3.23.2
  - @tiptap/extension-horizontal-rule@3.23.2
  - @tiptap/extension-italic@3.23.2
  - @tiptap/extension-link@3.23.2
  - @tiptap/extension-list@3.23.2
  - @tiptap/extension-paragraph@3.23.2
  - @tiptap/extension-strike@3.23.2
  - @tiptap/extension-text@3.23.2
  - @tiptap/extension-underline@3.23.2
  - @tiptap/extensions@3.23.2
  - @tiptap/extension-list-item@3.23.2
  - @tiptap/extension-list-keymap@3.23.2
  - @tiptap/extension-bullet-list@3.23.2
  - @tiptap/extension-ordered-list@3.23.2
  - @tiptap/extension-dropcursor@3.23.2
  - @tiptap/extension-gapcursor@3.23.2
  - @tiptap/pm@3.23.2

## v3.23.1

### @tiptap/extension-drag-handle-react

#### Patch Changes

- a4e5154: Fix `DragHandle` unmounts by rendering children into the plugin-managed drag handle element with a React portal.

  This avoids React trying to remove a host node after the drag handle plugin has moved it into its own wrapper.

- @tiptap/extension-drag-handle@3.23.1
  - @tiptap/pm@3.23.1
  - @tiptap/react@3.23.1

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.23.1

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.23.1

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.23.1

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.23.1

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.23.1

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.23.1

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.23.1

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.23.1

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.23.1

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.23.1

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.23.1

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.23.1

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.23.1

### @tiptap/core

#### Patch Changes

- @tiptap/pm@3.23.1

### @tiptap/extension-audio

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-blockquote

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-bold

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-bubble-menu

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.23.1

### @tiptap/extension-code

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-code-block

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/extension-code-block@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-collaboration

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-collaboration-caret

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.23.1

### @tiptap/extension-details

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/extension-text-style@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-document

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-drag-handle

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/extension-collaboration@3.23.1
  - @tiptap/extension-node-range@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.1
  - @tiptap/pm@3.23.1
  - @tiptap/vue-2@3.23.1

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- @tiptap/extension-drag-handle@3.23.1
  - @tiptap/pm@3.23.1
  - @tiptap/vue-3@3.23.1

### @tiptap/extension-emoji

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1
  - @tiptap/suggestion@3.23.1

### @tiptap/extension-file-handler

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/extension-text-style@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-floating-menu

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.23.1

### @tiptap/extension-hard-break

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-heading

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-highlight

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-horizontal-rule

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-image

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-invisible-characters

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/extension-text-style@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-italic

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-link

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-list

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-mathematics

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-mention

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1
  - @tiptap/suggestion@3.23.1

### @tiptap/extension-node-range

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.23.1

### @tiptap/extension-paragraph

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-strike

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-subscript

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-superscript

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-table

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-text

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-text-align

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-text-style

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-twitch

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-typography

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-underline

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extension-unique-id

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/extension-youtube

#### Patch Changes

- @tiptap/core@3.23.1

### @tiptap/extensions

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/html

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/markdown

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/react

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/starter-kit

#### Patch Changes

- @tiptap/extension-dropcursor@3.23.1
  - @tiptap/extension-gapcursor@3.23.1
  - @tiptap/extension-list-item@3.23.1
  - @tiptap/extension-list-keymap@3.23.1
  - @tiptap/core@3.23.1
  - @tiptap/extension-blockquote@3.23.1
  - @tiptap/extension-bold@3.23.1
  - @tiptap/extension-bullet-list@3.23.1
  - @tiptap/extension-code@3.23.1
  - @tiptap/extension-code-block@3.23.1
  - @tiptap/extension-document@3.23.1
  - @tiptap/extension-hard-break@3.23.1
  - @tiptap/extension-heading@3.23.1
  - @tiptap/extension-horizontal-rule@3.23.1
  - @tiptap/extension-italic@3.23.1
  - @tiptap/extension-link@3.23.1
  - @tiptap/extension-list@3.23.1
  - @tiptap/extension-ordered-list@3.23.1
  - @tiptap/extension-paragraph@3.23.1
  - @tiptap/extension-strike@3.23.1
  - @tiptap/extension-text@3.23.1
  - @tiptap/extension-underline@3.23.1
  - @tiptap/extensions@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/static-renderer

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/suggestion

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/vue-2

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

### @tiptap/vue-3

#### Patch Changes

- @tiptap/core@3.23.1
  - @tiptap/pm@3.23.1

## v3.23.0

### @tiptap/extension-floating-menu

#### Patch Changes

- 40327ab: Added a safeguard to avoid `TypeError: Cannot read properties of null (reading 'domFromPos')` being thrown when the editor was being destroyed
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/markdown

#### Patch Changes

- 40327ab: Fix editor becoming unresponsive when initialized with empty markdown content and `contentType: 'markdown'`
- 40327ab: Fix markdown parsing for bullet list items whose text looks like an ordered-list marker, such as `- 123.`, so extraction no longer loses the item content.
- 40327ab: Fixed two Markdown serialization bugs: overlapping marks (e.g. bold+italic that start and end at different positions) now serialize with the correct delimiter order, and marks that all close on the same node now close in LIFO order to produce valid nesting.
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-drag-handle

#### Patch Changes

- 40327ab: Improved JSDoc documentation for the nested drag handle options, making threshold, strength, edge detection, and custom rules easier to understand directly in your IDE.
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/extension-collaboration@3.23.0
  - @tiptap/extension-node-range@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-table

#### Patch Changes

- 40327ab: Fix colgroup not updating when adding or deleting columns in non-resizable tables (#7015)
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-mathematics

#### Patch Changes

- 40327ab: Fix `$$$...$$$` input rule leaving an empty paragraph above the inserted block math node when the match consumes the entire host paragraph.
- 40327ab: Fix `updateBlockMath` silently ignoring `latex: ''`. The command used a falsy fallback (`latex || node.attrs.latex`) that treated an explicit empty string the same as `undefined`, leaving the node unchanged. It now uses `latex ?? node.attrs.latex`, so callers can clear the rendered LaTeX with an empty string.
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/core

#### Minor Changes

- 40327ab: Add configurable tabindex option to allow customizing the tabindex attribute on the editor element via coreExtensionOptions

#### Patch Changes

- 40327ab: Fix markdown parsing for bullet list items whose text looks like an ordered-list marker, such as `- 123.`, so extraction no longer loses the item content.
- 40327ab: Fixed a memory leak where `Editor.destroy()` did not release the Extension parent/child graph. Module-scope extension singletons retained references to configured extensions, preventing garbage collection of extension options (including DOM closures). The fix also cleans up `ExtensionManager`, `schema`, and `commandManager` references on destroy.
- @tiptap/pm@3.23.0

### @tiptap/extension-list

#### Patch Changes

- 40327ab: Fix markdown parsing for bullet list items whose text looks like an ordered-list marker, such as `- 123.`, so extraction no longer loses the item content.
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-unique-id

#### Patch Changes

- 40327ab: Update uuid dependency to version `13.23.0`
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-table-of-contents

#### Patch Changes

- 40327ab: Update uuid dependency to version `13.23.0`
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-drag-handle@3.23.0
  - @tiptap/react@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-drag-handle@3.23.0
  - @tiptap/vue-2@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-drag-handle@3.23.0
  - @tiptap/vue-3@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-table-cell

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-table@3.23.0

### @tiptap/extension-table-header

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-table@3.23.0

### @tiptap/extension-table-row

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-table@3.23.0

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/extension-code-block@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/extension-text-style@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/suggestion@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/extension-text-style@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/extension-text-style@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/suggestion@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/html

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/react

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/static-renderer

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/vue-2

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/vue-3

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-list-item

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-list@3.23.0

### @tiptap/extension-list-keymap

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-list@3.23.0

### @tiptap/extension-task-item

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-list@3.23.0

### @tiptap/extension-task-list

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-list@3.23.0

### @tiptap/extension-bullet-list

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-list@3.23.0

### @tiptap/extension-ordered-list

#### Patch Changes

- Updated dependencies [40327ab]
  - @tiptap/extension-list@3.23.0

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
- Updated dependencies [40327ab]
  - @tiptap/core@3.23.0
  - @tiptap/extension-list@3.23.0
  - @tiptap/extension-blockquote@3.23.0
  - @tiptap/extension-bold@3.23.0
  - @tiptap/extension-code@3.23.0
  - @tiptap/extension-code-block@3.23.0
  - @tiptap/extension-document@3.23.0
  - @tiptap/extension-hard-break@3.23.0
  - @tiptap/extension-heading@3.23.0
  - @tiptap/extension-horizontal-rule@3.23.0
  - @tiptap/extension-italic@3.23.0
  - @tiptap/extension-link@3.23.0
  - @tiptap/extension-paragraph@3.23.0
  - @tiptap/extension-strike@3.23.0
  - @tiptap/extension-text@3.23.0
  - @tiptap/extension-underline@3.23.0
  - @tiptap/extensions@3.23.0
  - @tiptap/extension-list-item@3.23.0
  - @tiptap/extension-list-keymap@3.23.0
  - @tiptap/extension-bullet-list@3.23.0
  - @tiptap/extension-ordered-list@3.23.0
  - @tiptap/extension-dropcursor@3.23.0
  - @tiptap/extension-gapcursor@3.23.0
  - @tiptap/pm@3.23.0

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.23.0

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.23.0

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.23.0

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.23.0

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.23.0

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.23.0

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.23.0

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.23.0

## v3.22.5

### @tiptap/react

#### Patch Changes

- 13b5894: Add `selectedOnTextSelection` option to node view renderers. When enabled, the `selected` prop also becomes true when a TextSelection is fully inside the node's range, not only on NodeSelection.
- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/vue-2

#### Patch Changes

- 13b5894: Add `selectedOnTextSelection` option to node view renderers. When enabled, the `selected` prop also becomes true when a TextSelection is fully inside the node's range, not only on NodeSelection.
- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/vue-3

#### Patch Changes

- 13b5894: Add `selectedOnTextSelection` option to node view renderers. When enabled, the `selected` prop also becomes true when a TextSelection is fully inside the node's range, not only on NodeSelection.
- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/core

#### Patch Changes

- 13b5894: Add `selectedOnTextSelection` option to node view renderers. When enabled, the `selected` prop also becomes true when a TextSelection is fully inside the node's range, not only on NodeSelection.
- @tiptap/pm@3.22.5

### @tiptap/extension-table-of-contents

#### Patch Changes

- 13b5894: Fix duplicate `onUpdate` invocation per document change in the `TableOfContents` extension.
- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/static-renderer

#### Patch Changes

- 13b5894: Escape HTML string renderer text content and attribute values to prevent injected markup from untrusted content.
- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/react@3.22.5
  - @tiptap/extension-drag-handle@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/vue-2@3.22.5
  - @tiptap/extension-drag-handle@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/vue-3@3.22.5
  - @tiptap/extension-drag-handle@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-audio

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-blockquote

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-bold

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-bubble-menu

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-code

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-code-block

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/extension-code-block@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-collaboration

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-details

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/extension-text-style@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-document

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/extension-collaboration@3.22.5
  - @tiptap/extension-node-range@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-emoji

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/suggestion@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-file-handler

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/extension-text-style@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-floating-menu

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-hard-break

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-heading

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-highlight

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-image

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-invisible-characters

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/extension-text-style@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-italic

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-link

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-list

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-mathematics

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-mention

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/suggestion@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-node-range

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-paragraph

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-strike

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-subscript

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-superscript

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-table

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-text

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-text-align

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-text-style

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-twitch

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-typography

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-underline

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extension-unique-id

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-youtube

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5

### @tiptap/extensions

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/html

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/markdown

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/suggestion

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/pm@3.22.5

### @tiptap/extension-list-item

#### Patch Changes

- @tiptap/extension-list@3.22.5

### @tiptap/extension-list-keymap

#### Patch Changes

- @tiptap/extension-list@3.22.5

### @tiptap/extension-task-item

#### Patch Changes

- @tiptap/extension-list@3.22.5

### @tiptap/extension-task-list

#### Patch Changes

- @tiptap/extension-list@3.22.5

### @tiptap/extension-bullet-list

#### Patch Changes

- @tiptap/extension-list@3.22.5

### @tiptap/extension-ordered-list

#### Patch Changes

- @tiptap/extension-list@3.22.5

### @tiptap/extension-table-cell

#### Patch Changes

- @tiptap/extension-table@3.22.5

### @tiptap/extension-table-header

#### Patch Changes

- @tiptap/extension-table@3.22.5

### @tiptap/extension-table-row

#### Patch Changes

- @tiptap/extension-table@3.22.5

### @tiptap/extension-color

#### Patch Changes

- @tiptap/extension-text-style@3.22.5

### @tiptap/extension-font-family

#### Patch Changes

- @tiptap/extension-text-style@3.22.5

### @tiptap/extension-character-count

#### Patch Changes

- @tiptap/extensions@3.22.5

### @tiptap/extension-dropcursor

#### Patch Changes

- @tiptap/extensions@3.22.5

### @tiptap/extension-focus

#### Patch Changes

- @tiptap/extensions@3.22.5

### @tiptap/extension-gapcursor

#### Patch Changes

- @tiptap/extensions@3.22.5

### @tiptap/extension-history

#### Patch Changes

- @tiptap/extensions@3.22.5

### @tiptap/extension-placeholder

#### Patch Changes

- @tiptap/extensions@3.22.5

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [13b5894]
  - @tiptap/core@3.22.5
  - @tiptap/extension-blockquote@3.22.5
  - @tiptap/extension-bold@3.22.5
  - @tiptap/extension-code@3.22.5
  - @tiptap/extension-code-block@3.22.5
  - @tiptap/extension-document@3.22.5
  - @tiptap/extension-hard-break@3.22.5
  - @tiptap/extension-heading@3.22.5
  - @tiptap/extension-horizontal-rule@3.22.5
  - @tiptap/extension-italic@3.22.5
  - @tiptap/extension-link@3.22.5
  - @tiptap/extension-list@3.22.5
  - @tiptap/extension-paragraph@3.22.5
  - @tiptap/extension-strike@3.22.5
  - @tiptap/extension-text@3.22.5
  - @tiptap/extension-underline@3.22.5
  - @tiptap/extensions@3.22.5
  - @tiptap/extension-list-item@3.22.5
  - @tiptap/extension-list-keymap@3.22.5
  - @tiptap/extension-bullet-list@3.22.5
  - @tiptap/extension-ordered-list@3.22.5
  - @tiptap/extension-dropcursor@3.22.5
  - @tiptap/extension-gapcursor@3.22.5
  - @tiptap/pm@3.22.5

## v3.22.4

### @tiptap/extension-drag-handle

#### Patch Changes

- 032f8f1: Fix drag handle ghost image alignment when dragging blocks inside offset layouts, and preserve correct ghost image behavior for RTL content.
- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/extension-collaboration@3.22.4
  - @tiptap/extension-node-range@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/core

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- 032f8f1: Fix text selection collapsing after toggling off a list with AllSelection
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/pm@3.22.4

### @tiptap/extension-audio

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-blockquote

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-bold

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-bubble-menu

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-bullet-list

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-list@3.22.4

### @tiptap/extension-code

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-code-block

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/extension-code-block@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-collaboration

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-collaboration-caret

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-color

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extension-text-style@3.22.4

### @tiptap/extension-details

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/extension-text-style@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-document

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-drag-handle-react

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-drag-handle@3.22.4
  - @tiptap/pm@3.22.4
  - @tiptap/react@3.22.4

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-drag-handle@3.22.4
  - @tiptap/pm@3.22.4
  - @tiptap/vue-2@3.22.4

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-drag-handle@3.22.4
  - @tiptap/pm@3.22.4
  - @tiptap/vue-3@3.22.4

### @tiptap/extension-emoji

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4
  - @tiptap/suggestion@3.22.4

### @tiptap/extension-file-handler

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/extension-text-style@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-floating-menu

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-font-family

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extension-text-style@3.22.4

### @tiptap/extension-hard-break

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-heading

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-highlight

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-horizontal-rule

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-image

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-invisible-characters

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/extension-text-style@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-italic

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-link

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-list

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- 032f8f1: Treat non-indented continuation lines following an ordered list marker as part of the same list item.

  This aligns ordered list parsing with CommonMark behavior: lines immediately after a list item (before a
  blank line) are considered lazy continuation and remain inside the list item rather than ending it.

- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-mathematics

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-mention

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4
  - @tiptap/suggestion@3.22.4

### @tiptap/extension-node-range

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-ordered-list

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-list@3.22.4

### @tiptap/extension-paragraph

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-strike

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-subscript

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-superscript

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-table

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-table-of-contents

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-text

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-text-align

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-text-style

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-twitch

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-typography

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-underline

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extension-unique-id

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-youtube

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4

### @tiptap/extensions

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/html

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/markdown

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/pm

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- 032f8f1: Remove unused ProseMirror packages from @tiptap/pm to reduce bundle size

### @tiptap/react

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/starter-kit

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/extension-blockquote@3.22.4
  - @tiptap/extension-bold@3.22.4
  - @tiptap/extension-bullet-list@3.22.4
  - @tiptap/extension-code@3.22.4
  - @tiptap/extension-code-block@3.22.4
  - @tiptap/extension-document@3.22.4
  - @tiptap/extension-hard-break@3.22.4
  - @tiptap/extension-heading@3.22.4
  - @tiptap/extension-horizontal-rule@3.22.4
  - @tiptap/extension-italic@3.22.4
  - @tiptap/extension-link@3.22.4
  - @tiptap/extension-list@3.22.4
  - @tiptap/extension-ordered-list@3.22.4
  - @tiptap/extension-paragraph@3.22.4
  - @tiptap/extension-strike@3.22.4
  - @tiptap/extension-text@3.22.4
  - @tiptap/extension-underline@3.22.4
  - @tiptap/extensions@3.22.4
  - @tiptap/pm@3.22.4
  - @tiptap/extension-dropcursor@3.22.4
  - @tiptap/extension-gapcursor@3.22.4
  - @tiptap/extension-list-item@3.22.4
  - @tiptap/extension-list-keymap@3.22.4

### @tiptap/static-renderer

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/suggestion

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/vue-2

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/vue-3

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/core@3.22.4
  - @tiptap/pm@3.22.4

### @tiptap/extension-character-count

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extensions@3.22.4

### @tiptap/extension-dropcursor

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extensions@3.22.4

### @tiptap/extension-focus

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extensions@3.22.4

### @tiptap/extension-gapcursor

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extensions@3.22.4

### @tiptap/extension-history

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extensions@3.22.4

### @tiptap/extension-list-item

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-list@3.22.4

### @tiptap/extension-list-keymap

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-list@3.22.4

### @tiptap/extension-placeholder

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extensions@3.22.4

### @tiptap/extension-table-cell

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extension-table@3.22.4

### @tiptap/extension-table-header

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extension-table@3.22.4

### @tiptap/extension-table-row

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
  - @tiptap/extension-table@3.22.4

### @tiptap/extension-task-item

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-list@3.22.4

### @tiptap/extension-task-list

#### Patch Changes

- 032f8f1: Fix dependencies installation after packages updates producing peer dependency resolution conflicts
- Updated dependencies [032f8f1]
- Updated dependencies [032f8f1]
  - @tiptap/extension-list@3.22.4

## v3.22.3

### @tiptap/core

#### Patch Changes

- ac994c5: Fixed `insertContentAt` corrupting the document when inserting inline content with marks at the start of a paragraph. The `from - 1` position adjustment now only applies to block-level content.

### @tiptap/extension-node-range

#### Patch Changes

- ac994c5: Add an option to control whether node ranges extend when a selection only touches a node boundary.

### @tiptap/html

#### Patch Changes

- ac994c5: Remove unnecessary `xmlns="http://www.w3.org/1999/xhtml"` attribute from `generateHTML` output by using `innerHTML` instead of `XMLSerializer` for HTML serialization.

### @tiptap/extension-drag-handle

#### Patch Changes

- ac994c5: Fix drag selections so crossing a node boundary does not incorrectly include the next node.

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [ac994c5]
  - @tiptap/core@3.22.3
  - @tiptap/extension-dropcursor@3.22.3
  - @tiptap/extension-gapcursor@3.22.3
  - @tiptap/extension-list-item@3.22.3
  - @tiptap/extension-list-keymap@3.22.3
  - @tiptap/extension-blockquote@3.22.3
  - @tiptap/extension-bold@3.22.3
  - @tiptap/extension-bullet-list@3.22.3
  - @tiptap/extension-code@3.22.3
  - @tiptap/extension-code-block@3.22.3
  - @tiptap/extension-document@3.22.3
  - @tiptap/extension-hard-break@3.22.3
  - @tiptap/extension-heading@3.22.3
  - @tiptap/extension-horizontal-rule@3.22.3
  - @tiptap/extension-italic@3.22.3
  - @tiptap/extension-link@3.22.3
  - @tiptap/extension-list@3.22.3
  - @tiptap/extension-ordered-list@3.22.3
  - @tiptap/extension-paragraph@3.22.3
  - @tiptap/extension-strike@3.22.3
  - @tiptap/extension-text@3.22.3
  - @tiptap/extension-underline@3.22.3
  - @tiptap/extensions@3.22.3
  - @tiptap/pm@3.22.3

## v3.22.2

### @tiptap/core

#### Patch Changes

- 22b1527: Fix incorrect selection placement when pasting at the end of a marked text node, ensuring inclusive marks are respected
- 22b1527: Fixes list toggling when the entire document is selected

### @tiptap/extension-floating-menu

#### Patch Changes

- 22b1527: Add new transaction meta handlers to programmatically show & hide the floating & bubble menus via `transaction.setMeta('menuKey', 'show')` and `transaction.setMeta('menuKey', 'hide')`

### @tiptap/extension-bubble-menu

#### Patch Changes

- 22b1527: Add new transaction meta handlers to programmatically show & hide the floating & bubble menus via `transaction.setMeta('menuKey', 'show')` and `transaction.setMeta('menuKey', 'hide')`

### @tiptap/extension-typography

#### Patch Changes

- 22b1527: Added RTL smart quote support

### @tiptap/react

#### Patch Changes

- 22b1527: Fixed an error where `flushSync()` would run in `<EditorContent />` lifecycle

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- 22b1527: Fixed an issue causing drag handle visibility not to update dynamically in Vue 3 components.

### @tiptap/starter-kit

#### Patch Changes

- Updated dependencies [22b1527]
- Updated dependencies [22b1527]
  - @tiptap/core@3.22.2
  - @tiptap/extension-dropcursor@3.22.2
  - @tiptap/extension-gapcursor@3.22.2
  - @tiptap/extension-list-item@3.22.2
  - @tiptap/extension-list-keymap@3.22.2
  - @tiptap/extension-blockquote@3.22.2
  - @tiptap/extension-bold@3.22.2
  - @tiptap/extension-bullet-list@3.22.2
  - @tiptap/extension-code@3.22.2
  - @tiptap/extension-code-block@3.22.2
  - @tiptap/extension-document@3.22.2
  - @tiptap/extension-hard-break@3.22.2
  - @tiptap/extension-heading@3.22.2
  - @tiptap/extension-horizontal-rule@3.22.2
  - @tiptap/extension-italic@3.22.2
  - @tiptap/extension-link@3.22.2
  - @tiptap/extension-list@3.22.2
  - @tiptap/extension-ordered-list@3.22.2
  - @tiptap/extension-paragraph@3.22.2
  - @tiptap/extension-strike@3.22.2
  - @tiptap/extension-text@3.22.2
  - @tiptap/extension-underline@3.22.2
  - @tiptap/extensions@3.22.2
  - @tiptap/pm@3.22.2

## v3.22.1

### @tiptap/extension-drag-handle

#### Patch Changes

- Fixed drag handle ghost image for RTL and mixed-direction content: the ghost wrapper now uses the dragged block’s computed `direction` (via `domAtPos`), and the drag image hotspot uses the cursor position relative to the ghost `wrapper` so the preview aligns with the pointer in both LTR and RTL.

### @tiptap/core

#### Patch Changes

- Fix NodeView not re-rendering when a node's position changes without content or decoration changes (e.g. when a sibling node is moved within the same parent)
- Don't stop dragover/dragenter events in NodeViews, to prevent spurious drag-copy cursors

### @tiptap/react

#### Patch Changes

- Fix NodeView not re-rendering when a node's position changes without content or decoration changes (e.g. when a sibling node is moved within the same parent)
- Prevent React node views from crashing during deferred selection updates when ProseMirror has already detached the node view position lookup.

### @tiptap/vue-3

#### Patch Changes

- Fix NodeView not re-rendering when a node's position changes without content or decoration changes (e.g. when a sibling node is moved within the same parent)

### @tiptap/vue-2

#### Patch Changes

- Fix NodeView not re-rendering when a node's position changes without content or decoration changes (e.g. when a sibling node is moved within the same parent)

## v3.22.0

### @tiptap/extension-emoji

#### Patch Changes

- Use a named import for Suggestion from `@tiptap/suggestion` to avoid bundler ESM/CJS interop
  wrapping (`__toESM`) that caused CJS consumers to receive a module object instead of the
  callable plugin factory.

  This is a non-breaking internal fix identical to the one applied to `@tiptap/extension-mention`
  in #6994.

### @tiptap/extension-collaboration

#### Patch Changes

- Moved content validation from Yjs `beforeTransaction` (whose return value was ignored) to ProseMirror `filterTransaction`, so invalid collaborative changes are now properly blocked.

### @tiptap/extension-bubble-menu

#### Patch Changes

- Prevent hidden bubble menus from reappearing during scroll and resize updates. Bubble menu positioning now only runs for menus that are already shown, so default text-selection menus stay hidden until they should actually open.

### @tiptap/core

#### Patch Changes

- Fix HTML character escaping in markdown roundtrip. HTML entities (`&lt;`, `&gt;`, `&amp;`, `&quot;`) are now decoded to literal characters when parsing markdown into the editor. `<`, `>`, and `&` are re-encoded when serializing back to markdown, while `"` is preserved as a literal character since double quotes are ordinary in markdown. Code detection for skipping encoding now uses the `code: true` extension spec instead of hardcoded type names. Literal characters inside code blocks and inline code are always preserved.
- Fix ResizableNodeView ignoring node's inline setting by using `inline-flex` for inline nodes and `flex` for block nodes
- extendMarkRange defaults to using the attributes of the first mark of the given type, instead of `attributes = {}`. In particular, `extendMarkRange('link')` no longer extends to adjacent links with different hrefs; restore the previous behavior with `extendMarkRange('link', {})`.
- Fix getMarkRange attributes default to consider the first mark _of the given type_
- Guard mark delete event handling when `unsetMark` removes a mark from inline content that starts at position `0`, preventing a `RangeError` during the before-node lookup.

### @tiptap/markdown

#### Patch Changes

- Fix HTML character escaping in markdown roundtrip. HTML entities (`&lt;`, `&gt;`, `&amp;`, `&quot;`) are now decoded to literal characters when parsing markdown into the editor. `<`, `>`, and `&` are re-encoded when serializing back to markdown, while `"` is preserved as a literal character since double quotes are ordinary in markdown. Code detection for skipping encoding now uses the `code: true` extension spec instead of hardcoded type names. Literal characters inside code blocks and inline code are always preserved.

### @tiptap/extension-mathematics

#### Patch Changes

- Prevent inline math input rule from capturing previous character. Changed input rule to utilize negative lookbehind to prevent matching previous character. Ensures the range's `from` position is correctly at the start of the double `$` signs.

### @tiptap/suggestion

#### Patch Changes

- Suggestions dismissed via Escape no longer reappear when the user keeps typing in the same word — they only come back after inserting whitespace, a newline, or moving the cursor to a different trigger.

### @tiptap/extension-details

#### Patch Changes

- Fix a rerender loop in the Details node view when the toggle button updates its DOM attributes through `renderToggleButton`.

### @tiptap/html

#### Patch Changes

- Updated happy-dom to 20.8.9

### @tiptap/extension-table

#### Minor Changes

- Added Markdown table alignment support. The `TableCell` and `TableHeader` nodes now have an `align` attribute (`left`, `center`, `right`) that is parsed from Markdown column alignment markers (`:---`, `---:`, `:---:`) and serialized back when rendering to Markdown. Alignment is also parsed from and rendered to HTML via `style="text-align: ..."`.

## v3.21.0

### @tiptap/extension-details

#### Minor Changes

- Add a `renderToggleButton` option to customize the details toggle button, including its accessible label.

### @tiptap/markdown

#### Patch Changes

- Fix custom markdown tokenizer helper lexing to use Marked's active lexer so ordered list parsing no longer breaks inline tokenization in following paragraphs.

### @tiptap/extension-drag-handle

#### Patch Changes

- Updated `findElementNextToCoords` to fall back to `view.posAtCoords` when `elementsFromPoint` returns no matching block, resolving the position to the top-level block node.

### @tiptap/extension-emoji

#### Patch Changes

- Update emoji dataset to include latest Unicode emojis.

## v3.20.6

### @tiptap/extension-drag-handle

#### Patch Changes

- Fix drag preview cleanup so cloned drag images are also removed when dragging ends without a valid drop.

## v3.20.5

### @tiptap/extensions

#### Patch Changes

- Add support for skipping trailing node insertion on transactions by setting the `skipTrailingNode` meta flag.

## v3.20.4

### @tiptap/core

#### Patch Changes

- Fixed Tiptap not publishing with build dist artifacts

## v3.20.3

### @tiptap/react

#### Patch Changes

- Forward BubbleMenu and FloatingMenu HTML props to the actual menu element so attributes like `className`, `style`, `data-*`, and event handlers bind to the positioned menu container.
- Generate a stable per-instance menu plugin key automatically when `pluginKey` is omitted, so multiple BubbleMenu or FloatingMenu components can be mounted without colliding.

### @tiptap/vue-2

#### Patch Changes

- Forward BubbleMenu and FloatingMenu HTML props to the actual menu element so attributes like `className`, `style`, `data-*`, and event handlers bind to the positioned menu container.
- Generate a stable per-instance menu plugin key automatically when `pluginKey` is omitted, so multiple BubbleMenu or FloatingMenu components can be mounted without colliding.

### @tiptap/core

#### Patch Changes

- Fixed `isNodeEmpty()` so multi-line text with non-whitespace content is no longer treated as empty when `ignoreWhitespace` is enabled.
- Fixed overlapping bold and italic markdown serialization and round-tripping.

### @tiptap/extension-unique-id

#### Patch Changes

- Fixed a bug where empty paragraphs accumulated in the document on every page reload when using the UniqueID extension with the Collaboration extension and an externally created Yjs provider.

### @tiptap/extension-youtube

#### Patch Changes

- Export missing `getEmbedUrlFromYoutubeUrl` and `isValidYoutubeUrl` embed URL utility functions

### @tiptap/vue-3

#### Patch Changes

- Generate a stable per-instance menu plugin key automatically when `pluginKey` is omitted, so multiple BubbleMenu or FloatingMenu components can be mounted without colliding.

### @tiptap/extension-placeholder

#### Patch Changes

- Skip placeholder decorations on non-textblock nodes when `includeChildren` is enabled to prevent duplicate placeholders on wrapper nodes like lists.

### @tiptap/extension-bold

#### Patch Changes

- Fixed overlapping bold and italic markdown serialization and round-tripping.

### @tiptap/extension-italic

#### Patch Changes

- Fixed overlapping bold and italic markdown serialization and round-tripping.

### @tiptap/markdown

#### Patch Changes

- Fixed overlapping bold and italic markdown serialization and round-tripping.

## v3.20.2

### @tiptap/core

#### Patch Changes

- Improved markdown empty-paragraph roundtripping across top-level and nested block content. Empty paragraphs now serialize with natural blank-line spacing for the first paragraph in a run and `&nbsp;` markers for subsequent empty paragraphs at the same level, while parsing preserves those empty paragraphs when converting markdown back to JSON.

### @tiptap/extension-blockquote

#### Patch Changes

- Improved markdown empty-paragraph roundtripping across top-level and nested block content. Empty paragraphs now serialize with natural blank-line spacing for the first paragraph in a run and `&nbsp;` markers for subsequent empty paragraphs at the same level, while parsing preserves those empty paragraphs when converting markdown back to JSON.

### @tiptap/extension-list

#### Patch Changes

- Improved markdown empty-paragraph roundtripping across top-level and nested block content. Empty paragraphs now serialize with natural blank-line spacing for the first paragraph in a run and `&nbsp;` markers for subsequent empty paragraphs at the same level, while parsing preserves those empty paragraphs when converting markdown back to JSON.

### @tiptap/extension-paragraph

#### Patch Changes

- Improved markdown empty-paragraph roundtripping across top-level and nested block content. Empty paragraphs now serialize with natural blank-line spacing for the first paragraph in a run and `&nbsp;` markers for subsequent empty paragraphs at the same level, while parsing preserves those empty paragraphs when converting markdown back to JSON.

### @tiptap/markdown

#### Patch Changes

- Improved markdown empty-paragraph roundtripping across top-level and nested block content. Empty paragraphs now serialize with natural blank-line spacing for the first paragraph in a run and `&nbsp;` markers for subsequent empty paragraphs at the same level, while parsing preserves those empty paragraphs when converting markdown back to JSON.

## v3.20.1

### @tiptap/extension-code-block

#### Patch Changes

- Fix tilde-fenced code blocks (`~~~`) being silently dropped when parsing markdown

### @tiptap/extension-drag-handle

#### Patch Changes

- Fix Drag event listener is removed when a plugin is registered after the DragHandle plugin.

### @tiptap/extension-unique-id

#### Patch Changes

- Add support for `types: 'all'` in `UniqueID` to target every node type except `doc` and `text`.

### @tiptap/core

#### Patch Changes

- Fix inline `style` parsing in `mergeAttributes` for values containing `:` or `;` (e.g. `url(https://...)` or `url(data:...;charset=...,)`) and skip incomplete declarations

## v3.20.0

### @tiptap/core

#### Minor Changes

- Add `transformPastedHTML` extension API that allows extensions to transform pasted HTML content before it's parsed into the editor, enabling cleanup of styles, removal of dangerous content, and modification of pasted HTML through a chainable transform system.

#### Patch Changes

- Fix checking if mark is active and toggling off marks when part of the selection does not allow the mark (e.g. a code block)
- Global attributes now support shorthand string values for `types`: use `'*'` to apply to all nodes and marks, `'nodes'` for all nodes (excluding text), or `'marks'` for all marks.
- Fixed a typo in the documentation of `editor.view`

### @tiptap/extension-drag-handle

#### Patch Changes

- Fix drag handle not appearing for atom/leaf nodes like images in both nested and non-nested modes
- Add table structure rules to prevent drag handle on table rows, cells, and headers, and fix ghost table rows when dragging tables
- Fix drag position resolving outside the document when dragging an empty text node at the end of the document

### @tiptap/markdown

#### Patch Changes

- Fixed getMarkdown() returning `&nbsp;` instead of empty string when editor is empty

### @tiptap/extension-bubble-menu

#### Patch Changes

- Fix `BubbleMenu`/`FloatingMenu` to use `pluginKey` as the transaction meta key so that multiple instances can be updated independently without affecting each other

### @tiptap/extension-floating-menu

#### Patch Changes

- Fix `BubbleMenu`/`FloatingMenu` to use `pluginKey` as the transaction meta key so that multiple instances can be updated independently without affecting each other

### @tiptap/react

#### Minor Changes

- Moved BubbleMenu and FloatingMenu to separate `@tiptap/react/menus` entrypoint to keep floating-ui optional
- Simplified Tiptap component API with guaranteed non-null editor instance from useTiptap hook

#### Patch Changes

- Fix `BubbleMenu`/`FloatingMenu` to use `pluginKey` as the transaction meta key so that multiple instances can be updated independently without affecting each other

### @tiptap/extension-code-block-lowlight

#### Patch Changes

- Fixed a runtime error when initializing `CodeBlockLowlight` by switching the `CodeBlock` import to a named export. This prevents `extend is not a function` errors caused by ESM/CJS interop issues.

### @tiptap/extension-invisible-characters

#### Patch Changes

- Added missing storage typings

## v3.19.0

### @tiptap/extension-link

#### Patch Changes

- Add `title` attribute to Link extension. The title can now be set via `setLink` and `toggleLink` commands and is rendered as an HTML title attribute.
- Add title attribute support for markdown rendering. Links with titles are now serialized to markdown format `[text](url "title")`.

### @tiptap/react

#### Minor Changes

- Moved BubbleMenu and FloatingMenu to separate `@tiptap/react/menus` entrypoint to keep floating-ui optional
- Simplified Tiptap component API with guaranteed non-null editor instance from useTiptap hook

## v3.18.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Fix BubbleMenu and FloatingMenu props not updating after initialization

### @tiptap/extension-floating-menu

#### Patch Changes

- Fix BubbleMenu and FloatingMenu props not updating after initialization

### @tiptap/react

#### Minor Changes

- Introduce a new, optional React integration that provides a declarative `<Tiptap />` component for setting up editors in React apps.

  Summary

  - Add a new, ergonomic way to initialize and use Tiptap editors in React via `<Tiptap />` components. This is an additive change and does not remove or change existing APIs.

  Why this change

  - Improves ergonomics for React users by offering a component-first API that pairs well with React patterns (hooks, JSX composition and props-driven configuration).

  Migration and usage

  - The old programmatic setup remains supported for this major version — nothing breaks. We encourage consumers to try the new `<Tiptap />` component and migrate when convenient.

  Example

  ```tsx
  import { Tiptap, useEditor } from '@tiptap/react'

  function MyEditor() {
    const editor = useEditor({ extensions: [StarterKit], content: '<h1>Hello from Tiptap</h1>' })

    return (
      <Tiptap instance={editor}>
        <Tiptap.Content />
        <Tiptap.BubbleMenu>My Bubble Menu</Tiptap.BubbleMenu>
        <Tiptap.FloatingMenu>My Floating Menu</Tiptap.FloatingMenu>
        <MenuBar /> {/* MenuBar can use the new `useTiptap` hook to read the editor instance from context */}
      </Tiptap>
    )
  }
  ```

  Deprecation plan

  - The old imperative setup will remain fully backward-compatible for this major release. We plan to deprecate (and remove) the legacy setup in the next major version — a deprecation notice and migration guide will be published ahead of that change.

#### Patch Changes

- Fix BubbleMenu and FloatingMenu props not updating after initialization
- Fixed extension storage not updating in React and Vue node views

### @tiptap/vue-3

#### Patch Changes

- Fixed extension storage not updating in React and Vue node views

### @tiptap/markdown

#### Patch Changes

- Upgrade marked.js from v15.0.12 to v17.0.1. Note that `**)**` requires whitespace when adjacent to alphanumeric text per CommonMark specification.

### @tiptap/extensions

#### Patch Changes

- Added a new `dataAttribute` to the extension option to control which attribute name will be used for the placeholder label.

## v3.17.1

### @tiptap/extension-paragraph

#### Patch Changes

- Fixed markdown serialization doubling newlines and parsing collapsing multiple blank lines

### @tiptap/markdown

#### Patch Changes

- Fixed markdown serialization doubling newlines and parsing collapsing multiple blank lines
- Fixed markdown HTML parsing when window object is unavailable in server-side environments
- Fixed ordered list numbering when list has a non-default start value

### @tiptap/vue-3

#### Patch Changes

- Fixed IME input (Chinese, Japanese, Korean) in Vue 3 mark views by preventing DOM element destruction during composition events

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Fixed CollaborationCaret crash with "Cannot read properties of undefined (reading 'doc')" error by updating to @tiptap/y-tiptap@3.0.2, which includes a guard against undefined state during editor initialization. This issue affected editors initialized with HTML content, particularly when using tables.

### @tiptap/extension-collaboration

#### Patch Changes

- Fixed CollaborationCaret crash with "Cannot read properties of undefined (reading 'doc')" error by updating to @tiptap/y-tiptap@3.0.2, which includes a guard against undefined state during editor initialization. This issue affected editors initialized with HTML content, particularly when using tables.

### @tiptap/extension-drag-handle

#### Patch Changes

- Fixed CollaborationCaret crash with "Cannot read properties of undefined (reading 'doc')" error by updating to @tiptap/y-tiptap@3.0.2, which includes a guard against undefined state during editor initialization. This issue affected editors initialized with HTML content, particularly when using tables.

### @tiptap/html

#### Patch Changes

- Fixed server-side HTML parsing crash when content contains link, script, or style tags with resource references.
- Fixed server exports failing in Node.js test environments with jsdom/happy-dom

### @tiptap/extension-bubble-menu

#### Patch Changes

- Fixed bubble and floating menus to properly handle hide middleware data, hiding menus when reference element is scrolled out of view

### @tiptap/extension-floating-menu

#### Patch Changes

- Fixed bubble and floating menus to properly handle hide middleware data, hiding menus when reference element is scrolled out of view

### @tiptap/core

#### Patch Changes

- Fixed `$nodes()` method to correctly return inline nodes (like text, mention, etc.) by fixing the `children` getter in `NodePos` class
- Fixed ResizableNodeView contentDOM getter to return null instead of undefined for proper TypeScript compatibility

### @tiptap/extension-list

#### Patch Changes

- Fixed ordered list numbering when list has a non-default start value

## v3.17.0

### @tiptap/extension-bubble-menu

#### Patch Changes

- Added a safeguard to avoid `TypeError: Cannot read properties of null (reading 'domFromPos')` being thrown when the editor was being destroyed

### @tiptap/extension-drag-handle

#### Minor Changes

- Added nested drag handle support, allowing drag handles to appear for nested content like list items and blockquotes with configurable edge detection and custom rules.

#### Patch Changes

- Fixed Firefox bug where the text caret becomes invisible after drag and drop.

### @tiptap/core

#### Patch Changes

- Added `isFirefox` utility to core

### @tiptap/extension-drag-handle-react

#### Minor Changes

- Added nested drag handle support, allowing drag handles to appear for nested content like list items and blockquotes with configurable edge detection and custom rules.

### @tiptap/extension-drag-handle-vue-2

#### Minor Changes

- Added nested drag handle support, allowing drag handles to appear for nested content like list items and blockquotes with configurable edge detection and custom rules.

### @tiptap/extension-drag-handle-vue-3

#### Minor Changes

- Added nested drag handle support, allowing drag handles to appear for nested content like list items and blockquotes with configurable edge detection and custom rules.

## v3.16.0

### @tiptap/extension-audio

#### Minor Changes

- Add a native audio extension with demos and tests.

### @tiptap/markdown

#### Patch Changes

- Fix incorrect Markdown output when underline is mixed with bold or italic and their ranges do not fully overlap.
- Fix overlapping underline/bold/italic serialization and add tests

### @tiptap/extension-link

#### Patch Changes

- Fixed an issue where clicking on non-link elements (like images) required multiple clicks to select them. The link click handler now properly returns early when the clicked element is not a link, allowing other node handlers to process the click event.

### @tiptap/extension-floating-menu

#### Minor Changes

- Add updateEvent support for FloatingMenu to allow programmatic position updates via `setMeta('floatingMenu', 'updatePosition')`

### @tiptap/react

#### Minor Changes

- Add updateEvent support for FloatingMenu to allow programmatic position updates via `setMeta('floatingMenu', 'updatePosition')`

### @tiptap/vue-2

#### Minor Changes

- Add updateEvent support for FloatingMenu to allow programmatic position updates via `setMeta('floatingMenu', 'updatePosition')`

### @tiptap/vue-3

#### Minor Changes

- Add updateEvent support for FloatingMenu to allow programmatic position updates via `setMeta('floatingMenu', 'updatePosition')`

### @tiptap/extension-unique-id

#### Patch Changes

- Improved `findDuplicates` helper performance from O(n²) to O(n) by using Set-based lookups instead of Array.indexOf

## v3.15.3

### @tiptap/core

#### Patch Changes

- Fix Safari scrolling to top when using editor.chain().focus() commands

## v3.15.2

### @tiptap/extension-link

#### Patch Changes

- Prevent auto-linking of bare hostnames (e.g., `localhost`) and IP addresses without a protocol prefix

### @tiptap/extension-list

#### Patch Changes

- Fix lost HTML attributes in TaskItem node view updates

### @tiptap/vue-2

#### Patch Changes

- Fix Vue prop validation warning for `appendTo` prop in BubbleMenu and FloatingMenu

### @tiptap/vue-3

#### Patch Changes

- Fix Vue prop validation warning for `appendTo` prop in BubbleMenu and FloatingMenu

### @tiptap/extension-youtube

#### Patch Changes

- Fix YouTube Shorts embed URLs using incorrect query parameter separator

### @tiptap/react

#### Patch Changes

- Fix race conditions in ReactRenderer causing destroyed renderers to be re-added in Strict Mode

## v3.15.1

### @tiptap/suggestion

#### Patch Changes

- Add a new `shouldShow` callback to the `Suggestion` utility. This allows developers to filter when suggestions are displayed, which is especially useful for collaborative environments to prevent suggestions from popping open for remote users.

## v3.15.0

### @tiptap/core

#### Minor Changes

- Add a new `dispatchTransaction` hook to extensions, allowing developers to intercept, modify, or block transactions before they are applied to the editor state.

### @tiptap/extension-unique-id

#### Patch Changes

- Fix unique ID assignment when handling empty nodes by checking next node's attribute state in the transaction document before modifying it, preventing incorrect ID assignments.

## v3.14.0

### @tiptap/extension-twitch

#### Minor Changes

- Add new Twitch extension for embedding Twitch videos, clips, and live channels in the editor. Supports customizable parameters like autoplay, muted, and start time, with attribute-level overrides for per-embed configuration.

### @tiptap/react

#### Patch Changes

- Append all children of editors parent node to element

  Fixes a regression introduced by #6972, that resulted in elements that got appended to the editors parent node staying detached. E.g. the drag handle plugin is affected by this regression.

### @tiptap/vue-2

#### Patch Changes

- Append all children of editors parent node to element

  Fixes a regression introduced by #6972, that resulted in elements that got appended to the editors parent node staying detached. E.g. the drag handle plugin is affected by this regression.

### @tiptap/vue-3

#### Patch Changes

- Append all children of editors parent node to element

  Fixes a regression introduced by #6972, that resulted in elements that got appended to the editors parent node staying detached. E.g. the drag handle plugin is affected by this regression.

### @tiptap/extension-drag-handle

#### Patch Changes

- Fix `findElementNextToCoords` to resolve the parent when `nodeAt(pos)` is null
  (e.g., inside an atom node that allows inline content)

## v3.13.0

### @tiptap/extension-drag-handle

#### Patch Changes

- Added `data-dragging` attribute to drag handle elements to track drag state.

### @tiptap/extension-drag-handle-react

#### Patch Changes

- Added `data-dragging` attribute to drag handle elements to track drag state.

### @tiptap/extension-drag-handle-vue-2

#### Patch Changes

- Added `data-dragging` attribute to drag handle elements to track drag state.

### @tiptap/extension-drag-handle-vue-3

#### Patch Changes

- Added `data-dragging` attribute to drag handle elements to track drag state.

### @tiptap/extension-link

#### Patch Changes

- Ensure `enableClickSelection` works regardless of the `openOnClick` option by always registering the link click handler plugin.

### @tiptap/extension-table-of-contents

#### Patch Changes

- Skip the table of contents update logic during IME input method composition to avoid interference with input.

### @tiptap/markdown

#### Patch Changes

- Fixed trailing and leading whitespace handling in markdown serialization for inline marks

### @tiptap/extension-mention

#### Patch Changes

- Add 'mentionSuggestionChar' to allowedAttributes for Markdown serialization in multi-mention setups. The attribute is only serialized when it differs from the default '@' character, keeping markdown output clean for single-mention users.

### @tiptap/core

#### Minor Changes

- 1. **Added** an optional `createCustomHandle` callback to `ResizableNodeView`, allowing developers to fully customize resize handles. When provided, it replaces the default handle creation and bypasses the built-in `positionHandle` logic, giving complete control over markup, styling, and positioning while preserving backward compatibility.
  2. **Removed** predefined inline styles from the `wrapper` element to better support dynamic alignment. This eliminates the need for `!important` overrides in user styles.
  3. **Added** an editor `update` event listener to dynamically attach or remove resize handles based on the editor’s editable state. The implementation tracks the previous editable state to avoid unnecessary re-renders.

#### Patch Changes

- Add 'mentionSuggestionChar' to allowedAttributes for Markdown serialization in multi-mention setups. The attribute is only serialized when it differs from the default '@' character, keeping markdown output clean for single-mention users.

### @tiptap/extension-image

#### Minor Changes

- 1. **Added** an optional `createCustomHandle` callback to `ResizableNodeView`, allowing developers to fully customize resize handles. When provided, it replaces the default handle creation and bypasses the built-in `positionHandle` logic, giving complete control over markup, styling, and positioning while preserving backward compatibility.
  2. **Removed** predefined inline styles from the `wrapper` element to better support dynamic alignment. This eliminates the need for `!important` overrides in user styles.
  3. **Added** an editor `update` event listener to dynamically attach or remove resize handles based on the editor’s editable state. The implementation tracks the previous editable state to avoid unnecessary re-renders.

## v3.12.1

### @tiptap/extension-table-of-contents

#### Patch Changes

- Fixed a bug that mutated the ProseMirror document during server-side rendering, which could cause "Invalid content for node doc" errors.

## v3.12.0

### @tiptap/extension-collaboration

#### Minor Changes

- Implement position mapping using the `MappablePosition` class. This enables position mapping in collaborative editing scenarios.

  - Introduce `MappablePosition` class in core with `position`, `fromJSON`, and `toJSON` methods
  - Add `editor.utils` property with `getUpdatedPosition(position, transaction)` and `createMappablePosition()` methods
  - Create `CollaborationMappablePosition` subclass that extends `MappablePosition` with Y.js relative position support

### @tiptap/core

#### Minor Changes

- Implement position mapping using the `MappablePosition` class. This enables position mapping in collaborative editing scenarios.

  - Introduce `MappablePosition` class in core with `position`, `fromJSON`, and `toJSON` methods
  - Add `editor.utils` property with `getUpdatedPosition(position, transaction)` and `createMappablePosition()` methods
  - Create `CollaborationMappablePosition` subclass that extends `MappablePosition` with Y.js relative position support

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Avoid mutating `this.options` in the `updateUser` command. `this.options` can be a getter and is not writable; the command now updates the provider awareness directly so user updates are applied correctly.

### @tiptap/react

#### Minor Changes

- Replaced unmaintained `fast-deep-equal` dependency with maintained `fast-equals`

#### Patch Changes

- Fix a bug where React node views could receive invalid positions from `this.getPos()` when ProseMirror and React render cycles got out of sync, which could cause errors during updates.

## v3.11.1

### @tiptap/core

#### Patch Changes

- Improve TypeScript generics for Node.extend

  The Node.extend method's TypeScript signature was updated so that ExtendedConfig can extend NodeConfig and MarkConfig,
  improving type inference when extending Node and Mark classes with additional config properties.

  This is a type-only change — there are no runtime behavior changes.

### @tiptap/extensions

#### Patch Changes

- Fixed a bug where the TrailingNode extension would not use the node option to assume the default node type

## v3.11.0

### @tiptap/core

#### Minor Changes

- Add native text direction support for RTL and bidirectional content. The editor now includes a `textDirection` option that can be set to `'ltr'`, `'rtl'`, or `'auto'` to control the direction of all content globally. Additionally, new `setTextDirection` and `unsetTextDirection` commands allow for granular control of text direction on specific nodes. This enables proper rendering of right-to-left languages like Arabic and Hebrew, as well as bidirectional text mixing multiple languages.

## v3.10.8

### @tiptap/core

#### Patch Changes

- Fixed a bug that caused extra characters to be inserted after a parsed, nestable content block by accounting for leading newlines
- Add documentation comments to Tiptap JSON types
- allow `undefined` as a value for the `default` attribute key
- Fix `updateAttributes` and `resetAttributes` commands to return accurate results when used with `.can()`. Previously, these commands would always return `true` even when they couldn't perform the operation. Now they correctly return `false` when no matching nodes or marks are found in the selection.

### @tiptap/extension-text-align

#### Patch Changes

- Fix `setTextAlign` and `unsetTextAlign` commands to work correctly with `.can()` checks. Changed logic from `.every()` to `.some()` to return `true` when at least one configured node type matches, rather than requiring all types to match.

### @tiptap/static-renderer

#### Patch Changes

- Fix static HTML renderer incorrectly generating self-closing tags for HTML elements that require proper closing tags (iframe, script, style, etc.).

### @tiptap/markdown

#### Patch Changes

- Fixed CommonJS compatibility by downgrading `marked` dependency from v16 to v15.

## v3.10.7

### @tiptap/vue-2

#### Patch Changes

- Fix BubbleMenu plugin registration not triggering due to missing element reference during component initialization.

## v3.10.6

### @tiptap/vue-2

#### Patch Changes

- Fix BubbleMenu and FloatingMenu component runtime errors in Vue 2.

## v3.10.5

### @tiptap/extension-collaboration

#### Patch Changes

- Fixed collaborative editing errors with certain emoji combinations (like 🔴🟢, 😎🐈, 🟣🔵) by updating `@tiptap/y-tiptap` to stable v3.0.0.

### @tiptap/extension-collaboration-caret

#### Patch Changes

- Fixed collaborative editing errors with certain emoji combinations (like 🔴🟢, 😎🐈, 🟣🔵) by updating `@tiptap/y-tiptap` to stable v3.0.0.

### @tiptap/extension-drag-handle

#### Patch Changes

- Fixed collaborative editing errors with certain emoji combinations (like 🔴🟢, 😎🐈, 🟣🔵) by updating `@tiptap/y-tiptap` to stable v3.0.0.

### @tiptap/core

#### Patch Changes

- Fixed ProseMirror schema generation to properly respect `isRequired` attribute configuration. Previously, attributes marked with `isRequired: true` were incorrectly treated as optional because a `default` property was always included in the schema specification. ProseMirror determines attribute requirements by the absence of the `default` property, so now the `default` is only included when the attribute is not required and a default value is explicitly defined.

### @tiptap/extension-unique-id

#### Patch Changes

- Fixed infinite transaction loop that caused browser tabs to freeze when using UniqueID and TrailingNode extensions together.

### @tiptap/extensions

#### Patch Changes

- Fixed infinite transaction loop that caused browser tabs to freeze when using UniqueID and TrailingNode extensions together.

## v3.10.4

### @tiptap/core

#### Patch Changes

- Fix autofocus behavior to prevent unwanted scrolling when disabled

### @tiptap/extension-blockquote

#### Patch Changes

- Fixed nested blockquote markdown serialization to properly handle multi-level nesting

## v3.10.3

### @tiptap/markdown

#### Patch Changes

- Fix markdown serialization to prevent marks from continuing after hard breaks. Previously, marks like bold would incorrectly persist across hard breaks in the markdown output.
- Fixed a bug where marks were resolved in incorrect orders, breaking markdown rendering for nested marks.
- Fix parsing of mixed bullet lists and task lists. Previously, Marked.js would group consecutive bullet list items and task list items into a single list token, causing incorrect parsing. Now the parser detects mixed lists and splits them into separate bulletList and taskList nodes.

## v3.10.2

### @tiptap/markdown

#### Patch Changes

- Fix parsing of mixed inline HTML within Markdown content so that inline HTML fragments are parsed correctly.

### @tiptap/extension-table

#### Patch Changes

- Allow setting custom table widths by respecting user-provided `style` attributes instead of always overriding them with calculated widths.

## v3.10.1

### @tiptap/core

#### Patch Changes

- Use correct `ResizableNodeView` class name

## v3.10.0

### @tiptap/core

#### Minor Changes

- Add a new ResizableNodeview NodeView to core that wraps elements (images, videos, iframes) with configurable resize handles. It provides live onResize/onCommit callbacks, min/max constraints, aspect-ratio support, and styling hooks (class names + data attributes) to improve UX when resizing media inside the editor.
- the addNodeView function can now return `null` to dynamically disable rendering of a node view

  While this should not directly cause any issues, it's noteworthy as it still could affect some behavior in some edge cases.

### @tiptap/extension-image

#### Minor Changes

- Added a new `resize` option that allows images to be resized. The option adds resize handlers to images allowing users to manually resize images via drag and drop or touch

## v3.9.1

### @tiptap/extension-table

#### Patch Changes

- Add a `renderWrapper` option to the Table extension so consumers can customize whether the table wrapper for the resizable node view should be rendered in non-editable mode as well.

## v3.9.0

### @tiptap/vue-3

#### Patch Changes

- Fix attribute forwarding for BubbleMenu and FloatingMenu Vue 3 components to allow setting z-index and other HTML attributes

### @tiptap/extension-hard-break

#### Patch Changes

- Ensure that markdown hard breaks (two spaces followed by a newline) are parsed so they render as line breaks (`<br>`) in the editor when using `contentType: 'markdown'`.

  Fixes #7107

### @tiptap/extension-unique-id

#### Minor Changes

- Add `updateDocument` option to disable document updates caused by the Unique ID extension.

### @tiptap/core

#### Patch Changes

- Only remove injected CSS on unmount if no other editors are in the document (fixes #6836)

### @tiptap/extension-drag-handle

#### Patch Changes

- Replace DOM traversal with browser's native elementsFromPoint for better performance.

  - Use elementsFromPoint instead of querySelectorAll
  - Add clampToContent helper for coordinate boundary validation
  - Add findClosestTopLevelBlock helper for efficient block lookup
  - Future-proof for root-level mousemove listeners

### @tiptap/react

#### Patch Changes

- Prevent Bubble Menu plugin from re-loading every time the BubbleMenu component re-renders. Reverts a regression introduced in v3.6.3, in PR #7028.

## v3.8.0

### @tiptap/extension-unique-id

#### Minor Changes

- Add `updateDocument` option to disable document updates caused by the Unique ID extension.

### @tiptap/react

#### Patch Changes

- Prevent Bubble Menu plugin from re-loading every time the BubbleMenu component re-renders. Reverts a regression introduced in v3.6.3, in PR #7028.

## v3.7.2

### @tiptap/html

#### Patch Changes

- Fix [CVE-2025-62410](https://www.cve.org/CVERecord?id=CVE-2025-62410) by updating happy-dom to ^20.0.2

## v3.7.1

### @tiptap/markdown

#### Patch Changes

- Editors will not throw an error anymore when `content` is an empty string and `contentType` is `markdown`
- Remove invalid server configuration from package.json

## v3.7.0

### @tiptap/core

#### Minor Changes

- All commands and their corresponding TypeScript types are now exported from `@tiptap/core` so they can be imported and referenced directly by consumers. This makes it easier to build typed helpers, extensions, and tests that depend on the command signatures.

  Why:

  - Previously some command option types were only available as internal types or scattered across files, which made it awkward for downstream users to import and reuse them.

  ```ts
  import { commands } from '@tiptap/core'
  ```

  Notes:

  - This is a non-breaking, additive change. It improves ergonomics for TypeScript consumers.
  - If you rely on previously private/internal types, prefer the exported types from `@tiptap/core` going forward.

- Add comprehensive bidirectional markdown support to Tiptap through a new `@tiptap/markdown` package and Markdown utilities in `@tiptap/core`.

  **New Package: `@tiptap/markdown`** - A new official extension that provides full Markdown parsing and serialization capabilities using [MarkedJS](https://marked.js.org) as the underlying Markdown parser.

  **Core Features:**

  **Extension API**

  - **`Markdown` Extension**: Main extension that adds Markdown support to your editor
  - **`MarkdownManager`**: Core engine for parsing and serializing Markdown
    - Parse Markdown strings to Tiptap JSON: `editor.markdown.parse(markdown)`
    - Serialize Tiptap JSON to Markdown: `editor.markdown.serialize(json)`
    - Access to underlying marked.js instance: `editor.markdown.instance`

  #### Editor Methods

  - **`editor.getMarkdown()`**: Serialize current editor content to Markdown string
  - **`editor.markdown`**: Access to MarkdownManager instance for advanced operations

  **Editor Options:**

  - **`contentType`**: Control the type of content that is inserted into the editor. Can be `json`, `html` or `markdown` - defaults to `json` and will automatically detect invalid content types (like JSON when it is actually Markdown).
    ```typescript
    new Editor({
      content: '# Hello World',
      contentType: 'markdown',
    })
    ```

  **Command Options:** All content commands now support an `contentType` option:

  - **`setContent(markdown, { contentType: 'markdown' })`**: Replace editor content with markdown
  - **`insertContent(markdown, { contentType: 'markdown' })`**: Insert markdown at cursor position
  - **`insertContentAt(position, markdown, { contentType: 'markdown' })`**: Insert Markdown at specific position

  For more, check [the documentation](https://tiptap.dev/docs/editor/markdown).

#### Patch Changes

- The extension manager now provides a new property `baseExtensions` that contains an unflattened array of extensions

### @tiptap/markdown

#### Minor Changes

- Add comprehensive bidirectional markdown support to Tiptap through a new `@tiptap/markdown` package and Markdown utilities in `@tiptap/core`.

  **New Package: `@tiptap/markdown`** - A new official extension that provides full Markdown parsing and serialization capabilities using [MarkedJS](https://marked.js.org) as the underlying Markdown parser.

  **Core Features:**

  **Extension API**

  - **`Markdown` Extension**: Main extension that adds Markdown support to your editor
  - **`MarkdownManager`**: Core engine for parsing and serializing Markdown
    - Parse Markdown strings to Tiptap JSON: `editor.markdown.parse(markdown)`
    - Serialize Tiptap JSON to Markdown: `editor.markdown.serialize(json)`
    - Access to underlying marked.js instance: `editor.markdown.instance`

  #### Editor Methods

  - **`editor.getMarkdown()`**: Serialize current editor content to Markdown string
  - **`editor.markdown`**: Access to MarkdownManager instance for advanced operations

  **Editor Options:**

  - **`contentType`**: Control the type of content that is inserted into the editor. Can be `json`, `html` or `markdown` - defaults to `json` and will automatically detect invalid content types (like JSON when it is actually Markdown).
    ```typescript
    new Editor({
      content: '# Hello World',
      contentType: 'markdown',
    })
    ```

  **Command Options:** All content commands now support an `contentType` option:

  - **`setContent(markdown, { contentType: 'markdown' })`**: Replace editor content with markdown
  - **`insertContent(markdown, { contentType: 'markdown' })`**: Insert markdown at cursor position
  - **`insertContentAt(position, markdown, { contentType: 'markdown' })`**: Insert Markdown at specific position

  For more, check [the documentation](https://tiptap.dev/docs/editor/markdown).

### @tiptap/extension-link

#### Patch Changes

- Paste Handlers and onPaste plugin now respect shouldAutoLink/validate options

### @tiptap/extensions

#### Patch Changes

- Make the `TrailingNode` extension's `node` option optional and derive the
  default node type from the editor schema when available.

  Previously the extension used a hard-coded `'paragraph'` default and the
  `node` option was required in the TypeScript definitions. This change:

  - makes `node` optional in the options type,
  - prefers the editor schema's top node default type when resolving the
    trailing node, and
  - falls back to the configured option or `'paragraph'` as a last resort.

  This fixes cases where projects use a different top-level default node and
  prevents the extension from inserting an incorrect trailing node type.

## v3.6.7

### @tiptap/html

#### Patch Changes

- Fix CVE-2025-61927 by bumping happy-dom to 20.0.0

  Bumps the transitive/dev dependency happy-dom from ^18.0.1 → ^20.0.0 in @tiptap/html to address CVE-2025-61927. This is a dependency/security-only change and does not modify any public APIs.

  Why:

  - happy-dom released a security fix for CVE-2025-61927; updating prevents the vulnerability being pulled into consumers that depend on @tiptap/html.

## v3.6.6

### @tiptap/extension-floating-menu

#### Patch Changes

- Fixed a problem where the position of a menu is not updated on creation when shouldShow is true

### @tiptap/extension-bubble-menu

#### Patch Changes

- Fixed a problem where the position of a menu is not updated on creation when shouldShow is true

### @tiptap/vue-3

#### Patch Changes

- Fixed a bug that caused conditionally rendered bubble menus not to be attached to the DOM correctly

## v3.6.5

### @tiptap/extension-horizontal-rule

#### Patch Changes

- Added nextNodeType option to horizontal-rule extension, allowing users to specify which node type should be inserted after a horizontal rule

### @tiptap/html

#### Patch Changes

- Fix: Clean up happy-dom window instance fixing a memory leak caused by unclosed happy-dom windows

### @tiptap/core

#### Patch Changes

- Editors can now emit `transaction` and `update` events before being mounted.
  This means smoother state handling and instant feedback from editors, even when they're not in the DOM.

## v3.6.4

### @tiptap/html

#### Patch Changes

- Fix: Clean up happy-dom window instance fixing a memory leak caused by unclosed happy-dom windows

## v3.6.3

### @tiptap/react

#### Patch Changes

- Updated the React `FloatingMenu` plugin hook dependencies to match the `BubbleMenu` behavior.
  The FloatingMenu will now respond to changes in `appendTo`, `pluginKey`, `shouldShow`, and `options`.
- Resolved an issue where the React BubbleMenu did not update when FloatingUI option props changed after initial mount. The BubbleMenu now correctly responds to updated option props.
- Improved the BubbleMenu's usability by ensuring the `appendTo` prop passed to the React BubbleMenu component is now correctly forwarded to the underlying bubble menu plugin. This fix allows developers to customize where the BubbleMenu is attached in the DOM, helping resolve issues with positioning and portal setups in React apps.

### @tiptap/extensions

#### Patch Changes

- The Selection extension now uses the correct SelectionOptions type, providing accurate typings for its options.

### @tiptap/extension-code-block

#### Patch Changes

- Configuration options for the CodeBlock extension now support `null` and `undefined` values.
  This makes custom setups more flexible and avoids unnecessary type errors when omitting optional overrides.
  All existing default values and fallback logic remain in place - no breaking changes for existing code.

### @tiptap/core

#### Patch Changes

- Refined the `JSONContent.attrs` definition to exactly mirror the structure returned by `editor.getJSON()`. This ensures strict type safety and consistency between the editor output and the expected type, eliminating errors caused by mismatched attribute signatures.

### @tiptap/extension-table-of-contents

#### Patch Changes

- Improve typings by inferring the storage type for the Table of Contents extension

### @tiptap/extension-floating-menu

#### Patch Changes

- You can now pass a callback to the `appendTo` option in the floating and bubble menu
  extensions. The callback must return an element synchronously,
  so menus can be appended to elements that are created dynamically.

### @tiptap/extension-bubble-menu

#### Patch Changes

- You can now pass a callback to the `appendTo` option in the floating and bubble menu
  extensions. The callback must return an element synchronously,
  so menus can be appended to elements that are created dynamically.

## v3.6.2

### @tiptap/extension-bubble-menu

#### Patch Changes

- Fix a bug where the bubble menu could throw an error if the editor was destroyed
  while the plugin was cleaning up.

## v3.6.1

### @tiptap/react

#### Patch Changes

- Hotfix: Fix a crash in the React package that could occur during mounting/unmounting when the editor wasn't fully initialized. This prevents a runtime error and improves stability.

## v3.6.0

### @tiptap/core

#### Patch Changes

- Improve typing and docs for `EditorOptions.element` to reflect all supported mounting modes and align behavior across adapters.

  - `element` now accepts:
    - `Element`: the editor is appended inside the given element.
    - `{ mount: HTMLElement }`: the editor is mounted directly to `mount` (no extra wrapper).
    - `(editorEl: HTMLElement) => void`: a function that receives the editor element so you can place it anywhere in the DOM.
    - `null`: no automatic mounting.

### @tiptap/extension-table

#### Patch Changes

- Parse cell `colwidth` from nearest `<colgroup>` when missing on the cell

  When importing HTML, table column widths are often declared on a surrounding `<colgroup>` rather than on each `<td>`. Previously, `tableCell` only read the `colwidth` attribute from the cell itself and would lose width information in that case. The implementation now falls back to reading the corresponding `<col>`'s `width` from the table's `<colgroup>` using the cell's index.

  This is a non-breaking bugfix that preserves layout information when HTML uses `<colgroup>`. Consider adding a small demo or unit test to assert colwidth is preserved for cells when only the `<colgroup>` contains width attributes.

- Fixes table wrapper replacement and lost selections when `resizable: true`.

  TableView.ignoreMutation now ignores attribute/childList/characterData mutations that occur inside the table wrapper but outside the editable `contentDOM`, preventing wrapper re-creation during resize interactions so selections (e.g. `mergeCells()`) are preserved.

  No API or breaking changes.

### @tiptap/extension-bubble-menu

#### Patch Changes

- Remove recently added `updateBubbleMenuPosition` method because it would not work in the React and Vue versions of the BubbleMenu, only in the vanilla extension. And that would confuse developers.

  Write the `transactionHandler` method as an arrow function because arrow functions have no `this`, so the `this` remains the instance of the `BubbleMenuView` class.

### @tiptap/extension-unique-id

#### Minor Changes

- Create a utility to add unique IDs to a document in the server

  The utility is called `generateUniqueIds` and is exported from the `@tiptap/extension-unique-id` package.

  It has the same functionality as the `UniqueID` extension, but without the need to create an `Editor` instance. This lets you add unique IDs to the document in the server.

  It takes the following parameters:

  - `doc`: The Tiptap JSON document to add unique IDs to.
  - `extensions`: The extensions to use. Must include the `UniqueID` extension.

  It returns the updated Tiptap JSON document, with the unique IDs added to the nodes.

### @tiptap/vue-3

#### Minor Changes

- Pass `attrs` through Vue 3 menus

## v3.5.3

### @tiptap/extension-text-style

#### Patch Changes

- Merge nested span styles only for immediate child spans and guard style values.

  - Replace non-standard/fragile selector approach and avoid re-processing nested `<span>` elements.
  - Read parent style once, merge with child style only when present, and remove empty `style` attributes.
  - Improves parsing performance and robustness in browsers, Node/JSDOM and tests.

  This change fixes a bug that could cause exponential work when parsing deeply
  nested `<span>` elements - in extreme cases that could make the tab unresponsive
  or crash the renderer. It is a bugfix / performance improvement with no public API
  changes.

## v3.5.2

### @tiptap/react

#### Patch Changes

- Tiptap will now correctly insert a React MarkViews' content into the correct element within `MarkViewContent` component

## v3.5.1

### @tiptap/extension-floating-menu

#### Patch Changes

- Add `appendTo` support to `FloatingMenu` and pass it through in React/Vue 2/Vue 3 for both `BubbleMenu` and `FloatingMenu` to allow fixing clipping/z-index issues.

### @tiptap/react

#### Patch Changes

- Add `appendTo` support to `FloatingMenu` and pass it through in React/Vue 2/Vue 3 for both `BubbleMenu` and `FloatingMenu` to allow fixing clipping/z-index issues.

### @tiptap/vue-2

#### Patch Changes

- Add `appendTo` support to `FloatingMenu` and pass it through in React/Vue 2/Vue 3 for both `BubbleMenu` and `FloatingMenu` to allow fixing clipping/z-index issues.

### @tiptap/vue-3

#### Patch Changes

- Add `appendTo` support to `FloatingMenu` and pass it through in React/Vue 2/Vue 3 for both `BubbleMenu` and `FloatingMenu` to allow fixing clipping/z-index issues.

# [2.4.0](https://github.com/ueberdosis/tiptap/compare/v2.3.2...v2.4.0) (2024-05-14)

### Bug Fixes

- **core:** configure should use the parent of the current instance, to avoid duplication ([#5147](https://github.com/ueberdosis/tiptap/issues/5147)) ([4db463c](https://github.com/ueberdosis/tiptap/commit/4db463c6bbcc3a17ee8eb591bea8e357120ecb35))
- fix ts error for BubbleMenu and FloatingMenu in @tiptap/react ([#5126](https://github.com/ueberdosis/tiptap/issues/5126)) ([baff4af](https://github.com/ueberdosis/tiptap/commit/baff4af39e2b8970d7cab99859ece41228643f9d))

### Features

- added jsdocs ([#4356](https://github.com/ueberdosis/tiptap/issues/4356)) ([b941eea](https://github.com/ueberdosis/tiptap/commit/b941eea6daba09d48a5d18ccc1b9a1d84b2249dd))

## [2.3.2](https://github.com/ueberdosis/tiptap/compare/v2.3.1...v2.3.2) (2024-05-08)

### Bug Fixes

- NodePos querySelectorAll function ([#5094](https://github.com/ueberdosis/tiptap/issues/5094)) ([4900a27](https://github.com/ueberdosis/tiptap/commit/4900a27c5389d9a2d0d69f407ca3db0155304315))

## [2.3.1](https://github.com/ueberdosis/tiptap/compare/v2.3.0...v2.3.1) (2024-04-30)

**Note:** Version bump only for package tiptap

# [2.3.0](https://github.com/ueberdosis/tiptap/compare/v2.2.6...v2.3.0) (2024-04-09)

### Bug Fixes

- **core:** fix nodepos child lookup ([#5038](https://github.com/ueberdosis/tiptap/issues/5038)) ([22ced31](https://github.com/ueberdosis/tiptap/commit/22ced318723003365fbfd8f59b8dac79c7563017))

### Features

- **core:** apply input and paste rules when using insertContent methods ([#5046](https://github.com/ueberdosis/tiptap/issues/5046)) ([96b6abc](https://github.com/ueberdosis/tiptap/commit/96b6abcf6edbc6cac03a391130d9feebb6de3a04))

## [2.2.6](https://github.com/ueberdosis/tiptap/compare/v2.2.5...v2.2.6) (2024-04-06)

### Bug Fixes

- unexpected renderText() for contentful nodes ([#3410](https://github.com/ueberdosis/tiptap/issues/3410)) ([d6c71a8](https://github.com/ueberdosis/tiptap/commit/d6c71a838d590f78fdff15c805d93f43c8a5a1a5))

## [2.2.5](https://github.com/ueberdosis/tiptap/compare/v2.2.4...v2.2.5) (2024-04-05)

### Bug Fixes

- Disallow only whitespace between markdown shortcuts delimiters ([#4866](https://github.com/ueberdosis/tiptap/issues/4866)) ([aa029fe](https://github.com/ueberdosis/tiptap/commit/aa029fe2242aeadc38555b2832df6ae1614c7d1d))
- **extension-link:** Avoid auto-linking partial text for invalid TLDs ([#4865](https://github.com/ueberdosis/tiptap/issues/4865)) ([4474d05](https://github.com/ueberdosis/tiptap/commit/4474d056daf9280ebb10b31f98bb000e953132e5))

## [2.2.4](https://github.com/ueberdosis/tiptap/compare/v2.2.3...v2.2.4) (2024-02-23)

### Bug Fixes

- mark nocookie youtube url as valid when parsing html ([#4883](https://github.com/ueberdosis/tiptap/issues/4883)) ([099e10d](https://github.com/ueberdosis/tiptap/commit/099e10df923d851dd866354e9abca331d995b65c))
- typecheck drag and clipboard events for testing environments ([bbee9a3](https://github.com/ueberdosis/tiptap/commit/bbee9a3c3090fa40bf366591682b42a3f6ec5f91))

## [2.2.3](https://github.com/ueberdosis/tiptap/compare/v2.2.2...v2.2.3) (2024-02-15)

### Bug Fixes

- fix test path ([21aa96d](https://github.com/ueberdosis/tiptap/commit/21aa96dee8deab1f439b7f655b8ed266a516a4cd))

## [2.2.2](https://github.com/ueberdosis/tiptap/compare/v2.2.1...v2.2.2) (2024-02-07)

### Bug Fixes

- **react:** use ref instead of state in useEditor to prevent rerenders ([#4856](https://github.com/ueberdosis/tiptap/issues/4856)) ([56a5737](https://github.com/ueberdosis/tiptap/commit/56a5737ed102ee75ec72f9cc2847e3c977f431bd))

## [2.2.1](https://github.com/ueberdosis/tiptap/compare/v2.2.0...v2.2.1) (2024-01-31)

**Note:** Version bump only for package tiptap

# [2.2.0](https://github.com/ueberdosis/tiptap/compare/v2.1.16...v2.2.0) (2024-01-29)

### Bug Fixes

- **core:** fix new lines being added via elementFromString ([#4767](https://github.com/ueberdosis/tiptap/issues/4767)) ([b7a2504](https://github.com/ueberdosis/tiptap/commit/b7a2504f16f46563537c890930cb2c332c256175))
- fix bug [#4785](https://github.com/ueberdosis/tiptap/issues/4785) ([#4836](https://github.com/ueberdosis/tiptap/issues/4836)) ([f3cba1e](https://github.com/ueberdosis/tiptap/commit/f3cba1e0b0288156c1427437e5a0b9e03cd67e63))
- fix imports, fix demos, unpin y-prosemirror ([681aa57](https://github.com/ueberdosis/tiptap/commit/681aa577bff500015c3f925e300c55a71c73efaf))
- fix newline stripping via insertContent ([8954007](https://github.com/ueberdosis/tiptap/commit/8954007b2b92b040d69b26a0866ae58fabf5e512))

# [2.2.0-rc.8](https://github.com/ueberdosis/tiptap/compare/v2.1.14...v2.2.0-rc.8) (2024-01-08)

### Bug Fixes

- **core:** fix options now being empty ([fc67cb1](https://github.com/ueberdosis/tiptap/commit/fc67cb1b7166c1ab6b6e0174539c9e29c364eace))

# [2.2.0-rc.7](https://github.com/ueberdosis/tiptap/compare/v2.2.0-rc.6...v2.2.0-rc.7) (2023-11-27)

### Bug Fixes

- **core:** set defaultOptions to undefined by default ([448b433](https://github.com/ueberdosis/tiptap/commit/448b433ee7847bfba4cd803d8c8820763ceedafc))

# [2.2.0-rc.6](https://github.com/ueberdosis/tiptap/compare/v2.2.0-rc.5...v2.2.0-rc.6) (2023-11-23)

### Reverts

- Revert "fix/react-renderer-node-attrs (#4321)" ([a4af83c](https://github.com/ueberdosis/tiptap/commit/a4af83ca52c8e020f88990af53981591559205a9)), closes [#4321](https://github.com/ueberdosis/tiptap/issues/4321)
- Revert "autolink improvement" ([ef10ae5](https://github.com/ueberdosis/tiptap/commit/ef10ae53b2a3854fceefc2999e166ed1fe4e9b32))

# [2.2.0-rc.4](https://github.com/ueberdosis/tiptap/compare/v2.1.11...v2.2.0-rc.4) (2023-10-10)

### Bug Fixes

- add missing attributes in extension-link ([#4429](https://github.com/ueberdosis/tiptap/issues/4429)) ([0578265](https://github.com/ueberdosis/tiptap/commit/0578265bfe548a7f574cdbe055ef07b9029d8797))
- **history:** use correct shortcuts for undo/redo ([520ce79](https://github.com/ueberdosis/tiptap/commit/520ce790c3dff2d0774211fe30fdce1905655b09))

### Features

- **extension/youtube:** Allow youtube shorts urls to be embedded ([4d79cb8](https://github.com/ueberdosis/tiptap/commit/4d79cb85c93353cdb5ead518da63cf8f9fa71497))

# [2.2.0-rc.3](https://github.com/ueberdosis/tiptap/compare/v2.2.0-rc.2...v2.2.0-rc.3) (2023-08-18)

# [2.2.0-rc.1](https://github.com/ueberdosis/tiptap/compare/v2.2.0-rc.0...v2.2.0-rc.1) (2023-08-18)

# [2.2.0-rc.0](https://github.com/ueberdosis/tiptap/compare/v2.1.5...v2.2.0-rc.0) (2023-08-18)

### Features

- **placeholder:** allow editor-is-empty class on any node ([#4335](https://github.com/ueberdosis/tiptap/issues/4335)) ([ff929b1](https://github.com/ueberdosis/tiptap/commit/ff929b179de930619005a773bb4186ae2aa2ec58))

## [2.1.16](https://github.com/ueberdosis/tiptap/compare/v2.1.15...v2.1.16) (2024-01-10)

### Bug Fixes

- **core:** fix new lines being added via elementFromString ([#4767](https://github.com/ueberdosis/tiptap/issues/4767)) ([2235908](https://github.com/ueberdosis/tiptap/commit/2235908c28f388eda041d1d5d017554d513fe909))

### Reverts

- Revert "fix(extension-link): fix link not being kept when pasting url with link (#3975)" ([1b34271](https://github.com/ueberdosis/tiptap/commit/1b34271edfdd6e81f670f9ddb15cd6838d986e9f)), closes [#3975](https://github.com/ueberdosis/tiptap/issues/3975)

## [2.1.15](https://github.com/ueberdosis/tiptap/compare/v2.1.14...v2.1.15) (2024-01-08)

### Bug Fixes

- **core:** fix insertContentAt keeping new lines in html content ([#4465](https://github.com/ueberdosis/tiptap/issues/4465)) ([135a12f](https://github.com/ueberdosis/tiptap/commit/135a12f7aa2df839a0b619704110a360b980c738))
- **link:** fix tests ([d495d92](https://github.com/ueberdosis/tiptap/commit/d495d92a1f7b1c51e09ac8f4934e15a2d1cf070d))

### Reverts

- Revert "update package-lock" ([faead69](https://github.com/ueberdosis/tiptap/commit/faead6987337ea8471619fdc3124437954772a1a))

## [2.1.14](https://github.com/ueberdosis/tiptap/compare/v2.1.13...v2.1.14) (2024-01-08)

### Bug Fixes

- **typography:** require spaces after divisions to not break date formats ([#4696](https://github.com/ueberdosis/tiptap/issues/4696)) ([f6d7e00](https://github.com/ueberdosis/tiptap/commit/f6d7e00a746a67fa440a3fa0f5362295959873d2))

## [2.1.13](https://github.com/ueberdosis/tiptap/compare/v2.1.12...v2.1.13) (2023-11-30)

### Bug Fixes

- **react:** fix performance regression because of select/deselect ([#4661](https://github.com/ueberdosis/tiptap/issues/4661)) ([ad7f659](https://github.com/ueberdosis/tiptap/commit/ad7f659ed08a6a7c57056b78edbded014549f2dc))

## [2.1.12](https://github.com/ueberdosis/tiptap/compare/v2.1.11...v2.1.12) (2023-10-11)

### Bug Fixes

- **link:** restore pasteHandler and add existing url check ([#4523](https://github.com/ueberdosis/tiptap/issues/4523)) ([1a7b428](https://github.com/ueberdosis/tiptap/commit/1a7b4280d2f9c334d14b16016c29e9f4862716a0))

## [2.1.11](https://github.com/ueberdosis/tiptap/compare/v2.1.10...v2.1.11) (2023-09-20)

### Reverts

- Revert "v2.2.11" ([6aa755a](https://github.com/ueberdosis/tiptap/commit/6aa755a04b9955fc175c7ab33dee527d0d5deef0))

## [2.1.10](https://github.com/ueberdosis/tiptap/compare/v2.1.9...v2.1.10) (2023-09-15)

**Note:** Version bump only for package tiptap

## [2.1.9](https://github.com/ueberdosis/tiptap/compare/v2.1.8...v2.1.9) (2023-09-14)

### Bug Fixes

- add missing attributes in extension-link ([#4429](https://github.com/ueberdosis/tiptap/issues/4429)) ([74b6444](https://github.com/ueberdosis/tiptap/commit/74b644438829d6ee9b0795bc70c55f2755d7438c))

## [2.1.8](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.7...v2.1.8) (2023-09-04)

**Note:** Version bump only for package tiptap

## [2.1.7](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.6...v2.1.7) (2023-09-04)

### Bug Fixes

- **horizontal-rule:** fix insertion being broken on empty docs ([#4375](https://github.com/ueberdosis/tiptap-workspace/issues/4375)) ([2a83166](https://github.com/ueberdosis/tiptap-workspace/commit/2a83166a46f97a9fc42ae23ce5367bb58bcdab74))

## [2.1.6](https://github.com/ueberdosis/tiptap/compare/v2.1.5...v2.1.6) (2023-08-18)

### Bug Fixes

- **core:** fix broken export ([4227f32](https://github.com/ueberdosis/tiptap/commit/4227f324a5bfd4f0905c70ac8ea68903352f911b))

## [2.1.5](https://github.com/ueberdosis/tiptap/compare/v2.1.4...v2.1.5) (2023-08-18)

### Bug Fixes

- **list-key-map:** fix broken imports ([#4350](https://github.com/ueberdosis/tiptap/issues/4350)) ([e40ac25](https://github.com/ueberdosis/tiptap/commit/e40ac2584e813893a61c91a456bdcd2cf6652b50))

## [2.1.4](https://github.com/ueberdosis/tiptap/compare/v2.1.3...v2.1.4) (2023-08-18)

### Bug Fixes

- replace the whole node in nodeInputRule ([#4341](https://github.com/ueberdosis/tiptap/issues/4341)) ([ffeefe2](https://github.com/ueberdosis/tiptap/commit/ffeefe21ff3c1f951a5a4f9ae9697317ddd1c5ad))

## [2.1.3](https://github.com/ueberdosis/tiptap/compare/v2.1.2...v2.1.3) (2023-08-18)

### Bug Fixes

- fix autolink when code is not enabled for editor ([#4344](https://github.com/ueberdosis/tiptap/issues/4344)) ([f2ac7b9](https://github.com/ueberdosis/tiptap/commit/f2ac7b90912a78b90216a7d7d084c86f0c0eef48))

## [2.1.2](https://github.com/ueberdosis/tiptap/compare/v2.1.1...v2.1.2) (2023-08-17)

### Bug Fixes

- **core:** fix error when merging class attributes ([#4340](https://github.com/ueberdosis/tiptap/issues/4340)) ([a251946](https://github.com/ueberdosis/tiptap/commit/a2519468589e2baa44901a66a3a06b24dc8626d6))

## [2.1.1](https://github.com/ueberdosis/tiptap/compare/v2.1.0...v2.1.1) (2023-08-16)

**Note:** Version bump only for package tiptap

# [2.1.0](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.14...v2.1.0) (2023-08-16)

**Note:** Version bump only for package tiptap

# [2.1.0-rc.14](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.13...v2.1.0-rc.14) (2023-08-11)

**Note:** Version bump only for package tiptap

# [2.1.0-rc.13](https://github.com/ueberdosis/tiptap-workspace/compare/v2.0.4...v2.1.0-rc.13) (2023-08-11)

### Bug Fixes

- **demos:** add missing extensions ([6383fd5](https://github.com/ueberdosis/tiptap-workspace/commit/6383fd54080b2ad555286cd0e7c4ad880200200f))
- **demos:** update deps ([05a2edf](https://github.com/ueberdosis/tiptap-workspace/commit/05a2edfc16e297effa86d1583fb1680be0320f25))
- **link:** Fix autolinking and pasting ([#4292](https://github.com/ueberdosis/tiptap-workspace/issues/4292)) ([a2ce734](https://github.com/ueberdosis/tiptap-workspace/commit/a2ce734d681039fd61d402987e0842ddef6af595))
- **strikethrough:** update strikethrough shortcut ([#4288](https://github.com/ueberdosis/tiptap-workspace/issues/4288)) ([fd35db4](https://github.com/ueberdosis/tiptap-workspace/commit/fd35db4d090d9fdfef1196fb1f6f858f13cf53d1))

# [2.1.0-rc.12](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.11...v2.1.0-rc.12) (2023-07-14)

# [2.1.0-rc.11](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.10...v2.1.0-rc.11) (2023-07-07)

### Bug Fixes

- **core:** fix cut and insertContentAt functions ([#4187](https://github.com/ueberdosis/tiptap-workspace/issues/4187)) ([6b65af8](https://github.com/ueberdosis/tiptap-workspace/commit/6b65af8fc31ffbbcf79b89bfdaceee7aadbf3f27))
- **tests:** fix link rel tests ([c1d1854](https://github.com/ueberdosis/tiptap-workspace/commit/c1d18543b03b1fb6b99a2f3546aa5da10c919920))

# [2.1.0-rc.10](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.9...v2.1.0-rc.10) (2023-07-07)

### Bug Fixes

- do not use window.open for links in readonly mode ([#4073](https://github.com/ueberdosis/tiptap-workspace/issues/4073)) ([4bca77e](https://github.com/ueberdosis/tiptap-workspace/commit/4bca77e4e9c96596d584cf71b8d831dc2ab0a421))
- **extension-link:** fixes link going to wrong url ([#4078](https://github.com/ueberdosis/tiptap-workspace/issues/4078)) ([3053865](https://github.com/ueberdosis/tiptap-workspace/commit/30538654752ab3ded6e56c869745ccacc8cdeabc))
- **link:** Prevent auto-linking when typing URL inside inline code mark ([#4160](https://github.com/ueberdosis/tiptap-workspace/issues/4160)) ([b24df3a](https://github.com/ueberdosis/tiptap-workspace/commit/b24df3aa4c2f3fdb2ed6122d2d32fb7c4e07f2af))
- **react:** check props.clientRect before creating ReactRenderer ([#4138](https://github.com/ueberdosis/tiptap-workspace/issues/4138)) ([d710846](https://github.com/ueberdosis/tiptap-workspace/commit/d710846ecb6a3059dfbc21300b9a4b887a8defa3))
- **react:** update select state when text selection is around node ([#4148](https://github.com/ueberdosis/tiptap-workspace/issues/4148)) ([5bd5bd4](https://github.com/ueberdosis/tiptap-workspace/commit/5bd5bd4ecdbe1f952b23d5f5efad16b6ed5cc44f))

### Features

- **docs:** added cdn installation guide ([#4045](https://github.com/ueberdosis/tiptap-workspace/issues/4045)) ([8536508](https://github.com/ueberdosis/tiptap-workspace/commit/853650885b7c4f2217a4b37bc42ee65b4cd6026a))

# [2.1.0-rc.9](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.8...v2.1.0-rc.9) (2023-06-15)

# [2.1.0-rc.8](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.7...v2.1.0-rc.8) (2023-05-25)

# [2.1.0-rc.7](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.6...v2.1.0-rc.7) (2023-05-25)

# [2.1.0-rc.5](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.4...v2.1.0-rc.5) (2023-05-25)

### Bug Fixes

- **extension-link:** fix paste handling ([d19267e](https://github.com/ueberdosis/tiptap-workspace/commit/d19267ecefabf08e4bd27c52424ed83991ce7270))
- typo in commands.md ([a2a9822](https://github.com/ueberdosis/tiptap-workspace/commit/a2a9822f240df2301932a67225d9adcac2f18807))

### Features

- add tiptap class ([614fc80](https://github.com/ueberdosis/tiptap-workspace/commit/614fc8082c376bf3c40a05c23ceda6b4a6fbf8d0))

# [2.1.0-rc.4](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.3...v2.1.0-rc.4) (2023-04-27)

### Bug Fixes

- **link:** fix links autolinking when not needed ([#3989](https://github.com/ueberdosis/tiptap-workspace/issues/3989)) ([71946c1](https://github.com/ueberdosis/tiptap-workspace/commit/71946c18accf8a2e8192951de870f84e25f58ed5))

# [2.1.0-rc.3](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.2...v2.1.0-rc.3) (2023-04-26)

### Bug Fixes

- **core:** remove configure from extend functionality ([4af54da](https://github.com/ueberdosis/tiptap-workspace/commit/4af54da3e09c69c0b5326f9952d456436855914d))

# [2.1.0-rc.2](https://github.com/ueberdosis/tiptap-workspace/compare/v2.0.3...v2.1.0-rc.2) (2023-04-26)

### Bug Fixes

- **extension-link:** fix link not being kept when pasting url with link ([#3975](https://github.com/ueberdosis/tiptap-workspace/issues/3975)) ([e7d7d49](https://github.com/ueberdosis/tiptap-workspace/commit/e7d7d496376c8c11e24c342e20bd179a6ea7dcee))

# [2.1.0-rc.1](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.0...v2.1.0-rc.1) (2023-04-12)

### Bug Fixes

- **bubble-menu:** fix debounce not working with collab/collaboration cursor ([#3956](https://github.com/ueberdosis/tiptap-workspace/issues/3956)) ([e8cef04](https://github.com/ueberdosis/tiptap-workspace/commit/e8cef0404b5039ec2657536976b8b31931afd337))

# [2.1.0-rc.0](https://github.com/ueberdosis/tiptap-workspace/compare/v2.0.2...v2.1.0-rc.0) (2023-04-05)

### Bug Fixes

- clear nodes when cursor at start of empty isolating parent ([#3943](https://github.com/ueberdosis/tiptap-workspace/issues/3943)) ([7278ee2](https://github.com/ueberdosis/tiptap-workspace/commit/7278ee2b05de2f96efddf3b1dc3bfd3d52262cbb))
- **list-item:** improve delete behaviour ([09782a5](https://github.com/ueberdosis/tiptap-workspace/commit/09782a5b066b2f9f52f0ef1d8701d6e5b063dc63))
- **lists:** improve list behaviour ([684e48a](https://github.com/ueberdosis/tiptap-workspace/commit/684e48a4a7778a0140c94f0c5345db868174ad81))
- Update peerDependencies to fix lerna version tasks ([#3914](https://github.com/ueberdosis/tiptap-workspace/issues/3914)) ([0c1bba3](https://github.com/ueberdosis/tiptap-workspace/commit/0c1bba3137b535776bcef95ff3c55e13f5a2db46))

# [2.1.0-rc.12](https://github.com/ueberdosis/tiptap-workspace/compare/v2.1.0-rc.11...v2.1.0-rc.12) (2023-07-14)

**Note:** Version bump only for package tiptap

# [2.1.0-rc.11](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.10...v2.1.0-rc.11) (2023-07-07)

### Bug Fixes

- **core:** fix cut and insertContentAt functions ([#4187](https://github.com/ueberdosis/tiptap/issues/4187)) ([6b65af8](https://github.com/ueberdosis/tiptap/commit/6b65af8fc31ffbbcf79b89bfdaceee7aadbf3f27))
- **tests:** fix link rel tests ([c1d1854](https://github.com/ueberdosis/tiptap/commit/c1d18543b03b1fb6b99a2f3546aa5da10c919920))

# [2.1.0-rc.10](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.9...v2.1.0-rc.10) (2023-07-07)

### Bug Fixes

- do not use window.open for links in readonly mode ([#4073](https://github.com/ueberdosis/tiptap/issues/4073)) ([4bca77e](https://github.com/ueberdosis/tiptap/commit/4bca77e4e9c96596d584cf71b8d831dc2ab0a421))
- **extension-link:** fixes link going to wrong url ([#4078](https://github.com/ueberdosis/tiptap/issues/4078)) ([3053865](https://github.com/ueberdosis/tiptap/commit/30538654752ab3ded6e56c869745ccacc8cdeabc))
- **link:** Prevent auto-linking when typing URL inside inline code mark ([#4160](https://github.com/ueberdosis/tiptap/issues/4160)) ([b24df3a](https://github.com/ueberdosis/tiptap/commit/b24df3aa4c2f3fdb2ed6122d2d32fb7c4e07f2af))
- **react:** check props.clientRect before creating ReactRenderer ([#4138](https://github.com/ueberdosis/tiptap/issues/4138)) ([d710846](https://github.com/ueberdosis/tiptap/commit/d710846ecb6a3059dfbc21300b9a4b887a8defa3))
- **react:** update select state when text selection is around node ([#4148](https://github.com/ueberdosis/tiptap/issues/4148)) ([5bd5bd4](https://github.com/ueberdosis/tiptap/commit/5bd5bd4ecdbe1f952b23d5f5efad16b6ed5cc44f))

### Features

- **docs:** added cdn installation guide ([#4045](https://github.com/ueberdosis/tiptap/issues/4045)) ([8536508](https://github.com/ueberdosis/tiptap/commit/853650885b7c4f2217a4b37bc42ee65b4cd6026a))

# [2.1.0-rc.9](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.8...v2.1.0-rc.9) (2023-06-15)

### Bug Fixes

- **list-item:** improve delete behaviour ([09782a5](https://github.com/ueberdosis/tiptap/commit/09782a5b066b2f9f52f0ef1d8701d6e5b063dc63))
- **lists:** improve list behaviour ([684e48a](https://github.com/ueberdosis/tiptap/commit/684e48a4a7778a0140c94f0c5345db868174ad81))

# [2.1.0-rc.8](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.7...v2.1.0-rc.8) (2023-05-25)

**Note:** Version bump only for package tiptap

# [2.1.0-rc.7](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.6...v2.1.0-rc.7) (2023-05-25)

**Note:** Version bump only for package tiptap

# [2.1.0-rc.6](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.5...v2.1.0-rc.6) (2023-05-25)

**Note:** Version bump only for package tiptap

# [2.1.0-rc.5](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.4...v2.1.0-rc.5) (2023-05-25)

### Bug Fixes

- **extension-link:** fix paste handling ([d19267e](https://github.com/ueberdosis/tiptap/commit/d19267ecefabf08e4bd27c52424ed83991ce7270))
- typo in commands.md ([a2a9822](https://github.com/ueberdosis/tiptap/commit/a2a9822f240df2301932a67225d9adcac2f18807))

### Features

- add tiptap class ([614fc80](https://github.com/ueberdosis/tiptap/commit/614fc8082c376bf3c40a05c23ceda6b4a6fbf8d0))

# [2.1.0-rc.4](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.3...v2.1.0-rc.4) (2023-04-27)

### Bug Fixes

- **link:** fix links autolinking when not needed ([#3989](https://github.com/ueberdosis/tiptap/issues/3989)) ([71946c1](https://github.com/ueberdosis/tiptap/commit/71946c18accf8a2e8192951de870f84e25f58ed5))

# [2.1.0-rc.3](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.2...v2.1.0-rc.3) (2023-04-26)

### Bug Fixes

- **core:** remove configure from extend functionality ([4af54da](https://github.com/ueberdosis/tiptap/commit/4af54da3e09c69c0b5326f9952d456436855914d))

# [2.1.0-rc.2](https://github.com/ueberdosis/tiptap/compare/v2.0.3...v2.1.0-rc.2) (2023-04-26)

### Bug Fixes

- **extension-link:** fix link not being kept when pasting url with link ([#3975](https://github.com/ueberdosis/tiptap/issues/3975)) ([e7d7d49](https://github.com/ueberdosis/tiptap/commit/e7d7d496376c8c11e24c342e20bd179a6ea7dcee))

# [2.1.0-rc.1](https://github.com/ueberdosis/tiptap/compare/v2.1.0-rc.0...v2.1.0-rc.1) (2023-04-12)

### Bug Fixes

- **bubble-menu:** fix debounce not working with collab/collaboration cursor ([#3956](https://github.com/ueberdosis/tiptap/issues/3956)) ([e8cef04](https://github.com/ueberdosis/tiptap/commit/e8cef0404b5039ec2657536976b8b31931afd337))

# [2.1.0-rc.0](https://github.com/ueberdosis/tiptap/compare/v2.0.2...v2.1.0-rc.0) (2023-04-05)

### Bug Fixes

- clear nodes when cursor at start of empty isolating parent ([#3943](https://github.com/ueberdosis/tiptap/issues/3943)) ([7278ee2](https://github.com/ueberdosis/tiptap/commit/7278ee2b05de2f96efddf3b1dc3bfd3d52262cbb))
- Update peerDependencies to fix lerna version tasks ([#3914](https://github.com/ueberdosis/tiptap/issues/3914)) ([0c1bba3](https://github.com/ueberdosis/tiptap/commit/0c1bba3137b535776bcef95ff3c55e13f5a2db46))

# [2.1.0-rc.0](https://github.com/ueberdosis/tiptap/compare/v2.0.2...v2.1.0-rc.0) (2023-04-05)

### Bug Fixes

- clear nodes when cursor at start of empty isolating parent ([#3943](https://github.com/ueberdosis/tiptap/issues/3943)) ([7278ee2](https://github.com/ueberdosis/tiptap/commit/7278ee2b05de2f96efddf3b1dc3bfd3d52262cbb))
- Update peerDependencies to fix lerna version tasks ([#3914](https://github.com/ueberdosis/tiptap/issues/3914)) ([0c1bba3](https://github.com/ueberdosis/tiptap/commit/0c1bba3137b535776bcef95ff3c55e13f5a2db46))
- **bubble-menu:** fix debounce not working with collab/collaboration cursor ([#3956](https://github.com/ueberdosis/tiptap/issues/3956)) ([a78f8cd](https://github.com/ueberdosis/tiptap/commit/a78f8cd9646008e4db938fa3c22b0714c8bb5849))

## [2.0.3](https://github.com/ueberdosis/tiptap/compare/v2.0.2...v2.0.3) (2023-04-13)

### Bug Fixes

- **bubble-menu:** fix debounce not working with collab/collaboration cursor ([#3956](https://github.com/ueberdosis/tiptap/issues/3956)) ([e8cef04](https://github.com/ueberdosis/tiptap/commit/e8cef0404b5039ec2657536976b8b31931afd337))

## [2.0.2](https://github.com/ueberdosis/tiptap/compare/v2.0.1...v2.0.2) (2023-04-03)

### Bug Fixes

- **react:** fix rebinding events not overwriting editor.on ([#3935](https://github.com/ueberdosis/tiptap/issues/3935)) ([64ab357](https://github.com/ueberdosis/tiptap/commit/64ab3570c1e86a65f5022793acb0292d8972dcd7))

### Features

- add box-shadow to collab demo ([c5496c1](https://github.com/ueberdosis/tiptap/commit/c5496c1b27783150dafb5ebdf6bda43648a46316))
- landingpage demo ([#3925](https://github.com/ueberdosis/tiptap/issues/3925)) ([958925f](https://github.com/ueberdosis/tiptap/commit/958925f2560ca786cd0cf52b83b7ae51deb7dd77))
- Tiptap collab demo styling ([87840b0](https://github.com/ueberdosis/tiptap/commit/87840b0f0821ca65d9f104d9c90512021aa70113))

## [2.0.1](https://github.com/ueberdosis/tiptap/compare/v2.0.0...v2.0.1) (2023-03-30)

### Bug Fixes

- Update peerDependencies to fix lerna version tasks ([#3914](https://github.com/ueberdosis/tiptap/issues/3914)) ([0534f76](https://github.com/ueberdosis/tiptap/commit/0534f76401bf5399c01ca7f39d87f7221d91b4f7))

## [2.0.0](https://github.com/ueberdosis/tiptap/compare/tiptap@1.32.2...v2.0.0) (2023-03-29)

## What's Changed

- Fix sending of emptystring class for Prosemirror decoration by @ascott18 in https://github.com/ueberdosis/tiptap/pull/1004
- build(deps): bump actions/cache from v2.1.4 to v2.1.5 by @dependabot in https://github.com/ueberdosis/tiptap/pull/1024
- build(deps): bump actions/upload-artifact from v2.2.2 to v2.2.3 by @dependabot in https://github.com/ueberdosis/tiptap/pull/1025
- Add install instructions by @MarcelloTheArcane in https://github.com/ueberdosis/tiptap/pull/1196
- Fix a small typo by @swanson in https://github.com/ueberdosis/tiptap/pull/1211
- Add missing word by @swanson in https://github.com/ueberdosis/tiptap/pull/1216
- Clarify table header documentation by @swanson in https://github.com/ueberdosis/tiptap/pull/1215
- Typo fix by @swanson in https://github.com/ueberdosis/tiptap/pull/1217
- Make Horizontal Rule compatible with Typography extension by @chrisarmstrong in https://github.com/ueberdosis/tiptap/pull/1241
- Fix returning true/false in can().chain().run() by @Markario in https://github.com/ueberdosis/tiptap/pull/1252
- [Docs] Improve example integration with Laravel Livewire by @iksaku in https://github.com/ueberdosis/tiptap/pull/1255
- feat: better types for Vue 2 by @zcuric in https://github.com/ueberdosis/tiptap/pull/1253
- Fix typo by @DannyFeliz in https://github.com/ueberdosis/tiptap/pull/1262
- HorizontalRule is included in defaultExtensions by @Duncank in https://github.com/ueberdosis/tiptap/pull/1267
- VueRenderer's ref is undefined when in production mode by @thechrisoshow in https://github.com/ueberdosis/tiptap/pull/1271
- feat: expose node helpers by @zcuric in https://github.com/ueberdosis/tiptap/pull/1278
- New Feature: Generate JSON from HTML by @hanspagel in https://github.com/ueberdosis/tiptap/pull/1273
- feat: export mark helpers by @zcuric in https://github.com/ueberdosis/tiptap/pull/1301
- When text align is default, don't add a style attribute by @robguthrie in https://github.com/ueberdosis/tiptap/pull/1251
- docs: complete list of extensions with changed name by @Deckluhm in https://github.com/ueberdosis/tiptap/pull/1305
- fix(core): Increment `i` in `defaultBlockAt` by @andreavaccari in https://github.com/ueberdosis/tiptap/pull/1315
- Fix text-align extension url by @ralbear in https://github.com/ueberdosis/tiptap/pull/1325
- docs: fix typo by @Priestch in https://github.com/ueberdosis/tiptap/pull/1339
- Allow passing of DependencyList to useEditor by @YousefED in https://github.com/ueberdosis/tiptap/pull/1376
- a small clerical error? by @akirarika in https://github.com/ueberdosis/tiptap/pull/1380
- Make HTML in docs valid by @MoPaMo in https://github.com/ueberdosis/tiptap/pull/1381
- Wording improvement by @jonathanmach in https://github.com/ueberdosis/tiptap/pull/1389
- Prevent tiptap from creating duplicate style tags when injecting css by @mmachatschek in https://github.com/ueberdosis/tiptap/pull/1399
- Adding type definition for result and removing the ts-nocheck by @sereneinserenade in https://github.com/ueberdosis/tiptap/pull/1419
- Fix name of FloatingMenu by @shadow-light in https://github.com/ueberdosis/tiptap/pull/1429
- New extensions: add subscript and superscript extensions (including docs and tests) by @hanspagel in https://github.com/ueberdosis/tiptap/pull/1404
- Exclude superscript from subscript, and vice versa. by @BrianHung in https://github.com/ueberdosis/tiptap/pull/1436
- Add keyboard shortcuts to toggle superscript and subscript marks. by @BrianHung in https://github.com/ueberdosis/tiptap/pull/1437
- Make drop cursor default to regular caret color by @shadow-light in https://github.com/ueberdosis/tiptap/pull/1444
- use forwardRef for react wrappers by @YousefED in https://github.com/ueberdosis/tiptap/pull/1452
- Mention: Add text attribute by @tomhrtly in https://github.com/ueberdosis/tiptap/pull/1322
- Fix removal of textStyle mark when any style resets by @bttger in https://github.com/ueberdosis/tiptap/pull/1465
- Fix parsing of mention nodes by @shadow-light in https://github.com/ueberdosis/tiptap/pull/1471
- Correct default for dropcursor color in docs by @shadow-light in https://github.com/ueberdosis/tiptap/pull/1479
- Improve gapcursor docs by @carlobeltrame in https://github.com/ueberdosis/tiptap/pull/1497
- VueRenderer documentation with version 3 by @Tazi0 in https://github.com/ueberdosis/tiptap/pull/1491
- Update introduction.md by @phillduffy in https://github.com/ueberdosis/tiptap/pull/1509
- Link to contribution guidelines in CONTRIBUTING.md by @robertvanhoesel in https://github.com/ueberdosis/tiptap/pull/1541
- build(deps): bump actions/setup-node from 2.1.5 to 2.2.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/1544
- export createTable by @YousefED in https://github.com/ueberdosis/tiptap/pull/1469
- doc update: onSelection → onSelectionUpdate by @forresto in https://github.com/ueberdosis/tiptap/pull/1555
- update task-item.ts nodeview to update data-checked by @BrianHung in https://github.com/ueberdosis/tiptap/pull/1567
- Fix typo by @JavierMartinz in https://github.com/ueberdosis/tiptap/pull/1587
- Replace node-sass with dart sass and fix deprecation warning by @mmachatschek in https://github.com/ueberdosis/tiptap/pull/1590
- Readd russian history shortcuts by @mmachatschek in https://github.com/ueberdosis/tiptap/pull/1589
- Fix custom start for ordered lists by @mmachatschek in https://github.com/ueberdosis/tiptap/pull/1594
- Doc fix: Remove braces from isEmpty & isEditable by @WilliamIPark in https://github.com/ueberdosis/tiptap/pull/1599
- Export NodeViewRendererOptions by @sibiraj-s in https://github.com/ueberdosis/tiptap/pull/1607
- Update hostic-dom to fix style attributes by @sibiraj-s in https://github.com/ueberdosis/tiptap/pull/1618
- fix: export text align extension options by @iamursky in https://github.com/ueberdosis/tiptap/pull/1592
- fix: export starter kit extension options by @iamursky in https://github.com/ueberdosis/tiptap/pull/1593
- Adding types to Linter and making the structure a bit easier by @sereneinserenade in https://github.com/ueberdosis/tiptap/pull/1492
- Additional input rules for typography by @arthurmcgregor in https://github.com/ueberdosis/tiptap/pull/1624
- chore: add repository for all packages.json by @iamandrewluca in https://github.com/ueberdosis/tiptap/pull/1628
- Fix typo by @ValentaTomas in https://github.com/ueberdosis/tiptap/pull/1634
- Change TextAlignOptions to interface (not type) by @arthurmcgregor in https://github.com/ueberdosis/tiptap/pull/1623
- Allow a rule to be skipped from the getAttributes callback by @joevallender in https://github.com/ueberdosis/tiptap/pull/1625
- Fix multi character suggest by @flaviouk in https://github.com/ueberdosis/tiptap/pull/1620
- Provide more context to update function to enable fewer re-renders by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/1648
- Examples: Syntax highlighting for React by @hanspagel in https://github.com/ueberdosis/tiptap/pull/1583
- Apply the correct regex in markPasteRule by @joevallender in https://github.com/ueberdosis/tiptap/pull/1671
- Fix typo by @Spone in https://github.com/ueberdosis/tiptap/pull/1693
- build(deps): bump actions/setup-node from 2.2.0 to 2.4.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/1697
- fix: use correct state when doc changed externally by @dkrym in https://github.com/ueberdosis/tiptap/pull/1646
- ✨ Add CreateNodeFromContentOptions to insertContent by @castroCrea in https://github.com/ueberdosis/tiptap/pull/1678
- Use correct reference for options.editorProps by @robertvanhoesel in https://github.com/ueberdosis/tiptap/pull/1540
- ✨ Add typography trademark by @castroCrea in https://github.com/ueberdosis/tiptap/pull/1699
- Menu improvements by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/1714
- Docs: Disable history demo buttons when commands are not available by @domnantas in https://github.com/ueberdosis/tiptap/pull/1721
- fix some react focus issues by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/1724
- Update alpine docs by @sibiraj-s in https://github.com/ueberdosis/tiptap/pull/1733
- Packages: Add a new `Color` extension to set the text color by @hanspagel in https://github.com/ueberdosis/tiptap/pull/1744
- docs: add color picker to color extension demo by @domnantas in https://github.com/ueberdosis/tiptap/pull/1790
- Fix Editor Reactivity by @nVitius in https://github.com/ueberdosis/tiptap/pull/1804
- Add missing comma in example by @carlobeltrame in https://github.com/ueberdosis/tiptap/pull/1849
- Allow triggering suggestions without prefix space by @jkosir in https://github.com/ueberdosis/tiptap/pull/1826
- fix: change `this.value` to `value` in the vue examples with v-model by @MiloLug in https://github.com/ueberdosis/tiptap/pull/1813
- Fix: Don’t initialize tippy on requestAnimationFrame to avoid race conditions by @enriquecastl in https://github.com/ueberdosis/tiptap/pull/1820
- ✨ Follow Ref on ForwardRef component in reactRenderer by @castroCrea in https://github.com/ueberdosis/tiptap/pull/1690
- feat: add extendEmptyMarkRange option to mark commands by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/1859
- Include children in placeholder plugin by @nickdbush in https://github.com/ueberdosis/tiptap/pull/1416
- Horizontal rule demo: add selected style by @cadars in https://github.com/ueberdosis/tiptap/pull/1848
- feat: add getText() and generateText() methods (fix #1428) by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/1875
- Fix usage example of CollaborationCursor by @carlobeltrame in https://github.com/ueberdosis/tiptap/pull/1911
- Add type for async items on suggestions (fix TS strict types complain) by @d8vjork in https://github.com/ueberdosis/tiptap/pull/1912
- Fix: code-block-lowlight child extensions do not highlight code by @enriquecastl in https://github.com/ueberdosis/tiptap/pull/1917
- Use pasteRegex in addPasteRules by @jvissers in https://github.com/ueberdosis/tiptap/pull/1922
- Docs: Clear up Prosemirror EditorProps usage by @domnantas in https://github.com/ueberdosis/tiptap/pull/1918
- Add enableCoreExtensions flag by @flaviouk in https://github.com/ueberdosis/tiptap/pull/1923
- Docs: Update command names in upgrade guide by @jakedolan in https://github.com/ueberdosis/tiptap/pull/1906
- Fix: nodeInputRule() support for group match by @nokola in https://github.com/ueberdosis/tiptap/pull/1574
- Fix "destory" method in view plugins. by @KaneCohen in https://github.com/ueberdosis/tiptap/pull/1882
- Fix 'Edit on Github' link url for examples in docs by @mmachatschek in https://github.com/ueberdosis/tiptap/pull/1929
- New example for custom documents (to force a heading on the top) by @hanspagel in https://github.com/ueberdosis/tiptap/pull/1948
- Added better types for event emitter by @HuiiBuh in https://github.com/ueberdosis/tiptap/pull/1959
- Use ref to move contentDOM by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/1960
- fix: compatibility with lowlight v2 by @fengzilong in https://github.com/ueberdosis/tiptap/pull/1939
- build(deps): bump actions/setup-node from 2.4.0 to 2.4.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/1978
- Fix typo in hard-break.md by @davidkrijgsman in https://github.com/ueberdosis/tiptap/pull/1988
- Added Next.js installation guide & express setup for React by @alb in https://github.com/ueberdosis/tiptap/pull/1984
- Fixed typo in React installation guide by @alb in https://github.com/ueberdosis/tiptap/pull/1989
- docs: update styling by @hzpeng57 in https://github.com/ueberdosis/tiptap/pull/1998
- React collaboration demo by @svenadlung in https://github.com/ueberdosis/tiptap/pull/1991
- Integrate input rules and paste rules into the core by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/1997
- Changing use of InputRule to textInputRule for Savvy example by @jakedolan in https://github.com/ueberdosis/tiptap/pull/2007
- docs: correct the wording by @mittalyashu in https://github.com/ueberdosis/tiptap/pull/2012
- Fix #2016 Image input rule by @nokola in https://github.com/ueberdosis/tiptap/pull/2020
- Improve `ReactRenderer` types by @rfgamaral in https://github.com/ueberdosis/tiptap/pull/2011
- Add `editor` dependency when registering `BubbleMenuPlugin` by @ValentaTomas in https://github.com/ueberdosis/tiptap/pull/2018
- Allow to use commands within InputRule and PasteRule by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2035
- build(deps): bump actions/checkout from 2.3.4 to 2.3.5 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2051
- Add extension storage by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2069
- Separate drags from drops in stopEvent by @thatsjonsense in https://github.com/ueberdosis/tiptap/pull/2070
- Add editor to items prop in suggestion plugin by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2082
- Check node type above custom update fn by @thatsjonsense in https://github.com/ueberdosis/tiptap/pull/2081
- Add savvy example tests by @donovanglover in https://github.com/ueberdosis/tiptap/pull/2043
- Add unit tests for demos/src/Examples/Minimal/Vue by @AlexandruValeanu in https://github.com/ueberdosis/tiptap/pull/2047
- Added tests for Menus example by @alb in https://github.com/ueberdosis/tiptap/pull/2052
- Docs: Fixing onUpdate example by @chris-sev in https://github.com/ueberdosis/tiptap/pull/2084
- Fix menu example in doc by @phoenixgao in https://github.com/ueberdosis/tiptap/pull/2089
- Replace `defaultOptions` with `addOptions` by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2088
- docs: fix typo by @Deckluhm in https://github.com/ueberdosis/tiptap/pull/2093
- Use the new storage feature for the `CollaborationCursor` extension by @hanspagel in https://github.com/ueberdosis/tiptap/pull/2096
- Improve behavior when using insertContent by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2147
- build(deps): bump actions/checkout from 2.3.5 to 2.4.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2145
- Switch from hostic dom to zeed dom by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2151
- fix typo in events.md by @millerrafi in https://github.com/ueberdosis/tiptap/pull/2152
- update getJSON return type to JSONContent by @lecstor in https://github.com/ueberdosis/tiptap/pull/2153
- Update image.md by @georgemandis in https://github.com/ueberdosis/tiptap/pull/2154
- update zeed dom by @floriankrueger in https://github.com/ueberdosis/tiptap/pull/2155
- Floating menu - remove composition check by @dkrym in https://github.com/ueberdosis/tiptap/pull/2137
- Remove console.log statement from codeblock-lowlight-plugin file by @enriquecastl in https://github.com/ueberdosis/tiptap/pull/2168
- Ignore iOS mutations when unfocused by @thatsjonsense in https://github.com/ueberdosis/tiptap/pull/2170
- feat: Allow array of extensions for `enableInputRules` and `enablePasteRules` by @aguingand in https://github.com/ueberdosis/tiptap/pull/2119
- Export type ColorOptions by @apaar97 in https://github.com/ueberdosis/tiptap/pull/2180
- Split vue and react variant for interactivity demo by @svenadlung in https://github.com/ueberdosis/tiptap/pull/2186
- Add `setEditable` to the Editor documentation by @floriankrueger in https://github.com/ueberdosis/tiptap/pull/2199
- Bump actions/cache from 2.1.5 to 2.1.7 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2207
- Bump actions/setup-node from 2.4.1 to 2.5.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2208
- feat(ReactNodeViewRenderer): Add `as` option and pass through to ReactRenderer by @jessicalc in https://github.com/ueberdosis/tiptap/pull/2213
- Add support for autolink by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2226
- initialize autofocus selection in `createView` by @BrianHung in https://github.com/ueberdosis/tiptap/pull/2212
- Use named exports instead of default exports by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2238
- Svelte Example: remove wrong `type="context"` tag by @duruer in https://github.com/ueberdosis/tiptap/pull/2240
- A brand new `CharacterCount` extension by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2256
- join lists on toggleList by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2260
- build(deps): bump actions/upload-artifact from 2.2.3 to 2.3.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2269
- fix: show FloatingMenu by default only if focused by @jaulz in https://github.com/ueberdosis/tiptap/pull/2275
- Improve backspace handling by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2284
- Make sure editor is available on first render by @ryanto in https://github.com/ueberdosis/tiptap/pull/2282
- fix typo in floating menu docs by @nucleartux in https://github.com/ueberdosis/tiptap/pull/2290
- Add setup for plain js demos by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2288
- build(deps): bump actions/upload-artifact from 2.3.0 to 2.3.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2300
- Remove `element.current` from `useEffect` in `BubbleMenu` and `FloatingMenu` by @ValentaTomas in https://github.com/ueberdosis/tiptap/pull/2297
- Using vue 2 and 3 when passing props to VueRenderer in Mention plugin by @domstrueboy in https://github.com/ueberdosis/tiptap/pull/2319
- Fix typo in readme by @stijndcl in https://github.com/ueberdosis/tiptap/pull/2333
- Fix typos in typescript.md by @hatefrad in https://github.com/ueberdosis/tiptap/pull/2339
- typo in docs/api/editor.md by @milahu in https://github.com/ueberdosis/tiptap/pull/2338
- Added setup script syntax to Vue 3 install docs by @NuroDev in https://github.com/ueberdosis/tiptap/pull/2324
- build(deps): bump actions/setup-node from 2.5.0 to 2.5.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2343
- change reactrenderer component type definition by @lukesmurray in https://github.com/ueberdosis/tiptap/pull/2327
- Export type FontFamilyOptions by @apaar97 in https://github.com/ueberdosis/tiptap/pull/2345
- Update vue3.md Grammar Error In Docs by @Aiyush-G in https://github.com/ueberdosis/tiptap/pull/2349
- Fix typo in contributing.md by @webri in https://github.com/ueberdosis/tiptap/pull/2352
- Vue3 CLI doesn't have "npm run dev" by @Aiyush-G in https://github.com/ueberdosis/tiptap/pull/2350
- fix: export type `Level` for external use by @webri in https://github.com/ueberdosis/tiptap/pull/2354
- add way to cancel inputrules and pasterules by @philippkuehn in https://github.com/ueberdosis/tiptap/pull/2368
- Mark `@tiptap/react` and `@tiptap/core` as side effect free by @dcastil in https://github.com/ueberdosis/tiptap/pull/2361
- Nuxt specific corrections by @gsqrt2 in https://github.com/ueberdosis/tiptap/pull/2410
- build(deps): bump nanoid from 3.1.30 to 3.2.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2419
- build(deps): bump node-fetch from 2.6.6 to 2.6.7 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2424
- fix: use toggleHeader from prosemirror-tables by @jpobley in https://github.com/ueberdosis/tiptap/pull/2412
- docs(nodes/image/react): remove v-if by @strdr4605 in https://github.com/ueberdosis/tiptap/pull/2461
- Fix: Typo in Focus Command Documentation of Editor by @AngadSethi in https://github.com/ueberdosis/tiptap/pull/2476
- expose hasAnchor to custom placeholder function by @YousefED in https://github.com/ueberdosis/tiptap/pull/2470
- Add key bindings for uppercase letters for bold, italic and underline by @mejo- in https://github.com/ueberdosis/tiptap/pull/2478
- Allow individual Typography rules to be disabled by @rfgamaral in https://github.com/ueberdosis/tiptap/pull/2449
- Docs/toc undo fix by @codemzy in https://github.com/ueberdosis/tiptap/pull/2484
- build(deps): bump nanoid from 3.1.30 to 3.2.0 in /demos by @dependabot in https://github.com/ueberdosis/tiptap/pull/2480
- chore: added visual studio code debugging launch options by @bdbch in https://github.com/ueberdosis/tiptap/pull/2695
- fix: don't override behaviour of Home / End in pc keymap by @scottsidwell in https://github.com/ueberdosis/tiptap/pull/2691
- fix: Mark the bubble/floating menu extensions as side effect free by @rfgamaral in https://github.com/ueberdosis/tiptap/pull/2677
- build(deps-dev): bump minimist from 1.2.5 to 1.2.6 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2667
- build(deps): bump minimist from 1.2.5 to 1.2.6 in /demos by @dependabot in https://github.com/ueberdosis/tiptap/pull/2672
- fix: prevent suggestions from being active when editor is readonly by @scottsidwell in https://github.com/ueberdosis/tiptap/pull/2692
- fix: Allow tippyOptions.getReferenceClientRect in bubble menu to be overridden by @fleon in https://github.com/ueberdosis/tiptap/pull/2668
- fix: allow [] as a prefix for task items by @bdbch in https://github.com/ueberdosis/tiptap/pull/2698
- fix: improve Vue nodeViewProps typing by @DanSnow in https://github.com/ueberdosis/tiptap/pull/2681
- fix: remove extension-text-style from character-cout peer dependencies by @pradel in https://github.com/ueberdosis/tiptap/pull/2696
- fix(extension-link): prevent parsing `javascript:` pseudo-protocol by @phenax in https://github.com/ueberdosis/tiptap/pull/2646
- build(deps): bump actions/cache from 2.1.7 to 3.0.2 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2701
- build(deps): bump actions/checkout from 2.4.0 to 3.0.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2699
- build(deps): bump actions/upload-artifact from 2.3.1 to 3.0.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2700
- build(deps): bump actions/setup-node from 2.5.1 to 3.1.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2705
- Add support for React 18 by @dcastil in https://github.com/ueberdosis/tiptap/pull/2676
- fix broken GuideContent demos not rendering because of unexpected use… by @bdbch in https://github.com/ueberdosis/tiptap/pull/2709
- Docs: fix file names in PHP installation by @aguingand in https://github.com/ueberdosis/tiptap/pull/2644
- Add support for CSS Modules by @XAHTEP26 in https://github.com/ueberdosis/tiptap/pull/2723
- Use vitejs/plugin-react and include react dependencies by @svenadlung in https://github.com/ueberdosis/tiptap/pull/2732
- build(deps-dev): bump minimist from 1.2.5 to 1.2.6 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2725
- build(deps): bump actions/checkout from 3.0.0 to 3.0.2 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2727
- feat: Add `onBeforeStart` and `onBeforeUpdate` handlers to the render function by @rfgamaral in https://github.com/ueberdosis/tiptap/pull/2628
- feat: Add a generic type for suggestion items by @rfgamaral in https://github.com/ueberdosis/tiptap/pull/2610
- Reduce bundle size of @tiptap/extension-table package by @enriquecastl in https://github.com/ueberdosis/tiptap/pull/2622
- Update Suggestion package.json by @dphuang2 in https://github.com/ueberdosis/tiptap/pull/2739
- fix: Support inline nodes with content in @tiptap/suggestion by @thatsjonsense in https://github.com/ueberdosis/tiptap/pull/2648
- Allow class attribute through setLink() by @Ken-vdE in https://github.com/ueberdosis/tiptap/pull/2758
- update people by @patrickbaber in https://github.com/ueberdosis/tiptap/pull/2776
- fix: properly calculate setDragImage position by @dilizarov in https://github.com/ueberdosis/tiptap/pull/2768
- Ensure VueNodeViewRenderer will use Editor's Global Vue Instance by @ralphschindler in https://github.com/ueberdosis/tiptap/pull/2604
- refactor(global): remove yarn in favor for npm by @bdbch in https://github.com/ueberdosis/tiptap/pull/2775
- add support for CSP nonces in createStyleTag by @fekle in https://github.com/ueberdosis/tiptap/pull/2601
- add validate option to link extension by @bdbch in https://github.com/ueberdosis/tiptap/pull/2781
- Cypress tests for examples by @bdbch in https://github.com/ueberdosis/tiptap/pull/2777
- build(deps): bump actions/setup-node from 3.1.1 to 3.2.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2793
- fix: extendMarkRange doesn't work when cursor is at end of mark, despite isActive() returning true for that mark by @JDinABox in https://github.com/ueberdosis/tiptap/pull/2717
- Expose "range" to textSerializer. Used in "getTextBetween" by @panta82 in https://github.com/ueberdosis/tiptap/pull/2684
- Export `getTextSerializersFromSchema` helper, and fix typo in its name by @sjdemartini in https://github.com/ueberdosis/tiptap/pull/2750
- fix: disable broken tests for experiements with further todo message by @bdbch in https://github.com/ueberdosis/tiptap/pull/2808
- Add `className` option and pass through to ReactRenderer by @anton-liubushkin in https://github.com/ueberdosis/tiptap/pull/2794
- Fix InputRule regex matcher ignoring non-text leaflets in textBefore by @bdbch in https://github.com/ueberdosis/tiptap/pull/2807
- Add option to allow task items to be checkable (uncontrolled) by @kaspnilsson in https://github.com/ueberdosis/tiptap/pull/2474
- feat: Required attributes by @thatsjonsense in https://github.com/ueberdosis/tiptap/pull/2640
- Update team by @montapro in https://github.com/ueberdosis/tiptap/pull/2791
- fix: Only trigger image input rule at the start or with a preceding space by @rfgamaral in https://github.com/ueberdosis/tiptap/pull/2830
- In Vue 2 VueRenderer, only Vue.extend() non-VueConstructor arguments by @ralphschindler in https://github.com/ueberdosis/tiptap/pull/2824
- fix(suggestion): :bug: make clientrect prop optional by @bdbch in https://github.com/ueberdosis/tiptap/pull/2813
- build(deps): bump actions/cache from 3.0.2 to 3.0.3 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2851
- Fixed(vue-2): `Avoid mutating a prop directly` error message to reproduce by @HondryTravis in https://github.com/ueberdosis/tiptap/pull/2834
- Add support for custom protocols in extension-link by @shaunabanana in https://github.com/ueberdosis/tiptap/pull/2832
- fix(textStyle): Null-safe parseHTML getting no color/fontFamily from HTMLElement styles by @d8vjork in https://github.com/ueberdosis/tiptap/pull/2825
- build(deps): bump actions/upload-artifact from 3.0.0 to 3.1.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2820
- Declare lowlight as a peerDependency in `@tiptap/extension-code-block-lowlight` by @enriquecastl in https://github.com/ueberdosis/tiptap/pull/2625
- add precommit hook for linting and automatic eslint fixes + update eslint packages by @bdbch in https://github.com/ueberdosis/tiptap/pull/2862
- Adding missing extensions to docs in https://tiptap.dev/api/extensions by @Lior539 in https://github.com/ueberdosis/tiptap/pull/2856
- docs(docs): add missing documentation for commands by @bdbch in https://github.com/ueberdosis/tiptap/pull/2861
- refactor: use index files for imports to simplify the export flow by @bdbch in https://github.com/ueberdosis/tiptap/pull/2870
- feat(extension/youtube): :sparkles: new youtube embed extension by @bdbch in https://github.com/ueberdosis/tiptap/pull/2814
- build(deps): bump actions/cache from 3.0.3 to 3.0.4 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2877
- build(deps): bump actions/setup-node from 3.2.0 to 3.3.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2878
- chore: migrate to new versions of prosemirror packages by @bdbch in https://github.com/ueberdosis/tiptap/pull/2854
- docs: improve docs for youtube extension by @svenadlung in https://github.com/ueberdosis/tiptap/pull/2902
- Allow setting `whiteSpace` style for `NodeViewWrapper` & `NodeViewContent` by @EvitanRelta in https://github.com/ueberdosis/tiptap/pull/2884
- refactor(maintainment): set dependency versions for prosemirror and y… by @bdbch in https://github.com/ueberdosis/tiptap/pull/2904
- feat: Allow multiple prefix characters to trigger a suggestion by @rfgamaral in https://github.com/ueberdosis/tiptap/pull/2896
- fix: editor don't has contentComponent attribute when suggestion onUp… by @Young6118 in https://github.com/ueberdosis/tiptap/pull/2916
- Fix state update after component unmounted by @SavKS in https://github.com/ueberdosis/tiptap/pull/2857
- docs: fix livewire attribute by @ccchapman in https://github.com/ueberdosis/tiptap/pull/2928
- build(deps): bump parse-url from 6.0.0 to 6.0.2 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2961
- fix(core): only respect text of node before current position (#2937) by @svenadlung in https://github.com/ueberdosis/tiptap/pull/2941
- chore: lint only staged files by @ahhshm in https://github.com/ueberdosis/tiptap/pull/2957
- fix(core): dont use selection for setContent replacement by @bdbch in https://github.com/ueberdosis/tiptap/pull/2934
- refactor: remove duplicated function by @ahhshm in https://github.com/ueberdosis/tiptap/pull/2956
- docs(figure): pass an object to `nodeInputRule` by @ahhshm in https://github.com/ueberdosis/tiptap/pull/2954
- docs: update alpine installation by @patrickbaber in https://github.com/ueberdosis/tiptap/pull/3081
- docs(extensions): mention community extensions and discussion thread by @sereneinserenade in https://github.com/ueberdosis/tiptap/pull/2991
- build(deps-dev): bump svelte from 3.48.0 to 3.49.0 in /demos by @dependabot in https://github.com/ueberdosis/tiptap/pull/2992
- build(deps-dev): bump svelte from 3.48.0 to 3.49.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2993
- fix(core): isNodeSelection, isTextSelection not always false by @kivikakk in https://github.com/ueberdosis/tiptap/pull/3089
- build(deps): bump actions/setup-node from 3.3.0 to 3.4.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/2998
- build(deps): bump terser from 5.14.1 to 5.14.2 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3009
- build(deps): bump actions/cache from 3.0.4 to 3.0.7 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3087
- Fix pasteRulesPlugin always adding one extra character to text range by @Billiam in https://github.com/ueberdosis/tiptap/pull/2968
- fix: let StarterKit be imported as common js module via named import by @sipec in https://github.com/ueberdosis/tiptap/pull/2967
- fix(core): createCan command props shouldn't try dispatch (#3025) by @kivikakk in https://github.com/ueberdosis/tiptap/pull/3026
- build(deps): bump actions/cache from 3.0.7 to 3.0.8 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3112
- fix(core): setNodeSelection should not clamp pos by Selection.atStart/atEnd by @kivikakk in https://github.com/ueberdosis/tiptap/pull/3091
- Make Suggestion extension use view.dom instead of document by @Faleij in https://github.com/ueberdosis/tiptap/pull/3093
- fix(core): make setEditable trigger onUpdate function by @bdbch in https://github.com/ueberdosis/tiptap/pull/2935
- fix: fix React Node View render problem in React 18 by @Darmody in https://github.com/ueberdosis/tiptap/pull/2985
- feature(core): add exit handling for marks by @bdbch in https://github.com/ueberdosis/tiptap/pull/2925
- build(deps-dev): bump vite from 2.9.12 to 2.9.13 in /demos by @dependabot in https://github.com/ueberdosis/tiptap/pull/3141
- build(deps-dev): bump vite from 2.9.12 to 2.9.13 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3145
- fix: vue inject grammar warning by @zhxqc in https://github.com/ueberdosis/tiptap/pull/3144
- fix(core): make setEditable trigger all 'update' listeners by @Rhys-T in https://github.com/ueberdosis/tiptap/pull/3140
- fix: Typo by @NagariaHussain in https://github.com/ueberdosis/tiptap/pull/3132
- docs: fix naming by @masl in https://github.com/ueberdosis/tiptap/pull/3151
- Include bubble menu element when checking if the editor view still has focus by @StefKors in https://github.com/ueberdosis/tiptap/pull/3150
- Fix typo in docs by @carlobeltrame in https://github.com/ueberdosis/tiptap/pull/3162
- fix(extension-code-block-lowlight): Bump lowlight to 2.7.0, remove outdated @types by @tarngerine in https://github.com/ueberdosis/tiptap/pull/3002
- fix(core): insert PasteRule Node at matched position (#2942) by @edlb in https://github.com/ueberdosis/tiptap/pull/2943
- add-empty-editor-class-to-root-div by @BrianHung in https://github.com/ueberdosis/tiptap/pull/2665
- build(deps): bump parse-path from 4.0.4 to 5.0.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3178
- fix: move React `flushSync` to microtask by @sampi in https://github.com/ueberdosis/tiptap/pull/3188
- Fix bubble menu and floating menu being available when editor is not editable by @bdbch in https://github.com/ueberdosis/tiptap/pull/3195
- feat: Add alias condition to code-block-lowlight by @dngwoodo in https://github.com/ueberdosis/tiptap/pull/3155
- feat(extension-typography): add servicemark input rule by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3220
- fix(types): fix link and table type errors by @johnfraney in https://github.com/ueberdosis/tiptap/pull/3208
- test: fix failing test by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3230
- feat(extension-link): Change autolink to only apply after breaking a word by @C-Hess in https://github.com/ueberdosis/tiptap/pull/3232
- chore(maintainment): :rocket: update prosemirror packages by @bdbch in https://github.com/ueberdosis/tiptap/pull/3237
- fix(core): Can() does not work for setting marks by @C-Hess in https://github.com/ueberdosis/tiptap/pull/3223
- Ensure text blocks exist before referencing them by @ScopeyNZ in https://github.com/ueberdosis/tiptap/pull/3251
- fix(core): InputRules does not work for ranges containing multiple text nodes by @hamflx in https://github.com/ueberdosis/tiptap/pull/3205
- fix(core) - support attributes being null/undefined by @albertogiunta in https://github.com/ueberdosis/tiptap/pull/3245
- fix: set default allowedPrefixes null by @Matrixbirds in https://github.com/ueberdosis/tiptap/pull/3239
- fix(extension/link): fix last word value being undefined by @bdbch in https://github.com/ueberdosis/tiptap/pull/3258
- build(deps): bump d3-color from 3.0.1 to 3.1.0 in /demos by @dependabot in https://github.com/ueberdosis/tiptap/pull/3260
- docs: link YouTube node docs to proper GitHub url by @nielslanting in https://github.com/ueberdosis/tiptap/pull/3283
- fix: typo in docs by @danielyuenhx in https://github.com/ueberdosis/tiptap/pull/3265
- Fixed dragged text not being deleted after drop on another editor by @LuchoCateura in https://github.com/ueberdosis/tiptap/pull/3279
- Fixed using both color and highlight together by @nkonev in https://github.com/ueberdosis/tiptap/pull/3311
- Cleanup linkifyjs when the editor is destroyed by @educastellano in https://github.com/ueberdosis/tiptap/pull/3316
- Feature/youtube parameters by @LuchoCateura in https://github.com/ueberdosis/tiptap/pull/3307
- Fix installation and examples link by @catalinmiron in https://github.com/ueberdosis/tiptap/pull/3298
- fix(docs): typo by @Calvein in https://github.com/ueberdosis/tiptap/pull/3362
- fix(extension/placeholder): Resolve placeholder performance issues by @C-Hess in https://github.com/ueberdosis/tiptap/pull/3361
- build(deps): bump parse-url from 7.0.2 to 8.1.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3384
- refactor(extension/bubble-menu): add debounce to bubble menu updates by @bdbch in https://github.com/ueberdosis/tiptap/pull/3385
- build(deps): bump actions/setup-node from 3.4.1 to 3.5.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3318
- docs: Fix typos in CHANGELOG.md by @rvrvrv in https://github.com/ueberdosis/tiptap/pull/3328
- build(deps): bump actions/cache from 3.0.8 to 3.0.11 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3317
- fix: remove blur event listener from tippy element (#3365) by @MihirGH in https://github.com/ueberdosis/tiptap/pull/3366
- fixes typo in suggestion.ts by @alejandrogarciasalas in https://github.com/ueberdosis/tiptap/pull/3386
- docs(svelte): fix link to get started with svelte by @taismassaro in https://github.com/ueberdosis/tiptap/pull/3396
- build(deps): bump loader-utils from 2.0.2 to 2.0.3 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3395
- Update jobs.md by @montapro in https://github.com/ueberdosis/tiptap/pull/3432
- extension/table: Fix prosemirror-tables dependency not using a correct namespace by @bdbch in https://github.com/ueberdosis/tiptap/pull/3448
- typo: custom-extensions.md completely by @williamsk91 in https://github.com/ueberdosis/tiptap/pull/3447
- Fix #3435 - CommonJS and ESM loading confusion by @tomi-bigpi in https://github.com/ueberdosis/tiptap/pull/3436
- build(deps): bump loader-utils from 2.0.3 to 2.0.4 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3426
- Fix cursor not following to new node when using a react node view by @ruipserra in https://github.com/ueberdosis/tiptap/pull/3331
- fix(core): implement deleteCurrentNode command & fix node joining on Delete key by @bdbch in https://github.com/ueberdosis/tiptap/pull/3192
- fix(link): allow to unset target attribute by @dargmuesli in https://github.com/ueberdosis/tiptap/pull/3425
- feat(commands): add joinUp and joinDown command & refactor join command code by @bdbch in https://github.com/ueberdosis/tiptap/pull/3455
- docs: rotate demo rooms by @patrickbaber in https://github.com/ueberdosis/tiptap/pull/3475
- Draft: Moves all prosemirror deps to peerDependencies & devDependencies by @janthurau in https://github.com/ueberdosis/tiptap/pull/3487
- fix(extension-bubble-menu): don't debounce without valid selection by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3501
- refactor(extension-youtube): rename utility function name by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3498
- Check if url is valid before creating YouTube player by @umgustavo in https://github.com/ueberdosis/tiptap/pull/3484
- Fix docs menus.md missing word by @kandros in https://github.com/ueberdosis/tiptap/pull/3457
- build(deps): bump minimatch from 3.0.4 to 3.1.2 in /demos by @dependabot in https://github.com/ueberdosis/tiptap/pull/3489
- Fix: custom text serializers should override text serializers defined in the schema by @tovaschreier in https://github.com/ueberdosis/tiptap/pull/3546
- Update sink-list-item.md by @vuau in https://github.com/ueberdosis/tiptap/pull/3629
- 🧹 Allow `editor.setEditable` to omit updates by @ZaymonFC in https://github.com/ueberdosis/tiptap/pull/3301
- Change Build Process to Lerna + tsup & prepare for prosemirror-meta package by @bdbch in https://github.com/ueberdosis/tiptap/pull/3555
- fix(typo): typescript.md by @N0N1m3 in https://github.com/ueberdosis/tiptap/pull/3657
- Update schema.md by @matrei in https://github.com/ueberdosis/tiptap/pull/3645
- New Feature: Prosemirror Meta Package by @bdbch in https://github.com/ueberdosis/tiptap/pull/3556
- Added CSS Required for Setup by @james-william-r in https://github.com/ueberdosis/tiptap/pull/3711
- Update installation guides by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3698
- Make y-prosemirror a peer dependency (extension-collaboration) by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3697
- Remove lodash types, replace pm deps (extension-bubble-menu) by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3696
- Remove lodash dependencies in extension-floating-menu by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3695
- build(deps): bump cypress-io/github-action from 4.2.0 to 5.0.8 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3707
- build(deps): bump http-cache-semantics from 4.1.0 to 4.1.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3687
- Move back from tsup/esbuild to rollup by @bdbch in https://github.com/ueberdosis/tiptap/pull/3720
- fix: Draggable nodes should respect drag handles by @matthewmullin01 in https://github.com/ueberdosis/tiptap/pull/3677
- build(deps): bump actions/cache from 3.0.11 to 3.2.5 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3741
- build(deps): bump act10ns/slack from 1 to 2 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3404
- build(deps): bump json5 from 1.0.1 to 1.0.2 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3605
- build(deps): bump json5 from 2.2.1 to 2.2.3 in /demos by @dependabot in https://github.com/ueberdosis/tiptap/pull/3607
- build(deps): bump actions/checkout from 3.0.2 to 3.3.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3609
- build(deps): bump actions/upload-artifact from 3.1.0 to 3.1.2 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3610
- build(deps): bump actions/setup-node from 3.5.1 to 3.6.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3613
- Update regex to exclude channel URL unfurling by @JustMaier in https://github.com/ueberdosis/tiptap/pull/3750
- Fix type for BubbleMenu prop pluginKey by @rumbcam in https://github.com/ueberdosis/tiptap/pull/3678
- Extend `nodePasteRule` `find` type to most generic `PasteRuleFinder` by @jiegillet in https://github.com/ueberdosis/tiptap/pull/3759
- fix(extension-link): Click handler opens selected link instead of clicked link by @jmtaber129 in https://github.com/ueberdosis/tiptap/pull/3732
- fix(typography): dont create fractions in the middle of a string by @bdbch in https://github.com/ueberdosis/tiptap/pull/3762
- Use Tailwind CDN direclty? by @RicoTrevisan in https://github.com/ueberdosis/tiptap/pull/3643
- fix: override schema text serializers if provided in getText options by @harrisonlo in https://github.com/ueberdosis/tiptap/pull/3672
- chore: add eslintcache by @Simon-He95 in https://github.com/ueberdosis/tiptap/pull/3525
- document removing or overriding link attributes by @epelc in https://github.com/ueberdosis/tiptap/pull/3576
- Add onFirstRender callback option by @Flamenco in https://github.com/ueberdosis/tiptap/pull/3600
- Add Plugin Key to placeholder component. by @tazirahmb in https://github.com/ueberdosis/tiptap/pull/3652
- Export `createNodeFromContent` and other missing helpers by @jacksleight in https://github.com/ueberdosis/tiptap/pull/3558
- fix: Queue flushSync call by @kylealwyn in https://github.com/ueberdosis/tiptap/pull/3533
- build(deps): bump cypress-io/github-action from 5.0.8 to 5.0.9 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3766
- feat: #3540 Ability to preserve marks on lists by @gethari in https://github.com/ueberdosis/tiptap/pull/3541
- Move y-prosemirror to peer-deps by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3763
- fix: #3773 - Array for content breaks editor by @gethari in https://github.com/ueberdosis/tiptap/pull/3786
- Docs Update for Installation instructions for PHP Livewire by @peterfox in https://github.com/ueberdosis/tiptap/pull/3618
- add optionalSlashSlash to protocol options by @taras-turchenko-moc in https://github.com/ueberdosis/tiptap/pull/3675
- fix(core): allow insertContentAt and insertContent text node arrays by @bdbch in https://github.com/ueberdosis/tiptap/pull/3790
- chore: allow new ReactComponentContent components to be created by @bdbch in https://github.com/ueberdosis/tiptap/pull/3782
- fix(react): reset initialized when editorcontent is unmounting by @bdbch in https://github.com/ueberdosis/tiptap/pull/3781
- docs: add extension cli note to contributing docs by @bdbch in https://github.com/ueberdosis/tiptap/pull/3793
- fix: update typings for node view decorations by @bdbch in https://github.com/ueberdosis/tiptap/pull/3783
- build(deps): bump actions/cache from 3.2.5 to 3.2.6 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3795
- Fix destroyed view causing errors on dispatchTransaction by @bdbch in https://github.com/ueberdosis/tiptap/pull/3799
- Only allow left mouse button to open links by @thecodrr in https://github.com/ueberdosis/tiptap/pull/3777
- Optimize empty document detection in `documentClear` plugin by @thecodrr in https://github.com/ueberdosis/tiptap/pull/3778
- fix: use prose-base class for sm screens by @cstrnt in https://github.com/ueberdosis/tiptap/pull/3810
- Adds attributes to toggleList by @katerlouis in https://github.com/ueberdosis/tiptap/pull/3776
- fix(tests): add assertion for each valid/invalid link by @bdbch in https://github.com/ueberdosis/tiptap/pull/3815
- feat(react): allow html attrs in react renderer by @bdbch in https://github.com/ueberdosis/tiptap/pull/3812
- fix(react): allow updating event handlers on editor by @bdbch in https://github.com/ueberdosis/tiptap/pull/3811
- Improve Cypress Test runner performance with parallelization by @bdbch in https://github.com/ueberdosis/tiptap/pull/3817
- build(deps): bump cypress-io/github-action from 5.0.9 to 5.2.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3835
- fix: Ordered list start support broke in #3541 by @gethari in https://github.com/ueberdosis/tiptap/pull/3833
- Refactor typings (extension-youtube) by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3842
- build(deps): bump actions/checkout from 3.3.0 to 3.4.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3864
- build(deps): bump cypress-io/github-action from 5.2.0 to 5.5.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3863
- build(deps-dev): bump webpack from 5.73.0 to 5.76.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3855
- Docs: consistent naming of Tiptap by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3882
- [PROPOSAL] dynamic default attributes by @mylesj in https://github.com/ueberdosis/tiptap/pull/3379
- style(core): fix linting issues by @bdbch in https://github.com/ueberdosis/tiptap/pull/3884
- Handle NodeViews in BubbleMenu positioning by @bdbch in https://github.com/ueberdosis/tiptap/pull/3881
- chore: add Dev demo folder by @bdbch in https://github.com/ueberdosis/tiptap/pull/3887
- CI: Remove slack notifications by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3885
- Docs: Update nodes and extensions lists by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3886
- Docs: Remove pro extension callout from collab docs by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3883
- Fixing reoccurring issue #3331 and improving related PR #3533 by @KentoMoriwaki in https://github.com/ueberdosis/tiptap/pull/3862
- Release Candidate Preparation by @bdbch in https://github.com/ueberdosis/tiptap/pull/3890
- chore: add new release and prerelease actions by @bdbch in https://github.com/ueberdosis/tiptap/pull/3836
- Updates @hocuspocus/provider, moves demo to TiptapCollab by @janthurau in https://github.com/ueberdosis/tiptap/pull/3895
- Merge pull request #3895 from ueberdosis/feature/ttCollabProvider by @janthurau in https://github.com/ueberdosis/tiptap/pull/3897
- Collaboration: Fix history after late-registering plugins by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3901
- ci: remove slack notifications by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3898
- build(deps): bump actions/checkout from 3.4.0 to 3.5.0 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3889
- build(deps): bump cypress-io/github-action from 5.5.0 to 5.5.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3888
- build(deps): bump actions/cache from 3.2.6 to 3.3.1 by @dependabot in https://github.com/ueberdosis/tiptap/pull/3846
- docs: prepare for stable release by @svenadlung in https://github.com/ueberdosis/tiptap/pull/3892
- New Issue & Discussion Templates by @bdbch in https://github.com/ueberdosis/tiptap/pull/3907
- feat(core): add editor to this context in schema functions by @bdbch in https://github.com/ueberdosis/tiptap/pull/3909
