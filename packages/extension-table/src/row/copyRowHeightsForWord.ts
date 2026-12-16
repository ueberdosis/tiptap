import type { Fragment, Schema } from '@tiptap/core/pm/model'
import { DOMSerializer } from '@tiptap/core/pm/model'
import { Plugin, PluginKey } from '@tiptap/core/pm/state'

// ProseMirror has no hook for the HTML it copies, only for the serializer that writes it.
class WordClipboardSerializer extends DOMSerializer {
  serializeFragment(
    fragment: Fragment,
    options?: { document?: Document },
    target?: HTMLElement | DocumentFragment,
  ): HTMLElement | DocumentFragment {
    const html = super.serializeFragment(fragment, options, target)

    // The serializer calls itself with a target for the content of each node. Only the
    // outermost call has the whole copied HTML, so each row is marked once.
    if (target) {
      return html
    }

    html.querySelectorAll('tr[data-tt-height-rule="exact"]').forEach(row => {
      // Set through the attribute, as `element.style` drops `mso-*` properties.
      const style = (row.getAttribute('style') ?? '').trim().replace(/;?$/, ';')

      row.setAttribute('style', `${style} mso-height-rule: exactly;`)
    })

    return html
  }
}

/**
 * Writes Word's `mso-height-rule: exactly` on the exact rows of copied HTML, so Word pastes
 * them as exact rows and not as at least rows. Browsers ignore the property, and it stays
 * out of `getHTML()`, which only Tiptap reads back.
 *
 * It sets the editor's `clipboardSerializer`, and ProseMirror uses only one: the first it
 * finds. So `editorProps.clipboardSerializer` or a plugin before this one turns it off, and it
 * replaces the serializer of every plugin after it. That is why the row adds it only with its
 * `wordClipboard` option.
 */
export function copyRowHeightsForWord(schema: Schema): Plugin {
  const { nodes, marks } = DOMSerializer.fromSchema(schema)

  return new Plugin({
    key: new PluginKey('copyRowHeightsForWord'),
    props: {
      clipboardSerializer: new WordClipboardSerializer(nodes, marks),
    },
  })
}
