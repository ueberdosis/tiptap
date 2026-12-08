/**
 * Rounds a length in pixels to hundredths, the precision the table writes lengths to HTML
 * with and reads them back. A finer value would be written in exponent notation, such as
 * `1e-7px`, which the parsers do not read.
 *
 * @param value - A length in pixels.
 * @returns The length rounded to hundredths of a pixel.
 */
export function roundPixels(value: number): number {
  return Math.round(value * 100) / 100
}
