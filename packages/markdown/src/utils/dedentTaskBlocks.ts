import { dedentTaskLine } from './dedentTaskLine.js'
import { getTaskIndent } from './getTaskIndent.js'

const fenceMarker = /^(?:`{3,}|~{3,})/

type Fence = { prefix: string; close: RegExp }

function fencePosition(line: string) {
  const tabSize = 4
  let column = 0
  let offset = 0
  while (line[offset] === ' ' || line[offset] === '\t') {
    column += line[offset] === '\t' ? tabSize - (column % tabSize) : 1
    offset += 1
  }
  return { column, offset }
}

function dedentFenceLine(line: string, fence: Fence, listIndent: number, fenceIndent: number) {
  const aligned = line.slice(fence.prefix.length)
  if (line.startsWith(fence.prefix) && fence.close.test(aligned)) {
    return aligned
  }

  // Only spaces count toward the fence indent. A tab belongs to the code.
  const code = dedentTaskLine(line, listIndent)
  return code.slice(Math.min(fenceIndent, code.search(/[^ ]|$/)))
}

// A less indented sibling must not change the indentation of a fence.
function dedentFences(lines: string[], common: number, markedOpening?: string) {
  const { column } = fencePosition(lines[0])
  const listIndent = getTaskIndent(lines[0], markedOpening)
  const fenceIndent = Math.max(0, column - listIndent)
  const blocks = lines.map(line => line.slice(common))
  let fence: Fence | undefined
  for (const [index, line] of lines.entries()) {
    if (fence) {
      const content = dedentFenceLine(line, fence, listIndent, fenceIndent)
      blocks[index] = content
      if (fence.close.test(content)) {
        fence = undefined
      }
      continue
    }

    if (!line.trim()) {
      continue
    }

    const position = fencePosition(line)
    if (position.column !== column) {
      break
    }
    const content = line.slice(position.offset)
    blocks[index] = content
    const marker = content.match(fenceMarker)?.[0]
    if (!marker) {
      continue
    }
    fence = {
      prefix: line.slice(0, position.offset),
      close: new RegExp(`^ {0,3}${marker[0]}{${marker.length},}[ \\t]*$`),
    }
  }
  return blocks
}

export function dedentTaskBlocks(lines: string[], markedLines: string[]): string {
  const first = lines.findIndex(line => line.trim())
  if (first < 0) {
    return ''
  }

  const opening = lines[first]
  if (first > 0 && markedLines[first]?.startsWith('    ')) {
    const listIndent = getTaskIndent(opening, markedLines[first])
    const end = markedLines.findIndex(line => line.trim() && !line.startsWith('    '))
    return lines
      .map((line, index) => dedentTaskLine(line, listIndent, end < 0 || index < end))
      .join('\n')
  }

  const blocks = lines.slice(first)
  const indent = opening.search(/\S/)
  const common = blocks.reduce(
    (min, line) => (line.trim() ? Math.min(min, line.search(/\S/)) : min),
    indent,
  )
  if (fenceMarker.test(opening.trimStart())) {
    return dedentFences(blocks, common, markedLines[first]).join('\n')
  }

  return blocks
    .map(line => line.slice(common))
    .join('\n')
    .trimStart()
}
