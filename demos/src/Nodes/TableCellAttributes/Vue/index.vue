<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button
          @click="editor.chain().focus().setCellAttribute('align', 'left').run()"
          :disabled="!editor.can().setCellAttribute('align', 'left')"
        >
          Align left
        </button>
        <button
          @click="editor.chain().focus().setCellAttribute('align', 'center').run()"
          :disabled="!editor.can().setCellAttribute('align', 'center')"
        >
          Align center
        </button>
        <button
          @click="editor.chain().focus().setCellAttribute('align', 'right').run()"
          :disabled="!editor.can().setCellAttribute('align', 'right')"
        >
          Align right
        </button>
        <button
          @click="editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()"
          :disabled="!editor.can().setCellAttribute('backgroundColor', '#fef3c7')"
        >
          Yellow background
        </button>
        <button
          @click="editor.chain().focus().setCellAttribute('backgroundColor', null).run()"
          :disabled="!editor.can().setCellAttribute('backgroundColor', null)"
        >
          Remove background
        </button>
        <button @click="editor.chain().focus().updateAttributes('table', { noBorder: true }).run()">
          Hide borders
        </button>
        <button
          @click="editor.chain().focus().updateAttributes('table', { noBorder: false }).run()"
        >
          Show borders
        </button>
      </div>
    </div>
    <editor-content :editor="editor" />
  </div>
</template>

<script>
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { Editor, EditorContent } from '@tiptap/vue'

const CustomTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      noBorder: {
        default: false,
        parseHTML: element => element.hasAttribute('data-no-border'),
        renderHTML: attributes => (attributes.noBorder ? { 'data-no-border': 'true' } : {}),
      },
    }
  },
})

const backgroundColor = {
  default: null,
  parseHTML: element => element.getAttribute('data-background-color'),
  renderHTML: attributes => {
    if (!attributes.backgroundColor) {
      return {}
    }

    return {
      'data-background-color': attributes.backgroundColor,
      style: `background-color: ${attributes.backgroundColor}`,
    }
  },
}

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor,
    }
  },
})

const CustomTableHeader = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor,
    }
  },
})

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
          table: false,
          tableCell: false,
          tableHeader: false,
        }),
        CustomTable,
        CustomTableCell,
        CustomTableHeader,
      ],
      content: `
        <table>
          <tbody>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
            <tr>
              <td>Notebook</td>
              <td>2</td>
              <td>€4.50</td>
            </tr>
            <tr>
              <td>Pens, pack of 10</td>
              <td>1</td>
              <td>€3.20</td>
            </tr>
            <tr>
              <td>Sticky notes</td>
              <td>5</td>
              <td>€1.80</td>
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

    &[data-no-border] {
      td,
      th {
        border: none;
      }
    }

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
