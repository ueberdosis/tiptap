import * as Y from 'yjs'

/** The position at the end of `type`, which is either a root type or a nested one. */
export const createTypePosition = (type: any) =>
  type._item === null
    ? new Y.RelativePosition(null, Y.findRootTypeKey(type), null)
    : new Y.RelativePosition(type._item.id, null, null)
