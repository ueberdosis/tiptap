import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Transaction } from '@tiptap/core/pm/state'
import { Plugin, PluginKey } from '@tiptap/core/pm/state'
import { AttrStep } from '@tiptap/core/pm/transform'
import { TableMap } from '@tiptap/core/pm/tables'
import { Decoration, DecorationSet } from '@tiptap/core/pm/view'

/**
 * The attribute that lists the sides of a cell on the edge of its table, such as
 * `top start`, from `top`, `bottom`, `start` and `end`. A cell inside the table has none.
 * It is a decoration, so it is in the editor and not in `getHTML()`.
 */
export const CELL_EDGE_ATTRIBUTE = 'data-tt-cell-edge'

const cellEdgesPluginKey = new PluginKey<DecorationSet>('tableCellEdges')

const SIDES = ['top', 'bottom', 'start', 'end']

// A table that did not change is the same node, so its edges are not computed again.
const edgesOfTable = new WeakMap<PMNode, Array<{ offset: number; size: number; edges: string }>>()

function findEdges(table: PMNode) {
  const cached = edgesOfTable.get(table)

  if (cached) {
    return cached
  }

  const map = TableMap.get(table)
  const sides = new Map<number, Set<string>>()
  const mark = (row: number, col: number, side: string) => {
    const offset = map.map[row * map.width + col]

    sides.set(offset, (sides.get(offset) ?? new Set()).add(side))
  }

  // One pass over the slots on the outside of the grid. A cell that covers several of them
  // gets each side once.
  for (let col = 0; col < map.width; col += 1) {
    mark(0, col, 'top')
    mark(map.height - 1, col, 'bottom')
  }

  for (let row = 0; row < map.height; row += 1) {
    mark(row, 0, 'start')
    mark(row, map.width - 1, 'end')
  }

  // One walk over the cells gives each edge cell its size, where `nodeAt()` would walk the
  // row up to the cell for each of them.
  const found: Array<{ offset: number; size: number; edges: string }> = []

  table.forEach((row, rowOffset) => {
    row.forEach((cell, cellOffset) => {
      const offset = rowOffset + 1 + cellOffset
      const marked = sides.get(offset)

      if (marked) {
        found.push({
          offset,
          size: cell.nodeSize,
          edges: SIDES.filter(side => marked.has(side)).join(' '),
        })
      }
    })
  })

  edgesOfTable.set(table, found)

  return found
}

// Adds the marks of a table at `pos` and of the tables nested in it.
function decorateTable(table: PMNode, pos: number, decorations: Decoration[]) {
  findEdges(table).forEach(({ offset, size, edges }) => {
    const from = pos + 1 + offset

    decorations.push(Decoration.node(from, from + size, { [CELL_EDGE_ATTRIBUTE]: edges }))
  })

  decorateTablesIn(table, pos + 1, decorations)
}

// Adds the marks of the tables in a node whose content starts at `start`.
function decorateTablesIn(node: PMNode, start: number, decorations: Decoration[]) {
  node.descendants((child, offset) => {
    if (child.type.spec.tableRole === 'table') {
      decorateTable(child, start + offset, decorations)

      return false
    }

    return !child.isTextblock
  })
}

// The ranges of the new document that the transaction changed. An attribute step has an
// empty step map, so the node it changed, for example a cell's span, is added by position.
function changedRanges(tr: Transaction): Array<{ from: number; to: number }> {
  const ranges: Array<{ from: number; to: number }> = []

  tr.mapping.maps.forEach((map, index) => {
    const after = tr.mapping.slice(index + 1)
    const step = tr.steps[index]

    map.forEach((_oldStart, _oldEnd, newStart, newEnd) => {
      ranges.push({ from: after.map(newStart, -1), to: after.map(newEnd, 1) })
    })

    // A later step of the same transaction can delete the node, for example `deleteTable()`
    // after `setCellAttribute()` in a chain, and then there is nothing to mark again.
    const attrPos = step instanceof AttrStep ? after.mapResult(step.pos, 1) : null

    if (attrPos && !attrPos.deleted) {
      ranges.push({ from: attrPos.pos, to: attrPos.pos + 1 })
    }
  })

  return ranges
}

// Maps the marks through the transaction and marks again only the outermost tables a
// change is in, so a change outside any table marks nothing again.
function updateEdges(tr: Transaction, decorations: DecorationSet): DecorationSet {
  const tables = new Map<number, PMNode>()

  changedRanges(tr).forEach(({ from, to }) => {
    tr.doc.nodesBetween(from, to, (node, pos) => {
      if (node.type.spec.tableRole !== 'table') {
        return !node.isTextblock
      }

      tables.set(pos, node)

      return false
    })
  })

  let mapped = decorations.map(tr.mapping, tr.doc)

  if (!tables.size) {
    return mapped
  }

  const added: Decoration[] = []

  tables.forEach((table, pos) => {
    mapped = mapped.remove(mapped.find(pos, pos + table.nodeSize))
    decorateTable(table, pos, added)
  })

  return mapped.add(tr.doc, added)
}

/**
 * Marks the sides of each cell on the edge of its table in `data-tt-cell-edge`, so a
 * stylesheet can give them the table's outer borders and the other sides its inside
 * borders (see `CELL_BORDER_VALUES`). Tables nested in cells get their own marks. After a
 * change, only the tables the change is in are marked again.
 */
export function cellEdges() {
  return new Plugin<DecorationSet>({
    key: cellEdgesPluginKey,
    state: {
      init: (_, state) => {
        const decorations: Decoration[] = []

        decorateTablesIn(state.doc, 0, decorations)

        return DecorationSet.create(state.doc, decorations)
      },
      apply: (tr, decorations) => (tr.docChanged ? updateEdges(tr, decorations) : decorations),
    },
    props: {
      decorations: state => cellEdgesPluginKey.getState(state),
    },
  })
}
