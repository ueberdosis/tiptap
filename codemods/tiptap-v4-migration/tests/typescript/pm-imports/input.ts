import type { Node as PMNode } from '@tiptap/pm/model'
import { Plugin, type EditorState } from '@tiptap/pm/state'
import { Decoration, type EditorView } from '@tiptap/pm/view'
import type { TableMap } from '@tiptap/pm/tables'
import type { InputRule } from '@tiptap/pm/inputrules'
import type { ChangeSet } from '@tiptap/pm/changeset'

export type { PMNode, EditorState, EditorView, TableMap, InputRule, ChangeSet }
export { Plugin, Decoration }
