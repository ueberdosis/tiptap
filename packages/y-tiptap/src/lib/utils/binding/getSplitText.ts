import * as Y from 'yjs'

export const splitAttribute = 'tiptap:split'

// A list item can wrap the textblock. Leave mixed content alone.
export const getSplitText = (item: Y.Item) => {
  if (!(item.content instanceof Y.ContentType)) return
  let type = item.content.type
  while (type instanceof Y.XmlElement && type.length === 1) type = type.get(0)
  return type instanceof Y.XmlText && type.length ? type : undefined
}
