#!/usr/bin/env node
/**
 * Export the 14 skills as plain Markdown directories for agents that read
 * SKILL.md folders (`.agents/skills`, `.claude/skills`, or a custom root).
 *
 * Usage:
 *   node scripts/export-portable-skills.mjs
 *   node scripts/export-portable-skills.mjs --check
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const sourceRoot = join(repoRoot, 'plugin', 'skills')
const targetRoot = join(repoRoot, 'portable', 'skills')
const manifestPath = join(repoRoot, 'portable', 'MANIFEST.json')
const checkOnly = process.argv.includes('--check')

const names = (await readdir(sourceRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()

const manifest = { schemaVersion: 1, source: 'plugin/skills', skills: [] }
const files = new Map()
for (const name of names) {
  const source = join(sourceRoot, name, 'SKILL.md')
  const content = await readFile(source, 'utf8')
  files.set(`${name}/SKILL.md`, content)
  manifest.skills.push({
    name,
    sha256: createHash('sha256').update(content).digest('hex'),
    bytes: Buffer.byteLength(content),
  })
}

const manifestText = `${JSON.stringify(manifest, null, 2)}\n`
const previousManifest = await readFile(manifestPath, 'utf8').catch(() => '')
let drift = previousManifest !== manifestText
const previousFiles = new Map()
for (const relative of files.keys()) {
  previousFiles.set(relative, await readFile(join(targetRoot, relative), 'utf8').catch(() => ''))
  if (files.get(relative) !== previousFiles.get(relative)) drift = true
}
const previousNames = await readdir(targetRoot, { withFileTypes: true }).catch(() => [])
const stray = previousNames.filter((entry) => entry.isDirectory() && !names.includes(entry.name)).map((entry) => entry.name)
if (stray.length > 0) drift = true

if (checkOnly) {
  if (drift) {
    console.error('portable skills are out of date; run node scripts/export-portable-skills.mjs')
    process.exit(1)
  }
  console.log(`portable skills are up to date (${names.length} skills)`)
} else {
  await rm(targetRoot, { recursive: true, force: true })
  await mkdir(targetRoot, { recursive: true })
  for (const [relative, content] of files) {
    const path = join(targetRoot, relative)
    await mkdir(join(path, '..'), { recursive: true })
    await writeFile(path, content, 'utf8')
  }
  await writeFile(manifestPath, manifestText, 'utf8')
  console.log(`exported ${names.length} skills to portable/skills`)
}
