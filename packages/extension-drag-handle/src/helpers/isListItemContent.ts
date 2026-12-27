import type { Node as PMNode } from '@tiptap/pm/model'

const listItemTypes = ['listItem', 'taskItem']

export function isListItemContent(parent: PMNode | null, isFirst: boolean): boolean {
  return isFirst && !!parent && listItemTypes.includes(parent.type.name)
}
