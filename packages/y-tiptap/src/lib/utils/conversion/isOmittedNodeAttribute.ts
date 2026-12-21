import type { NodeType } from 'prosemirror-model'

// A missing key reads back as the default, so only a null default makes null safe to omit
export const isOmittedNodeAttribute = (type: NodeType, name: string, value: unknown) =>
  value === null && type.spec.attrs?.[name]?.default === null
