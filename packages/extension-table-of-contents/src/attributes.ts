// Attribute names other code may have to name, for example a rule that allows or denies a change.

/**
 * Where an anchor keeps its ID. The `id` attribute holds the same value for links.
 */
export const ANCHOR_ID_ATTRIBUTE = 'data-toc-id'

/**
 * `false` on a heading that is left out of the outline. Missing or `null` means it is listed.
 * Added by `TableOfContentsHeadings`.
 */
export const LISTED_ATTRIBUTE = 'listed'

/**
 * The name an outline shows for a heading instead of its text. Missing or `null` means its text.
 * Added by `TableOfContentsHeadings`.
 */
export const TABLE_OF_CONTENTS_NAME_ATTRIBUTE = 'tableOfContentsName'
