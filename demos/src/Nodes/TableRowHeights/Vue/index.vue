<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button @click="setHeight(auto)" :disabled="!canSetHeight">Auto</button>
        <button @click="setHeight(atLeast60)" :disabled="!canSetHeight">At least 60</button>
        <button @click="setHeight(exact40)" :disabled="!canSetHeight">Exact 40</button>
      </div>
    </div>
    <editor-content :editor="editor" />
    <div class="output-group">{{ rowHeight }}</div>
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
      auto: { rule: 'auto' },
      atLeast60: { rule: 'atLeast', value: 60 },
      exact40: { rule: 'exact', value: 40 },
    }
  },

  computed: {
    canSetHeight() {
      return this.editor.can().updateAttributes('tableRow', { rowHeight: this.auto })
    },

    rowHeight() {
      const { $from } = this.editor.state.selection

      for (let depth = $from.depth; depth > 0; depth -= 1) {
        const node = $from.node(depth)

        if (node.type.name === 'tableRow') {
          return `rowHeight: ${JSON.stringify(node.attrs.rowHeight)}`
        }
      }

      return 'Put the cursor in a row'
    },
  },

  methods: {
    setHeight(rowHeight) {
      this.editor.chain().focus().updateAttributes('tableRow', { rowHeight }).run()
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
          table: { rowResizable: true },
          tableCell: { clipToRowHeight: true },
          tableHeader: { clipToRowHeight: true },
        }),
      ],
      content: `
        <p>Click a row and give it a height with the buttons. Drag the bottom border of a row to resize it, and double-click the border to remove the height.</p>
        <table>
          <tbody>
            <tr>
              <th>Time</th>
              <th>Session</th>
              <th>Notes</th>
            </tr>
            <tr style="height: 60px">
              <td>9:00</td>
              <td>Welcome</td>
              <td>At least 60 px: the row grows when the text needs more room.</td>
            </tr>
            <tr data-tt-height-rule="exact" style="height: 40px">
              <td>10:00</td>
              <td>Workshop</td>
              <td>Exact 40 px: this text is cut off. Bring a laptop. Every table has a power strip, and the slides are sent by email after the session.</td>
            </tr>
            <tr data-tt-height-rule="auto" style="height: auto">
              <td>12:00</td>
              <td>Lunch</td>
              <td>Auto: the row is as tall as its text. In the garden if the weather is good, otherwise in the hall next to the reception.</td>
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
    /* The cell padding, per side. A table's or a cell's own padding overrides it,
       and an exact row clips its content inside the top and bottom padding */
    --tt-table-cell-padding-top: initial;
    --tt-table-cell-padding-right: initial;
    --tt-table-cell-padding-bottom: initial;
    --tt-table-cell-padding-left: initial;
    --tt-table-style-cell-padding-top: initial;
    --tt-table-style-cell-padding-right: initial;
    --tt-table-style-cell-padding-bottom: initial;
    --tt-table-style-cell-padding-left: initial;
    --tt-table-default-cell-padding-top: 6px;
    --tt-table-default-cell-padding-right: 8px;
    --tt-table-default-cell-padding-bottom: 6px;
    --tt-table-default-cell-padding-left: 8px;

    border-collapse: collapse;
    margin: 0;
    overflow: hidden;
    table-layout: fixed;
    width: 100%;

    td,
    th {
      /* Half of each collapsed 1px border, which the row height includes */
      --tt-table-cell-border-block-width: 1px;

      border: 1px solid var(--gray-3);
      box-sizing: border-box;
      min-width: 1em;
      padding-top: var(
        --tt-table-cell-padding-top,
        var(--tt-table-style-cell-padding-top, var(--tt-table-default-cell-padding-top, 0px))
      );
      padding-right: var(
        --tt-table-cell-padding-right,
        var(--tt-table-style-cell-padding-right, var(--tt-table-default-cell-padding-right, 0px))
      );
      padding-bottom: var(
        --tt-table-cell-padding-bottom,
        var(--tt-table-style-cell-padding-bottom, var(--tt-table-default-cell-padding-bottom, 0px))
      );
      padding-left: var(
        --tt-table-cell-padding-left,
        var(--tt-table-style-cell-padding-left, var(--tt-table-default-cell-padding-left, 0px))
      );
      position: relative;
      vertical-align: top;

      /* With clipToRowHeight, the content sits in a div[data-tt-cell-content] */
      > [data-tt-cell-content] > * {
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

    .row-resize-handle {
      background-color: var(--purple);
      bottom: -2px;
      height: 4px;
      left: 0;
      pointer-events: none;
      position: absolute;
      right: 0;
    }
  }

  .tableWrapper {
    margin: 1.5rem 0;
    overflow-x: auto;
  }

  &.row-resize-cursor {
    cursor: ns-resize;
    cursor: row-resize;
  }
}
</style>
