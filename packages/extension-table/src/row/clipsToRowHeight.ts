import type { Schema } from '@tiptap/core/pm/model'

const cache = new WeakMap<Schema, boolean>()

/**
 * Whether the schema's table cells clip their content to the row height: whether a cell or
 * header type has the `clipToRowHeight` option on. The option is on the cell types, but the
 * row decides what they clip to.
 *
 * It reads the schema, not the editor, so it also works in `generateHTML()`, where there is
 * no editor. `TableRow` copies the option into the node specs for that.
 *
 * @param schema - The schema the table is in.
 */
export function clipsToRowHeight(schema: Schema): boolean {
  let clips = cache.get(schema)

  if (clips === undefined) {
    clips = Object.values(schema.nodes).some(type => {
      const role = type.spec.tableRole

      return (role === 'cell' || role === 'header_cell') && type.spec.clipToRowHeight === true
    })
    cache.set(schema, clips)
  }

  return clips
}
