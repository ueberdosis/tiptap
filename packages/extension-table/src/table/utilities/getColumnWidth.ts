import { isValidWidth } from '../../utils/isValidWidth.js'

export function getColumnWidth(
  colwidth: unknown,
  cellOffset: number,
  column: number,
  overrideCol?: number,
  overrideValue?: number,
): number | undefined {
  const storedWidths = Array.isArray(colwidth) ? colwidth : null
  const width = overrideCol === column ? overrideValue : storedWidths?.[cellOffset]

  return isValidWidth(width) ? width : undefined
}
