/**
 * Minimal frontmatter reader for this bundle's own SKILL.md files.
 * The bundle controls those files, so only flat `key: value` scalars are
 * accepted; unsupported YAML is reported instead of silently guessed.
 */
export function parseSkillMarkdown(raw, expectedName) {
  const text = String(raw).replace(/^\uFEFF/, '')
  const lines = text.split(/\r?\n/)
  if (lines[0] !== '---') {
    return { ok: false, error: 'missing YAML frontmatter', name: expectedName, body: text }
  }
  let closing = -1
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index] === '---') {
      closing = index
      break
    }
  }
  if (closing < 0) {
    return { ok: false, error: 'unterminated YAML frontmatter', name: expectedName, body: text }
  }
  const data = {}
  for (let index = 1; index < closing; index += 1) {
    const line = lines[index]
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (!match) {
      return { ok: false, error: `unsupported frontmatter line: ${line.slice(0, 80)}`, name: expectedName, body: text }
    }
    const [, key, rawValue] = match
    let value = rawValue.trim()
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2)
      || (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1).replace(/\\"/g, '"')
    }
    if (value === 'true') value = true
    else if (value === 'false') value = false
    data[key] = value
  }
  const name = typeof data.name === 'string' ? data.name.trim() : expectedName
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    return { ok: false, error: `invalid kebab-case skill name "${name}"`, name: expectedName, body: text }
  }
  if (typeof data.description !== 'string' || data.description.trim().length < 20) {
    return { ok: false, error: 'description is required and must be substantive', name, body: text }
  }
  return {
    ok: true,
    name,
    description: data.description.trim(),
    whenToUse: typeof data.whenToUse === 'string' ? data.whenToUse.trim() : undefined,
    body: lines.slice(closing + 1).join('\n').trim(),
    data,
  }
}
