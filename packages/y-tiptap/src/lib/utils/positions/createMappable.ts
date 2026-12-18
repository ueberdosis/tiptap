import { StepMap } from 'prosemirror-transform'
import type { Mappable } from 'prosemirror-transform'

/** Lets a selection bookmark map its positions through a plain function. */
export const createMappable = (map: (pos: number) => number): Mappable => ({
  map,
  mapResult: pos => StepMap.empty.mapResult(map(pos)),
})
