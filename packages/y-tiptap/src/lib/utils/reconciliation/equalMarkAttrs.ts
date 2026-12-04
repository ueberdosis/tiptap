import type { Mark } from 'prosemirror-model'
import { equalAttributeValue } from './equalAttributeValue.js'

export const equalMarkAttrs = (mark: Mark, storedAttrs: Record<string, unknown>): boolean =>
  Object.entries(mark.attrs).every(([name, value]) => {
    // Older documents may omit attributes added with a schema default.
    const storedValue =
      storedAttrs[name] === undefined ? mark.type.spec.attrs?.[name]?.default : storedAttrs[name]
    return equalAttributeValue(value, storedValue)
  })
