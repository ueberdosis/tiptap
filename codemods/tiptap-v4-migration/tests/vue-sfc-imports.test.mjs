import assert from 'node:assert/strict'
import test from 'node:test'

import { transformVueSource } from '../scripts/vue-sfc-imports.mjs'

test('migrates imports inside Vue script blocks', () => {
  const source = `<template>{{ '@tiptap/vue-3' }}</template>
<script setup lang="ts">
import { EditorContent } from '@tiptap/vue-3'
export { EditorContent } from '@tiptap/vue-3'
export * from '@tiptap/extension-drag-handle-vue-3'
import '@tiptap/vue-3'
import '@tiptap/extension-drag-handle-vue-3'
const DragHandle = require('@tiptap/extension-drag-handle-vue-3')
const example = "import('@tiptap/vue-3')"
// require('@tiptap/extension-drag-handle-vue-3')
const legacyPackage = '@tiptap/vue-2'
</script>`

  const expected = `<template>{{ '@tiptap/vue-3' }}</template>
<script setup lang="ts">
import { EditorContent } from '@tiptap/vue'
export { EditorContent } from '@tiptap/vue'
export * from '@tiptap/extension-drag-handle-vue'
import '@tiptap/vue'
import '@tiptap/extension-drag-handle-vue'
const DragHandle = require('@tiptap/extension-drag-handle-vue')
const example = "import('@tiptap/vue-3')"
// require('@tiptap/extension-drag-handle-vue-3')
const legacyPackage = '@tiptap/vue-2'
</script>`

  assert.equal(transformVueSource(source), expected)
})

test('does not scan past local exports', () => {
  const source = `<script setup>
export { Local }
import { EditorContent } from '@tiptap/vue-3'
</script>`

  const expected = `<script setup>
export { Local }
import { EditorContent } from '@tiptap/vue'
</script>`

  assert.equal(transformVueSource(source), expected)
})

test('migrates removed base node imports inside Vue script blocks', () => {
  const source = `<script setup lang="ts">
import './styles.css'
import { Editor } from '@tiptap/vue-3'
import Document from '@tiptap/extension-document'
import { Paragraph as BaseParagraph } from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { TextStyle } from '@tiptap/extension-text-style'
</script>`

  const expected = `<script setup lang="ts">
import './styles.css'
import { Editor } from '@tiptap/vue'
import { DocumentExtension as Document } from '@tiptap/core'
import { ParagraphExtension as BaseParagraph } from '@tiptap/core'
import { TextExtension as Text } from '@tiptap/core'
import { TextStyle } from '@tiptap/extension-text-style'
</script>`

  assert.equal(transformVueSource(source), expected)
})

test('migrates same-line semicolon-separated and default-as base node imports in Vue script blocks', () => {
  const source = `<script setup lang="ts">
const apostrophe = /'/;
const of = 4; const half = of / 2;
if (flag) /'/.test(value)
import Document from '@tiptap/extension-document'; import { default as Text } from '@tiptap/extension-text'
const example = "; import Text from '@tiptap/extension-text'"
// import Document from '@tiptap/extension-document'
</script>`

  const expected = `<script setup lang="ts">
const apostrophe = /'/;
const of = 4; const half = of / 2;
if (flag) /'/.test(value)
import { DocumentExtension as Document } from '@tiptap/core'; import { TextExtension as Text } from '@tiptap/core'
const example = "; import Text from '@tiptap/extension-text'"
// import Document from '@tiptap/extension-document'
</script>`

  assert.equal(transformVueSource(source), expected)
})

test('distinguishes division after variable `of` from regex before same-line import', () => {
  const source = `<script setup lang="ts">
const of = 4; const half = of / 2; import Text from '@tiptap/extension-text'
</script>`

  const expected = `<script setup lang="ts">
const of = 4; const half = of / 2; import { TextExtension as Text } from '@tiptap/core'
</script>`

  assert.equal(transformVueSource(source), expected)
})

test('handles complex JS/TS grammar cases cleanly via AST', () => {
  const source = `<script setup lang="ts">
import /* base node */ Text from '@tiptap/extension-text'
import { Paragraph /* base node */ } from '@tiptap/extension-paragraph'
import '@tiptap/extension-document'
const half = { valueOf: () => 8 } / 2;
const nested = \`outer \${\`import Text from '@tiptap/extension-text'\`}\`
for (const ch of /'/.source) {}
async function run(xs: string[]) { for await (const x of xs) /'/.test(x) }
import Document from '@tiptap/extension-document'
</script>`

  const expected = `<script setup lang="ts">
import { TextExtension as Text } from '@tiptap/core'
import { ParagraphExtension as Paragraph } from '@tiptap/core'
const half = { valueOf: () => 8 } / 2;
const nested = \`outer \${\`import Text from '@tiptap/extension-text'\`}\`
for (const ch of /'/.source) {}
async function run(xs: string[]) { for await (const x of xs) /'/.test(x) }
import { DocumentExtension as Document } from '@tiptap/core'
</script>`

  assert.equal(transformVueSource(source), expected)
})

test('preserves $ replacement patterns, handles re-exports, and cleans CRLF/indented side-effect imports', () => {
  const source =
    `<script setup lang="ts">\r\n` +
    `  import '@tiptap/extension-document'\r\n` +
    `import Text from '@tiptap/extension-text'\r\n` +
    `export { Document, default as DefaultDoc } from '@tiptap/extension-document'\r\n` +
    `const a = str.replace(/x/, "$&")\r\n` +
    `const b = "$$"\r\n` +
    `</script>`

  const expected =
    `<script setup lang="ts">\r\n` +
    `import { TextExtension as Text } from '@tiptap/core'\r\n` +
    `export { DocumentExtension as Document, DocumentExtension as DefaultDoc } from '@tiptap/core'\r\n` +
    `const a = str.replace(/x/, "$&")\r\n` +
    `const b = "$$"\r\n` +
    `</script>`

  assert.equal(transformVueSource(source), expected)
})
