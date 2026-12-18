import { readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageSpecifiers = new Map([
  ['@tiptap/vue-3', '@tiptap/vue'],
  ['@tiptap/extension-drag-handle-vue-3', '@tiptap/extension-drag-handle-vue'],
])

const undoRedoSources = new Set(['@tiptap/extensions', '@tiptap/extensions/undo-redo'])
const stringQuotes = new Set(["'", '"', '`'])

const scriptPattern = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
const skippedDirectories = new Set(['.git', 'build', 'dist', 'node_modules'])

function skipTrivia(source, start) {
  let index = start

  while (index < source.length) {
    if (/\s/.test(source[index])) {
      index += 1
      continue
    }

    if (source.startsWith('//', index)) {
      const lineEnd = source.indexOf('\n', index + 2)
      index = lineEnd === -1 ? source.length : lineEnd + 1
      continue
    }

    if (source.startsWith('/*', index)) {
      const commentEnd = source.indexOf('*/', index + 2)
      index = commentEnd === -1 ? source.length : commentEnd + 2
      continue
    }

    break
  }

  return index
}

function readStringEnd(source, start) {
  const quote = source[start]

  for (let index = start + 1; index < source.length; index += 1) {
    if (source[index] === '\\') {
      index += 1
      continue
    }

    if (source[index] === quote) {
      return index
    }
  }

  return source.length
}

function readIdentifierEnd(source, start) {
  let index = start

  while (index < source.length && /[\w$]/.test(source[index])) {
    index += 1
  }

  return index
}

function isIdentifierStart(character) {
  return /[A-Za-z_$]/.test(character)
}

function getSpecifierEdit(source, start) {
  const quote = source[start]

  if (quote !== "'" && quote !== '"') {
    return null
  }

  const end = readStringEnd(source, start)
  const specifier = source.slice(start + 1, end)
  const replacement = packageSpecifiers.get(specifier)

  if (!replacement || end === source.length) {
    return null
  }

  return {
    end: end + 1,
    start,
    text: `${quote}${replacement}${quote}`,
  }
}

function findSpecifier(source, start, requiresCall) {
  let index = skipTrivia(source, start)

  if (requiresCall) {
    if (source[index] !== '(') {
      return null
    }

    index = skipTrivia(source, index + 1)
  }

  return getSpecifierEdit(source, index)
}

function findImportedSpecifier(source, start, limit = source.length) {
  const end = limit === -1 ? source.length : limit

  for (let index = start; index < end; index += 1) {
    if (source.startsWith('//', index)) {
      const lineEnd = source.indexOf('\n', index + 2)
      index = lineEnd === -1 ? source.length : lineEnd
      continue
    }

    if (source.startsWith('/*', index)) {
      const commentEnd = source.indexOf('*/', index + 2)
      index = commentEnd === -1 ? source.length : commentEnd + 1
      continue
    }

    if (source[index] === "'" || source[index] === '"' || source[index] === '`') {
      index = readStringEnd(source, index)
      continue
    }

    if (isIdentifierStart(source[index])) {
      const end = readIdentifierEnd(source, index)

      if (source.slice(index, end) === 'from') {
        return findSpecifier(source, end, false)
      }

      index = end - 1
    }
  }

  return null
}

function formatNamedImport(specifiers, sourcePath, quote, semicolon, isTypeOnly) {
  const typePrefix = isTypeOnly ? 'type ' : ''
  const joined = specifiers.join(', ')
  const closingSpace = joined.endsWith('\n') ? '' : ' '

  return `import ${typePrefix}{ ${joined}${closingSpace}} from ${quote}${sourcePath}${quote}${semicolon}`
}

function readNamedSpecifiers(source, openBrace) {
  const rawSpecifiers = []
  let index = skipTrivia(source, openBrace + 1)
  let partStart = index

  while (index < source.length) {
    const next = skipTrivia(source, index)

    if (next !== index) {
      index = next
      continue
    }

    const character = source[index]

    if (character === ',' || character === '}') {
      const part = source.slice(partStart, index).trim()

      if (part) {
        rawSpecifiers.push(part)
      }

      if (character === '}') {
        return { closeBrace: index, rawSpecifiers }
      }

      index = skipTrivia(source, index + 1)
      partStart = index
      continue
    }

    index += 1
  }

  return null
}

function readImportClause(source, afterImport) {
  let index = skipTrivia(source, afterImport)
  let isTypeOnly = false

  if (isIdentifierStart(source[index])) {
    const wordEnd = readIdentifierEnd(source, index)

    if (source.slice(index, wordEnd) === 'type') {
      isTypeOnly = true
      index = skipTrivia(source, wordEnd)
    }
  }

  if (source[index] !== '{') {
    return null
  }

  const parsed = readNamedSpecifiers(source, index)

  return parsed ? { isTypeOnly, ...parsed } : null
}

function readFromSource(source, afterBrace) {
  const fromStart = skipTrivia(source, afterBrace)

  if (!isIdentifierStart(source[fromStart])) {
    return null
  }

  const fromEnd = readIdentifierEnd(source, fromStart)

  if (source.slice(fromStart, fromEnd) !== 'from') {
    return null
  }

  const stringStart = skipTrivia(source, fromEnd)
  const quote = source[stringStart]

  if (quote !== "'" && quote !== '"') {
    return null
  }

  const stringEnd = readStringEnd(source, stringStart)

  if (stringEnd === source.length) {
    return null
  }

  const path = source.slice(stringStart + 1, stringEnd)

  return undoRedoSources.has(path) ? { quote, path, stringEnd } : null
}

function parseNamedSpecifier(specifier) {
  const cleaned = specifier.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ' ').trim()
  const match =
    /^(type\s+)?([$A-Za-z_][$A-Za-z0-9_]*)(?:\s+as\s+([$A-Za-z_][$A-Za-z0-9_]*))?$/.exec(cleaned)

  return {
    cleaned,
    inlineType: match?.[1] ?? '',
    importedName: match?.[2],
    alias: match?.[3],
  }
}

