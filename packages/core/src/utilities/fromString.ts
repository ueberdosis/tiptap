export function fromString(value: any): any {
  if (typeof value !== 'string') {
    return value
  }

  if (value.match(/^[+-]?(?:\d*\.)?\d+$/)) {
    const num = Number(value)
    if (Number.isFinite(num) && (Number.isInteger(num) ? Number.isSafeInteger(num) : true)) {
      return num
    }
    return value
  }

  if (value === 'true') {
    return true
  }

  if (value === 'false') {
    return false
  }

  return value
}
