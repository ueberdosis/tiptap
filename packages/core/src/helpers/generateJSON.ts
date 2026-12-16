import { DOMParser } from '@tiptap/pm/model'

import type { Extensions } from '../types.js'
import { elementFromString } from '../utilities/elementFromString.js'
import { getSchema } from './getSchema.js'
import type { ResolveExtensionsOptions } from './resolveExtensions.js'

/**
 * Generate JSONContent from HTML
 * @param html The HTML to generate JSONContent from
 * @param extensions The extensions to use for the schema
 * @param options Extension resolution options
 * @returns The generated JSONContent
 * @example
 * const json = generateJSON('Hello', [DocumentExtension.extend({ content: 'inline*' })], {
 *   includeParagraph: false,
 * })
 */
export function generateJSON(
  html: string,
  extensions: Extensions,
  options?: ResolveExtensionsOptions,
): Record<string, any> {
  const schema = getSchema(extensions, undefined, options)
  const dom = elementFromString(html)

  return DOMParser.fromSchema(schema).parse(dom).toJSON()
}
