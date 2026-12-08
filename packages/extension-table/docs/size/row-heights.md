# Row heights

A row is as tall as its content until you give it a height. The height is at least a number of pixels or exactly that many.

- Row heights: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowHeights)

## Set the height of a row

Set the row's `rowHeight` attribute with `updateAttributes()`. This makes the row with the cursor at least 60 pixels tall:

```ts
editor
  .chain()
  .focus()
  .updateAttributes('tableRow', { rowHeight: { rule: 'atLeast', value: 60 } })
  .run()
```

`editor` is the editor of the [complete example](../install.md#complete-example). The attribute comes with TableKit, so there is nothing to turn on. It takes one of these values:

| Value                            | The row                                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{ rule: 'atLeast', value: 60 }` | Is at least 60 pixels tall, and taller when its content needs more                                                                                |
| `{ rule: 'exact', value: 40 }`   | Is 40 pixels tall. With [`clipToRowHeight`](./clipped-content.md), content that does not fit is cut off. Without it, the row grows like `atLeast` |
| `{ rule: 'auto' }`               | Is as tall as its content, even when your stylesheet gives rows a height                                                                          |
| `null`                           | Stores no height. This is the default                                                                                                             |

The editor does not check the value, so a height such as `{ rule: 'exact' }` without a `value` is stored but has no effect. Heights render rounded to hundredths of a pixel, as HTML is read, so a height below `0.005` has no effect either.

With cells selected in several rows, the command sets each of those rows. `null` removes the height, and `editor.getAttributes('tableRow').rowHeight` reads the height of the row with the cursor. A row you add with `addRowAfter()` or Tab starts without a height.

[HTML and Markdown](../guides/html-and-markdown.md#heights-in-html) shows how a height is stored. `@tiptap/extension-table` exports the TypeScript type `RowHeight`.
