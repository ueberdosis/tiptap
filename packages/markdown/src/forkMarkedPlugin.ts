export function forkMarkedPlugin<T extends object>(
  plugin: T,
  prototype: object,
  context: readonly string[],
): T {
  const local: T = Object.create(plugin)

  return new Proxy(local, {
    get(target, key, receiver) {
      if (Object.hasOwn(target, key)) {
        return Reflect.get(target, key, receiver)
      }

      const value = Reflect.get(plugin, key)
      if (typeof value !== 'function' || value === Reflect.get(prototype, key)) {
        return value
      }

      // Marked's inherited wrappers still read parse state from the original plugin.
      return (...args: unknown[]) => {
        for (const field of context) {
          Reflect.set(plugin, field, Reflect.get(target, field))
        }

        return Reflect.apply(value, plugin, args)
      }
    },
  })
}
