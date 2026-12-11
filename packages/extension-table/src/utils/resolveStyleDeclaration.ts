import { findStyleDeclaration } from './findStyleDeclaration.js'

/**
 * Reads the value of one property from an inline `style` attribute the way a browser applies
 * it: a declaration marked `!important` beats one that is not, a later declaration beats an
 * earlier one, and a declaration whose value `isValid` rejects is skipped. A custom property
 * accepts an empty value, which wins like any other and sets nothing.
 *
 * Parsers read the `style` attribute rather than `element.style`, because a browser turns a
 * color into `rgb(...)` there, and not every environment lists custom properties in it.
 *
 * It is not a full CSS parser. A `;` after an escaped quote or inside a comment still ends a
 * declaration.
 *
 * @param style - The value of a `style` attribute.
 * @param property - The property, such as `background-color` or `--tt-table-cell-padding-top`.
 * @param isValid - Whether the property accepts a value. Accepts any value that is not empty
 *   by default.
 * @returns The winning value, without `!important`, or null when no declaration is valid or
 *   the winning one is empty.
 * @example
 * resolveStyleDeclaration('color: red !important; color: blue', 'color') // 'red'
 */
export function resolveStyleDeclaration(
  style: string,
  property: string,
  isValid: (value: string) => boolean = () => true,
): string | null {
  return findStyleDeclaration(style, [property], ({ value }) => isValid(value))?.value || null
}
