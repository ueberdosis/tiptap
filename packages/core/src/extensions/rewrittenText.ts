/** Text alignment for words that a keyboard rewrites, measured in UTF-16 units like document positions. */

const isHighSurrogate = (code: number) => code >= 0xd800 && code <= 0xdbff

const isLowSurrogate = (code: number) => code >= 0xdc00 && code <= 0xdfff

// Reverse by code points so emoji and other two-unit characters stay readable
const reverseText = (text: string) => [...text].reverse().join('')

/** Returns the length of the longest common subsequence of `oldText` and each prefix of `newText`. */
function commonLengthsByPrefix(oldText: string, newText: string): number[] {
  let lengths: number[] = Array.from({ length: newText.length + 1 }, () => 0)

  // Read UTF-16 units like document positions, so emoji halves line up
  for (const character of oldText.split('')) {
    const next = [0]

    for (let index = 1; index <= newText.length; index += 1) {
      next[index] =
        character === newText[index - 1]
          ? lengths[index - 1] + 1
          : Math.max(lengths[index], next[index - 1])
    }
    lengths = next
  }

  return lengths
}

const isWordCharacter = (character: string) => /[\p{L}\p{N}]/u.test(character)

/** Counts the characters at the end of `oldText` that have no match in `newText`. */
function countUnmatchedEnd(oldText: string, newText: string, common: number): number {
  const matched = commonLengthsByPrefix(newText, oldText).indexOf(common)

  return Array.from(oldText.slice(matched)).length
}

/** Moves `end` over letters that replaced or moved the unmatched end of the old word. */
function skipCorrectedLetters(newText: string, end: number, count: number): number {
  let correctedEnd = end

  for (let skipped = 0; skipped < count && correctedEnd < newText.length; skipped += 1) {
    const letter = String.fromCodePoint(newText.codePointAt(correctedEnd) ?? 0)

    if (!isWordCharacter(letter)) {
      break
    }

    correctedEnd += letter.length
  }

  return correctedEnd
}

/** Returns how much of `newText` holds the letters of `oldText`, or `null` when they share none. */
function findAlignedLength(oldText: string, newText: string): number | null {
  const lengths = commonLengthsByPrefix(oldText, newText)
  const common = lengths[newText.length]

  if (!common) {
    return null
  }

  const unmatchedEnd = countUnmatchedEnd(oldText, newText, common)

  return skipCorrectedLetters(newText, lengths.indexOf(common), unmatchedEnd)
}

/** Finds where `oldText` ends inside its rewritten `newText`, or `null` when they share no characters. */
export function findRewrittenEnd(oldText: string, newText: string): number | null {
  const end = findAlignedLength(oldText, newText)

  // Never split an emoji between its two UTF-16 halves
  return end !== null && isHighSurrogate(newText.charCodeAt(end - 1)) ? end + 1 : end
}

/** Finds where `oldText` starts inside its rewritten `newText`, aligning both from their ends. */
export function findRewrittenStart(oldText: string, newText: string): number | null {
  const length = findAlignedLength(reverseText(oldText), reverseText(newText))

  if (length === null) {
    return null
  }

  const start = newText.length - length

  return isLowSurrogate(newText.charCodeAt(start)) ? start - 1 : start
}

/** Counts the leading characters that `insertedText` shares with `deletedText`. */
export function findRestoredLength(deletedText: string, insertedText: string): number {
  let length = 0

  while (length < deletedText.length && deletedText[length] === insertedText[length]) {
    length += 1
  }

  return isHighSurrogate(insertedText.charCodeAt(length - 1)) ? length - 1 : length
}
