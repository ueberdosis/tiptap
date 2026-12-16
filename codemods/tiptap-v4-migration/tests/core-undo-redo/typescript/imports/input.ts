import { UndoRedo, type UndoRedoOptions } from '@tiptap/extensions/undo-redo'
import { UndoRedo as CustomUndoRedo } from '@tiptap/extensions'
import { UndoRedo as UndoRedoExtension } from '@tiptap/extensions'
import {
  Dropcursor,
  UndoRedo as MixedUndo,
  type UndoRedoOptions as CustomOptions,
} from '@tiptap/extensions'
import type { DropcursorOptions, UndoRedoOptions as TypeOnlyOptions } from '@tiptap/extensions'
import type { /* options */ UndoRedoOptions as CommentedTypeOptions } from '@tiptap/extensions'
import { Gapcursor } from '@tiptap/extensions'

export { CustomUndoRedo, Dropcursor, Gapcursor, MixedUndo, UndoRedo, UndoRedoExtension }
export type {
  CommentedTypeOptions,
  CustomOptions,
  DropcursorOptions,
  TypeOnlyOptions,
  UndoRedoOptions,
}
