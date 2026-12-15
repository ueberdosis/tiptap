import type { EditorState } from '@tiptap/pm/state'
import { EditorView } from '@tiptap/pm/view'

export class TiptapEditorView extends EditorView {
  private clearingNodeViews = false

  private pendingState: EditorState | null = null

  private pendingDestroy = false

  private inNodeViewDestroy = false

  get currentState() {
    return this.pendingState ?? this.state
  }

  private exposeStateDuringNodeViewDestroy() {
    // ProseMirror destroys the old document view before drawing its replacement.
    const { docView } = this as this & { docView?: { destroy: () => void } }
    if (typeof docView?.destroy !== 'function') {
      return
    }

    const destroy = docView.destroy
    docView.destroy = () => {
      const renderedState = this.state
      this.state = this.currentState
      this.inNodeViewDestroy = true
      try {
        destroy.call(docView)
      } finally {
        // Selection and plugin views still need the state matching the DOM.
        this.state = renderedState
        this.inNodeViewDestroy = false
      }
    }

    return () => {
      docView.destroy = destroy
    }
  }

  clearNodeViews() {
    if (this.clearingNodeViews || this.isDestroyed) {
      return
    }

    this.clearingNodeViews = true
    const restoreDestroy = this.exposeStateDuringNodeViewDestroy()

    try {
      this.setProps({ nodeViews: {} })
    } finally {
      restoreDestroy?.()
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
      if (this.inNodeViewDestroy) {
        this.state = state
      }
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
