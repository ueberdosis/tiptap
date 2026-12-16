import { readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const packageSpecifiers = new Map([
  ['@tiptap/vue-3', '@tiptap/vue'],
  ['@tiptap/extension-drag-handle-vue-3', '@tiptap/extension-drag-handle-vue'],
])

const baseNodePackages = new Map([
  ['@tiptap/extension-document', { oldName: 'Document', newName: 'DocumentExtension' }],
  ['@tiptap/extension-paragraph', { oldName: 'Paragraph', newName: 'ParagraphExtension' }],
  ['@tiptap/extension-text', { oldName: 'Text', newName: 'TextExtension' }],
])

const skippedDirectories = new Set(['.git', 'build', 'dist', 'node_modules'])

function getScriptKind(attrs) {
  const langMatch = attrs.match(/\blang\s*=\s*['"]?([a-zA-Z0-9_-]+)['"]?/i)
  const lang = langMatch?.[1]?.toLowerCase()
  if (lang === 'tsx') return ts.ScriptKind.TSX
  if (lang === 'jsx') return ts.ScriptKind.JSX
  if (lang === 'ts') return ts.ScriptKind.TS
  return ts.ScriptKind.JS
}

function getQuote(rawLiteral) {
  return rawLiteral.startsWith('"') ? '"' : "'"
}

function mapNamedSpecifiers(elements, oldName, newName) {
  const specifiers = []

  for (const element of elements) {
    const specType = element.isTypeOnly ? 'type ' : ''
    const imported = element.propertyName ? element.propertyName.text : element.name.text
    const local = element.name.text

    if (imported === oldName || imported === 'default') {
      specifiers.push(
        local === newName ? `${specType}${newName}` : `${specType}${newName} as ${local}`,
      )
    } else if (element.propertyName) {
      specifiers.push(`${specType}${imported} as ${local}`)
    } else {
      specifiers.push(`${specType}${local}`)
    }
  }

  return specifiers
}

function rewriteBaseNodeImport(node, sourceFile, mapping, filePath) {
  const rawModule = node.moduleSpecifier.getText(sourceFile)
  const quote = getQuote(rawModule)
  const fullText = node.getText(sourceFile)
  const semicolon = fullText.endsWith(';') ? ';' : ''
  const clause = node.importClause

  // Bare side-effect import: `import '@tiptap/extension-text'` -> remove
  if (!clause) {
    return ''
  }

  // Namespace import: `import * as Nodes from '@tiptap/extension-text'` -> cannot rewrite safely
  if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
    const location = filePath ? `${filePath}: ` : ''
    console.warn(
      `[tiptap-v4-migration] ${location}Namespace import "${fullText}" cannot be migrated automatically; update it to import ${mapping.newName} from '@tiptap/core'.`,
    )
    return null
  }

  const { oldName, newName } = mapping
  const typePrefix = clause.isTypeOnly ? 'type ' : ''
  const specifiers = []

  if (clause.name) {
    const defaultLocal = clause.name.text
    specifiers.push(defaultLocal === newName ? newName : `${newName} as ${defaultLocal}`)
  }

  if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
    specifiers.push(...mapNamedSpecifiers(clause.namedBindings.elements, oldName, newName))
  }

  return `import ${typePrefix}{ ${specifiers.join(', ')} } from ${quote}@tiptap/core${quote}${semicolon}`
}

function rewriteBaseNodeExport(node, sourceFile, mapping, filePath) {
  const rawModule = node.moduleSpecifier.getText(sourceFile)
  const quote = getQuote(rawModule)
  const fullText = node.getText(sourceFile)
  const semicolon = fullText.endsWith(';') ? ';' : ''

  if (!node.exportClause || !ts.isNamedExports(node.exportClause)) {
    const location = filePath ? `${filePath}: ` : ''
    console.warn(
      `[tiptap-v4-migration] ${location}Wildcard re-export "${fullText}" cannot be migrated automatically; update it to re-export ${mapping.newName} from '@tiptap/core'.`,
    )
    return null
  }

  const typePrefix = node.isTypeOnly ? 'type ' : ''
  const specifiers = mapNamedSpecifiers(
    node.exportClause.elements,
    mapping.oldName,
    mapping.newName,
  )

  return `export ${typePrefix}{ ${specifiers.join(', ')} } from ${quote}@tiptap/core${quote}${semicolon}`
}

function expandSideEffectRemovalRange(content, start, end) {
  let lineStart = start
  while (lineStart > 0 && (content[lineStart - 1] === ' ' || content[lineStart - 1] === '\t')) {
    lineStart -= 1
  }

  const atLineStart = lineStart === 0 || content[lineStart - 1] === '\n'
  if (!atLineStart) {
    return { start, end }
  }

  let lineEnd = end
  while (lineEnd < content.length && (content[lineEnd] === ' ' || content[lineEnd] === '\t')) {
    lineEnd += 1
  }

  if (content.startsWith('\r\n', lineEnd)) {
    return { start: lineStart, end: lineEnd + 2 }
  }

  if (content[lineEnd] === '\n') {
    return { start: lineStart, end: lineEnd + 1 }
  }

  return { start: lineStart, end: lineEnd }
}

function transformScriptContent(content, scriptKind, filePath) {
  const sourceFile = ts.createSourceFile(
    'script.ts',
    content,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  )
  const edits = []

  function addStringReplacement(stringNode, replacement) {
    const raw = stringNode.getText(sourceFile)
    const quote = getQuote(raw)
    edits.push({
      start: stringNode.getStart(sourceFile),
      end: stringNode.getEnd(),
      text: `${quote}${replacement}${quote}`,
    })
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const pkg = node.moduleSpecifier.text
      const baseMapping = baseNodePackages.get(pkg)

      if (baseMapping) {
        const rewritten = rewriteBaseNodeImport(node, sourceFile, baseMapping, filePath)
        if (rewritten !== null) {
          const range =
            rewritten === ''
              ? expandSideEffectRemovalRange(content, node.getStart(sourceFile), node.getEnd())
              : { start: node.getStart(sourceFile), end: node.getEnd() }
          edits.push({ start: range.start, end: range.end, text: rewritten })
        }
        return
      }

      const vueReplacement = packageSpecifiers.get(pkg)
      if (vueReplacement) {
        addStringReplacement(node.moduleSpecifier, vueReplacement)
      }
      return
    }

    if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const pkg = node.moduleSpecifier.text
      const baseMapping = baseNodePackages.get(pkg)

      if (baseMapping) {
        const rewritten = rewriteBaseNodeExport(node, sourceFile, baseMapping, filePath)
        if (rewritten !== null) {
          edits.push({
            start: node.getStart(sourceFile),
            end: node.getEnd(),
            text: rewritten,
          })
        }
        return
      }

      const vueReplacement = packageSpecifiers.get(pkg)
      if (vueReplacement) {
        addStringReplacement(node.moduleSpecifier, vueReplacement)
      }
      return
    }

    if (ts.isCallExpression(node) && node.arguments.length >= 1) {
      const firstArg = node.arguments[0]
      if (ts.isStringLiteral(firstArg)) {
        const isDynamicImport = node.expression.kind === ts.SyntaxKind.ImportKeyword
        const isRequire = ts.isIdentifier(node.expression) && node.expression.text === 'require'

        if (isDynamicImport || isRequire) {
          const pkg = firstArg.text
          const vueReplacement = packageSpecifiers.get(pkg)
          if (vueReplacement) {
            addStringReplacement(firstArg, vueReplacement)
          } else if (baseNodePackages.has(pkg)) {
            const mapping = baseNodePackages.get(pkg)
            const location = filePath ? `${filePath}: ` : ''
            console.warn(
              `[tiptap-v4-migration] ${location}Dynamic/require import "${node.getText(sourceFile)}" cannot be migrated automatically; update it to use ${mapping.newName} from '@tiptap/core'.`,
            )
          }
        }
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(sourceFile)

  if (edits.length === 0) {
    return content
  }

  edits.sort((a, b) => a.start - b.start)
  return edits.reduceRight(
    (result, edit) => `${result.slice(0, edit.start)}${edit.text}${result.slice(edit.end)}`,
    content,
  )
}

/** Rewrites known Tiptap v4 package imports inside Vue script blocks using TypeScript's AST parser. */
export function transformVueSource(source, filePath) {
  const lower = source.toLowerCase()
  const parts = []
  let cursor = 0

  while (cursor < source.length) {
    const openStart = lower.indexOf('<script', cursor)
    if (openStart === -1) {
      parts.push(source.slice(cursor))
      break
    }

    const afterTag = lower[openStart + 7]
    if (afterTag && !/[\s/>]/.test(afterTag)) {
      parts.push(source.slice(cursor, openStart + 7))
      cursor = openStart + 7
      continue
    }

    const openEnd = source.indexOf('>', openStart + 7)
    if (openEnd === -1) {
      parts.push(source.slice(cursor))
      break
    }

    const closeStart = lower.indexOf('</script', openEnd + 1)
    if (closeStart === -1) {
      parts.push(source.slice(cursor))
      break
    }

    const closeEnd = source.indexOf('>', closeStart + 8)
    if (closeEnd === -1) {
      parts.push(source.slice(cursor))
      break
    }

    const attrs = source.slice(openStart + 7, openEnd)
    const content = source.slice(openEnd + 1, closeStart)
    const transformed = transformScriptContent(content, getScriptKind(attrs), filePath)

    parts.push(source.slice(cursor, openEnd + 1))
    parts.push(transformed)
    parts.push(source.slice(closeStart, closeEnd + 1))
    cursor = closeEnd + 1
  }

  return parts.join('')
}

async function findVueFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!skippedDirectories.has(entry.name)) {
        files.push(...(await findVueFiles(resolve(directory, entry.name))))
      }

      continue
    }

    if (entry.isFile() && entry.name.endsWith('.vue')) {
      files.push(resolve(directory, entry.name))
    }
  }

  return files
}

async function migrateVueFiles(directory) {
  const files = await findVueFiles(directory)

  for (const file of files) {
    const source = await readFile(file, 'utf8')
    const transformedSource = transformVueSource(source, file)

    if (transformedSource !== source) {
      await writeFile(file, transformedSource)
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await migrateVueFiles(resolve(process.argv[2] ?? process.cwd()))
}
