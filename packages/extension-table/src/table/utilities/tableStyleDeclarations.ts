import type { Node as PMNode } from '@tiptap/core/pm/model'

import { tableCustomProperties } from './tableCustomProperties.js'

/**
 * The inline style the editor shows on a table: the extension-configured style, then the
 * node's own style, which may come from HTML parsing, then the cell padding and borders.
 *
 * The first two keep the CSS cascade, so an `!important` declaration wins over a later one.
 * `getHTML()` merges them by property instead, where the later one wins. The padding and
 * borders replace any declaration of the same property, as in `getHTML()`.
 *
 * @param node - The table node.
 * @param configuredStyle - The style from the extension's `HTMLAttributes`.
 * @returns A detached declaration block to copy onto the table.
 */
export function tableStyleDeclarations(
  node: PMNode,
  configuredStyle: unknown,
): CSSStyleDeclaration {
  const declarations = document.createElement('div').style
  const customProperties = document.createElement('div').style

  declarations.cssText = [configuredStyle, node.attrs.style].filter(Boolean).map(String).join('; ')
  customProperties.cssText = tableCustomProperties(node)

  Array.from(customProperties).forEach(name =>
    declarations.setProperty(name, customProperties.getPropertyValue(name)),
  )

  return declarations
}
