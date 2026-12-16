import type { Codemod, Edit } from 'codemod:ast-grep'
import type JS from 'codemod:ast-grep/langs/javascript'
import type JSONLang from 'codemod:ast-grep/langs/json'
import type TS from 'codemod:ast-grep/langs/typescript'
import type TSX from 'codemod:ast-grep/langs/tsx'

const BASE_NODE_PACKAGES = new Map<string, { oldName: string; newName: string }>([
  ['@tiptap/extension-document', { oldName: 'Document', newName: 'DocumentExtension' }],
  ['@tiptap/extension-paragraph', { oldName: 'Paragraph', newName: 'ParagraphExtension' }],
  ['@tiptap/extension-text', { oldName: 'Text', newName: 'TextExtension' }],
])

const DEPENDENCY_SECTIONS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const

type Language = JS | TS | TSX | JSONLang

function rewriteImportStatement(
  statementText: string,
  oldName: string,
  newName: string,
): string | null {
  const match = statementText.match(
    /^import\s+(type\s+)?([\s\S]+?)\s+from\s+(['"])@tiptap\/extension-(?:document|paragraph|text)\3(;?)$/,
  )

  if (!match) {
    return null
  }

  const [, typePrefix = '', clauseRaw = '', quote = "'", semicolon = ''] = match
  const clause = clauseRaw.trim()

  // Named-only import: `import { ... } from '...'` or `import type { ... } from '...'`
  if (clause.startsWith('{') && clause.endsWith('}')) {
    const inner = clause.slice(1, -1)
    const specifiers = inner
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
      .map(spec => {
        const specMatch = spec.match(/^(type\s+)?([A-Za-z0-9_$]+)(?:\s+as\s+([A-Za-z0-9_$]+))?$/)
        if (!specMatch) {
          return spec
        }

        const [, specType = '', imported, local] = specMatch
        if (imported !== oldName && imported !== 'default') {
          return spec
        }

        const targetLocal = local ?? oldName
        return targetLocal === newName
          ? `${specType}${newName}`
          : `${specType}${newName} as ${targetLocal}`
      })

    return `import ${typePrefix}{ ${specifiers.join(', ')} } from ${quote}@tiptap/core${quote}${semicolon}`
  }

  // Default + optional named import: `import Document from '...'` or `import Paragraph, { type ParagraphOptions } from '...'`
  const defaultAndNamed = clause.match(/^([A-Za-z0-9_$]+)(?:\s*,\s*\{([\s\S]*)\})?$/)
  if (!defaultAndNamed) {
    return null
  }

  const [, defaultLocal = '', namedInner] = defaultAndNamed
  const specifiers: string[] = [
    defaultLocal === newName ? newName : `${newName} as ${defaultLocal}`,
  ]

  if (namedInner) {
    for (const spec of namedInner
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)) {
      const specMatch = spec.match(/^(type\s+)?([A-Za-z0-9_$]+)(?:\s+as\s+([A-Za-z0-9_$]+))?$/)
      if (!specMatch) {
        specifiers.push(spec)
        continue
      }

      const [, specType = '', imported, local] = specMatch
      if (imported === oldName || imported === 'default') {
        const targetLocal = local ?? oldName
        specifiers.push(
          targetLocal === newName
            ? `${specType}${newName}`
            : `${specType}${newName} as ${targetLocal}`,
        )
      } else {
        specifiers.push(spec)
      }
    }
  }

  return `import ${typePrefix}{ ${specifiers.join(', ')} } from ${quote}@tiptap/core${quote}${semicolon}`
}

function migratePackageJson(source: string): string | null {
  let parsed: Record<string, unknown>

  try {
    parsed = JSON.parse(source) as Record<string, unknown>
  } catch {
    return null
  }

  let changed = false
  let hasCoreDep = false
  let firstRemovedSection: Record<string, unknown> | null = null
  let firstRemovedVersion: unknown

  for (const section of DEPENDENCY_SECTIONS) {
    const deps = parsed[section]
    if (!deps || typeof deps !== 'object' || Array.isArray(deps)) {
      continue
    }

    const record = deps as Record<string, unknown>
    if ('@tiptap/core' in record) {
      hasCoreDep = true
    }

    for (const pkg of BASE_NODE_PACKAGES.keys()) {
      if (pkg in record) {
        if (!firstRemovedSection) {
          firstRemovedSection = record
          firstRemovedVersion = record[pkg]
        }
        delete record[pkg]
        changed = true
      }
    }
  }

  if (changed && !hasCoreDep && firstRemovedSection && typeof firstRemovedVersion === 'string') {
    firstRemovedSection['@tiptap/core'] = firstRemovedVersion
  }

  if (!changed) {
    return null
  }

  const indentMatch = source.match(/\n([ \t]+)"/)
  const indent = indentMatch ? indentMatch[1] : '  '
  const trailingNewline = source.endsWith('\n') ? '\n' : ''

  return `${JSON.stringify(parsed, null, indent)}${trailingNewline}`
}

const codemod: Codemod<Language> = async root => {
  const rootNode = root.root()
  const source = rootNode.text()

  // Handle package.json manifests cleanly via JSON parsing
  if (rootNode.kind() === 'document') {
    return migratePackageJson(source)
  }

  const edits: Edit[] = []
  const jsRoot = rootNode as unknown as ReturnType<Parameters<Codemod<JS | TS | TSX>>[0]['root']>

  jsRoot.findAll({ rule: { kind: 'import_statement' } }).forEach(node => {
    const text = node.text()
    const sourceMatch = text.match(
      /from\s+['"](@tiptap\/extension-(?:document|paragraph|text))['"]/,
    )
    const pkgName = sourceMatch?.[1]

    if (!pkgName) {
      return
    }

    const mapping = BASE_NODE_PACKAGES.get(pkgName)
    if (!mapping) {
      return
    }

    const rewritten = rewriteImportStatement(text, mapping.oldName, mapping.newName)
    if (rewritten && rewritten !== text) {
      edits.push(node.replace(rewritten))
    }
  })

  return edits.length > 0 ? rootNode.commitEdits(edits) : null
}

export default codemod
