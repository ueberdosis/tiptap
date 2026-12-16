import type { DOMOutputSpec, MarkSpec, NodeSpec, SchemaSpec, TagParseRule } from '@tiptap/pm/model'

import type { Editor, MarkConfig, NodeConfig } from '../index.js'
import type { AnyConfig, ExtensionAttribute, Extensions } from '../types.js'
import { callOrReturn } from '../utilities/callOrReturn.js'
import { isEmptyObject } from '../utilities/isEmptyObject.js'
import { getAttributesFromExtensions } from './getAttributesFromExtensions.js'
import { getExtensionField } from './getExtensionField.js'
import { getRenderedAttributes } from './getRenderedAttributes.js'
import { injectExtensionAttributesToParseRule } from './injectExtensionAttributesToParseRule.js'
import { splitExtensions } from './splitExtensions.js'

function cleanUpSchemaItem<T>(data: T) {
  return Object.fromEntries(
    // @ts-ignore
    Object.entries(data).filter(([key, value]) => {
      if (key === 'attrs' && isEmptyObject(value as object | undefined)) {
        return false
      }

      return value !== null && value !== undefined
    }),
  ) as T
}

/**
 * Builds an attribute spec tuple for ProseMirror schema from an extension attribute.
 * @param extensionAttribute The extension attribute to build the spec for
 * @returns A tuple of [attributeName, spec]
 */
function buildAttributeSpec(
  extensionAttribute: ReturnType<typeof getAttributesFromExtensions>[number],
): [string, Record<string, any>] {
  const spec: Record<string, any> = {}

  // Only include 'default' if the attribute is not required and default is set on the attribute
  if (
    !extensionAttribute?.attribute?.isRequired &&
    'default' in (extensionAttribute?.attribute || {})
  ) {
    spec.default = extensionAttribute.attribute.default
  }

  // Only include 'validate' if it's defined
  if (extensionAttribute?.attribute?.validate !== undefined) {
    spec.validate = extensionAttribute.attribute.validate
  }

  return [extensionAttribute.name, spec]
}

function normalizeDOMOutputSpec(spec: DOMOutputSpec): DOMOutputSpec {
  if (!Array.isArray(spec) || spec.length < 2) {
    return spec
  }

  const second = spec[1]
  const hasAttrs =
    second !== null &&
    typeof second === 'object' &&
    !Array.isArray(second) &&
    !('nodeType' in second)

  let attrs = second
  let changed = false

  if (hasAttrs) {
    const record = second as Record<string, unknown>
    for (const [key, value] of Object.entries(record)) {
      if (typeof value === 'boolean') {
        if (!changed) {
          attrs = { ...record }
          changed = true
        }
        ;(attrs as Record<string, unknown>)[key] = String(value)
      }
    }
  }

  const startIndex = hasAttrs ? 2 : 1
  const normalizedChildren: unknown[] = []
  let childrenChanged = false

  for (let index = startIndex; index < spec.length; index += 1) {
    const child = spec[index]
    const normalizedChild = Array.isArray(child)
      ? normalizeDOMOutputSpec(child as DOMOutputSpec)
      : child
    if (normalizedChild !== child) {
      childrenChanged = true
    }
    normalizedChildren.push(normalizedChild)
  }

  if (!changed && !childrenChanged) {
    return spec
  }

  return (
    hasAttrs ? [spec[0], attrs, ...normalizedChildren] : [spec[0], ...normalizedChildren]
  ) as DOMOutputSpec
}

/**
 * Builds schema specifications without compiling content expressions.
 * @param extensions An array of Tiptap extensions
 * @param editor The editor instance
 * @param allAttributes The effective attributes used for schema and DOM behavior
 * @returns The node and mark specifications
 */
