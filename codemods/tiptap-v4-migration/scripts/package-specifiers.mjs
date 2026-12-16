export const packageRenames = new Map([
  ['@tiptap/vue-3', '@tiptap/vue'],
  ['@tiptap/extension-drag-handle-vue-3', '@tiptap/extension-drag-handle-vue'],
])

export const importRenames = new Map([
  ...packageRenames,
  ['@tiptap/pm/commands', '@tiptap/core/pm/commands'],
  ['@tiptap/pm/dropcursor', '@tiptap/core/pm/dropcursor'],
  ['@tiptap/pm/gapcursor', '@tiptap/core/pm/gapcursor'],
  ['@tiptap/pm/history', '@tiptap/core/pm/history'],
  ['@tiptap/pm/keymap', '@tiptap/core/pm/keymap'],
  ['@tiptap/pm/model', '@tiptap/core/pm/model'],
  ['@tiptap/pm/schema-list', '@tiptap/core/pm/schema-list'],
  ['@tiptap/pm/state', '@tiptap/core/pm/state'],
  ['@tiptap/pm/transform', '@tiptap/core/pm/transform'],
  ['@tiptap/pm/view', '@tiptap/core/pm/view'],
  ['@tiptap/pm/tables', 'prosemirror-tables'],
  ['@tiptap/pm/inputrules', 'prosemirror-inputrules'],
  ['@tiptap/pm/changeset', 'prosemirror-changeset'],
])
