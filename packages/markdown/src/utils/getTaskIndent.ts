export function getTaskIndent(rawLine: string, markedLine: string | undefined) {
  if (!markedLine) {
    return 0
  }
  // Marked expands each tab to four spaces in item.text, regardless of its column.
  return rawLine.replace(/\t/g, '    ').search(/\S/) - markedLine.search(/\S/)
}
