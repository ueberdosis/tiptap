---
description: The options and the attribute of TableRow, and the shape of a row height.
---

# TableRow

`TableRow` is the node for one row of a table, with the name `tableRow` in JSON and commands. It holds ordinary cells and header cells.

## Import

`TableKit` already contains `TableRow`. Import it to [extend it](./table-kit.md#replace-a-node), or to add the nodes without the kit:

```ts
import { TableRow } from '@tiptap/extension-table'
```

## Options

Set the options through `TableKit`:

```ts
TableKit.configure({
  tableRow: { wordClipboard: true },
})
```

| Option           | Type                  | Default | Description                                                                                            |
| ---------------- | --------------------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `HTMLAttributes` | `Record<string, any>` | `{}`    | HTML attributes for each `<tr>`, such as `{ class: 'my-row' }`                                         |
| `wordClipboard`  | `boolean`             | `false` | Keeps exact heights when the user [copies a table to Word](../size/heights.md#copy-exact-rows-to-word) |

## Attributes

| Attribute   | Type                | Default | Description                                                                                          | HTML                                                                                 |
| ----------- | ------------------- | ------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `rowHeight` | `RowHeight \| null` | `null`  | [Height of the row](../size/heights.md#set-or-remove-a-height). With `null`, your stylesheet decides | `data-tt-height-rule`, and `height` and `--tt-table-row-exact-height` in the `style` |

## Row height

A row height is an object with a rule and, for two of the rules, a number of pixels. Its type is exported:

```ts
type RowHeight = { rule: 'auto' } | { rule: 'atLeast' | 'exact'; value: number }
```

| Rule        | Example                           | Height of the row                                                                                                              |
| ----------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `'atLeast'` | `{ rule: 'atLeast', value: 100 }` | At least `value`, and more when the content needs it                                                                           |
| `'exact'`   | `{ rule: 'exact', value: 40 }`    | Exactly `value`, when [`clipToRowHeight`](../size/clipped-content.md#cut-off-content) is on. Otherwise the same as `'atLeast'` |
| `'auto'`    | `{ rule: 'auto' }`                | As tall as the content, also when your stylesheet sets a height for rows                                                       |

A plain number, such as `rowHeight: 40`, has no effect and shows no error.
