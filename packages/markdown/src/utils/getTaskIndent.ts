// Match the list width that Marked removed, including tabs after the bullet.
export function getTaskIndent(raw: string, markedLine: string | undefined) {
  if (!markedLine) {
    return 0
  }
  return raw.replace(/\t/g, '    ').search(/\S/) - markedLine.search(/\S/)
}
