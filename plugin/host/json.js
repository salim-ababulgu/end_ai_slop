/**
 * Coerce tool results to lossless JSON: drop undefined object members,
 * replace non-finite numbers with null, and serialize bigint as string.
 * The DSH tool registry accepts only lossless JSON canonical values.
 */
export function losslessJson(value, seen = new WeakSet()) {
  if (value === null) return null
  const type = typeof value
  if (type === 'string' || type === 'boolean') return value
  if (type === 'number') return Number.isFinite(value) ? value : null
  if (type === 'bigint') return value.toString()
  if (type === 'undefined' || type === 'function' || type === 'symbol') return null
  if (Array.isArray(value)) return value.map((item) => losslessJson(item, seen))
  if (type === 'object') {
    if (seen.has(value)) return null
    seen.add(value)
    const output = {}
    for (const [key, item] of Object.entries(value)) {
      if (item === undefined || typeof item === 'function' || typeof item === 'symbol') continue
      output[key] = losslessJson(item, seen)
    }
    seen.delete(value)
    return output
  }
  return null
}
