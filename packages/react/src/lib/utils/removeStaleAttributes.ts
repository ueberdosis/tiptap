type Attributes = Record<string, string>

interface StaleAttributesOptions {
  previous: Attributes
  next: Attributes
  /** Attributes from other sources. A dropped attribute returns to the last value here. */
  fallbacks: Attributes[]
}

function splitClasses(className?: string | null) {
  return (className ?? '').split(/\s+/).filter(Boolean)
}

function parseStyle(style: string) {
  const element = document.createElement('div')
  element.style.cssText = style

  return element.style
}

function removeStyle(element: HTMLElement, style: string, fallbacks: Attributes[]) {
  const stale = parseStyle(style)

  Array.from(stale).forEach(property => {
    // Keep values that something else has replaced
    if (
      element.style.getPropertyValue(property) === stale.getPropertyValue(property) &&
      element.style.getPropertyPriority(property) === stale.getPropertyPriority(property)
    ) {
      element.style.removeProperty(property)
    }
  })

  // Remaining styles come last, so they win over the fallbacks
  const fallback = fallbacks.map(attrs => attrs.style ?? '').join(';')
  element.style.cssText = `${fallback};${element.style.cssText}`

  if (!element.style.length) {
    element.removeAttribute('style')
  }
}

function removeClasses(element: HTMLElement, className: string, fallbacks: Attributes[]) {
  element.classList.remove(...splitClasses(className))
  element.classList.add(...fallbacks.flatMap(attrs => splitClasses(attrs.class)))
}

function removeAttribute(
  element: HTMLElement,
  name: string,
  value: string,
  fallbacks: Attributes[],
) {
  // Keep a value that something else has replaced
  if (element.getAttribute(name) !== value) {
    return
  }

  const fallback = fallbacks
    .flatMap(attrs => Object.entries(attrs))
    .filter(([key, fallbackValue]) => key.toLowerCase() === name && fallbackValue != null)
    .at(-1)

  if (fallback) {
    element.setAttribute(name, fallback[1])
  } else {
    element.removeAttribute(name)
  }
}

/**
 * Removes attributes that were applied before and are missing from the next set.
 * Attributes, classes and styles from other sources stay on the element.
 */
export function removeStaleAttributes(
  element: HTMLElement,
  { previous, next, fallbacks }: StaleAttributesOptions,
) {
  Object.entries(previous).forEach(([key, value]) => {
    if (key in next) {
      return
    }

    // HTML attribute names are case-insensitive
    const name = key.toLowerCase()

    if (name === 'style') {
      removeStyle(element, String(value), fallbacks)
    } else if (name === 'class') {
      removeClasses(element, String(value), fallbacks)
    } else {
      removeAttribute(element, name, String(value), fallbacks)
    }
  })
}
