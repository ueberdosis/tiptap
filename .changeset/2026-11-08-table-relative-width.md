---
'@tiptap/extension-table': minor
---

Add a relative `width` to tables, in percent of their container. In such a table, each column's `colwidth` is its share of the sum, so the table follows the width of the page or editor. Pass it with `insertTable({ width: 100 })` or parse it from `style="width: 50%"` and `width="50%"`. Resizing a column moves width to its neighbour, and resizing the last column changes the table's width, up to the width of the container. Tables without a width render as before.

Two things change for existing content and integrations:

- HTML with a percent width, such as a table pasted from another site or a word processor with `width="100%"`, now becomes a relative table. Before, the width was dropped.
- The new attribute is called `width`. Only a positive number makes a table relative, so a `width` your own extension stores as a string, such as `'500px'`, keeps the table as it was. If your extension stores a pixel width as a number in an attribute called `width`, rename it, or the table renders at that many percent.
