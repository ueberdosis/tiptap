<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button
          @click="editor.chain().focus().setTableBorders(outerFrame).run()"
          :disabled="!editor.can().setTableBorders(outerFrame)"
        >
          Outer frame
        </button>
        <button
          @click="editor.chain().focus().setTableBorders(insideLines).run()"
          :disabled="!editor.can().setTableBorders(insideLines)"
        >
          Inside lines only
        </button>
        <button
          @click="editor.chain().focus().setTableBorders(noBorders).run()"
          :disabled="!editor.can().setTableBorders(noBorders)"
        >
          No borders
        </button>
        <button
          @click="editor.chain().focus().setTableBorders(null).run()"
          :disabled="!editor.can().setTableBorders(null)"
        >
          Default table borders
        </button>
        <button
          @click="editor.chain().focus().setCellBorders(thickBottom).run()"
          :disabled="!editor.can().setCellBorders(thickBottom)"
        >
          Thick bottom border
        </button>
        <button
          @click="editor.chain().focus().setCellBorders(null).run()"
          :disabled="!editor.can().setCellBorders(null)"
        >
          Default cell borders
        </button>
      </div>
    </div>
    <editor-content :editor="editor" />
    <div class="output-group">{{ cellBorders }}</div>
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
      outerFrame: {
        top: '2px solid #000',
        bottom: '2px solid #000',
        start: '2px solid #000',
        end: '2px solid #000',
        insideH: 'none',
        insideV: 'none',
      },
      insideLines: {
        top: 'none',
        bottom: 'none',
        start: 'none',
        end: 'none',
        insideH: '1px solid #9ca3af',
        insideV: '1px solid #9ca3af',
      },
      noBorders: {
        top: 'none',
        bottom: 'none',
        start: 'none',
        end: 'none',
        insideH: 'none',
        insideV: 'none',
      },
      thickBottom: { bottom: '2px solid #e11d48' },
    }
  },

  computed: {
    cellBorders() {
      const { $from } = this.editor.state.selection

      for (let depth = $from.depth; depth > 0; depth -= 1) {
        const node = $from.node(depth)

        if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
          return `cell borders: ${JSON.stringify(node.attrs.borders)}`
        }
      }

      return 'Put the cursor in a cell'
    },
  },

  mounted() {
    this.editor = new Editor({
      extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
      content: `
        <p>Click a cell, then change the borders of the whole table or give that cell a thick bottom border. A cell's own borders stay when the table's change.</p>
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

    /* The default cell padding. A table's or a cell's own padding overrides it */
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
    --tt-table-border-top: initial;
    --tt-table-border-bottom: initial;
    --tt-table-border-start: initial;
    --tt-table-border-end: initial;
    --tt-table-border-inside-h: initial;
    --tt-table-border-inside-v: initial;
    --tt-table-cell-border-top: initial;
    --tt-table-cell-border-bottom: initial;
    --tt-table-cell-border-start: initial;
    --tt-table-cell-border-end: initial;
    --tt-table-style-cell-border-top: initial;
    --tt-table-style-cell-border-bottom: initial;
    --tt-table-style-cell-border-start: initial;
    --tt-table-style-cell-border-end: initial;
    --tt-table-default-cell-border-top: 1px solid var(--gray-3);
    --tt-table-default-cell-border-bottom: 1px solid var(--gray-3);
    --tt-table-default-cell-border-start: 1px solid var(--gray-3);
    --tt-table-default-cell-border-end: 1px solid var(--gray-3);

    td,
    th {
      border-top: var(
        --tt-table-cell-border-top,
        var(
          --tt-table-border-inside-h,
          var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))
        )
      );
      border-bottom: var(
        --tt-table-cell-border-bottom,
        var(
          --tt-table-border-inside-h,
          var(--tt-table-style-cell-border-bottom, var(--tt-table-default-cell-border-bottom, none))
        )
      );
      border-inline-start: var(
        --tt-table-cell-border-start,
        var(
          --tt-table-border-inside-v,
          var(--tt-table-style-cell-border-start, var(--tt-table-default-cell-border-start, none))
        )
      );
      border-inline-end: var(
        --tt-table-cell-border-end,
        var(
          --tt-table-border-inside-v,
          var(--tt-table-style-cell-border-end, var(--tt-table-default-cell-border-end, none))
        )
      );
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

      &[data-tt-cell-edge~='top'] {
        border-top: var(
          --tt-table-cell-border-top,
          var(
            --tt-table-border-top,
            var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))
          )
        );
      }

      &[data-tt-cell-edge~='bottom'] {
        border-bottom: var(
          --tt-table-cell-border-bottom,
          var(
            --tt-table-border-bottom,
            var(
              --tt-table-style-cell-border-bottom,
              var(--tt-table-default-cell-border-bottom, none)
            )
          )
        );
      }

      &[data-tt-cell-edge~='start'] {
        border-inline-start: var(
          --tt-table-cell-border-start,
          var(
            --tt-table-border-start,
            var(--tt-table-style-cell-border-start, var(--tt-table-default-cell-border-start, none))
          )
        );
      }

      &[data-tt-cell-edge~='end'] {
        border-inline-end: var(
          --tt-table-cell-border-end,
          var(
            --tt-table-border-end,
            var(--tt-table-style-cell-border-end, var(--tt-table-default-cell-border-end, none))
          )
        );
      }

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
