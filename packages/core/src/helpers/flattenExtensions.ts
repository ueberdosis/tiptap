import type { AnyConfig, Extensions, Storage } from '../types.js'
import { getExtensionField } from './getExtensionField.js'

/**
 * Create a flattened array of extensions by traversing the `addExtensions` field.
 * @param extensions An array of Tiptap extensions
 * @param storages Storage instances keyed by extension instance
 * @returns A flattened array of Tiptap extensions
 */
export function flattenExtensions(
  extensions: Extensions,
  storages?: Map<Extensions[number], Storage>,
): Extensions {
  return (
    extensions
      .map(extension => {
        const storage = storages?.get(extension) ?? extension.storage

        storages?.set(extension, storage)

        const context = {
          name: extension.name,
          options: extension.options,
          storage,
        }

        const addExtensions = getExtensionField<AnyConfig['addExtensions']>(
          extension,
          'addExtensions',
          context,
        )

        if (addExtensions) {
          return [extension, ...flattenExtensions(addExtensions(), storages)]
        }

        return extension
      })
      // `Infinity` will break TypeScript so we set a number that is probably high enough
      .flat(10)
  )
}
