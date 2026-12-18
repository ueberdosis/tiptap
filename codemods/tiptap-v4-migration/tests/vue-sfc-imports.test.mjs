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

test('migrates UndoRedo imports inside Vue script blocks', () => {
  const source = `<script setup lang="ts">
import { UndoRedo, type UndoRedoOptions } from '@tiptap/extensions/undo-redo'
import { Dropcursor, UndoRedo as MyUndoRedo } from "@tiptap/extensions";
import { UndoRedo as UndoRedoExtension } from '@tiptap/extensions'
import { /* history */ UndoRedo } from '@tiptap/extensions'
import { /* a, b */ UndoRedo /* } */ as $history } from '@tiptap/extensions'
import { Dropcursor // keep
, UndoRedo } from '@tiptap/extensions'
import type { DropcursorOptions, UndoRedoOptions as Opts } from '@tiptap/extensions'
import { Gapcursor } from '@tiptap/extensions'
</script>`

  const expected = `<script setup lang="ts">
import { UndoRedoExtension as UndoRedo, type UndoRedoOptions } from '@tiptap/core'
import { Dropcursor } from "@tiptap/extensions";
import { UndoRedoExtension as MyUndoRedo } from "@tiptap/core";
import { UndoRedoExtension } from '@tiptap/core'
import { UndoRedoExtension as UndoRedo } from '@tiptap/core'
import { UndoRedoExtension as $history } from '@tiptap/core'
import { Dropcursor // keep
} from '@tiptap/extensions'
import { UndoRedoExtension as UndoRedo } from '@tiptap/core'
import type { DropcursorOptions } from '@tiptap/extensions'
import type { UndoRedoOptions as Opts } from '@tiptap/core'
import { Gapcursor } from '@tiptap/extensions'
</script>`

  assert.equal(transformVueSource(source), expected)
})