function retainSpecifier(specifier) {
  const withoutBlockComments = specifier.replace(/\/\*[\s\S]*?\*\//g, '')

  return /\/\/[^\n]*$/.test(withoutBlockComments) ? `${specifier}\n` : specifier
}

function splitUndoRedoSpecifiers(rawSpecifiers) {
  const remaining = []
  const core = []

  for (const specifier of rawSpecifiers) {
    const { cleaned, inlineType, importedName, alias } = parseNamedSpecifier(specifier)

    if (importedName === 'UndoRedo') {
      const localName = alias ?? 'UndoRedo'
      const formatted =
        localName === 'UndoRedoExtension'
          ? `${inlineType}UndoRedoExtension`
          : `${inlineType}UndoRedoExtension as ${localName}`

      core.push(formatted)
    } else if (importedName === 'UndoRedoOptions') {
      core.push(cleaned)
    } else {
      remaining.push(retainSpecifier(specifier))
    }
  }

  return { remaining, core }
}

function getUndoRedoImportEdit(source, importStart, afterImport) {
  const clause = readImportClause(source, afterImport)
  const fromSource = clause ? readFromSource(source, clause.closeBrace + 1) : null

  if (!clause || !fromSource) {
    return null
  }

  const { remaining, core } = splitUndoRedoSpecifiers(clause.rawSpecifiers)

  if (core.length === 0) {
    return null
  }

  const hasSemicolon = source[fromSource.stringEnd + 1] === ';'
  const semicolon = hasSemicolon ? ';' : ''
  const end = fromSource.stringEnd + (hasSemicolon ? 2 : 1)
  const lines = remaining.length
    ? [
        formatNamedImport(
          remaining,
          fromSource.path,
          fromSource.quote,
          semicolon,
          clause.isTypeOnly,
        ),
        formatNamedImport(core, '@tiptap/core', fromSource.quote, semicolon, clause.isTypeOnly),
      ]
    : [formatNamedImport(core, '@tiptap/core', fromSource.quote, semicolon, clause.isTypeOnly)]

  return { start: importStart, end, text: lines.join('\n') }
}

function skipIgnorableToken(source, index) {
  if (source.startsWith('//', index)) {
    const lineEnd = source.indexOf('\n', index + 2)
    return lineEnd === -1 ? source.length : lineEnd + 1
  }

  if (source.startsWith('/*', index)) {
    const commentEnd = source.indexOf('*/', index + 2)
    return commentEnd === -1 ? source.length : commentEnd + 2
  }

  if (stringQuotes.has(source[index])) {
    return readStringEnd(source, index) + 1
  }

  return -1
}

function getStatementEdit(source, identifier, index, end) {
  if (identifier === 'import') {
    return (
      getUndoRedoImportEdit(source, index, end) ??
      findSpecifier(source, end, source[skipTrivia(source, end)] === '(') ??
      findImportedSpecifier(source, end)
    )
  }

  if (identifier === 'export') {
    return findImportedSpecifier(source, end, source.indexOf('\n', end))
  }

  if (identifier === 'require') {
    return findSpecifier(source, end, true)
  }

  return null
}

function replacePackageSpecifiers(source) {
  const edits = []

  for (let index = 0; index < source.length;) {
    const skipped = skipIgnorableToken(source, index)

    if (skipped !== -1) {
      index = skipped
      continue
    }

    if (!isIdentifierStart(source[index])) {
      index += 1
      continue
    }

    const end = readIdentifierEnd(source, index)
    const previous = source.slice(0, index).trimEnd().at(-1)

    if (previous === '.') {
      index = end
      continue
    }

    const edit = getStatementEdit(source, source.slice(index, end), index, end)

    if (edit) {
      edits.push(edit)
      index = edit.end
      continue
    }

    index = end
  }

  return edits.reduceRight(
    (result, edit) => `${result.slice(0, edit.start)}${edit.text}${result.slice(edit.end)}`,
    source,
  )
}

/** Rewrites known Tiptap package specifiers inside Vue script blocks. */
export function transformVueSource(source) {
  return source.replace(scriptPattern, (script, content) =>
    script.replace(content, replacePackageSpecifiers(content)),
  )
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
    const transformedSource = transformVueSource(source)

    if (transformedSource !== source) {
      await writeFile(file, transformedSource)
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await migrateVueFiles(resolve(process.argv[2] ?? process.cwd()))
}
