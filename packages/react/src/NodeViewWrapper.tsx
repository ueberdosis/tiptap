import React from 'react'

import { useReactNodeView } from './useReactNodeView.js'

export interface NodeViewWrapperProps {
  [key: string]: any
  as?: React.ElementType
}

export const NodeViewWrapper: React.FC<NodeViewWrapperProps> = React.forwardRef(
  ({ as: Tag = 'div', onDragStart: userOnDragStart, style, ...rest }, ref) => {
    const { onDragStart } = useReactNodeView()

    return (
      // @ts-ignore
      <Tag
        {...rest}
        ref={ref}
        data-node-view-wrapper=""
        onDragStart={(event: any) => {
          onDragStart?.(event)
          userOnDragStart?.(event)
        }}
        style={{
          whiteSpace: 'normal',
          ...style,
        }}
      />
    )
  },
)
