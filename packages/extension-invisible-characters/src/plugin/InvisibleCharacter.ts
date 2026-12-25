import type { Node as PMNode } from '@tiptap/pm/model'
import type { DecorationSet } from '@tiptap/pm/view'

import { createDecorationWidget } from './utils/create-decoration-widget.js'
import { textBetween } from './utils/text-between.js'

export interface InvisibleCharacterOptions {
  type: string
  predicate: (value: string) => boolean
  priority?: number
  content?: string
}

export class InvisibleCharacter {
  predicate: (value: string) => boolean

  content?: string

  type: string

  priority: number

  constructor(options: InvisibleCharacterOptions) {
    this.predicate = options.predicate
    this.type = options.type
    this.content = options.content
    this.priority = options.priority || 100
  }

  createDecoration(from: number, to: number, doc: PMNode, decorations: DecorationSet) {
    const added = textBetween(from, to, doc).flatMap(({ pos, text }) =>
      text
        .split('')
        .flatMap((char, i) =>
          this.test(char) ? [createDecorationWidget(pos + i, this.type, this.content)] : [],
        ),
    )

    // Change the set once, as every change copies it
    return decorations.add(doc, added)
  }

  test(value: string) {
    return this.predicate(value)
  }
}

export default InvisibleCharacter
