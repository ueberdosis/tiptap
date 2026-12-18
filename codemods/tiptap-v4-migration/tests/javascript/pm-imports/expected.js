import { toggleMark } from '@tiptap/core/pm/commands'
import { dropCursor } from '@tiptap/core/pm/dropcursor'
import { gapCursor } from '@tiptap/core/pm/gapcursor'
import { history } from '@tiptap/core/pm/history'
import { keymap } from '@tiptap/core/pm/keymap'
import { Schema } from '@tiptap/core/pm/model'
import { liftListItem } from '@tiptap/core/pm/schema-list'
import { Plugin } from '@tiptap/core/pm/state'
import { Transform } from '@tiptap/core/pm/transform'
import { EditorView } from '@tiptap/core/pm/view'
import { TableMap } from '@tiptap/core/pm/tables'
import { inputRules } from '@tiptap/core/pm/inputrules'
import { ChangeSet } from '@tiptap/core/pm/changeset'

export const state = require('@tiptap/core/pm/state')
export const tables = require('@tiptap/core/pm/tables')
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
