import type { CSSProperties } from 'react'

const BOOLEAN_ATTRS: Record<string, string> = {
  autofocus: 'autoFocus',
  disabled: 'disabled',
  draggable: 'draggable',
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
  formnovalidate: 'formNoValidate',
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

function parseStyleString(style: string): CSSProperties {
  const result: Record<string, string> = {}

  for (const declaration of style.split(';')) {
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
  if (value === '' || value === 'true') {
    return true
  }
  return value === 'false' ? false : undefined
}

const SPECIAL_ATTR_HANDLERS: Record<string, (value: string) => [string, unknown] | null> = {
  style: value => ['style', parseStyleString(value)],
  contenteditable: value => [
    'contentEditable',
    value === 'plaintext-only' ? 'plaintext-only' : parseBooleanString(value),
  ],
  spellcheck: value => ['spellCheck', parseBooleanString(value)],
  tabindex: value => {
    const parsed = Number.parseInt(value, 10)
    return Number.isNaN(parsed) ? null : ['tabIndex', parsed]
  },
}

function convertHtmlAttr(attrName: string, attrValue: string): [string, unknown] | null {
  const lower = attrName.toLowerCase()
  const specialHandler = SPECIAL_ATTR_HANDLERS[lower]

  if (specialHandler) {
    return specialHandler(attrValue)
  }

  if (lower in BOOLEAN_ATTRS) {
    return [BOOLEAN_ATTRS[lower], attrValue !== 'false']
  }

  if (lower in STRING_ATTRS) {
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
