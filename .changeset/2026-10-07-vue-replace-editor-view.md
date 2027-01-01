---
'@tiptap/vue': patch
---

`useEditor` keeps its editor when Nuxt runs `onMounted` twice for the same component, so the bubble and floating menus keep working.
