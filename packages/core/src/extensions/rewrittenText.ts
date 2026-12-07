/** Text alignment for words that a keyboard rewrites. Matches whole characters and returns UTF-16 offsets like document positions. */

const isHighSurrogate = (code: number) => code >= 0xd800 && code <= 0xdbff

// Emoji count as part of a word, other symbols end it like punctuation
const separatorPattern = /[\s\p{P}\p{Sm}\p{Sc}\p{Sk}]/u

export const isSeparator = (character: string) => separatorPattern.test(character)

const lengthInUnits = (characters: readonly string[]) => characters.join('').length

/** Returns the length of the longest common subsequence of `oldCharacters` and each prefix of `newCharacters`. */
function commonLengthsByPrefix(
  oldCharacters: readonly string[],
  newCharacters: readonly string[],
): number[] {
  let lengths: number[] = Array.from({ length: newCharacters.length + 1 }, () => 0)

  for (const character of oldCharacters) {
    const next = [0]

    for (let index = 1; index <= newCharacters.length; index += 1) {
      next[index] =
        character === newCharacters[index - 1]
          ? lengths[index - 1] + 1
          : Math.max(lengths[index], next[index - 1])
    }
    lengths = next
  }

  return lengths
}

/** Counts the characters at the end of `oldCharacters` that have no match in `newCharacters`. */
function countUnmatchedEnd(
  oldCharacters: readonly string[],
  newCharacters: readonly string[],
  common: number,
): number {
  return oldCharacters.length - commonLengthsByPrefix(newCharacters, oldCharacters).indexOf(common)
}

/** Moves `end` over characters that replaced or moved the unmatched end of the old word. */
function skipCorrectedCharacters(newCharacters: readonly string[], end: number, count: number) {
  const limit = Math.min(end + count, newCharacters.length)
  let correctedEnd = end

  while (correctedEnd < limit && !isSeparator(newCharacters[correctedEnd])) {
    correctedEnd += 1
  }

  return correctedEnd
}

/** Returns how many characters of `newCharacters` hold the old word, or `null` when they share none. */
function findAlignedLength(
  oldCharacters: readonly string[],
  newCharacters: readonly string[],
): number | null {
  const lengths = commonLengthsByPrefix(oldCharacters, newCharacters)
  const common = lengths[newCharacters.length]

  if (!common) {
    return null
  }

  const unmatchedEnd = countUnmatchedEnd(oldCharacters, newCharacters, common)

  return skipCorrectedCharacters(newCharacters, lengths.indexOf(common), unmatchedEnd)
}

/** Finds where `oldText` ends inside its rewritten `newText`, or `null` when they share no characters. */
export function findRewrittenEnd(oldText: string, newText: string): number | null {
  const newCharacters = Array.from(newText)
  const end = findAlignedLength(Array.from(oldText), newCharacters)

  return end === null ? null : lengthInUnits(newCharacters.slice(0, end))
}

/** Finds where `oldText` starts inside its rewritten `newText`, aligning both from their ends. */
export function findRewrittenStart(oldText: string, newText: string): number | null {
  const reversedNew = Array.from(newText).reverse()
  const length = findAlignedLength(Array.from(oldText).reverse(), reversedNew)

  return length === null ? null : newText.length - lengthInUnits(reversedNew.slice(0, length))
}

/** Moves `end` to the end of a word that a space or punctuation finishes, in the new text or right after it. */
export function findCorrectedWordEnd(
  oldText: string,
  newText: string,
  end: number,
  separatorFollows = false,
): number {
  const wordRest = newText.slice(end).search(separatorPattern)

  if (wordRest > 0) {
    return end + wordRest
  }

  // A rewritten word that stops before an existing space is finished, appended letters are not
  return wordRest < 0 && separatorFollows && !newText.startsWith(oldText) ? newText.length : end
}

/** Checks whether `character` ends a word. An empty string ends it too. */
export const endsWord = (character: string) => !character || isSeparator(character)

// Only letters complete a word, an emoji is new text
const finishedWordPattern = new RegExp(`^[\\p{L}\\p{N}\\p{M}]+(?=${separatorPattern.source})`, 'u')

/** Returns the length of the letters at the start of `text` when a separator finishes them there, otherwise 0. */
export function findFinishedWordLength(text: string): number {
  return finishedWordPattern.exec(text)?.[0].length ?? 0
}

/** Counts the leading characters that `insertedText` shares with `deletedText`. */
export function findRestoredLength(deletedText: string, insertedText: string): number {
  let length = 0

  while (length < deletedText.length && deletedText[length] === insertedText[length]) {
    length += 1
  }

  return isHighSurrogate(insertedText.charCodeAt(length - 1)) ? length - 1 : length
}
