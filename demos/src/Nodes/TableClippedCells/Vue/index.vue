<template>
  <div v-if="editor" class="container">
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
          tableCell: { clipToRowHeight: true },
          tableHeader: { clipToRowHeight: true },
        }),
      ],
      content: `
        <p>Rows with an exact height cut off the text that does not fit, and the cell gets a purple line and a "more" label. Type into a cell or delete text, and the mark comes and goes.</p>
        <table>
          <tbody>
            <tr>
              <th>Session</th>
              <th>Notes</th>
            </tr>
            <tr data-tt-height-rule="exact" style="height: 40px">
              <td>Workshop</td>
              <td>Exact 40 px: this text is cut off. Bring a laptop. Every table has a power strip, and the slides are sent by email after the session.</td>
            </tr>
            <tr data-tt-height-rule="exact" style="height: 40px">
              <td>Lunch</td>
              <td>Exact 40 px: this text fits.</td>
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
      /* Half of each collapsed 1px border, which the row height includes */
      --tt-table-cell-border-block-width: 1px;
      /* The padding the extension subtracts, so an exact row clips inside it */
      --tt-table-default-cell-padding-top: 6px;
      --tt-table-default-cell-padding-bottom: 6px;

      background-color: var(--white);
      border: 1px solid var(--gray-3);
      box-sizing: border-box;
      min-width: 1em;
      padding: 6px 8px;
      /* The chain the extension clips with, so padding set with a command shows too */
      padding-top: var(
        --tt-table-cell-padding-top,
        var(--tt-table-style-cell-padding-top, var(--tt-table-default-cell-padding-top, 0px))
      );
      padding-bottom: var(
        --tt-table-cell-padding-bottom,
        var(--tt-table-style-cell-padding-bottom, var(--tt-table-default-cell-padding-bottom, 0px))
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

    /* A cell whose text is cut off fades out at the bottom and gets a purple line.
       The label sits on the content wrapper, because .selectedCell uses the cell's ::after */
    [data-tt-clipped] {
      box-shadow: inset 0 -2px 0 var(--purple);

      &::before {
        background: linear-gradient(to bottom, transparent, var(--white));
        bottom: 0;
        content: '';
        height: 1.5rem;
        left: 0;
        pointer-events: none;
        position: absolute;
        right: 0;
        z-index: 1;
      }

      > [data-tt-cell-content]::after {
        background: var(--purple);
        border-radius: 0.25rem;
        bottom: 0.25rem;
        color: var(--white);
        content: 'more';
        font-size: 0.625rem;
        line-height: 1;
        padding: 0.125rem 0.25rem;
        pointer-events: none;
        position: absolute;
        right: 0.25rem;
        /* Above the selection overlay */
        z-index: 3;
      }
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
  }

  .tableWrapper {
    margin: 1.5rem 0;
    overflow-x: auto;
  }
}
</style>
