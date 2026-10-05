import type { Attributes, ExtensionAttribute } from '@tiptap/core'

import type { SchemaAttribute } from '../types/SchemaDefinition.js'

export function createSchemaAttributes(
  name: string,
  attributes: Record<string, SchemaAttribute> = {},
  localAttributes: ExtensionAttribute[],
): Attributes {
  const local = Object.fromEntries(
    localAttributes
      .filter(attribute => attribute.type === name)
      .map(attribute => [attribute.name, attribute.attribute]),
  )

  return Object.fromEntries(
    Object.entries(attributes).map(([attributeName, spec]) => {
      const behavior = local[attributeName]
      const hasDefault = Object.hasOwn(spec, 'default')
      return [
        attributeName,
        {
          parseHTML: behavior?.parseHTML,
          renderHTML: behavior?.renderHTML,
          rendered: behavior?.rendered ?? true,
          keepOnSplit: behavior?.keepOnSplit ?? true,
          isRequired: !hasDefault,
          ...(hasDefault ? { default: spec.default } : {}),
          validate: spec.validate,
        },
      ]
    }),
  )
}
