#!/usr/bin/env node
/** Standalone integrity check that does not need a running DSH Host. */
import { readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRuntime } from '../host/runtime.js'
import { createSkillProvider } from '../host/skill-provider.js'
import { ensureDir, pathExists } from '../host/fsx.js'

const scriptDir = resolve(fileURLToPath(new URL('.', import.meta.url)))
const pluginRoot = resolve(scriptDir, '..')
const logger = { info() {}, warn() {}, error() {}, debug() {} }
const runtime = createRuntime({ logger }, {})
const provider = createSkillProvider({ skillsDir: join(pluginRoot, 'skills'), logger })
const inspected = await provider.inspect()
const checks = []
const add = (id, ok, detail) => checks.push({ id, ok, detail })

add('skills.parse', inspected.complete && inspected.candidates.length === 14, `${inspected.candidates.length} skills parsed`)
const dirs = (await readdir(join(pluginRoot, 'skills'), { withFileTypes: true })).filter((entry) => entry.isDirectory())
add('skills.files', dirs.length === 14, `${dirs.length} skill directories`)
for (const dependency of ['playwright-core', 'axe-core', 'pngjs', 'pixelmatch']) {
  const resolved = runtime.resolveModule(dependency)
  add(`dependency.${dependency}`, resolved.ok, resolved.ok ? resolved.path : resolved.error)
}
add('browser.executable', runtime.browserCandidates().length > 0, `${runtime.browserCandidates().length} executable(s)`)
try {
  await ensureDir(runtime.knowledgeDir)
  const probe = join(runtime.knowledgeDir, `.probe-${process.pid}`)
  await writeFile(probe, 'ok')
  await rm(probe, { force: true })
  add('knowledge.write', true, runtime.knowledgeDir)
} catch (error) {
  add('knowledge.write', false, error.message)
}
try {
  const catalog = JSON.parse(await readFile(join(pluginRoot, 'catalog.json'), 'utf8'))
  const names = catalog.modules.map((module) => module.name).sort()
  const expected = dirs.map((entry) => entry.name).sort()
  add('catalog.modules', JSON.stringify(names) === JSON.stringify(expected), `${names.length} modules`)
} catch (error) {
  add('catalog.modules', false, error.message)
}
const client = await readFile(join(pluginRoot, 'client.js'), 'utf8')
add('client.registration', client.includes("'sidebar.panellist'") && client.includes("name: 'main'"), 'sidebar and main registrations found')
for (const file of ['index.js', 'client.js', 'icon.svg', 'locale/en.json', 'locale/fr.json', 'docs/DETAIL.md']) {
  add(`file.${file}`, await pathExists(join(pluginRoot, file)), file)
}
if (process.argv.includes('--launch')) {
  try {
    const { launchBrowser } = await import('../host/browser.js')
    const launched = await launchBrowser(runtime)
    add('browser.launch', true, `${launched.channel} ${launched.version}`)
    await launched.browser.close()
  } catch (error) {
    add('browser.launch', false, error.message)
  }
}
for (const check of checks) console.log(`${check.ok ? 'PASS' : 'FAIL'} ${check.id}: ${check.detail}`)
console.log('')
console.log('Note: this CLI checks files, dependencies, browser discovery and the knowledge store. The live DSH skill registry and tool registry are checked by slop_doctor inside DSH.')
const failed = checks.filter((check) => !check.ok)
if (failed.length > 0) {
  console.error(`${failed.length} check(s) failed`)
  process.exit(1)
}
console.log(`${checks.length} checks passed`)
