import { toggleMark } from '@tiptap/pm/commands'
import { dropCursor } from '@tiptap/pm/dropcursor'
import { gapCursor } from '@tiptap/pm/gapcursor'
import { history } from '@tiptap/pm/history'
import { keymap } from '@tiptap/pm/keymap'
import { Schema } from '@tiptap/pm/model'
import { liftListItem } from '@tiptap/pm/schema-list'
import { Plugin } from '@tiptap/pm/state'
import { Transform } from '@tiptap/pm/transform'
import { EditorView } from '@tiptap/pm/view'
import { TableMap } from '@tiptap/pm/tables'
import { inputRules } from '@tiptap/pm/inputrules'
import { ChangeSet } from '@tiptap/pm/changeset'

export const state = require('@tiptap/pm/state')
export const tables = require('@tiptap/pm/tables')
export {
  ChangeSet,
  dropCursor,
  EditorView,
  gapCursor,
  history,
  inputRules,
  keymap,
  liftListItem,
  Plugin,
  Schema,
  TableMap,
  toggleMark,
  Transform,
}
