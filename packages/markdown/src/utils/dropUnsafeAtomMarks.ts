import { type JSONContent, attrsEqual } from '@tiptap/core'

type Mark = NonNullable<JSONContent['marks']>[number]
type MarkRun = { mark: Mark; start: number; end: number; delimiter: string; isUnsafe: boolean }

// Neither whitespace nor punctuation, as CommonMark defines them for emphasis
const isWordCharacter = (character = '') => /^[^\s\p{P}\p{S}]$/u.test(character)
const isEmphasis = (run: MarkRun) => /^[*_~]+$/.test(run.delimiter)

/**
 * Drop the marks from inline atoms that would not parse again once they are
 * serialized. The text around the atom keeps its own marks.
 */
export function dropUnsafeAtomMarks(
  nodes: JSONContent[],
  atomContents: (string | undefined)[],
  getDelimiter: (mark: Mark) => string,
): JSONContent[] {
  const isAtom = (index: number) => atomContents[index] !== undefined
  const contentAt = (index: number) => atomContents[index] ?? nodes[index]?.text ?? ''
  const charactersAround = (index: number) => [contentAt(index).slice(-1), contentAt(index + 1)[0]]
  const touchesNext = (index: number) =>
    charactersAround(index).every(character => /\S/.test(character ?? ''))
  const isInsideWordEdge = (index: number) =>
    touchesNext(index) && charactersAround(index).some(isWordCharacter)

  // A run is every neighboring node that shares the same mark
  const collectMarkRuns = (markedNodes: JSONContent[]) => {
    let runs: MarkRun[] = []

    return markedNodes.map((node, index) => {
      runs = (node.marks ?? []).map(mark => {
        const run = runs.find(
          ({ mark: other }) => other.type === mark.type && attrsEqual(other.attrs, mark.attrs),
        )
        if (run) {
          run.end = index
          return run
        }
        return { mark, start: index, end: index, delimiter: getDelimiter(mark), isUnsafe: false }
      })
      return runs
    })
  }

  const flagCrossingRuns = (outer: MarkRun, inner: MarkRun) => {
    if (outer.start < inner.start && outer.end < inner.end) {
      inner.isUnsafe = true
      // The atom can only resolve the crossing when no text is part of it
      outer.isUnsafe ||= nodes
        .slice(inner.start, outer.end + 1)
        .some((_, offset) => !isAtom(inner.start + offset))
    }
  }

  const flagNestedRuns = (outer: MarkRun, inner: MarkRun, runs: MarkRun[]) => {
    const isLonger = outer.end - outer.start > inner.end - inner.start
    if (!isLonger || outer.start > inner.start || outer.end < inner.end) {
      return
    }

    const sharesStart = outer.start === inner.start
    const sharesEnd = outer.end === inner.end

    // The serializer only looks one node ahead to decide which mark goes outside
    if (sharesStart && inner.end > inner.start) {
      outer.isUnsafe = true
      inner.isUnsafe = true
    }

    if (!isEmphasis(outer)) {
      return
    }

    if (outer.delimiter[0] !== inner.delimiter[0]) {
      outer.isUnsafe ||=
        (sharesStart && isInsideWordEdge(outer.start - 1)) ||
        (sharesEnd && isInsideWordEdge(outer.end))
      return
    }

    // Runs of the same character are only told apart by the text between them
    const isAmbiguous =
      sharesStart ||
      (sharesEnd && runs.some(run => run !== outer && run !== inner && run.end === outer.end)) ||
      touchesNext(inner.start - 1) ||
      (!sharesEnd && touchesNext(inner.end))
    if (isAmbiguous) {
      outer.isUnsafe = true
      inner.isUnsafe = true
    }
  }

  const canKeepMark = (run: MarkRun, index: number, runsByNode: MarkRun[][]) => {
    const content = contentAt(index)

    if (run.isUnsafe) {
      return false
    }
    if (run.delimiter === '[') {
      return content.split('[').length === content.split(']').length
    }
    if (!isEmphasis(run)) {
      return !run.delimiter || !content.includes(run.delimiter)
    }
    if (content.includes(run.delimiter[0])) {
      return false
    }

    const [before] = charactersAround(index - 1)
    const [, after] = charactersAround(index)
    const endsBefore = runsByNode[index - 1]?.some(
      other => other.end === index - 1 && isEmphasis(other),
    )
    const startsAfter = runsByNode[index + 1]?.some(
      other => other.start === index + 1 && isEmphasis(other),
    )
    const canOpen =
      !(endsBefore && touchesNext(index - 1)) &&
      (!isWordCharacter(before) || isWordCharacter(content[0]))
    const canClose =
      !(startsAfter && touchesNext(index)) &&
      (!isWordCharacter(after) || isWordCharacter(content.slice(-1)))

    return (canOpen || run.start !== index) && (canClose || run.end !== index)
  }

  let result = nodes
  let hasChanged = nodes.some((node, index) => isAtom(index) && node.marks?.length)

  // Dropping a mark splits its run, which can make a neighboring atom unsafe
  while (hasChanged) {
    hasChanged = false
    const runsByNode = collectMarkRuns(result)

    runsByNode.forEach((runs, index) => {
      runs.forEach(outer => {
        runs.forEach(inner => {
          if (outer !== inner && index === Math.max(outer.start, inner.start)) {
            flagCrossingRuns(outer, inner)
            flagNestedRuns(outer, inner, runsByNode[inner.end])
          }
        })
      })
    })

    result = result.map((node, index) => {
      if (!isAtom(index) || !node.marks?.length) {
        return node
      }

      const marks = runsByNode[index]
        .filter(run => canKeepMark(run, index, runsByNode))
        .map(run => run.mark)
      hasChanged ||= marks.length !== node.marks.length

      return { ...node, marks }
    })
  }

  return result
}
