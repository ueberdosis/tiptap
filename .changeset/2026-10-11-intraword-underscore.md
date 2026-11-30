---
'@tiptap/markdown': patch
---

Serializing to Markdown keeps single or repeated underscores between letters or digits in plain text, preserving text such as `@olivia_rhye` and URLs such as `https://x.example/a__b__c`. Inside a mark the underscores stay escaped, so italic `a__b` followed by plain `a__b` no longer reads back as literal asterisks.
