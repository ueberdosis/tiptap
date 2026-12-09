/**
 * The width an element gives its content, in pixels: its inner width without padding.
 *
 * @param element - The element, such as the container of a table.
 */
export function getContentWidth(element: HTMLElement): number {
  const style = getComputedStyle(element)

  const padding = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)

  return element.clientWidth - padding
}
