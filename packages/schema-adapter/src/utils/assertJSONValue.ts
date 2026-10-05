function isPrimitive(value: unknown): boolean {
  if (typeof value === 'number') {
    return Number.isFinite(value)
  }
  return value === null || typeof value === 'string' || typeof value === 'boolean'
}

export function assertJSONValue(value: unknown, path: string, ancestors = new Set<object>()): void {
  if (isPrimitive(value)) {
    return
  }
  if (typeof value !== 'object' || !value || ancestors.has(value)) {
    throw new TypeError(`Expected serializable data at ${path}`)
  }

  assertContainer(value, path)
  ancestors.add(value)
  const entries = Array.isArray(value) ? Array.from(value).entries() : Object.entries(value)
  for (const [key, item] of entries) {
    assertJSONValue(item, `${path}.${key}`, ancestors)
  }
  ancestors.delete(value)
}

function assertContainer(value: object, path: string): void {
  if (!Array.isArray(value) && ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    throw new TypeError(`Expected a plain object at ${path}`)
  }
  if (Object.getOwnPropertySymbols(value).length) {
    throw new TypeError(`Unexpected symbol at ${path}`)
  }
}
