import type { Node as PMNode } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { TableMap } from '@tiptap/pm/tables'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

/**
 * The attribute that lists the sides of a cell on the edge of its table, such as
 * `top start`, from `top`, `bottom`, `start` and `end`. A cell inside the table has none.
 * It is a decoration, so it is in the editor and not in `getHTML()`.
 */
export const CELL_EDGE_ATTRIBUTE = 'data-tt-cell-edge'

const cellEdgesPluginKey = new PluginKey<DecorationSet>('tableCellEdges')

// A table that did not change is the same node, so its edges are not computed again.
const edgesOfTable = new WeakMap<PMNode, Array<{ offset: number; edges: string }>>()

function findEdges(table: PMNode) {
  const cached = edgesOfTable.get(table)

  if (cached) {
    return cached
  }

  const map = TableMap.get(table)
  const found: Array<{ offset: number; edges: string }> = []

  // `cellsInRect` lists a cell that spans rows or columns once, so `findCell` gives its
  // whole extent.
  map.cellsInRect({ left: 0, top: 0, right: map.width, bottom: map.height }).forEach(offset => {
    const rect = map.findCell(offset)
    const edges = [
      rect.top === 0 && 'top',
      rect.bottom === map.height && 'bottom',
      rect.left === 0 && 'start',
      rect.right === map.width && 'end',
    ].filter(Boolean)

    if (edges.length) {
      found.push({ offset, edges: edges.join(' ') })
    }
  })

  edgesOfTable.set(table, found)

  return found
}

function decorateEdges(doc: PMNode) {
  const decorations: Decoration[] = []

  doc.descendants((node, pos) => {
    if (node.type.spec.tableRole !== 'table') {
      return !node.isTextblock
    }

    findEdges(node).forEach(({ offset, edges }) => {
      const cell = node.nodeAt(offset)

      if (cell) {
        const from = pos + 1 + offset

        decorations.push(
          Decoration.node(from, from + cell.nodeSize, { [CELL_EDGE_ATTRIBUTE]: edges }),
        )
      }
    })

    // Go on into the cells, for tables nested in them.
    return true
  })

  return DecorationSet.create(doc, decorations)
}

/**
 * Marks the sides of each cell on the edge of its table in `data-tt-cell-edge`, so a
 * stylesheet can give them the table's outer borders and the other sides its inside
 * borders (see `CELL_BORDER_VALUES`). Tables nested in cells get their own marks.
 */
export function cellEdges() {
  return new Plugin<DecorationSet>({
    key: cellEdgesPluginKey,
    state: {
      init: (_, state) => decorateEdges(state.doc),
      apply: (tr, decorations) => (tr.docChanged ? decorateEdges(tr.doc) : decorations),
    },
    props: {
      decorations: state => cellEdgesPluginKey.getState(state),
    },
  })
}
