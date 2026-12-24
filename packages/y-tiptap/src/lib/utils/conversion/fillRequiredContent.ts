import * as PModel from 'prosemirror-model'

// prosemirror-tables drops a table with no cell from the view
const withRequiredCell = (node: PModel.Node) =>
  node.type.spec.tableRole === 'row' && node.childCount === 0
    ? node.type.create(null, node.type.contentMatch.defaultType?.createAndFill())
    : node

/** Adds the children a merge or undo left out, in front of the others, for the view only. */
export const fillRequiredContent = (type: PModel.NodeType | undefined, children: PModel.Node[]) => {
  const content = PModel.Fragment.from(children)
  if (!type || type.validContent(content)) return children
  const fill = type.contentMatch.fillBefore(content, true)
  return fill === null ? children : fill.content.map(withRequiredCell).concat(children)
}
