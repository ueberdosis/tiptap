---
description: Store your own attribute on table cells, remove the colors of pasted cells, and replace a built-in cell attribute.
---

# Custom cell attributes

Store data of your own on a table cell, such as a review status, or change how a built-in attribute works. For alignment and color, use the built-in [cell attributes](./attributes.md).

## Add an attribute

To add an attribute, write a small extension with `addGlobalAttributes()`, which adds attributes to nodes by their name. This one gives each cell a `status`:

```ts
import { Editor, Extension } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const CellStatus = Extension.create({
  name: 'cellStatus',

  addGlobalAttributes() {
    return [
      {
        types: ['tableCell', 'tableHeader'],
        attributes: {
          status: {
            default: null,
            parseHTML: element => element.getAttribute('data-status'),
            renderHTML: attributes =>
              attributes.status ? { 'data-status': attributes.status } : {},
          },
        },
      },
    ]
  },
})

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, TableKit, CellStatus],
  content: '<table><tr><td>Budget</td><td data-status="approved">$4,500</td></tr></table>',
})
```

List both `tableCell` and `tableHeader`. Otherwise a cell loses its status when the user turns it into a header cell.

To set the status of the cell with the cursor, or of all selected cells, use the same command as for built-in attributes:

```ts
editor.chain().focus().setCellAttribute('status', 'approved').run()
```

The status is saved in JSON, and in HTML as `data-status`. Your stylesheet can use it too:

```css
.tiptap [data-status='approved'] {
  background-color: #dcfce7;
}
```

## Remove pasted colors

To paste cells from other apps without their background color, remove it from the HTML in `transformPastedHTML`:

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, TableKit],
  editorProps: {
    transformPastedHTML(html) {
      // Content copied from a Tiptap editor has this attribute and keeps its colors.
      if (html.includes('data-pm-slice')) {
        return html
      }

      const pasted = new DOMParser().parseFromString(html, 'text/html')

      pasted.querySelectorAll<HTMLElement>('td, th').forEach(cell => {
        cell.style.removeProperty('background')
        cell.style.removeProperty('background-color')
      })

      // Excel keeps cell styles in a stylesheet, not on the cell.
      pasted.querySelectorAll('style').forEach(sheet => {
        sheet.textContent = sheet.textContent!.replace(/background(-color)?\s*:[^;}]*;?/g, '')
      })

      return pasted.documentElement.outerHTML
    },
  },
})
```

Colors in saved documents stay, because this only changes what the user pastes.

## Replace a built-in attribute

Your app may already add an attribute that `TableCell` has too, such as `backgroundColor`, with `addGlobalAttributes()`. Both definitions then apply: the cell renders the HTML of both. Where they differ in the default or in what they read from HTML, the built-in one wins.

To use only your own definition, move it from `addGlobalAttributes()` into the two cell nodes. This one stores the name of a color, which your stylesheet turns into a color:

```ts
import type { Attribute } from '@tiptap/core'
import { Editor } from '@tiptap/core'
import { TableCell, TableHeader, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const backgroundColor: Attribute = {
  default: null,
  parseHTML: element => element.getAttribute('data-color'),
  renderHTML: attributes =>
    attributes.backgroundColor ? { 'data-color': attributes.backgroundColor } : {},
}

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return { ...this.parent?.(), backgroundColor }
  },
})

const CustomTableHeader = TableHeader.extend({
  addAttributes() {
    return { ...this.parent?.(), backgroundColor }
  },
})

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [
    StarterKit,
    TableKit.configure({ tableCell: false, tableHeader: false }),
    CustomTableCell,
    CustomTableHeader,
  ],
  content: '<table><tr><td>Budget</td><td data-color="yellow">$4,500</td></tr></table>',
})
```

Keep `...this.parent?.()`, because it brings the other cell attributes, such as `colspan` and `align`.
