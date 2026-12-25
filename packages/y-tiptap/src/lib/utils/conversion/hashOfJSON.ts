import * as sha256 from 'lib0/hash/sha256'
import * as buf from 'lib0/buffer'
const foldDigest = (digest: Uint8Array<ArrayBufferLike>) => {
  const hashBytes = 6
  for (let i = hashBytes; i < digest.length; i++) {
    digest[i % hashBytes] = digest[i % hashBytes] ^ digest[i]
  }
  return digest.slice(0, hashBytes)
}
const canonicalizeJSON = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(canonicalizeJSON)
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    const sorted: Record<string, unknown> = {}
    for (const key of Object.keys(record).sort()) {
      sorted[key] = canonicalizeJSON(record[key])
    }
    return sorted
  }
  return value
}
export const hashOfJSON = (json: unknown) =>
  buf.toBase64(foldDigest(sha256.digest(buf.encodeAny(canonicalizeJSON(json)))))
