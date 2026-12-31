/**
 * Standard HTML and common SVG element names. Used to tell apart real
 * (but possibly empty) elements like `<em></em>` from genuinely unknown
 * angle-bracket text such as `<enter foo bar>` so the latter can be
 * preserved as literal text.
 *
 * Non-hyphenated tags not in this set are treated as unknown unless
 * declared in the schema's parseDOM rules. This does not claim full
 * parity with browser `HTMLUnknownElement` classification across all
 * namespaces (e.g. rare SVG filter elements, MathML).
 */
export const STANDARD_HTML_TAGS = new Set([
  'a',
  'abbr',
  'address',
  'area',
  'article',
  'aside',
  'audio',
  'b',
  'base',
  'bdi',
  'bdo',
  'blockquote',
  'body',
  'br',
  'button',
  'canvas',
  'caption',
  'cite',
  'code',
  'col',
  'colgroup',
  'data',
  'datalist',
  'dd',
  'del',
  'details',
  'dfn',
  'dialog',
  'div',
  'dl',
  'dt',
  'em',
  'embed',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'head',
  'header',
  'hgroup',
  'hr',
  'html',
  'i',
  'iframe',
  'img',
  'input',
  'ins',
  'kbd',
  'label',
  'legend',
  'li',
  'link',
  'main',
  'map',
  'mark',
  'menu',
  'meta',
  'meter',
  'nav',
  'noscript',
  'object',
  'ol',
  'optgroup',
  'option',
  'output',
  'p',
  'param',
  'picture',
  'pre',
  'progress',
  'q',
  'rp',
  'rt',
  'ruby',
  's',
  'samp',
  'script',
  'search',
  'section',
  'select',
  'slot',
  'small',
  'source',
  'span',
  'strong',
  'style',
  'sub',
  'summary',
  'sup',
  'svg',
  'circle',
  'clippath',
  'defs',
  'ellipse',
  'foreignobject',
  'g',
  'image',
  'line',
  'lineargradient',
  'mask',
  'path',
  'polygon',
  'polyline',
  'radialgradient',
  'rect',
  'stop',
  'switch',
  'symbol',
  'textpath',
  'tspan',
  'use',
  'table',
  'tbody',
  'td',
  'template',
  'textarea',
  'tfoot',
  'th',
  'thead',
  'time',
  'title',
  'tr',
  'track',
  'u',
  'ul',
  'var',
  'video',
  'wbr',
])

/** Opening or closing tag name capture; applied after noise stripping. */
const HTML_TAG_NAME_PATTERN = /<\/?([a-zA-Z][\w:-]*)/g

/**
 * A tag occurrence: name, and for opening tags the attribute text. Quoted
 * attribute values are consumed as a unit, so a value that contains `>` or
 * tag-shaped text (`title="Use <pod-name>"`) cannot end the tag early, and
 * whitespace is allowed around `=` (`title= "x"`).
 */
