import type { EditorState } from '@tiptap/pm/state'
import { EditorView } from '@tiptap/pm/view'

export class TiptapEditorView extends EditorView {
  private clearingNodeViews = false

  private pendingState: EditorState | null = null

  private pendingDestroy = false

  get currentState() {
    return this.pendingState ?? this.state
  }

  clearNodeViews() {
    if (this.clearingNodeViews || this.isDestroyed) {
      return
    }

    this.clearingNodeViews = true

    try {
      this.setProps({ nodeViews: {} })
    } finally {
      this.clearingNodeViews = false
      const nextState = this.pendingState
      this.pendingState = null

      if (this.pendingDestroy) {
        super.destroy()
      } else if (nextState) {
        super.updateState(nextState)
      }
    }
  }

  override updateState(state: EditorState) {
    if (this.clearingNodeViews) {
      // Keep transactions synchronous while ProseMirror replaces the old node views.
      this.pendingState = state
    } else {
      super.updateState(state)
    }
  }

  override destroy() {
    if (this.clearingNodeViews) {
      this.pendingDestroy = true
    } else {
      super.destroy()
    }
  }

  override get isDestroyed() {
    return this.pendingDestroy || super.isDestroyed
  }
}
