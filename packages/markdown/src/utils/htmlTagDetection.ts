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
 * Remove HTML comments and quoted attribute values so tag-like text inside
 * them is not mistaken for real markup boundaries. Whitespace after `=` is
 * allowed, as HTML permits it.
 */
export function stripHtmlNoise(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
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

type ParsedSelector = {
  /** Tag name the selector requires, or null when it only constrains attributes. */
  tag: string | null
  classes: string[]
  attributes: { name: string; value: string | null }[]
}

const SELECTOR_CLASS_OR_ATTRIBUTE =
  /\.([\w-]+)|\[\s*([^\s\]=~|^$*]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]*)))?\s*\]/g

/**
 * Parse a parseDOM tag selector into the tag name and the conditions the
 * element has to carry. Returns null for selectors this detector cannot
 * evaluate (`:not(...)`, combinators, attribute operators other than `=`).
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
  const attributes: { name: string; value: string | null }[] = []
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

    const operator = match[3]
    if (operator !== undefined && operator !== '=') {
      return null
    }
    const value = match[4] ?? match[5] ?? match[6]
    attributes.push({ name: match[2].toLowerCase(), value: value ?? null })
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
    values.set(name, match[2] ?? match[3] ?? match[4] ?? null)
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
    return attribute.value === null || parsed.values.get(attribute.name) === attribute.value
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

  const selectors = schema.selectors
    .map(parseSelector)
    .filter((selector): selector is ParsedSelector => selector !== null)
  const source = html.replace(/<!--[\s\S]*?-->/g, '')
  const matchedByCondition = new Set<string>()

  HTML_TAG_PATTERN.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = HTML_TAG_PATTERN.exec(source)) !== null) {
    const tagName = match[1].toLowerCase()

    if (match[0].startsWith('</')) {
      // The element was checked when its opening tag was seen; only a closing
      // tag for a name that never matched can still be unrecognized.
      if (schema.tagNames.has(tagName) || matchedByCondition.has(tagName)) {
        continue
      }
      if (tagName.includes('-') || isHtmlUnknownTagName(tagName)) {
        return true
      }
      continue
    }

    if (schema.tagNames.has(tagName)) {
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
