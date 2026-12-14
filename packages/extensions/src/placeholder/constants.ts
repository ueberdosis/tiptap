import { PluginKey } from '@tiptap/pm/state'
import type { PlaceholderState } from './utils/placeholderStateField.js'

/** The default data attribute label */
export const DEFAULT_DATA_ATTRIBUTE = 'placeholder'

/** The plugin key used to store and read the placeholder render cache */
export const PLUGIN_KEY = new PluginKey<PlaceholderState>('tiptap__placeholder')
