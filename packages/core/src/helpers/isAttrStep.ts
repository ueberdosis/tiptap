import type { Step } from '@tiptap/pm/transform'

export function isAttrStep(step: Step): step is Step & { pos: number } {
  // The prototype ID works across copies of prosemirror-transform.
  return 'jsonID' in step && step.jsonID === 'attr'
}
