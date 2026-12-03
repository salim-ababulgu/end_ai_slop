#!/usr/bin/env node
/**
 * Build plugin/catalog.json and inject it into the client module.
 * Usage: node scripts/build-catalog.mjs [--check]
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = resolve(fileURLToPath(new URL('.', import.meta.url)))
const pluginRoot = resolve(scriptDir, '..')
const repoRoot = resolve(pluginRoot, '..')
const sourcePath = join(repoRoot, 'catalog', 'catalog.json')
const clientPath = join(pluginRoot, 'client.js')
const rootClientPath = join(repoRoot, 'client.js')
const rootIndexPath = join(repoRoot, 'index.js')
const pluginIndexPath = join(pluginRoot, 'index.js')
const rootCordisPath = join(repoRoot, 'cordis.patch.yml')
const pluginCordisPath = join(pluginRoot, 'cordis.patch.yml')
const rootIconPath = join(repoRoot, 'icon.svg')
const pluginIconPath = join(pluginRoot, 'icon.svg')
const rootDetailPath = join(repoRoot, 'docs', 'DETAIL.md')
const pluginDetailPath = join(pluginRoot, 'docs', 'DETAIL.md')
const rootLocaleDir = join(repoRoot, 'locale')
const pluginLocaleDir = join(pluginRoot, 'locale')
const outputPath = join(pluginRoot, 'catalog.json')
const checkOnly = process.argv.includes('--check')

function parseFrontmatter(raw) {
  const text = String(raw).replace(/^\uFEFF/, '')
  const lines = text.split(/\r?\n/)
  if (lines[0] !== '---') throw new Error('missing frontmatter')
  const end = lines.indexOf('---', 1)
  if (end < 0) throw new Error('unterminated frontmatter')
  const data = {}
  for (const line of lines.slice(1, end)) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (!match) continue
    let value = match[2].trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    data[match[1]] = value
  }
  return { data, body: lines.slice(end + 1).join('\n').trim() }
}

const catalog = JSON.parse(await readFile(sourcePath, 'utf8'))
const skillDirs = (await readdir(join(pluginRoot, 'skills'), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()

const modules = []
for (const module of catalog.modules || []) {
  const skillPath = join(pluginRoot, 'skills', module.name, 'SKILL.md')
  let parsed
  try {
    parsed = parseFrontmatter(await readFile(skillPath, 'utf8'))
  } catch (error) {
    throw new Error(`module ${module.name}: ${error.message}`)
  }
  if (parsed.data.name !== module.name) {
    throw new Error(`module ${module.name}: SKILL.md declares name "${parsed.data.name}"`)
  }
  if (!parsed.data.description || parsed.data.description.length < 40) {
    throw new Error(`module ${module.name}: description too short for routing`)
  }
  modules.push({ ...module, description: parsed.data.description, whenToUse: parsed.data.whenToUse || '' })
}
const moduleNames = new Set(modules.map((module) => module.name))
const missingModules = skillDirs.filter((name) => !moduleNames.has(name))
const missingSkills = modules.filter((module) => !skillDirs.includes(module.name)).map((module) => module.name)
if (missingModules.length || missingSkills.length) {
  throw new Error(`catalog drift: skills without module [${missingModules.join(', ')}], modules without skill [${missingSkills.join(', ')}]`)
}
if ((catalog.sources || []).length < 9) throw new Error('catalog must record the nine required sources at minimum')
for (const tool of ['slop_study', 'slop_knowledge', 'slop_visual_diff', 'slop_gate', 'slop_doctor']) {
  if (!(catalog.tools || []).some((entry) => entry.name === tool)) throw new Error(`catalog tools missing ${tool}`)
}

const catalogJson = JSON.stringify({ ...catalog, modules }, null, 2)
const client = await readFile(clientPath, 'utf8')
const start = client.indexOf('// @catalog:start')
const end = client.indexOf('// @catalog:end')
if (start < 0 || end < 0) throw new Error('catalog markers are missing from client.js')
const before = client.slice(0, start + '// @catalog:start'.length)
const after = client.slice(end)
const injected = `\n    const CATALOG = ${JSON.stringify({ ...catalog, modules })}\n    `
const nextClient = `${before}${injected}${after}`
const previousCatalog = await readFile(outputPath, 'utf8').catch(() => '')
const previousRootClient = await readFile(rootClientPath, 'utf8').catch(() => '')
const rootIndex = `/**\n * Root bundle entry: keeps the installable package root independent from the\n * implementation folder, so GitHub installs resolve \`.\` to this file instead\n * of a nested package directory. Generated from plugin/index.js.\n */\n${(await readFile(pluginIndexPath, 'utf8')).replaceAll("'./host/", "'./plugin/host/").replaceAll('"./host/', '"./plugin/host/')}`
const rootCordis = await readFile(pluginCordisPath, 'utf8')
const rootIcon = await readFile(pluginIconPath, 'utf8')
const rootDetail = await readFile(pluginDetailPath, 'utf8')
const localeFiles = (await readdir(pluginLocaleDir)).filter((name) => name.endsWith('.json')).sort()
const rootLocales = new Map()
for (const name of localeFiles) rootLocales.set(name, await readFile(join(pluginLocaleDir, name), 'utf8'))
await mkdir(rootLocaleDir, { recursive: true })
await mkdir(join(repoRoot, 'docs'), { recursive: true })
const previous = new Map([
  ['index.js', await readFile(rootIndexPath, 'utf8').catch(() => '')],
  ['cordis.patch.yml', await readFile(rootCordisPath, 'utf8').catch(() => '')],
  ['icon.svg', await readFile(rootIconPath, 'utf8').catch(() => '')],
  ['docs/DETAIL.md', await readFile(rootDetailPath, 'utf8').catch(() => '')],
])
for (const name of rootLocales.keys()) {
  previous.set(`locale/${name}`, await readFile(join(rootLocaleDir, name), 'utf8').catch(() => ''))
}
const drift = `${catalogJson}\n` !== previousCatalog
  || nextClient !== client
  || nextClient !== previousRootClient
  || rootIndex !== previous.get('index.js')
  || rootCordis !== previous.get('cordis.patch.yml')
  || rootIcon !== previous.get('icon.svg')
  || rootDetail !== previous.get('docs/DETAIL.md')
  || [...rootLocales].some(([name, content]) => content !== previous.get(`locale/${name}`))

if (checkOnly) {
  if (drift) {
    console.error('catalog or root bundle assets are out of date; run node plugin/scripts/build-catalog.mjs')
    process.exit(1)
  }
  console.log(`catalog and root bundle assets are up to date (${modules.length} modules, ${(catalog.sources || []).length} sources)`)
} else {
  await writeFile(outputPath, `${catalogJson}\n`, 'utf8')
  await writeFile(clientPath, nextClient, 'utf8')
  await writeFile(rootClientPath, nextClient, 'utf8')
  await writeFile(rootIndexPath, rootIndex, 'utf8')
  await writeFile(rootCordisPath, rootCordis, 'utf8')
  await writeFile(rootIconPath, rootIcon, 'utf8')
  await writeFile(rootDetailPath, rootDetail, 'utf8')
  for (const [name, content] of rootLocales) await writeFile(join(rootLocaleDir, name), content, 'utf8')
  console.log(`wrote plugin/catalog.json and root bundle assets with ${modules.length} modules`)
}
