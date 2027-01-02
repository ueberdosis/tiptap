const fenceMarker = /^(?:`{3,}|~{3,})/

type Fence = { prefix: string; close: RegExp }

function tabWidth(column: number) {
  return 4 - (column % 4)
}

function removeIndent(line: string, listIndent: number, code = false) {
  const width = code ? listIndent + 4 : listIndent
  let columns = 0
  let index = 0
  while (columns < width && (line[index] === ' ' || line[index] === '\t')) {
    // Match Marked's four-space expansion for indented code. Fences use tab stops.
    const tab = code ? 4 : tabWidth(columns)
    columns += line[index] === '\t' ? tab : 1
    index += 1
  }
  return ' '.repeat(Math.max(0, columns - listIndent)) + line.slice(index)
}

function getTaskIndent(rawLine: string, markedLine: string | undefined) {
  if (!markedLine) {
    return 0
  }
  // Marked expands each tab to four spaces in item.text, regardless of its column.
  return rawLine.replace(/\t/g, '    ').search(/\S/) - markedLine.search(/\S/)
}

function fencePosition(line: string) {
  let column = 0
  let offset = 0
  while (line[offset] === ' ' || line[offset] === '\t') {
    column += line[offset] === '\t' ? tabWidth(column) : 1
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
  const code = removeIndent(line, listIndent)
  return code.slice(Math.min(fenceIndent, code.search(/[^ ]|$/)))
}

// Dedent one fence without letting a following child task change its indentation.
function dedentFence(lines: string[], common: number, markedOpening?: string) {
  const { column, offset } = fencePosition(lines[0])
  const listIndent = getTaskIndent(lines[0], markedOpening)
  const fenceIndent = Math.max(0, column - listIndent)
  const blocks = lines.map(line => line.slice(common))
  const content = lines[0].slice(offset)
  const marker = content.match(fenceMarker)?.[0]
  if (!marker) {
    return blocks
  }

  blocks[0] = content
  const fence: Fence = {
    prefix: lines[0].slice(0, offset),
    close: new RegExp(`^ {0,3}${marker[0]}{${marker.length},}[ \\t]*$`),
  }
  for (let index = 1; index < lines.length; index += 1) {
    const line = dedentFenceLine(lines[index], fence, listIndent, fenceIndent)
    blocks[index] = line
    if (fence.close.test(line)) {
      break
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
      .map((line, index) => removeIndent(line, listIndent, end < 0 || index < end))
      .join('\n')
  }

  const blocks = lines.slice(first)
  const indent = opening.search(/\S/)
  const common = blocks.reduce(
    (min, line) => (line.trim() ? Math.min(min, line.search(/\S/)) : min),
    indent,
  )
  if (fenceMarker.test(opening.trimStart())) {
    return dedentFence(blocks, common, markedLines[first]).join('\n')
  }

  return blocks
    .map(line => line.slice(common))
    .join('\n')
    .trimStart()
}
