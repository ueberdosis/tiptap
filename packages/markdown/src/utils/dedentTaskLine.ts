// Match Marked's four-space tabs only in the list and code indentation.
export function dedentTaskLine(line: string, listIndent: number, code = false) {
  const width = code ? listIndent + 4 : listIndent
  let columns = 0
  let index = 0
  while (columns < width && (line[index] === ' ' || line[index] === '\t')) {
    columns += line[index] === '\t' ? 4 : 1
    index += 1
  }
  return ' '.repeat(Math.max(0, columns - listIndent)) + line.slice(index)
}
