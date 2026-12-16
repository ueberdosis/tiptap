import { UndoRedoExtension as UndoRedo, type UndoRedoOptions } from '@tiptap/core'
import { UndoRedoExtension as CustomUndoRedo } from '@tiptap/core'
import { UndoRedoExtension } from '@tiptap/core'
import { Dropcursor } from '@tiptap/extensions'
import { UndoRedoExtension as MixedUndo, type UndoRedoOptions as CustomOptions } from '@tiptap/core'
import type { DropcursorOptions } from '@tiptap/extensions'
import type { UndoRedoOptions as TypeOnlyOptions } from '@tiptap/core'
import type { UndoRedoOptions as CommentedTypeOptions } from '@tiptap/core'
import { Gapcursor } from '@tiptap/extensions'

export { CustomUndoRedo, Dropcursor, Gapcursor, MixedUndo, UndoRedo, UndoRedoExtension }
export type {
  CommentedTypeOptions,
  CustomOptions,
  DropcursorOptions,
  TypeOnlyOptions,
  UndoRedoOptions,
}
