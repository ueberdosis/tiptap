// Match Marked's four-space tabs only in the list and code indentation.
function removeIndent(line: string, listIndent: number, code: boolean) {
  const width = code ? listIndent + 4 : listIndent
  let columns = 0
  let index = 0
  while (columns < width && (line[index] === ' ' || line[index] === '\t')) {
    columns += line[index] === '\t' ? 4 : 1
    index += 1
  }
  return ' '.repeat(Math.max(0, columns - listIndent)) + line.slice(index)
}

const fenceMarker = /^(?:`{3,}|~{3,})/

// A less indented sibling must not change the indentation of a fence.
function dedentFences(lines: string[], indent: number, common: number) {
  const blocks = lines.map(line => line.slice(common))
  let close: RegExp | undefined
  for (const [index, line] of lines.entries()) {
    const whitespace = line.length - line.trimStart().length
    const content = line.slice(Math.min(indent, whitespace))
    if (close) {
      blocks[index] = content
      if (close.test(content)) {
        close = undefined
      }
      continue
    }

    const marker = content.match(fenceMarker)?.[0]
    if (!marker || whitespace !== indent) {
      break
    }
    blocks[index] = content
    close = new RegExp(`^ {0,3}${marker[0]}{${marker.length},}[ \\t]*$`)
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
    // Use Marked's list width even when the bullet is followed by a tab.
    const listIndent = opening.replace(/\t/g, '    ').search(/\S/) - markedLines[first].search(/\S/)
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
  if (common < indent && fenceMarker.test(opening.trimStart())) {
    return dedentFences(blocks, indent, common).join('\n')
  }

  return blocks
    .map(line => line.slice(common))
    .join('\n')
    .trimStart()
}
