import { Node } from 'prosemirror-model'
import { attrsEqual } from './attrsEqual.js'
import { findAbsolutePositionAfterStructuralChange } from './findAbsolutePositionAfterStructuralChange.js'
import { hasDistinctiveAttrs } from './hasDistinctiveAttrs.js'
import { isUniqueBlock } from './isUniqueBlock.js'

/** How many textblocks other than `except` in `doc` have exactly `text`. */
const countTextInOtherBlocks = (doc: Node, text: string, except: Node) => {
  let count = 0
  doc.descendants(node => {
    if (node.isTextblock && node !== except && node.textContent === text) {
      count += 1
    }
    return true
  })
  return count
}

/** Detects a position that moved into a different block. */
export const isMisresolvedAfterStructuralChange = (
  oldDoc: Node,
  newDoc: Node,
  oldAbs: number,
  resolvedAbs: number | null,
) => {
  if (resolvedAbs === null) {
    return false
  }
  const $old = oldDoc.resolve(oldAbs)
  const $new = newDoc.resolve(resolvedAbs)
  if (!$old.parent.isTextblock) {
    return false
  }
  if (!$new.parent.isTextblock) {
    return true
  }
  // The endpoint's block and offset did not change (a remote edit elsewhere): skip the scans below
  // and keep the checks this function always made. Not at offset 0: there those checks search the
  // document for the block's text, and an identical block elsewhere would take the cursor.
  const unchanged =
    $old.parentOffset !== 0 &&
    $old.parent.type === $new.parent.type &&
    $old.parentOffset === $new.parentOffset &&
    $old.parent.textContent === $new.parent.textContent &&
    attrsEqual($old.parent.attrs, $new.parent.attrs)
  // Still the same block (same type and attrs no other block has, e.g. a unique id):
  // its text changed because of a remote edit, which is not a misresolution.
  // Unless its old text moved to another block (more other blocks have it than before): the blocks
  // moved and the attrs stayed with the place, as when two headings swap and keep H2/H3 by position.
  if (
    !unchanged &&
    $old.parent.type === $new.parent.type &&
    hasDistinctiveAttrs($old.parent) &&
    attrsEqual($old.parent.attrs, $new.parent.attrs) &&
    isUniqueBlock(oldDoc, $old.parent) &&
    isUniqueBlock(newDoc, $new.parent) &&
    countTextInOtherBlocks(newDoc, $old.parent.textContent, $new.parent) <=
      countTextInOtherBlocks(oldDoc, $old.parent.textContent, $old.parent)
  ) {
    return false
  }
  if ($old.parent.textContent !== $new.parent.textContent) {
    return true
  }
  if ($old.parentOffset !== 0 && $new.parentOffset === 0) {
    return true
  }
  const bothAtStart = $old.parentOffset === 0 && $new.parentOffset === 0
  const suspicious =
    $old.parentOffset !== $new.parentOffset ||
    $old.parent.type !== $new.parent.type ||
    !attrsEqual($old.parent.attrs, $new.parent.attrs)
  if (bothAtStart || suspicious) {
    const expected = findAbsolutePositionAfterStructuralChange(oldDoc, newDoc, oldAbs)
    return expected !== null && expected !== resolvedAbs
  }
  return false
}
