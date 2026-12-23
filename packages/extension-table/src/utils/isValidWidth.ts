export function isValidWidth(width: unknown): width is number {
  return typeof width === 'number' && Number.isFinite(width) && width > 0
}
