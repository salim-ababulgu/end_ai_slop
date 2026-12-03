import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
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

test('gate checks claim-to-evidence semantics, not only file existence', async () => {
  const { dir, cleanup } = await temporaryDirectory()
  try {
    const ctx = { logger: fakeLogger() }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    const tool = createGateTool(runtime)
    const width = 120
    const height = 120
    const image = new PNG({ width, height })
    for (let index = 0; index < image.data.length; index += 4) {
      image.data[index] = (index / 4) % 251
      image.data[index + 1] = (index / 4 * 7) % 241
      image.data[index + 2] = (index / 4 * 13) % 239
      image.data[index + 3] = 255
    }
    await writeFile(join(dir, 'shot.png'), PNG.sync.write(image))
    await writeFile(join(dir, 'axe.json'), JSON.stringify({ violations: [] }))
    await writeFile(join(dir, 'facts.json'), JSON.stringify({ typography: { samples: [] }, layout: {} }))
    await writeFile(join(dir, 'README.md'), '# not a visual proof\n')
    const study = {
      studyId: 'ref-test',
      pages: [{ url: 'https://example.com', views: [{ screenshot: join(dir, 'shot.png') }] }],
    }
    await writeFile(join(dir, 'study.json'), JSON.stringify(study))
    const baseStep = {
      id: 'visual-verification',
      status: 'done',
      claims: [
        { id: 'C1', text: 'Le contraste du bouton est mesuré par axe.', evidence: [{ path: 'axe.json', kind: 'axe', supports: 'C1' }] },
        { id: 'C2', text: 'La typographie display est documentée par les faits calculés.', evidence: [{ path: 'facts.json', kind: 'facts', supports: 'C2' }] },
        { id: 'C3', text: 'Le rendu visuel est documenté par une capture issue de l’étude.', evidence: [{ path: 'shot.png', kind: 'screenshot', supports: 'C3' }, { path: 'study.json', kind: 'study', supports: 'C3' }] },
      ],
    }
    const valid = await tool.execute({
      report: { schemaVersion: 2, steps: [baseStep], findings: [] },
      artifactsRoot: dir,
    })
    assert.equal(valid.verdict, 'PASS', valid.display)
    assert.equal(valid.summary.claimsProven, 3)

    await writeFile(join(dir, 'orphan.png'), PNG.sync.write(image))
    const orphanScreenshot = await tool.execute({
      report: {
        schemaVersion: 2,
        steps: [{
          id: 'visual-verification',
          status: 'done',
          claims: [{ id: 'C1', text: 'Le rendu visuel est prouvé par une capture arbitraire.', evidence: [{ path: 'orphan.png', kind: 'screenshot' }] }],
        }],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(orphanScreenshot.verdict, 'NOT_VERIFIED')
    assert.ok(orphanScreenshot.issues.some((item) => item.code === 'SCREENSHOT_WITHOUT_PROVENANCE'))

    await writeFile(join(dir, 'empty.png'), '')
    const emptyEvidence = await tool.execute({
      report: {
        schemaVersion: 2,
        steps: [{
          id: 'visual-verification',
          status: 'done',
          claims: [{ id: 'C1', text: 'Le rendu visuel est prouvé par un fichier vide.', evidence: [{ path: 'empty.png', kind: 'screenshot' }] }],
        }],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(emptyEvidence.verdict, 'NOT_VERIFIED')
    assert.ok(emptyEvidence.issues.some((item) => item.code === 'EVIDENCE_INVALID'))

    const markdownProof = await tool.execute({
      report: {
        schemaVersion: 2,
        steps: [{
          id: 'visual-verification',
          status: 'done',
          claims: [{ id: 'C1', text: 'Le rendu visuel du bouton est conforme.', evidence: [{ path: 'README.md', kind: 'document' }] }],
        }],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(markdownProof.verdict, 'NOT_VERIFIED')
    assert.ok(markdownProof.issues.some((item) => item.code === 'EVIDENCE_KIND_MISMATCH'))

    await writeFile(join(dir, 'study-no-shot.json'), JSON.stringify({ studyId: 'ref-no-shot', pages: [{ views: [] }] }))
    const inadequateStudy = await tool.execute({
      report: {
        schemaVersion: 2,
        steps: [{
          id: 'visual-verification',
          status: 'done',
          claims: [{ id: 'C1', text: 'La composition visuelle est validée.', evidence: [{ path: 'study-no-shot.json', kind: 'study' }] }],
        }],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(inadequateStudy.verdict, 'NOT_VERIFIED')
    assert.ok(inadequateStudy.issues.some((item) => item.code === 'EVIDENCE_KIND_MISMATCH'))

    const hashMismatch = await tool.execute({
      report: {
        schemaVersion: 2,
        steps: [{
          id: 'visual-verification',
          status: 'done',
          claims: [{ id: 'C1', text: 'Le rendu visuel est prouvé par une capture.', evidence: [{ path: 'shot.png', kind: 'screenshot', sha256: '0'.repeat(64) }] }],
        }],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(hashMismatch.verdict, 'NOT_VERIFIED')
    assert.ok(hashMismatch.issues.some((item) => item.code === 'EVIDENCE_INVALID'))

    const unprovenClaim = await tool.execute({
      report: {
        schemaVersion: 2,
        steps: [{ id: 'visual-verification', status: 'done', claims: [{ id: 'C1', text: 'Une affirmation visuelle importante.' }] }],
        findings: [],
      },
      artifactsRoot: dir,
    })
    assert.equal(unprovenClaim.verdict, 'NOT_VERIFIED')
    assert.ok(unprovenClaim.issues.some((item) => item.code === 'CLAIM_WITHOUT_EVIDENCE'))

    const blocker = await tool.execute({
      report: {
        schemaVersion: 2,
        steps: [baseStep],
        findings: [{ id: 'F1', severity: 'P0', status: 'open', claim: 'Le bouton principal échoue au contraste.', evidence: [{ path: 'axe.json', kind: 'axe' }] }],
      },
      artifactsRoot: dir,
    })
    assert.equal(blocker.verdict, 'FAIL')
  } finally {
    await cleanup()
  }
})

test('knowledge rejects duplicates, unjustified generalization and weak triangulation', async () => {
  const { dir, cleanup } = await temporaryDirectory()
  try {
    const ctx = { logger: fakeLogger() }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    const tool = createKnowledgeTool(runtime)
    const first = await tool.execute({
      action: 'record',
      kind: 'principle',
      title: 'Mesure de lecture éditoriale',
      statement: 'Une mesure de 45 à 70 caractères réduit la fatigue sur un contenu éditorial long et structuré.',
      confidence: 'inferred',
      tags: ['typographie', 'lecture'],
      scope: ['editorial'],
    })
    assert.equal(first.ok, true)
    const duplicate = await tool.execute({
      action: 'record',
      kind: 'principle',
      title: 'Mesure de lecture éditoriale',
      statement: 'Une mesure de 45 à 70 caractères réduit la fatigue sur un contenu éditorial long et structuré.',
      confidence: 'inferred',
      tags: ['typographie', 'lecture'],
      scope: ['editorial'],
    })
    assert.equal(duplicate.ok, false)
    assert.equal(duplicate.code, 'DUPLICATE')

    await assert.rejects(tool.execute({
      action: 'record',
      kind: 'principle',
      title: 'Principe sans portée',
      statement: 'Une règle absolue sans contexte ni condition devrait être refusée par la base.',
      confidence: 'inferred',
      tags: ['test'],
    }), /requires at least one scope/)

    await writeFile(join(dir, 'evidence.json'), '{}')
    await assert.rejects(tool.execute({
      action: 'record',
      kind: 'observation',
      title: 'Triangulation faible',
      statement: 'Deux artefacts du même étude ne constituent pas deux sources indépendantes.',
      confidence: 'triangulated',
      tags: ['test'],
      scope: ['audit'],
      evidence: [
        { studyId: 'same-study', artifact: 'a.json', note: 'artefact A' },
        { studyId: 'same-study', artifact: 'b.json', note: 'artefact B' },
      ],
    }), /two distinct studies or URLs/)

    const hypothesis = await tool.execute({
      action: 'record',
      kind: 'observation',
      title: 'Hypothèse à promouvoir',
      statement: 'Une hypothèse ne doit devenir observée que si une preuve existe réellement.',
      confidence: 'hypothesis',
      tags: ['test'],
      scope: ['audit'],
    })
    assert.equal(hypothesis.ok, true)
    await assert.rejects(tool.execute({
      action: 'revise',
      id: hypothesis.id,
      confidence: 'observed',
      changeNote: 'promotion sans preuve',
    }), /observed knowledge requires/)
    const promoted = await tool.execute({
      action: 'revise',
      id: hypothesis.id,
      confidence: 'observed',
      evidence: [{ artifact: 'evidence.json', note: 'preuve créée pour le test' }],
      changeNote: 'promotion avec preuve',
    })
    assert.equal(promoted.record.confidence, 'observed')

    const audit = await tool.execute({ action: 'audit' })
    assert.equal(audit.ok, true)
    assert.ok(Array.isArray(audit.duplicates))
    assert.ok(Array.isArray(audit.possibleContradictions))
    assert.ok(Array.isArray(audit.generalizations))

    await tool.execute({
      action: 'record',
      kind: 'pattern',
      title: 'Registre de preuve pour une tâche de contenu',
      statement: 'Pour une tâche éditoriale, un registre de preuves séparé par URL évite de mélanger les observations.',
      confidence: 'inferred',
      tags: ['preuve', 'editorial'],
      scope: ['task-b'],
    })
    const taskB = await tool.execute({ action: 'query', filterScope: 'task-b' })
    assert.ok(taskB.total >= 1)
    assert.ok(taskB.items.every((item) => (item.scope || []).includes('task-b')))
    const taskA = await tool.execute({ action: 'query', filterScope: 'audit' })
    assert.ok(taskA.items.every((item) => (item.scope || []).includes('audit')))

    const seeded = await tool.execute({ action: 'seed' })
    assert.equal(seeded.ok, true)
    assert.equal(seeded.copied, 8)
    const seededAgain = await tool.execute({ action: 'seed' })
    assert.equal(seededAgain.copied, 0)
    assert.ok(seededAgain.skipped >= 8)
  } finally {
    await cleanup()
  }
})

test('root bundle assets and portable export stay in sync', async () => {
  const rootClient = await readFile(join(repoRoot, 'client.js'), 'utf8')
  const pluginClient = await readFile(join(pluginRoot, 'client.js'), 'utf8')
  assert.equal(rootClient, pluginClient)
  const rootIndex = await readFile(join(repoRoot, 'index.js'), 'utf8')
  assert.match(rootIndex, /\.\/plugin\/host\/skill-provider\.js/)
  const patch = await readFile(join(repoRoot, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /@salim-ababulgu\/end-ai-slop/)
  const manifest = JSON.parse(await readFile(join(repoRoot, 'portable', 'MANIFEST.json'), 'utf8'))
  assert.equal(manifest.skills.length, 14)
  for (const skill of manifest.skills) {
    const content = await readFile(join(repoRoot, 'portable', 'skills', skill.name, 'SKILL.md'), 'utf8')
    assert.equal(createHash('sha256').update(content).digest('hex'), skill.sha256)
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
