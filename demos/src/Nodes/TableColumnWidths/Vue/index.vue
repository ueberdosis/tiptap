<template>
  <div v-if="editor" class="container">
    <editor-content :editor="editor" />
    <div class="output-group">{{ colwidth }}</div>
  </div>
</template>

<script>
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { Editor, EditorContent } from '@tiptap/vue-3'

export default {
  components: {
    EditorContent,
  },

  data() {
    return {
      editor: null,
    }
  },

  computed: {
    colwidth() {
      const { $from } = this.editor.state.selection

      for (let depth = $from.depth; depth > 0; depth -= 1) {
        const node = $from.node(depth)

        if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
          return `colwidth: ${JSON.stringify(node.attrs.colwidth)}`
        }
      }

      return 'Put the cursor in a cell'
    },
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
        <p>Drag a column border to change one width.</p>
        <table>
          <tbody>
            <tr>
              <th colwidth="180">Room</th>
              <th colwidth="100">Seats</th>
              <th>Equipment</th>
            </tr>
            <tr>
              <td colwidth="180">Harbor</td>
              <td colwidth="100">12</td>
              <td>Screen, whiteboard, video call kit</td>
            </tr>
            <tr>
              <td colwidth="180">Garden</td>
              <td colwidth="100">6</td>
              <td>Whiteboard</td>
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
