import { describe, expect, it } from 'vite-plus/test'

import { Fragment, h, jsx, jsxs } from './jsx-runtime.js'

describe('JSX Runtime', () => {
  describe('basic functionality', () => {
    it('should render a simple element tag', () => {
      const result = h('div', {})

      expect(result).toEqual(['div', {}])
    })

    it('should render an element with attributes', () => {
      const result = h('div', { class: 'container', id: 'main' })

      expect(result).toEqual(['div', { class: 'container', id: 'main' }])
    })

    it('should render slot tag as 0 (content hole)', () => {
      const result = h('slot', {})

      expect(result).toBe(0)
    })

    it('should keep a function component as a single child', () => {
      const Component = (props: any) => ['span', props]
      const component = h(Component, { class: 'test' })
      const result = h('div', { children: [component, 'text'] })

      expect(result).toEqual(['div', {}, ['span', { class: 'test' }], 'text'])
    })

    it('should throw error for svg elements', () => {
      expect(() => h('svg', {})).toThrow(
        'SVG elements are not supported in the JSX syntax, use the array syntax instead',
      )
    })
  })

  describe('single child rendering', () => {
    it('should render element with single text child', () => {
      const result = h('div', { children: 'Hello World' })

      expect(result).toEqual(['div', {}, 'Hello World'])
    })

    it('should render element with single child and attributes', () => {
      const child = h('span', { children: 'text' })
      const result = h('div', { class: 'container', children: child })

      expect(result).toEqual(['div', { class: 'container' }, ['span', {}, 'text']])
    })
  })

  describe('nested sibling rendering', () => {
    it('should render nested structures with multiple siblings at each level', () => {
      // Simulates complex nested JSX
      const innerChild1 = h('span', { children: 'Title' })
      const innerChild2 = h('span', { children: 'Value' })
      const middleChild = h('div', { class: 'stat', children: [innerChild1, innerChild2] })

      const result = h('div', { class: 'stats', children: [middleChild] })

      expect(result).toEqual([
        'div',
        { class: 'stats' },
        ['div', { class: 'stat' }, ['span', {}, 'Title'], ['span', {}, 'Value']],
      ])
    })

    it('should handle the issue example: stats card with nested siblings', () => {
      // This is the exact scenario from GitHub issue #6949
      const statTitle = jsx('div', { class: 'stat-title', children: 'Title' })
      const statValue = jsx('div', { class: 'stat-value', children: '1,000' })
      const stat = jsxs('div', { class: 'stat', children: [statTitle, statValue] })
      const result = jsx('div', { class: 'stats', children: stat })

      expect(result).toEqual([
        'div',
        { class: 'stats' },
        [
          'div',
          { class: 'stat' },
          ['div', { class: 'stat-title' }, 'Title'],
          ['div', { class: 'stat-value' }, '1,000'],
        ],
      ])
    })
  })

  describe('edge cases', () => {
    it('should handle empty children array', () => {
      const result = h('div', { children: [] })

      expect(result).toEqual(['div', {}])
    })

    it('should handle undefined children', () => {
      const result = h('div', { children: undefined })

      expect(result).toEqual(['div', {}])
    })

    it('should handle null children', () => {
      const result = h('div', { children: null })

      expect(result).toEqual(['div', {}])
    })

    it('should filter out null and undefined from children array', () => {
      const child1 = h('span', { children: 'A' })
      const child2 = h('span', { children: 'B' })
      const result = h('div', { children: [child1, null, child2, undefined] })

      expect(result).toEqual(['div', {}, ['span', {}, 'A'], ['span', {}, 'B']])
    })

    it('should handle array with all null/undefined children', () => {
      const result = h('div', { children: [null, undefined, null] })

      expect(result).toEqual(['div', {}])
    })
  })

  describe('Fragment component', () => {
    it('should return children array from Fragment', () => {
      const child1 = h('span', { children: 'A' })
      const child2 = h('span', { children: 'B' })
      const result = Fragment({ children: [child1, child2] })

      expect(result).toEqual([
        ['span', {}, 'A'],
        ['span', {}, 'B'],
      ])
    })

    it('should spread fragment children when nested', () => {
      const child1 = h('span', { children: 'A' })
      const child2 = h('span', { children: 'B' })
      const fragment = Fragment({ children: [child1, child2] })
      const result = h('div', { children: fragment })

      expect(result).toEqual(['div', {}, ['span', {}, 'A'], ['span', {}, 'B']])
    })

    it('should spread a Fragment between sibling elements', () => {
      const before = h('span', { children: 'Before' })
      const nestedFragment = Fragment({
        children: [h('span', { children: 'Inside A' }), h('span', { children: 'Inside B' })],
      })
      const fragment = Fragment({ children: [nestedFragment] })
      const after = h('span', { children: 'After' })
      const result = h('div', { children: [before, fragment, after] })

      expect(result).toEqual([
        'div',
        {},
        ['span', {}, 'Before'],
        ['span', {}, 'Inside A'],
        ['span', {}, 'Inside B'],
        ['span', {}, 'After'],
      ])
    })
  })

  describe('content hole (slot) integration', () => {
    it('should handle slot in nested structure', () => {
      const slot = h('slot', {})
      const inner = h('div', { class: 'inner', children: slot })
      const result = h('div', { class: 'outer', children: inner })

      expect(result).toEqual(['div', { class: 'outer' }, ['div', { class: 'inner' }, 0]])
    })
  })

  describe('mixed content', () => {
    it('should keep text and element siblings separate', () => {
      const element = jsx('strong', { children: 'bold' })
      const result = jsxs('p', { children: ['text', element] })

      expect(result).toEqual(['p', {}, 'text', ['strong', {}, 'bold']])
    })

    it('should keep text and slot siblings separate', () => {
      const slot = jsx('slot', {})
      const result = jsxs('div', { children: ['text', slot] })

      expect(result).toEqual(['div', {}, 'text', 0])
    })
  })

  describe('real-world scenarios', () => {
    it('should handle complex node rendering structure', () => {
      // Simulates a complex custom node like a callout with icon and content
      const icon = h('span', { class: 'icon', children: '📝' })
      const title = h('div', { class: 'title', children: 'Note' })
      const content = h('div', { class: 'content', children: h('slot', {}) })
      const header = h('div', { class: 'header', children: [icon, title] })

      const result = h('div', { class: 'callout', children: [header, content] })

      expect(result).toEqual([
        'div',
        { class: 'callout' },
        [
          'div',
          { class: 'header' },
          ['span', { class: 'icon' }, '📝'],
          ['div', { class: 'title' }, 'Note'],
        ],
        ['div', { class: 'content' }, 0],
      ])
    })
  })

  describe('JSX boundary handling', () => {
    it('should spread array of DOMOutputSpecArrays, not treat as single child', () => {
      // Array of multiple DOMOutputSpecArrays should be spread
      const children = [
        ['span', {}, 'A'],
        ['span', {}, 'B'],
      ] as any
      const result = h('div', { children })

      expect(result).toEqual(['div', {}, ['span', {}, 'A'], ['span', {}, 'B']])
    })

    it('should handle array starting with 0 as multiple children', () => {
      const children = [0, 'text'] as any
      const result = h('div', { children })

      expect(result).toEqual(['div', {}, 0, 'text'])
    })
  })
})
