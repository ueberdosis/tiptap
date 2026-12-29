function toDecimal(value: number) {
  const [mantissa, exponent] = value.toExponential().split('e')
  const [integer, fraction = ''] = mantissa.split('.')

  return { digits: BigInt(integer + fraction), exponent: Number(exponent) - fraction.length }
}

/**
 * Checks if a number is a multiple of another without rounding errors.
 * @param value The number to check
 * @param divisor The positive divisor
 * @returns True if the division has no remainder
 * @example
 * isMultipleOf(0.3, 0.1) // true
 */
export function isMultipleOf(value: number, divisor: number): boolean {
  const a = toDecimal(value)
  const b = toDecimal(divisor)
  const exponent = Math.min(a.exponent, b.exponent)
  const scale = ({ digits, exponent: own }: typeof a) =>
    digits * BigInt(10) ** BigInt(own - exponent)

  return scale(a) % scale(b) === BigInt(0)
}
