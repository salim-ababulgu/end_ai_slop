import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'

import { parseSkillMarkdown } from '../host/frontmatter.js'
import { createSkillProvider } from '../host/skill-provider.js'
import { createRuntime } from '../host/runtime.js'
import { createKnowledgeTool } from '../host/tools/knowledge.js'
import { createGateTool } from '../host/tools/gate.js'
import { createVisualDiffTool } from '../host/tools/visual-diff.js'
import { createDoctorTool } from '../host/tools/doctor.js'

const pluginRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const repoRoot = resolve(pluginRoot, '..')
const requireFromPlugin = createRequire(join(pluginRoot, 'index.js'))
const requireFromRoot = createRequire(join(repoRoot, 'package.json'))
const { PNG } = (() => {
  try { return requireFromPlugin('pngjs') } catch { return requireFromRoot('pngjs') }
})()

function fakeLogger() {
  return { info() {}, warn() {}, error() {}, debug() {} }
}

async function temporaryDirectory() {
  const dir = await mkdtemp(join(tmpdir(), 'eas-test-'))
  return { dir, cleanup: () => rm(dir, { recursive: true, force: true }) }
}

test('frontmatter accepts the bundle format and rejects invalid files', () => {
  const valid = parseSkillMarkdown('---\nname: sample-skill\ndescription: A sufficiently long description for routing this skill.\nwhenToUse: When testing.\n---\n\n# Body\n', 'sample-skill')
  assert.equal(valid.ok, true)
  assert.equal(valid.name, 'sample-skill')
  assert.equal(valid.whenToUse, 'When testing.')
  assert.match(valid.body, /# Body/)
  const missing = parseSkillMarkdown('# No frontmatter', 'bad')
  assert.equal(missing.ok, false)
  const badName = parseSkillMarkdown('---\nname: Bad Name\ndescription: A sufficiently long description for routing this skill.\n---\n', 'bad')
  assert.equal(badName.ok, false)
})

test('the bundle publishes all fourteen skills', async () => {
  const provider = createSkillProvider({ skillsDir: join(pluginRoot, 'skills'), logger: fakeLogger() })
  const listed = await provider.provider.list()
  assert.ok(Array.isArray(listed))
  assert.equal(listed.length, 14)
  const names = listed.map((skill) => skill.name).sort()
  assert.deepEqual(names, [
    'art-direction', 'content-and-microcopy', 'cross-reference-synthesis', 'design-critique',
    'design-knowledge-engine', 'design-system-engineering', 'end-ai-slop', 'frontend-implementation',
    'reference-forensics', 'skill-integrity', 'ux-accessibility-audit', 'ux-journey-forensics',
    'visual-design-analysis', 'visual-regression-lab',
  ])
  const orchestrator = await provider.provider.get(listed.find((skill) => skill.name === 'end-ai-slop'))
  assert.match(orchestrator.content, /## Mission/)
  assert.equal(orchestrator.provider, 'end-ai-slop')
  assert.equal(orchestrator.invocation.modelInvocable, true)
})

test('catalog is generated, injected and in sync with the skills', async () => {
  const catalog = JSON.parse(await readFile(join(pluginRoot, 'catalog.json'), 'utf8'))
  const skillDirs = requireFromPlugin('node:fs').readdirSync(join(pluginRoot, 'skills'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
  assert.deepEqual(catalog.modules.map((module) => module.name).sort(), skillDirs)
  const client = requireFromPlugin('node:fs').readFileSync(join(pluginRoot, 'client.js'), 'utf8')
  assert.match(client, /'sidebar\.panellist'/)
  assert.match(client, /name: 'main'/)
  assert.match(client, /const CATALOG = \{/)
})

test('knowledge records, queries and revisions stay evidence-linked', async () => {
  const { dir, cleanup } = await temporaryDirectory()
  try {
    const evidencePath = join(dir, 'evidence.txt')
    await writeFile(evidencePath, 'observed', 'utf8')
    const ctx = { logger: fakeLogger() }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    const tool = createKnowledgeTool(runtime)
    const created = await tool.execute({
      action: 'record',
      kind: 'principle',
      title: 'Mesure de lecture courte',
      statement: 'Une mesure de 45 à 70 caractères réduit la fatigue sur un contenu éditorial long.',
      confidence: 'observed',
      tags: ['typographie', 'lecture'],
      scope: ['editorial'],
      evidence: [{ artifact: 'evidence.txt', note: 'fixture' }],
    })
    assert.equal(created.ok, true)
    assert.match(created.id, /^kb-/)
    const queried = await tool.execute({ action: 'query', query: 'lecture' })
    assert.equal(queried.total, 1)
    const revised = await tool.execute({
      action: 'revise',
      id: created.id,
      statement: 'Une mesure de 45 à 70 caractères et un interlignage de 1,5 à 1,7 réduisent la fatigue sur un contenu éditorial long.',
      changeNote: 'precise la valeur',
    })
    assert.equal(revised.record.revision, 2)
    const fetched = await tool.execute({ action: 'get', id: created.id })
    assert.equal(fetched.record.revision, 2)
    assert.match(fetched.record.statement, /1,5/)
    const stored = JSON.parse(await readFile(join(dir, 'records', `${created.id}.json`), 'utf8'))
    assert.equal(stored.history.length, 2)
  } finally {
    await cleanup()
  }
})

test('gate refuses an unproven done step and accepts an evidence-backed one', async () => {
  const { dir, cleanup } = await temporaryDirectory()
  try {
    const ctx = { logger: fakeLogger() }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    const tool = createGateTool(runtime)
    const unproven = await tool.execute({
      report: {
        steps: [{ id: 'reference-study', status: 'done' }],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(unproven.verdict, 'NOT_VERIFIED')
    assert.ok(unproven.issues.some((issue) => issue.code === 'DONE_WITHOUT_EVIDENCE'))

    await writeFile(join(dir, 'study.json'), '{}', 'utf8')
    const proven = await tool.execute({
      report: {
        steps: [{ id: 'reference-study', status: 'done', evidence: ['study.json'] }],
        findings: [],
        capabilities: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(proven.verdict, 'PASS')

    const blocked = await tool.execute({
      report: {
        steps: [{ id: 'reference-study', status: 'done', evidence: ['study.json'] }],
        findings: [{ id: 'F1', severity: 'P0', status: 'open', evidence: ['study.json'] }],
      },
      artifactsRoot: dir,
    })
    assert.equal(blocked.verdict, 'FAIL')

    const partial = await tool.execute({
      report: {
        steps: [
          { id: 'reference-study', status: 'done', evidence: ['study.json'] },
          { id: 'a11y', status: 'partial', note: 'axe exécuté, clavier non testé', evidence: ['study.json'] },
        ],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(partial.verdict, 'PASS_WITH_RESERVES')
  } finally {
    await cleanup()
  }
})

test('visual diff distinguishes identical and changed pixels', async () => {
  const { dir, cleanup } = await temporaryDirectory()
  try {
    const ctx = { logger: fakeLogger() }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    const tool = createVisualDiffTool(runtime)
    const width = 24
    const height = 24
    const base = new PNG({ width, height })
    base.data.fill(240)
    const baseline = join(dir, 'baseline.png')
    const candidate = join(dir, 'candidate.png')
    const diff = join(dir, 'diff.png')
    await writeFile(baseline, PNG.sync.write(base))
    await writeFile(candidate, PNG.sync.write(base))
    const identical = await tool.execute({ action: 'compare', baseline, candidate, diffPath: diff })
    assert.equal(identical.ok, true)
    assert.equal(identical.diffPixels, 0)

    const changed = new PNG({ width, height })
    changed.data.fill(240)
    changed.data[0] = 200
    changed.data[1] = 40
    changed.data[2] = 20
    const changedPath = join(dir, 'changed.png')
    await writeFile(changedPath, PNG.sync.write(changed))
    const different = await tool.execute({ action: 'compare', baseline, candidate: changedPath, diffPath: diff, maxDiffRatio: 0 })
    assert.equal(different.ok, false)
    assert.ok(different.diffPixels > 0)
    assert.ok((await readFile(diff)).length > 0)
  } finally {
    await cleanup()
  }
})

test('client module registers both slots and renders without crashing', async () => {
  const code = await readFile(join(pluginRoot, 'client.js'), 'utf8')
  let loaded
  const React = {
    createElement(type, props, ...children) {
      return { type, props: { ...(props || {}), ...(children.length ? { children } : {}) } }
    },
    useState(initial) {
      return [typeof initial === 'function' ? initial() : initial, () => {}]
    },
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(module) { loaded = module } } },
    require(id) {
      if (id === 'react') return React
      throw new Error(`unexpected require: ${id}`)
    },
    console,
  }
  runInNewContext(code, sandbox)
  assert.equal(loaded.id, '@salim-ababulgu/end-ai-slop')
  const client = loaded.factory((id) => {
    if (id === 'react') return React
    throw new Error(`unexpected require: ${id}`)
  })
  assert.deepEqual(Array.from(client.inject), ['slots', 'locale'])
  const registrations = []
  const ctx = {
    effect(fn) { return fn() },
    locale: { register() { return () => {} }, bind() { return (key) => key } },
    slots: {
      inject(_key, callback) { callback(); return () => {} },
      register(meta, component) { registrations.push({ meta, component }); return () => {} },
    },
    get() { return undefined },
  }
  client.apply(ctx)
  assert.equal(registrations.length, 2)
  const main = registrations.find((entry) => entry.meta.name === 'main')
  const sidebar = registrations.find((entry) => entry.meta.name === 'sidebar.panellist')
  assert.equal(main.meta.key, 'end-ai-slop')
  assert.equal(sidebar.meta.id, 'end-ai-slop')
  assert.deepEqual(sidebar.meta.label(), 'panel')

  const collectText = (node, output) => {
    if (node === null || node === undefined) return output
    if (typeof node === 'string' || typeof node === 'number') { output.push(String(node)); return output }
    if (Array.isArray(node)) { for (const child of node) collectText(child, output); return output }
    if (typeof node.type === 'function') return collectText(node.type(node.props), output)
    if (typeof node.type === 'string') {
      if (node.props?.children) collectText(node.props.children, output)
      return output
    }
    return output
  }
  const props = main.meta.inject()
  const tree = main.component(props)
  const text = collectText(tree, []).join(' ')
  for (const module of JSON.parse(await readFile(join(pluginRoot, 'catalog.json'), 'utf8')).modules) assert.ok(text.includes(module.title), `missing ${module.title}`)
  const icon = sidebar.component({ size: 16, active: true })
  assert.equal(icon.type, 'svg')
})

test('doctor sees the installed bundle, registry and knowledge store', async () => {
  const { dir, cleanup } = await temporaryDirectory()
  try {
    const provider = createSkillProvider({ skillsDir: join(pluginRoot, 'skills'), logger: fakeLogger() })
    const inspected = await provider.inspect()
    const expectedTools = ['slop_study', 'slop_knowledge', 'slop_visual_diff', 'slop_gate', 'slop_doctor']
    const ctx = {
      logger: fakeLogger(),
      skills: { snapshot: async () => ({ skills: inspected.candidates.map((skill) => ({ name: skill.name })), complete: true }) },
      tools: { definitions: () => expectedTools.map((name) => ({ name })) },
    }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    const tool = createDoctorTool(runtime, provider)
    const result = await tool.execute({ action: 'check' })
    assert.equal(result.status, 'ok', JSON.stringify(result.checks, null, 2))
    assert.ok(result.checks.some((check) => check.id === 'skills.registry' && check.status === 'pass'))
    assert.ok(result.checks.some((check) => check.id === 'tools.registry' && check.status === 'pass'))
    assert.ok(result.checks.some((check) => check.id === 'knowledge.write' && check.status === 'pass'))
  } finally {
    await cleanup()
  }
})
