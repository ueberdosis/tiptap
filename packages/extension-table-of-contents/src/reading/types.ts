import type { Range } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'

/**
 * One heading in the outline of a document.
 */
export type TableOfContentsHeading = {
  /** The heading's `data-toc-id`, or `null` if it has none yet. */
  id: string | null
  /** The heading level stored on the node. `1` for anchor types without a level. */
  level: number
  /** How far the heading is indented in the outline, starting at `1`. */
  depth: number
  /** The text of the heading. */
  textContent: string
  /** The position of the heading node in the document. */
  pos: number
  /**
   * Whether the heading asks to be in the outline. `false` only after `setHeadingListed`.
   * A heading that is not listed still counts for the depths of the headings after it.
   */
  listed: boolean
  /** The name the outline shows instead of `textContent`, if the heading has one. */
  name?: string
}

export type ResolveTableOfContentsOptions = {
  /**
   * The node types that count as headings.
   * @default ['heading']
   */
  anchorTypes?: string[]
  /**
   * The parts of the document to read. A heading counts only if it lies fully inside one range.
   * @default the whole document
   */
  ranges?: Range[]
  /**
   * Leaves nodes out of the outline. Return `true` to skip a node and everything in it,
   * `'descend'` to skip only the node and still read its content, or `false` to read it.
   * @default every node is read
   * @example
   * // Skip headings the current reader may not see
   * ignore: (node, pos) => !canRead({ from: pos, to: pos + node.nodeSize })
   */
  ignore?: TableOfContentsIgnore
  /**
   * The order of the headings when there are several ranges. `'document'` sorts them by position.
   * `'given'` keeps the order of `ranges`, and document order inside each range.
   * @default 'document'
   */
  rangeOrder?: 'document' | 'given'
}

/**
 * Which part of the document an outline is about.
 * - `document`: the whole document.
 * - `following`: what comes after a position, up to the end of the node that contains it.
 * - `enclosing`: everything in the node that contains a position.
 * - `named`: ranges that `rangesOf` returns for a name, for example a field or a bookmark.
 */
export type TableOfContentsScope =
  | { kind: 'document' }
  | { kind: 'following' }
  | { kind: 'enclosing' }
  | { kind: 'named'; name: string }

/**
 * Returns the ranges of a named part of the document.
 * @param props The document and the name from the scope.
 * @returns One range, several ranges, or `undefined` if the name is unknown.
 */
export type TableOfContentsRangesOf = (props: {
  doc: PMNode
  name: string
}) => Range | Range[] | undefined

export type GetTableOfContentsRangesOptions = {
  /** The document the scope is about. */
  doc: PMNode
  /** The position the outline stands at. Needed for `following` and `enclosing`. */
  at?: number
  /** Answers `named` scopes. */
  rangesOf?: TableOfContentsRangesOf
}

/**
 * Decides whether `resolveTableOfContents` skips a node.
 * @param node A node of the document.
 * @param pos The position of the node in the document.
 * @returns `true` to skip the node and its content, `'descend'` to skip only the node, `false` to read it.
 */
export type TableOfContentsIgnore = (node: PMNode, pos: number) => boolean | 'descend'

export type FilterTableOfContentsOptions = {
  /**
   * The heading levels to keep. Depths are counted again over the kept headings.
   * @default every level
   */
  levels?: number[]
  /**
   * The deepest depth to keep, counted from `1`.
   * @default no limit
   */
  maxDepth?: number
  /**
   * Keep headings that are not listed, for example to let an editor put them back.
   * @default false
   */
  includeUnlisted?: boolean
}
