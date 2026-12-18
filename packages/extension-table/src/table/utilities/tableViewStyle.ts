import type { Node as PMNode } from '@tiptap/core/pm/model'

import { splitStyleDeclarations } from '../../utils/splitStyleDeclarations.js'
import { joinStyles } from './joinStyles.js'
import { tableCustomProperties } from './tableCustomProperties.js'

const propertyName = (declaration: string) => declaration.split(':')[0].trim()

/**
 * The style a table view gets: the configured style, then the rendered node style, joined so
 * the browser keeps their cascade, then the cell padding and borders. Earlier declarations of
 * those custom properties are dropped, so the table's padding and borders win, also over an
 * `!important` one, for a custom view that applies the style as it is.
 *
 * @param node - The table node.
 * @param styles - The configured style, then the rendered node style.
 * @returns The style, or `undefined` when there is none.
 */
export function tableViewStyle(node: PMNode, ...styles: unknown[]): string | undefined {
  const customProperties = tableCustomProperties(node)
  const managed = new Set(customProperties.split(';').map(propertyName).filter(Boolean))
  const withoutManaged = (style: unknown) =>
    style
      ? splitStyleDeclarations(String(style))
          .filter(declaration => !managed.has(propertyName(declaration)))
          .join(';')
      : style

  return joinStyles(...styles.map(withoutManaged), customProperties)
}
