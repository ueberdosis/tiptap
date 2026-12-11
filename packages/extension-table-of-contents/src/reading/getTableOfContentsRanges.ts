import type { Range } from '@tiptap/core'

import type { GetTableOfContentsRangesOptions, TableOfContentsScope } from './types.js'

/**
 * Turns a scope into the ranges `resolveTableOfContents` reads.
 * @param scope Which part of the document the outline is about.
 * @param options The document, the position of the outline, and `rangesOf` for named scopes.
 * @returns The ranges, or `undefined` if the scope cannot be answered.
 * @example
 * const ranges = getTableOfContentsRanges({ kind: 'following' }, { doc, at: pos })
 * const headings = ranges ? resolveTableOfContents(doc, { ranges }) : []
 */
export function getTableOfContentsRanges(
  scope: TableOfContentsScope,
  options: GetTableOfContentsRangesOptions,
): Range[] | undefined {
  const { doc, at } = options
  const clamp = (range: Range): Range => {
    const from = Math.max(0, Math.min(range.from, doc.content.size))

    return { from, to: Math.max(from, Math.min(range.to, doc.content.size)) }
  }

  if (scope.kind === 'document') {
    return [{ from: 0, to: doc.content.size }]
  }

  // An unknown name and a name with no ranges are both "no answer", never the whole document.
  if (scope.kind === 'named') {
    const answer = options.rangesOf?.({ doc, name: scope.name })
    const ranges = answer === undefined ? [] : [answer].flat()

    return ranges.length === 0 ? undefined : ranges.map(clamp)
  }

  if (at === undefined || at < 0 || at > doc.content.size) {
    return undefined
  }

  const $at = doc.resolve(at)
  const from = scope.kind === 'following' ? at : $at.start()

  return [clamp({ from, to: $at.end() })]
}
