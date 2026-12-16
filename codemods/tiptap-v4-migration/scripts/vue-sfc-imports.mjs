import { readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageSpecifiers = new Map([
  ['@tiptap/vue-3', '@tiptap/vue'],
  ['@tiptap/extension-drag-handle-vue-3', '@tiptap/extension-drag-handle-vue'],
])

const baseNodePackages = new Map([
  ['@tiptap/extension-document', { oldName: 'Document', newName: 'DocumentExtension' }],
  ['@tiptap/extension-paragraph', { oldName: 'Paragraph', newName: 'ParagraphExtension' }],
  ['@tiptap/extension-text', { oldName: 'Text', newName: 'TextExtension' }],
])

const baseNodeImportAtCursor =
  /import\s+(type\s+)?(\{[^}]*\}|[A-Za-z0-9_$]+(?:\s*,\s*\{[^}]*\})?)\s+from\s+(['"])(@tiptap\/extension-(?:document|paragraph|text))\3(;?)/y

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

function replacePackageSpecifiers(source) {
  const edits = []

  for (let index = 0; index < source.length;) {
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

    if (source[index] === "'" || source[index] === '"' || source[index] === '`') {
      index = readStringEnd(source, index) + 1
      continue
    }

    if (!isIdentifierStart(source[index])) {
      index += 1
      continue
    }

    const end = readIdentifierEnd(source, index)
    const identifier = source.slice(index, end)
    const previous = source.slice(0, index).trimEnd().at(-1)

    if (previous === '.') {
      index = end
      continue
    }

    const nextChar = source[skipTrivia(source, end)]
    const edit =
      identifier === 'import'
        ? nextChar === '(' || nextChar === "'" || nextChar === '"'
          ? findSpecifier(source, end, nextChar === '(')
          : findImportedSpecifier(source, end)
        : identifier === 'export'
          ? findImportedSpecifier(source, end, source.indexOf('\n', end))
          : identifier === 'require'
            ? findSpecifier(source, end, true)
            : null

    if (edit) {
      edits.push(edit)
    }

    index = end
  }

  return edits.reduceRight(
    (result, edit) => `${result.slice(0, edit.start)}${edit.text}${result.slice(edit.end)}`,
    source,
  )
}

function rewriteBaseNodeImportMatch(match) {
  const [fullMatch, typePrefix = '', clauseRaw, quote, pkg, semicolon] = match
  const mapping = baseNodePackages.get(pkg)
  if (!mapping) {
    return null
  }

  const clause = clauseRaw.trim()
  const { oldName, newName } = mapping

  if (clause.startsWith('{') && clause.endsWith('}')) {
    const specifiers = clause
      .slice(1, -1)
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
      .map(spec => {
        const specMatch = spec.match(/^(type\s+)?([A-Za-z0-9_$]+)(?:\s+as\s+([A-Za-z0-9_$]+))?$/)
        if (!specMatch || (specMatch[2] !== oldName && specMatch[2] !== 'default')) {
          return spec
        }

        const [, specType = '', , local] = specMatch
        const targetLocal = local ?? oldName
        return targetLocal === newName
          ? `${specType}${newName}`
          : `${specType}${newName} as ${targetLocal}`
      })

    return `import ${typePrefix}{ ${specifiers.join(', ')} } from ${quote}@tiptap/core${quote}${semicolon}`
  }

  const defaultAndNamed = clause.match(/^([A-Za-z0-9_$]+)(?:\s*,\s*\{([\s\S]*)\})?$/)
  if (!defaultAndNamed) {
    return null
  }

  const [, defaultLocal, namedInner] = defaultAndNamed
  const specifiers = [defaultLocal === newName ? newName : `${newName} as ${defaultLocal}`]

  if (namedInner) {
    for (const spec of namedInner
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)) {
      const specMatch = spec.match(/^(type\s+)?([A-Za-z0-9_$]+)(?:\s+as\s+([A-Za-z0-9_$]+))?$/)
      if (specMatch && (specMatch[2] === oldName || specMatch[2] === 'default')) {
        const [, specType = '', , local] = specMatch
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

  const rewritten = `import ${typePrefix}{ ${specifiers.join(', ')} } from ${quote}@tiptap/core${quote}${semicolon}`
  return rewritten === fullMatch ? null : rewritten
}

const CONDITION_KEYWORDS = new Set(['if', 'while', 'for', 'with'])

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'throw',
  'case',
  'in',
  'instanceof',
  'typeof',
  'void',
  'delete',
  'yield',
  'await',
  'new',
  'else',
  'do',
])

const REGEX_PRECEDING_PUNCTUATION = new Set([
  '(',
  '[',
  '{',
  '}',
  ',',
  ';',
  ':',
  '=',
  '!',
  '?',
  '&',
  '|',
  '^',
  '~',
  '*',
  '%',
  '<',
  '>',
])

function readRegexEnd(source, start) {
  let inCharClass = false

  for (let index = start + 1; index < source.length; index += 1) {
    const ch = source[index]
    if (ch === '\\') {
      index += 1
      continue
    }

    if (ch === '[') {
      inCharClass = true
      continue
    }

    if (ch === ']') {
      inCharClass = false
      continue
    }

    if (ch === '\n' || ch === '\r') {
      return -1
    }

    if (ch === '/' && !inCharClass) {
      let flagsEnd = index
      while (flagsEnd + 1 < source.length && /[a-z]/i.test(source[flagsEnd + 1])) {
        flagsEnd += 1
      }
      return flagsEnd
    }
  }

  return -1
}

function replaceBaseNodeImports(source) {
  const edits = []
  const parenStack = []
  let canStartRegex = true
  let lastTokenWasConditionKeyword = false
  let lastTokenWasDot = false

  for (let index = 0; index < source.length;) {
    const ch = source[index]

    if (/\s/.test(ch)) {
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

    if (ch === '/' && canStartRegex) {
      const regexEnd = readRegexEnd(source, index)
      if (regexEnd !== -1) {
        index = regexEnd + 1
        canStartRegex = false
        lastTokenWasConditionKeyword = false
        lastTokenWasDot = false
        continue
      }
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      index = readStringEnd(source, index) + 1
      canStartRegex = false
      lastTokenWasConditionKeyword = false
      lastTokenWasDot = false
      continue
    }

    if (isIdentifierStart(ch)) {
      const end = readIdentifierEnd(source, index)
      const identifier = source.slice(index, end)
      const isProperty = lastTokenWasDot

      if (identifier === 'import' && !isProperty) {
        baseNodeImportAtCursor.lastIndex = index
        const match = baseNodeImportAtCursor.exec(source)

        if (match) {
          const rewritten = rewriteBaseNodeImportMatch(match)
          if (rewritten) {
            edits.push({
              start: index,
              end: index + match[0].length,
              text: rewritten,
            })
          }
          index += match[0].length
          canStartRegex = true
          lastTokenWasConditionKeyword = false
          lastTokenWasDot = false
          continue
        }
      }

      canStartRegex = !isProperty && REGEX_PRECEDING_KEYWORDS.has(identifier)
      lastTokenWasConditionKeyword = !isProperty && CONDITION_KEYWORDS.has(identifier)
      lastTokenWasDot = false
      index = end
      continue
    }

    if (/\d/.test(ch)) {
      while (index < source.length && /[\d._a-zA-Z]/.test(source[index])) {
        index += 1
      }
      canStartRegex = false
      lastTokenWasConditionKeyword = false
      lastTokenWasDot = false
      continue
    }

    if (ch === '(') {
      parenStack.push(lastTokenWasConditionKeyword)
      canStartRegex = true
      lastTokenWasConditionKeyword = false
      lastTokenWasDot = false
      index += 1
      continue
    }

    if (ch === ')') {
      canStartRegex = parenStack.pop() ?? false
      lastTokenWasConditionKeyword = false
      lastTokenWasDot = false
      index += 1
      continue
    }

    if ((ch === '+' && source[index + 1] === '+') || (ch === '-' && source[index + 1] === '-')) {
      canStartRegex = false
      lastTokenWasConditionKeyword = false
      lastTokenWasDot = false
      index += 2
      continue
    }

    if (ch === '+' || ch === '-' || ch === '/') {
      canStartRegex = true
      lastTokenWasConditionKeyword = false
      lastTokenWasDot = false
      index += 1
      continue
    }

    canStartRegex = REGEX_PRECEDING_PUNCTUATION.has(ch)
    lastTokenWasConditionKeyword = false
    lastTokenWasDot = ch === '.'
    index += 1
  }

  return edits.reduceRight(
    (result, edit) => `${result.slice(0, edit.start)}${edit.text}${result.slice(edit.end)}`,
    source,
  )
}

/** Rewrites known Tiptap package specifiers inside Vue script blocks. */
export function transformVueSource(source) {
  return source.replace(scriptPattern, (script, content) =>
    script.replace(content, replaceBaseNodeImports(replacePackageSpecifiers(content))),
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
