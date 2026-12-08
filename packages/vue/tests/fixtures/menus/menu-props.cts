import type { EditorState } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import type { BubbleMenu, FloatingMenu } from '@tiptap/vue/menus'

function hasState(view: EditorView, state: EditorState) {
  return view.state === state
}

export const bubbleShouldShow: NonNullable<
  InstanceType<typeof BubbleMenu>['$props']['shouldShow']
> = ({ view, state }) => hasState(view, state)

export const floatingShouldShow: NonNullable<
  InstanceType<typeof FloatingMenu>['$props']['shouldShow']
> = ({ view, state }) => hasState(view, state)
