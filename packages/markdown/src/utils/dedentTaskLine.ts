import { taskTabWidth } from './taskTabWidth.js'

export function dedentTaskLine(line: string, listIndent: number, code = false) {
  const width = code ? listIndent + 4 : listIndent
  let columns = 0
  let index = 0
  while (columns < width && (line[index] === ' ' || line[index] === '\t')) {
    // Match Marked's four-space expansion for indented code. Fences use tab stops.
    const tab = code ? 4 : taskTabWidth(columns)
    columns += line[index] === '\t' ? tab : 1
    index += 1
  }
  return ' '.repeat(Math.max(0, columns - listIndent)) + line.slice(index)
}
