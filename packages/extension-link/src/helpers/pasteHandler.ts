import type { Editor } from '@tiptap/core'
import type { Mark, MarkType, Slice } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { find } from 'linkifyjs'

import type { LinkOptions } from '../link.js'

type PasteHandlerOptions = {
  editor: Editor
  defaultProtocol: string
  type: MarkType
  shouldAutoLink?: LinkOptions['shouldAutoLink']
}

type HasParsedLinkOptions = {
  slice: Slice
  type: MarkType
  plainText: string
  textContent: string
  inheritedMarks: readonly Mark[]
  link: { href: string; value: string }
}

// Links from a text parser win over relinking the selection
function hasParsedLink(options: HasParsedLinkOptions): boolean {
  const { slice, type, plainText, textContent, inheritedMarks, link } = options
  const isTextRewritten = plainText.replace(/\r\n?|\n/g, '') !== textContent
  const markup = plainText.replace(textContent, '')

  // A link whose address is written in the pasted text came from a text parser
  const isWrittenInText = (mark: Mark) =>
    isTextRewritten && !!mark.attrs.href && markup.includes(mark.attrs.href)

  // Only links added by a text parser conflict, not ones inherited from the cursor
  const isConflicting = (mark: Mark) =>
    !mark.isInSet(inheritedMarks) &&
    !!mark.attrs.href &&
    mark.attrs.href !== link.href &&
    mark.attrs.href !== link.value

  let found = false

  slice.content.descendants(node => {
    if (
      node.marks.some(mark => mark.type === type && (isWrittenInText(mark) || isConflicting(mark)))
    ) {
      found = true
    }

    return !found
  })

  return found
}

export function pasteHandler(options: PasteHandlerOptions): Plugin {
  return new Plugin({
    key: new PluginKey('handlePasteLink'),
    props: {
      handlePaste: (view, event, slice) => {
        const { shouldAutoLink } = options
        const { state } = view
        const { selection } = state
        const { empty } = selection

        if (empty) {
          return false
        }

        let textContent = ''

        slice.content.forEach(node => {
          textContent += node.textContent
        })

        const link = find(textContent, { defaultProtocol: options.defaultProtocol }).find(
          item => item.isLink && item.value === textContent,
        )

        if (
          !textContent ||
          !link ||
          (shouldAutoLink !== undefined && !shouldAutoLink(link.value))
        ) {
          return false
        }

        const { clipboardData } = event as ClipboardEvent

        if (
          !clipboardData?.getData('text/html') &&
          hasParsedLink({
            slice,
            type: options.type,
            plainText: clipboardData?.getData('text/plain') ?? '',
            textContent,
            inheritedMarks: selection.$from.marks(),
            link,
          })
        ) {
          return false
        }

        return options.editor.commands.setMark(options.type, {
          href: link.href,
        })
      },
    },
  })
}
