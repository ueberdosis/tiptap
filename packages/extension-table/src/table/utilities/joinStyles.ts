/**
 * Joins inline styles in order without merging them, so the browser resolves them with the
 * CSS cascade, and an `!important` declaration wins over a later one.
 *
 * @param styles - Inline styles, empty or missing ones are skipped.
 * @returns The joined style, or `undefined` when there is none.
 */
export function joinStyles(...styles: unknown[]): string | undefined {
  const joined = styles.filter(Boolean).map(String).join('; ')

  return joined || undefined
}
