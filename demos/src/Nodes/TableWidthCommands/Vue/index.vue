<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button
          @click="editor.chain().focus().distributeColumns().run()"
          :disabled="!editor.can().distributeColumns()"
        >
          Distribute columns
        </button>
        <button
          @click="editor.chain().focus().fitTableToContainer().run()"
          :disabled="!editor.can().fitTableToContainer()"
        >
          Fit table to container
        </button>
        <button
          @click="editor.chain().focus().fitTableToContents().run()"
          :disabled="!editor.can().fitTableToContents()"
        >
          Fit table to contents
        </button>
      </div>
    </div>
    <editor-content :editor="editor" />
  </div>
</template>

<script>
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { Editor, EditorContent } from '@tiptap/vue'

export default {
  components: {
    EditorContent,
  },

  data() {
    return {
      editor: null,
    }
  },

  mounted() {
    this.editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Gapcursor,
        TableKit.configure({
          table: { resizable: true },
        }),
      ],
      content: `
        <p>Click a cell, then try the buttons. Resize the window to see the table follow its container. Fitted to its contents, it keeps a fixed width if it has enough room. Drag a column border to change a width.</p>
        <table style="width: 80%">
          <tbody>
            <tr>
              <th colwidth="80">Room</th>
              <th colwidth="240">Seats</th>
              <th colwidth="80">Equipment</th>
            </tr>
            <tr>
              <td colwidth="80">Harbor</td>
              <td colwidth="240">12</td>
              <td colwidth="80">Screen, whiteboard, video call kit, standing desks and a coffee machine</td>
            </tr>
            <tr>
              <td colwidth="80">Garden</td>
              <td colwidth="240">6</td>
              <td colwidth="80">Whiteboard</td>
            </tr>
          </tbody>
        </table>
      `,
    })
  },

  beforeUnmount() {
    this.editor.destroy()
  },
}
</script>

<style lang="scss">
/* Basic editor styles */
.tiptap {
  :first-child {
    margin-top: 0;
  }

  /* Table-specific styling */
  table {
    border-collapse: collapse;
    margin: 0;
    overflow: hidden;
    table-layout: fixed;
    width: 100%;

    td,
    th {
      border: 1px solid var(--gray-3);
      box-sizing: border-box;
      min-width: 1em;
      padding: 6px 8px;
      position: relative;
      vertical-align: top;

      > * {
        margin-bottom: 0;
      }
    }

    th {
      background-color: var(--gray-1);
      font-weight: bold;
      text-align: left;
    }

    .selectedCell:after {
      background: var(--gray-2);
      content: '';
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
      pointer-events: none;
      position: absolute;
      z-index: 2;
    }

    .column-resize-handle {
      background-color: var(--purple);
      bottom: -2px;
      pointer-events: none;
      position: absolute;
      right: -2px;
      top: 0;
      width: 4px;
    }
  }

  .tableWrapper {
    margin: 1.5rem 0;
    overflow-x: auto;
  }

  &.resize-cursor {
    cursor: ew-resize;
    cursor: col-resize;
  }
}
</style>
