import * as PModel from 'prosemirror-model'

// prosemirror-tables drops a table with no cell from the view
const withRequiredCell = (node: PModel.Node) =>
  node.type.spec.tableRole === 'row' && node.childCount === 0
    ? node.type.create(null, node.type.contentMatch.defaultType?.createAndFill())
    : node

/** The one child that makes an emptied node valid again, drawn in the view only. */
export const fillRequiredContent = (type: PModel.NodeType | undefined): PModel.Node[] => {
  if (!type || type.validContent(PModel.Fragment.empty)) return []
  const fill = type.contentMatch.fillBefore(PModel.Fragment.empty, true)
  // A node that needs two or more children stays invalid, so the error is reported
  return fill?.childCount === 1 ? [withRequiredCell(fill.child(0))] : []
}