const HTML_TAG_PATTERN = /<\/?([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g

export type SchemaParseDomHints = {
  /** Lower-cased bare tag names from parseDOM rules that match a tag alone. */
  tagNames: Set<string>
  /**
   * parseDOM selectors that only match when the element carries their
   * conditions, such as `[data-kind="widget"]`, `.mention`, or
   * `custom-node[data-kind="widget"]`. A tag with a conditional rule is not
   * recognized from its name alone.
   */
  selectors: string[]
}

/**
 * Remove HTML comments without touching `<!--` that appears inside a quoted
 * attribute value, where it is attribute text rather than a comment opener.
 */
export function stripHtmlComments(html: string): string {
  let out = ''
  let index = 0
  let inTag = false
  let quote: '"' | "'" | null = null

  while (index < html.length) {
    const char = html[index]

    if (inTag) {
      if (quote !== null) {
        if (char === quote) {
          quote = null
        }
      } else if (char === '"' || char === "'") {
        quote = char
      } else if (char === '>') {
        inTag = false
      }
      out += char
      index += 1
      continue
    }

    if (char === '<') {
      if (html.startsWith('<!--', index)) {
        const end = html.indexOf('-->', index + 4)
        // An unterminated comment runs to the end of the fragment.
        if (end === -1) {
          return out
        }
        index = end + 3
        continue
      }
      inTag = true
    }

    out += char
    index += 1
  }

  return out
}

/**
 * Remove HTML comments and quoted attribute values so tag-like text inside
 * them is not mistaken for real markup boundaries. Whitespace after `=` is
 * allowed, as HTML permits it.
 */
export function stripHtmlNoise(html: string): string {
  return stripHtmlComments(html)
    .replace(/=\s*"[^"]*"/g, '=""')
    .replace(/=\s*'[^']*'/g, "=''")
}

/**
 * Extract lower-cased tag names from an HTML fragment (opening and closing tags).
 * Comments and attribute values are ignored so placeholders inside them do not
 * trigger the unrecognized-tag fallback.
 */
export function extractHtmlTagNames(html: string): string[] {
  const tagNames: string[] = []
  const source = stripHtmlNoise(html)

  let match: RegExpExecArray | null
  HTML_TAG_NAME_PATTERN.lastIndex = 0

  while ((match = HTML_TAG_NAME_PATTERN.exec(source)) !== null) {
    tagNames.push(match[1].toLowerCase())
  }

  return tagNames
}

/**
 * Returns true when the tag name is non-hyphenated and not in the
 * STANDARD_HTML_TAGS allowlist (i.e. would be treated as unrecognized).
 * Hyphenated names match browser custom-element classification here; whether
 * an unsupported custom element is preserved as literal text is decided in
 * `htmlContainsUnrecognizedTag`.
 */
export function isHtmlUnknownTagName(tagName: string): boolean {
  const lower = tagName.toLowerCase()

  if (lower.includes('-')) {
    return false
  }

  return !STANDARD_HTML_TAGS.has(lower)
}

type AttributeOperator = '=' | '~=' | '|=' | '^=' | '$=' | '*='

type ParsedAttribute = {
  name: string
  operator: AttributeOperator | null
  value: string | null
}

type ParsedSelector = {
  /** Tag name the selector requires, or null when it only constrains attributes. */
  tag: string | null
  classes: string[]
  attributes: ParsedAttribute[]
}

const SELECTOR_CLASS_OR_ATTRIBUTE =
  /\.([\w-]+)|\[\s*([^\s\]=~|^$*]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]*)))?\s*\]/g

/**
 * Parse a parseDOM tag selector into the tag name and the conditions the
 * element has to carry. Returns null for selectors this detector cannot
 * evaluate (`:not(...)`, combinators).
 */
function parseSelector(selector: string): ParsedSelector | null {
  const trimmed = selector.trim()
  if (!trimmed) {
    return null
  }

  let rest = trimmed
  let tag: string | null = null
  const tagMatch = rest.match(/^[a-zA-Z*][\w-]*/)
  if (tagMatch) {
    tag = tagMatch[0].toLowerCase() === '*' ? null : tagMatch[0].toLowerCase()
    rest = rest.slice(tagMatch[0].length)
  }

  const classes: string[] = []
  const attributes: ParsedAttribute[] = []
  let consumed = 0
  SELECTOR_CLASS_OR_ATTRIBUTE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = SELECTOR_CLASS_OR_ATTRIBUTE.exec(rest)) !== null) {
    // Anything between the parts is syntax this detector does not evaluate.
    if (match.index !== consumed) {
      return null
    }
    consumed = match.index + match[0].length

    if (match[1] !== undefined) {
      classes.push(match[1])
      continue
    }

    const operator = (match[3] ?? null) as AttributeOperator | null
    const value = match[4] ?? match[5] ?? match[6]
    // `~=`, `|=`, `^=`, `$=` and `*=` are valid CSS attribute operators.
    attributes.push({ name: match[2].toLowerCase(), operator, value: value ?? null })
  }

  if (consumed !== rest.length || (!tag && classes.length === 0 && attributes.length === 0)) {
    return null
  }

  return { tag, classes, attributes }
}

type OpenTagAttributes = {
  /** Lower-cased attribute name to its value, or null for a valueless attribute. */
  values: Map<string, string | null>
  classes: string[]
}

const OPEN_TAG_ATTRIBUTE = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
}

/**
 * Decode character references the way the DOM does before an attribute value
 * is compared with a selector, so `data-label="A&amp;B"` matches `[data-label="A&B"]`.
 */
export function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(#[0-9]+|#[xX][0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g,
    (entity, body: string) => {
      if (body.startsWith('#')) {
        const isHex = body[1] === 'x' || body[1] === 'X'
        const code = Number.parseInt(isHex ? body.slice(2) : body.slice(1), isHex ? 16 : 10)
        if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) {
          return entity
        }
        return String.fromCodePoint(code)
      }
      return NAMED_ENTITIES[body.toLowerCase()] ?? entity
    },
  )
}

