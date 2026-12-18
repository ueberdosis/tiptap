import type { Node as PMNode } from '@tiptap/core/pm/model'
import { Plugin, type EditorState } from '@tiptap/core/pm/state'
import { Decoration, type EditorView } from '@tiptap/core/pm/view'
import type { TableMap } from '@tiptap/core/pm/tables'
import type { InputRule } from '@tiptap/core/pm/inputrules'
import type { ChangeSet } from '@tiptap/core/pm/changeset'

export type { PMNode, EditorState, EditorView, TableMap, InputRule, ChangeSet }
export { Plugin, Decoration }
