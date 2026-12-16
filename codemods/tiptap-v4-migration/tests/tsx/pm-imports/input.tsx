import { Plugin } from '@tiptap/pm/state'
import { CellSelection } from '@tiptap/pm/tables'

export const Demo = () => <div data-plugin={String(Boolean(Plugin && CellSelection))} />