export function getSchemaSpecByResolvedExtensions(
  extensions: Extensions,
  editor?: Editor,
  allAttributes: ExtensionAttribute[] = getAttributesFromExtensions(extensions),
) {
  const { nodeExtensions, markExtensions } = splitExtensions(extensions)
  const topNode = nodeExtensions.find(extension => getExtensionField(extension, 'topNode'))?.name

  const nodes: Record<string, NodeSpec> = Object.fromEntries(
    nodeExtensions.map(extension => {
      const extensionAttributes = allAttributes.filter(
        attribute => attribute.type === extension.name,
      )
      const context = {
        name: extension.name,
        options: extension.options,
        storage: extension.storage,
        editor,
      }

      const extraNodeFields = extensions.reduce((fields, e) => {
        const extendNodeSchema = getExtensionField<AnyConfig['extendNodeSchema']>(
          e,
          'extendNodeSchema',
          context,
        )

        return {
          ...fields,
          ...(extendNodeSchema ? extendNodeSchema(extension) : {}),
        }
      }, {})

      const schema: NodeSpec = cleanUpSchemaItem({
        ...extraNodeFields,
        content: callOrReturn(
          getExtensionField<NodeConfig['content']>(extension, 'content', context),
        ),
        marks: callOrReturn(getExtensionField<NodeConfig['marks']>(extension, 'marks', context)),
        group: callOrReturn(getExtensionField<NodeConfig['group']>(extension, 'group', context)),
        inline: callOrReturn(getExtensionField<NodeConfig['inline']>(extension, 'inline', context)),
        atom: callOrReturn(getExtensionField<NodeConfig['atom']>(extension, 'atom', context)),
        selectable: callOrReturn(
          getExtensionField<NodeConfig['selectable']>(extension, 'selectable', context),
        ),
        draggable: callOrReturn(
          getExtensionField<NodeConfig['draggable']>(extension, 'draggable', context),
        ),
        code: callOrReturn(getExtensionField<NodeConfig['code']>(extension, 'code', context)),
        whitespace: callOrReturn(
          getExtensionField<NodeConfig['whitespace']>(extension, 'whitespace', context),
        ),
        linebreakReplacement: callOrReturn(
          getExtensionField<NodeConfig['linebreakReplacement']>(
            extension,
            'linebreakReplacement',
            context,
          ),
        ),
        defining: callOrReturn(
          getExtensionField<NodeConfig['defining']>(extension, 'defining', context),
        ),
        isolating: callOrReturn(
          getExtensionField<NodeConfig['isolating']>(extension, 'isolating', context),
        ),
        attrs: Object.fromEntries(extensionAttributes.map(buildAttributeSpec)),
      })

      const parseHTML = callOrReturn(
        getExtensionField<NodeConfig['parseHTML']>(extension, 'parseHTML', context),
      )

      if (parseHTML) {
        schema.parseDOM = parseHTML.map(parseRule =>
          injectExtensionAttributesToParseRule(parseRule, extensionAttributes),
        ) as TagParseRule[]
      }

      const renderHTML = getExtensionField<NodeConfig['renderHTML']>(
        extension,
        'renderHTML',
        context,
      )

      if (renderHTML) {
        schema.toDOM = node =>
          normalizeDOMOutputSpec(
            renderHTML({
              node,
              HTMLAttributes: getRenderedAttributes(node, extensionAttributes),
            }),
          )
      }

      const renderText = getExtensionField<NodeConfig['renderText']>(
        extension,
        'renderText',
        context,
      )

      if (renderText) {
        schema.toText = renderText
      }

      return [extension.name, schema]
    }),
  )

  const marks: Record<string, MarkSpec> = Object.fromEntries(
    markExtensions.map(extension => {
      const extensionAttributes = allAttributes.filter(
        attribute => attribute.type === extension.name,
      )
      const context = {
        name: extension.name,
        options: extension.options,
        storage: extension.storage,
        editor,
      }

      const extraMarkFields = extensions.reduce((fields, e) => {
        const extendMarkSchema = getExtensionField<AnyConfig['extendMarkSchema']>(
          e,
          'extendMarkSchema',
          context,
        )

        return {
          ...fields,
          ...(extendMarkSchema ? extendMarkSchema(extension as any) : {}),
        }
      }, {})

      const schema: MarkSpec = cleanUpSchemaItem({
        ...extraMarkFields,
        inclusive: callOrReturn(
          getExtensionField<MarkConfig['inclusive']>(extension, 'inclusive', context),
        ),
        excludes: callOrReturn(
          getExtensionField<MarkConfig['excludes']>(extension, 'excludes', context),
        ),
        group: callOrReturn(getExtensionField<MarkConfig['group']>(extension, 'group', context)),
        spanning: callOrReturn(
          getExtensionField<MarkConfig['spanning']>(extension, 'spanning', context),
        ),
        code: callOrReturn(getExtensionField<MarkConfig['code']>(extension, 'code', context)),
        attrs: Object.fromEntries(extensionAttributes.map(buildAttributeSpec)),
      })

      const parseHTML = callOrReturn(
        getExtensionField<MarkConfig['parseHTML']>(extension, 'parseHTML', context),
      )

      if (parseHTML) {
        schema.parseDOM = parseHTML.map(parseRule =>
          injectExtensionAttributesToParseRule(parseRule, extensionAttributes),
        )
      }

      const renderHTML = getExtensionField<MarkConfig['renderHTML']>(
        extension,
        'renderHTML',
        context,
      )

      if (renderHTML) {
        schema.toDOM = mark =>
          normalizeDOMOutputSpec(
            renderHTML({
              mark,
              HTMLAttributes: getRenderedAttributes(mark, extensionAttributes),
            }),
          )
      }

      return [extension.name, schema]
    }),
  )

  return {
    topNode,
    nodes,
    marks,
  } satisfies SchemaSpec
}
