import { getTableOfContentsDepths } from './getTableOfContentsDepths.js'
import type { FilterTableOfContentsOptions, TableOfContentsHeading } from './types.js'

/**
 * Keeps only the headings an outline should show.
 * @param headings The result of `resolveTableOfContents`.
 * @param options The levels to keep, the deepest depth to show, and whether to keep unlisted headings.
 * @returns The kept headings with their depths counted again.
 * @example
 * filterTableOfContents(resolveTableOfContents(doc), { levels: [2, 3], maxDepth: 2 })
 */
export function filterTableOfContents(
  headings: TableOfContentsHeading[],
  options: FilterTableOfContentsOptions = {},
): TableOfContentsHeading[] {
  const { levels, maxDepth, includeUnlisted = false } = options
  const keptHeadings = levels
    ? headings.filter(heading => levels.includes(heading.level))
    : headings
  // Depths are counted before unlisted headings are dropped, so their subheadings stay indented.
  const depths = getTableOfContentsDepths(keptHeadings.map(heading => heading.level))

  return keptHeadings
    .map((heading, index) => ({ ...heading, depth: depths[index] }))
    .filter(heading => includeUnlisted || heading.listed)
    .filter(heading => maxDepth === undefined || heading.depth <= maxDepth)
}
