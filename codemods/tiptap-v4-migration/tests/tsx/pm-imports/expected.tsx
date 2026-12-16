import { Plugin } from '@tiptap/core/pm/state'
import { CellSelection } from '@tiptap/core/pm/tables'

export const Demo = () => <div data-plugin={String(Boolean(Plugin && CellSelection))} />
