import { Plugin, PluginKey } from '@tiptap/pm/state'

const focusGuardResetPluginKey = new PluginKey('focusGuardReset')

type FocusGuardDomSel = {
  active?: boolean
  synced?: boolean
  read?: () => boolean
  sync?: (force?: boolean) => void
}

type FocusGuardView = {
  input?: { lastFocus?: number; mouseDown?: unknown }
  domSel?: FocusGuardDomSel
}

function syncPendingSelection(domSel?: FocusGuardDomSel) {
  if (!domSel) {
    return
  }

  domSel.read?.()
  if (!domSel.active || !domSel.synced) {
    domSel.sync?.(true)
  }
}

export function createFocusGuardResetPlugin() {
  return new Plugin({
    key: focusGuardResetPluginKey,
    props: {
      handleDOMEvents: {
        // Sync pending post-focus selection and clear prosemirror-view's reset guard on keydown.
        keydown(view) {
          const { input, domSel } = view as unknown as FocusGuardView

          if (!input?.lastFocus) {
            return false
          }

          if (!input.mouseDown) {
            syncPendingSelection(domSel)
          }
          input.lastFocus = 0

          return false
        },
      },
    },
  })
}
