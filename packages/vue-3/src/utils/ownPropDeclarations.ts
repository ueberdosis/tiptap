import type { Component } from 'vue'

/**
 * Returns the props a component declares itself, as an object.
 *
 * @param component The component to read.
 * @returns The component's own prop declarations, with array declarations mapped to `null`.
 * @example
 * ownPropDeclarations({ props: ['label'] }) // => { label: null }
 */
export function ownPropDeclarations(component: Component): Record<string, unknown> {
  const { props } = component as { props?: string[] | Record<string, unknown> }

  if (Array.isArray(props)) {
    return Object.fromEntries(props.map(name => [name, null]))
  }

  return props ?? {}
}
