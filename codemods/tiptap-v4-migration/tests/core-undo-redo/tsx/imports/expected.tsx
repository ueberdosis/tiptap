import { Dropcursor } from '@tiptap/extensions'
import { UndoRedoExtension as UndoRedo } from '@tiptap/core'

export const Demo = () => (
  <div>
    {UndoRedo.name}
    {Dropcursor.name}
  </div>
)
