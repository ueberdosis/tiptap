import type { CSSProperties } from 'react'

const BOOLEAN_ATTRS: Record<string, string> = {
  autofocus: 'autoFocus',
  disabled: 'disabled',
  draggable: 'draggable',
  formnovalidate: 'formNoValidate',
  hidden: 'hidden',
  multiple: 'multiple',
  readonly: 'readOnly',
  required: 'required',
}

const STRING_ATTRS: Record<string, string> = {
  autocapitalize: 'autoCapitalize',
  autocomplete: 'autoComplete',
  class: 'className',
  enterkeyhint: 'enterKeyHint',
  for: 'htmlFor',
  formaction: 'formAction',
  formenctype: 'formEnctype',
  formmethod: 'formMethod',
  formtarget: 'formTarget',
  inputmode: 'inputMode',
  itemprop: 'itemProp',
  max: 'max',
  maxlength: 'maxLength',
  min: 'min',
  minlength: 'minLength',
  rows: 'rows',
  size: 'size',
  step: 'step',
}

function splitStyleDeclarations(style: string): string[] {
  const declarations: string[] = []
  let start = 0
  let quote: '"' | "'" | null = null
  let parenDepth = 0

  for (let index = 0; index < style.length; index += 1) {
    const char = style[index]

    if (quote) {
      if (char === '\\') {
        index += 1
      } else if (char === quote) {
        quote = null
      }
      continue
    }

    if (char === '"' || char === "'") {
      quote = char
    } else if (char === '(') {
      parenDepth += 1
    } else if (char === ')' && parenDepth > 0) {
      parenDepth -= 1
    } else if (char === ';' && parenDepth === 0) {
      declarations.push(style.slice(start, index))
      start = index + 1
    }
  }

  declarations.push(style.slice(start))
  return declarations
}

function parseStyleString(style: string): CSSProperties {
  const result: Record<string, string> = {}

  for (const declaration of splitStyleDeclarations(style)) {
    const colonIndex = declaration.indexOf(':')
    if (colonIndex === -1) {
      continue
    }

    const rawProperty = declaration.slice(0, colonIndex).trim()
    const value = declaration.slice(colonIndex + 1).trim()
    if (!rawProperty || !value) {
      continue
    }

    const property = rawProperty.startsWith('--')
      ? rawProperty
      : rawProperty.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

    result[property] = value
  }

  return result as CSSProperties
}

function parseBooleanString(value: string): boolean | undefined {
  const normalized = value.toLowerCase()

  if (normalized === '' || normalized === 'true') {
    return true
  }
  return normalized === 'false' ? false : undefined
}

const SPECIAL_ATTR_HANDLERS: Record<string, (value: string) => [string, unknown] | null> = {
  style: value => ['style', parseStyleString(value)],
  contenteditable: value => [
    'contentEditable',
    value.toLowerCase() === 'plaintext-only' ? 'plaintext-only' : parseBooleanString(value),
  ],
  spellcheck: value => ['spellCheck', parseBooleanString(value)],
  tabindex: value => {
    const parsed = Number.parseInt(value, 10)
    return Number.isNaN(parsed) ? null : ['tabIndex', parsed]
  },
}

function convertHtmlAttr(attrName: string, attrValue: string): [string, unknown] | null {
  const lower = attrName.toLowerCase()

  if (Object.hasOwn(SPECIAL_ATTR_HANDLERS, lower)) {
    return SPECIAL_ATTR_HANDLERS[lower](attrValue)
  }

  if (Object.hasOwn(BOOLEAN_ATTRS, lower)) {
    return [BOOLEAN_ATTRS[lower], attrValue.toLowerCase() !== 'false']
  }

  if (Object.hasOwn(STRING_ATTRS, lower)) {
    return [STRING_ATTRS[lower], attrValue]
  }

  return [attrName, attrValue]
}

export function htmlAttrsToReactProps(attrs: Record<string, string>): Record<string, any> {
  const props: Record<string, any> = {}

  for (const [attrName, attrValue] of Object.entries(attrs)) {
    const entry = convertHtmlAttr(attrName, attrValue)

    if (entry) {
      props[entry[0]] = entry[1]
    }
  }

  return props
}
