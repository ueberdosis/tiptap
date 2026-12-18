export const packageRenames = new Map([
  ['@tiptap/vue-3', '@tiptap/vue'],
  ['@tiptap/extension-drag-handle-vue-3', '@tiptap/extension-drag-handle-vue'],
])

export const importRenames = new Map([
  ...packageRenames,
  ['@tiptap/pm/changeset', '@tiptap/core/pm/changeset'],
  ['@tiptap/pm/commands', '@tiptap/core/pm/commands'],
  ['@tiptap/pm/dropcursor', '@tiptap/core/pm/dropcursor'],
  ['@tiptap/pm/gapcursor', '@tiptap/core/pm/gapcursor'],
  ['@tiptap/pm/history', '@tiptap/core/pm/history'],
  ['@tiptap/pm/inputrules', '@tiptap/core/pm/inputrules'],
  ['@tiptap/pm/keymap', '@tiptap/core/pm/keymap'],
  ['@tiptap/pm/model', '@tiptap/core/pm/model'],
  ['@tiptap/pm/schema-list', '@tiptap/core/pm/schema-list'],
  ['@tiptap/pm/state', '@tiptap/core/pm/state'],
  ['@tiptap/pm/tables', '@tiptap/core/pm/tables'],
  ['@tiptap/pm/transform', '@tiptap/core/pm/transform'],
  ['@tiptap/pm/view', '@tiptap/core/pm/view'],
])
