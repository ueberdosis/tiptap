import type { Codemod, Edit } from 'codemod:ast-grep'
import type JSON from 'codemod:ast-grep/langs/json'
import type JS from 'codemod:ast-grep/langs/javascript'
import type TS from 'codemod:ast-grep/langs/typescript'
import type TSX from 'codemod:ast-grep/langs/tsx'

import { importRenames, packageRenames } from './package-specifiers.mjs'

const packageSpecifiers = new Map<string, string>()

for (const [from, to] of importRenames) {
  packageSpecifiers.set(`'${from}'`, `'${to}'`)
  packageSpecifiers.set(`"${from}"`, `"${to}"`)
}

const dependencyFields = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const
const removedPackages = new Set(['@tiptap/pm'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function detectIndent(source: string): string {
  const match = source.match(/^[ \t]+(?=")/m)
  return match ? match[0] : '  '
}

function parseManifest(source: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = globalThis.JSON.parse(source)
    return isRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

function updateDependencySection(deps: Record<string, unknown>): {
  changed: boolean
  updated: Record<string, unknown>
} {
  let changed = false
  const updated: Record<string, unknown> = {}

  for (const [name, version] of Object.entries(deps)) {
    if (removedPackages.has(name)) {
      changed = true
      continue
    }

    const renamed = packageRenames.get(name)
    if (renamed) {
      updated[renamed] = version
      changed = true
      continue
    }

    updated[name] = version
  }

  return { changed, updated }
}

function updateManifestField(
  manifest: Record<string, unknown>,
  field: (typeof dependencyFields)[number],
): boolean {
  const deps = manifest[field]

  if (!isRecord(deps)) {
    return false
  }

  const result = updateDependencySection(deps)
  if (!result.changed) {
    return false
  }

  manifest[field] = result.updated
  return true
}

function transformPackageJson(source: string): string | null {
  const manifest = parseManifest(source)

  if (!manifest) {
    return null
  }

  const changed = dependencyFields.reduce(
    (didChange, field) => updateManifestField(manifest, field) || didChange,
    false,
  )

  if (!changed) {
    return null
  }

  const trailingNewline = source.endsWith('\n') ? '\n' : ''
  return `${globalThis.JSON.stringify(manifest, null, detectIndent(source))}${trailingNewline}`
}

type Language = JS | TS | TSX | JSON

const codemod: Codemod<Language> = async root => {
  const rootNode = root.root()

  if (rootNode.kind() === 'document') {
    return transformPackageJson(rootNode.text())
  }

  const edits: Edit[] = []

  rootNode.findAll({ rule: { kind: 'string' } }).forEach(node => {
    const replacement = packageSpecifiers.get(node.text())

    if (replacement) {
      edits.push(node.replace(replacement))
    }
  })

  return edits.length > 0 ? rootNode.commitEdits(edits) : null
}

export default codemod
