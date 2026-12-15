---
description: The options and attributes of the TableHeader node.
---

# TableHeader

TableHeader is the node for a header cell. It holds the content of the cell and renders as `<th>`.

## Import

[`TableKit`](./table-kit.md) adds `TableHeader` together with the other table nodes. To register it on its own, import it from its entry point:

```ts
import { TableHeader } from '@tiptap/extension-table/header'
```

A header cell holds one or more blocks.

## Attributes

`TableHeader` has the same attributes as [TableCell](./table-cell.md#attributes). Set one with `updateAttributes('tableHeader', { ... })`, or with a command from the cell pages.

## Options

Pass options under `tableHeader` in `TableKit.configure()`, or to `TableHeader.configure()`.

| Option            | Type                  | Default | Description                                                                                                                                                                                                                 |
| ----------------- | --------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HTMLAttributes`  | `Record<string, any>` | `{}`    | Attributes for the `<th>` element, in the editor and in `getHTML()`                                                                                                                                                         |
| `clipToRowHeight` | `boolean`             | `false` | Wraps the content of the header cell, so a row with an exact height cuts off what does not fit. A header cell that spans rows is not cut off. See [Content taller than its row](../size/clipped-content.md#cut-off-content) |
