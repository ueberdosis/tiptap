export function escapeClosingHashes(markdown: string, pedantic = false): string {
  return markdown.replace(/^[^\r\n]*/, line => {
    // Pedantic mode strips even escaped closing hashes before parsing inline text.
    if (pedantic) {
      return line.replace(/^( {0,3})\\#(?=[ \t]*$)/, '$1#').replace(/#([ \t]*)$/, '&#35;$1')
    }

    // A trailing run of hashes can close the heading instead of appearing as text.
    return line.replace(/(^|[ \t])(#+)([ \t]*)$/, '$1\\$2$3')
  })
}
