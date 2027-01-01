---
'@tiptap/extension-link': patch
---

`isAllowedUri` now checks the full address of pasted and typed links, including the protocol. A rejected URL no longer becomes a link with an empty `href`.

Some text that stayed plain can now become a link, for example `example.com:3000`. If your rule only accepts addresses that start with `https:` and `defaultProtocol` is `https`, `example.com` is now accepted too. Use `shouldAutoLink` to decide based on the typed text.

`localhost:3000` stays plain text, like `localhost`. This now also applies when you paste it over selected text, which used to create a link.