/** Read the attributes of an opening tag, skipping its name. */
function parseOpenTagAttributes(openTag: string): OpenTagAttributes {
  const values = new Map<string, string | null>()
  const nameEnd = openTag.search(/[\s/>]/)
  const attributes = nameEnd === -1 ? '' : openTag.slice(nameEnd)

  OPEN_TAG_ATTRIBUTE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = OPEN_TAG_ATTRIBUTE.exec(attributes)) !== null) {
    const name = match[1].toLowerCase()
    if (name === '/') {
      continue
    }
    const rawValue = match[2] ?? match[3] ?? match[4] ?? null
    values.set(name, rawValue === null ? null : decodeHtmlEntities(rawValue))
  }

  const classAttr = values.get('class') ?? ''
  return {
    values,
    classes: classAttr.split(/\s+/).filter(Boolean),
  }
}

function openTagMatchesSelector(
  tagName: string,
  openTag: string,
  selector: ParsedSelector,
): boolean {
  if (selector.tag !== null && selector.tag !== tagName) {
    return false
  }
  if (selector.classes.length === 0 && selector.attributes.length === 0) {
    return false
  }

  const parsed = parseOpenTagAttributes(openTag)
  if (selector.classes.some(className => !parsed.classes.includes(className))) {
    return false
  }

  return selector.attributes.every(attribute => {
    if (!parsed.values.has(attribute.name)) {
      return false
    }
    if (attribute.value === null) {
      return true
    }
    const elementValue = parsed.values.get(attribute.name) ?? ''
    switch (attribute.operator) {
      case '~=':
        return elementValue.split(/\s+/).includes(attribute.value)
      case '|=':
        return elementValue === attribute.value || elementValue.startsWith(`${attribute.value}-`)
      case '^=':
        return elementValue.startsWith(attribute.value)
      case '$=':
        return elementValue.endsWith(attribute.value)
      case '*=':
        return elementValue.includes(attribute.value)
      default:
        return elementValue === attribute.value
    }
  })
}

/**
 * Returns true when the HTML contains a tag that should be preserved as
 * literal text: a non-standard non-hyphenated name, or a hyphenated custom
 * element that is not covered by the schema's parseDOM rules (including
 * conditional selectors). Each opening tag is checked on its own, with its own
 * attributes, so two elements of the same name are not both accepted because
 * one of them matched. Tag-like text inside attributes and comments is ignored.
 */
export function htmlContainsUnrecognizedTag(
  html: string,
  schemaTags: Set<string> | SchemaParseDomHints,
): boolean {
  const schema: SchemaParseDomHints =
    schemaTags instanceof Set ? { tagNames: schemaTags, selectors: [] } : schemaTags

  const tagNames = new Set(schema.tagNames)
  const selectors: ParsedSelector[] = []
  for (const raw of schema.selectors) {
    const parsed = parseSelector(raw)
    if (parsed) {
      selectors.push(parsed)
      continue
    }
    // A selector this detector cannot evaluate (a combinator, `:not(...)`)
    // still declares its tag in the schema. Remember the name so the markup is
    // not turned into literal text just because the conditions are opaque.
    const declaredTag = raw.trim().match(/^[a-zA-Z][\w-]*/)
    if (declaredTag) {
      tagNames.add(declaredTag[0].toLowerCase())
    }
  }
  const source = stripHtmlComments(html)
  const matchedByCondition = new Set<string>()

  HTML_TAG_PATTERN.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = HTML_TAG_PATTERN.exec(source)) !== null) {
    const tagName = match[1].toLowerCase()

    if (match[0].startsWith('</')) {
      // The element was checked when its opening tag was seen; only a closing
      // tag for a name that never matched can still be unrecognized.
      if (tagNames.has(tagName) || matchedByCondition.has(tagName)) {
        continue
      }
      if (tagName.includes('-') || isHtmlUnknownTagName(tagName)) {
        return true
      }
      continue
    }

    if (tagNames.has(tagName)) {
      matchedByCondition.add(tagName)
      continue
    }
    if (selectors.some(selector => openTagMatchesSelector(tagName, match[0], selector))) {
      matchedByCondition.add(tagName)
      continue
    }
    if (tagName.includes('-') || isHtmlUnknownTagName(tagName)) {
      return true
    }
  }

  return false
}
