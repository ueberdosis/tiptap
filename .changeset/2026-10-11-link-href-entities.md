---
'@tiptap/extension-link': patch
---

Links parsed from Markdown now decode HTML entities in their `href`, so `https://example.com/?a=1&amp;b=2` gives `href="https://example.com/?a=1&b=2"` and a typed URL with a query string survives `getMarkdown()` and parsing again.

When serializing a link to Markdown, an `&` that would start an entity reference is written as `&amp;`, and backslashes, parentheses and angle brackets in the destination are backslash-escaped, so hrefs such as `https://example.com/?q=&amp;` or `https://example.com/a)b` parse back unchanged.
