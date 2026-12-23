import { getMarksBetween, PasteRule } from '@tiptap/core'
import type { MarkType, Node as ProseMirrorNode } from '@tiptap/pm/model'

// Without a DOM parser. Misses links with `>` in an earlier attribute
const HTML_LINK_FALLBACK_REGEX = /<a\s[^>]*\bhref\s*=/i

function containsLink(html: string): boolean {
  if (typeof DOMParser === 'undefined') {
    return HTML_LINK_FALLBACK_REGEX.test(html)
  }

  return new DOMParser().parseFromString(html, 'text/html').querySelector('a[href]') !== null
}

// Parse the HTML once per paste or drop, not once per match
const linkCache = new WeakMap<DataTransfer, boolean>()

function transferContainsLink(transfer: DataTransfer | null | undefined): boolean {
  if (!transfer) {
    return false
  }

  const cached = linkCache.get(transfer)

  if (cached !== undefined) {
    return cached
  }

  const html = transfer.getData('text/html')
  const result = !!html && containsLink(html)

  linkCache.set(transfer, result)

  return result
}

// Inline formatting splits a link into several ranges, so check them together
function isCoveredByLinks(doc: ProseMirrorNode, type: MarkType, from: number, to: number): boolean {
  const linkRanges = getMarksBetween(from, to, doc)
    .filter(item => item.mark.type === type)
    .sort((a, b) => a.from - b.from)

  let coveredUntil = from

  for (const range of linkRanges) {
    if (range.from > coveredUntil) {
      return false
    }

    coveredUntil = Math.max(coveredUntil, range.to)

    if (coveredUntil >= to) {
      return true
    }
  }

  return false
}

// Pasted or dropped HTML links already have their `href`, so don't match their text again
export function keepPastedLinks(rule: PasteRule, type: MarkType): PasteRule {
  return new PasteRule({
    find: rule.find,
    handler: props => {
      const { pasteEvent, dropEvent, range, state } = props

      const hasHtmlLink =
        transferContainsLink(pasteEvent?.clipboardData) ||
        transferContainsLink(dropEvent?.dataTransfer)

      if (hasHtmlLink && isCoveredByLinks(state.doc, type, range.from, range.to)) {
        return
      }

      return rule.handler(props)
    },
  })
}
