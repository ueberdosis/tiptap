import type { Codemod, Edit, SgNode } from 'codemod:ast-grep'
import type JS from 'codemod:ast-grep/langs/javascript'
import type TS from 'codemod:ast-grep/langs/typescript'
import type TSX from 'codemod:ast-grep/langs/tsx'

const UNDO_REDO_SOURCES = new Set(['@tiptap/extensions', '@tiptap/extensions/undo-redo'])
const QUOTES = new Set(["'", '"'])

type Language = JS | TS | TSX

function formatImport(
  specifiers: string[],
  source: string,
  quote: string,
  semicolon: string,
  isTypeOnly: boolean,
): string {
  const typePrefix = isTypeOnly ? 'type ' : ''

  return `import ${typePrefix}{ ${specifiers.join(', ')} } from ${quote}${source}${quote}${semicolon}`
}

function hasTypeKeyword(node: SgNode<Language>): boolean {
  return node.children().some(child => child.kind() === 'type')
}

function formatUndoRedoSpecifier(specifier: SgNode<Language>): string {
  const aliasNode = specifier.field('alias')
  const localName = aliasNode ? aliasNode.text() : 'UndoRedo'
  const inlineType = hasTypeKeyword(specifier) ? 'type ' : ''

  return localName === 'UndoRedoExtension'
    ? `${inlineType}UndoRedoExtension`
    : `${inlineType}UndoRedoExtension as ${localName}`
}

function toCoreSpecifier(specifier: SgNode<Language>): string | null {
  const nameNode = specifier.field('name')
  const importedName = nameNode ? nameNode.text() : ''

  if (importedName === 'UndoRedo') {
    return formatUndoRedoSpecifier(specifier)
  }

  return importedName === 'UndoRedoOptions' ? specifier.text() : null
}

function parseImportSource(statement: SgNode<Language>): { quote: string; path: string } | null {
  const sourceNode = statement.field('source')

  if (!sourceNode) {
    return null
  }

  const rawSource = sourceNode.text()
  const quote = rawSource.slice(0, 1)
  const path = rawSource.slice(1, -1)

  return QUOTES.has(quote) && UNDO_REDO_SOURCES.has(path) ? { quote, path } : null
}

function partitionSpecifiers(namedImports: SgNode<Language>): {
  core: string[]
  remaining: string[]
} {
  const core: string[] = []
  const remaining: string[] = []

  for (const specifier of namedImports.findAll({ rule: { kind: 'import_specifier' } })) {
    const migrated = toCoreSpecifier(specifier)

    if (migrated) {
      core.push(migrated)
    } else {
      remaining.push(specifier.text())
    }
  }

  return { core, remaining }
}

function buildReplacement(
  statement: SgNode<Language>,
  source: { quote: string; path: string },
  core: string[],
  remaining: string[],
): string {
  const isTypeOnly = hasTypeKeyword(statement)
  const semicolon = statement.text().trimEnd().endsWith(';') ? ';' : ''
  const coreLine = formatImport(core, '@tiptap/core', source.quote, semicolon, isTypeOnly)

  if (remaining.length === 0) {
    return coreLine
  }

  const remainingLine = formatImport(remaining, source.path, source.quote, semicolon, isTypeOnly)

  return `${remainingLine}\n${coreLine}`
}

function migrateImportStatement(statement: SgNode<Language>): Edit | null {
  const source = parseImportSource(statement)
  const namedImports = statement.find({ rule: { kind: 'named_imports' } })

  if (!source || !namedImports) {
    return null
  }

  const { core, remaining } = partitionSpecifiers(namedImports)

  if (core.length === 0) {
    return null
  }

  return statement.replace(buildReplacement(statement, source, core, remaining))
}

const codemod: Codemod<Language> = async root => {
  const edits: Edit[] = []

  for (const statement of root.root().findAll({ rule: { kind: 'import_statement' } })) {
    const edit = migrateImportStatement(statement)

    if (edit) {
      edits.push(edit)
    }
  }

  return edits.length > 0 ? root.root().commitEdits(edits) : null
}

export default codemod
