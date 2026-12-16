import { Plugin } from '@tiptap/core/pm/state'
import { CellSelection } from 'prosemirror-tables'

export const Demo = () => <div data-plugin={String(Boolean(Plugin && CellSelection))} />
