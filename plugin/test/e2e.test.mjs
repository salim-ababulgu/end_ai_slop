import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createRuntime } from '../host/runtime.js'
import { createSkillProvider } from '../host/skill-provider.js'
import { createStudyTool } from '../host/tools/study.js'
import { createKnowledgeTool } from '../host/tools/knowledge.js'
import { createGateTool } from '../host/tools/gate.js'
import { createVisualDiffTool } from '../host/tools/visual-diff.js'
import { startFixtureServer } from '../../tests/fixtures/server.mjs'

const pluginRoot = fileURLToPath(new URL('..', import.meta.url))
const repoRoot = resolve(pluginRoot, '..')
const fakeLogger = () => ({ info() {}, warn() {}, error() {}, debug() {} })

test('system E2E: skills, evidence, synthesis, memory, gate and visual diff', { timeout: 240000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'eas-e2e-'))
  const server = await startFixtureServer()
  try {
    const ctx = { logger: fakeLogger() }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    if (!runtime.resolveModule('playwright-core').ok || runtime.browserCandidates().length === 0) {
      test.skip('playwright-core or a Chromium browser is unavailable')
      return
    }

    // Skill discovery and loading: the same provider DSH consumes.
    const provider = createSkillProvider({ skillsDir: join(pluginRoot, 'skills'), logger: fakeLogger() })
    const listed = await provider.provider.list()
    const names = listed.map((skill) => skill.name)
    assert.ok(names.includes('end-ai-slop'))
    assert.ok(names.includes('reference-forensics'))
    const orchestrator = await provider.provider.get(listed.find((skill) => skill.name === 'end-ai-slop'))
    assert.match(orchestrator.content, /## Mission/)
    const forensics = await provider.provider.get(listed.find((skill) => skill.name === 'reference-forensics'))
    assert.match(forensics.content, /preuves?/i)
    const synthesisSkill = await provider.provider.get(listed.find((skill) => skill.name === 'cross-reference-synthesis'))
    assert.match(synthesisSkill.content, /tensions?/i)

    // Evidence collection and dynamic exploration.
    const studyTool = createStudyTool(runtime)
    const study = await studyTool.execute({
      urls: [server.url],
      mode: 'journey',
      label: 'e2e-fixture',
      note: 'Parcours complet pour le test E2E système.',
      viewports: [{ name: 'desktop', width: 1440, height: 900 }],
      steps: [
        { action: 'click', selector: '#open' },
        { action: 'assertVisible', selector: '#dialog' },
        { action: 'assertText', selector: '#dialog h2', text: 'Dossier 042' },
        { action: 'click', selector: '#close' },
      ],
      explore: { enabled: true, maxActions: 2 },
      useAxe: true,
      captureDom: true,
      captureAria: true,
    }, { signal: new AbortController().signal })
    assert.equal(study.ok, true, study.display)
    const view = study.pages[0].views[0]
    assert.ok(view.screenshot)
    assert.ok(view.axeSummary.ok)
    assert.ok(view.steps.every((step) => step.ok))
    assert.ok(view.exploration.explored.length >= 1)
    assert.ok(study.unobservedStates.length >= 3)

    // Synthesis artifact: explicitly separate observation, tension and decision.
    const synthesisPath = join(study.artifactsDir, 'synthesis.md')
    await writeFile(synthesisPath, [
      '# Synthèse E2E',
      '',
      '## Observation',
      'La fixture ouvre un dialogue par un bouton et le ferme sans erreur console.',
      '',
      '## Tension',
      'Le contenu éditorial demande de la respiration, la barre de navigation demande de la densité.',
      '',
      '## Décision',
      'Conserver une mesure de lecture courte et une navigation compacte, sans moyenne entre les deux.',
      '',
    ].join('\n'), 'utf8')

    // Memory: write an observed record tied to the study, then retrieve it by tag.
    const knowledgeTool = createKnowledgeTool(runtime)
    const recorded = await knowledgeTool.execute({
      action: 'record',
      kind: 'observation',
      title: 'Le dialogue de la fixture se ferme avec Échap',
      statement: 'Sur la fixture end-ai-slop, le dialogue modal s’ouvre par le bouton principal et se ferme sans erreur console, ce qui constitue un parcours vérifié.',
      confidence: 'observed',
      tags: ['fixture', 'dialogue', 'parcours'],
      scope: ['test'],
      evidence: [{ studyId: study.studyId, artifact: view.screenshot, note: 'capture et study.json' }],
    })
    assert.equal(recorded.ok, true, recorded.display)
    const queried = await knowledgeTool.execute({ action: 'query', query: 'dialogue', filterTag: 'parcours' })
    assert.ok(queried.items.some((item) => item.id === recorded.id))
    const audit = await knowledgeTool.execute({ action: 'audit' })
    assert.equal(audit.ok, true)

    // Gate: the report must link claims to adequate artifacts, not just existing files.
    const gateTool = createGateTool(runtime)
    const report = {
      schemaVersion: 2,
      project: 'fixture-e2e',
      steps: [{
        id: 'reference-and-verification',
        status: 'done',
        claims: [
          {
            id: 'C1',
            text: 'Le parcours du dialogue a été exécuté et vérifié par des étapes.',
            evidence: [{ path: 'study.json', kind: 'study', supports: 'C1' }],
          },
          {
            id: 'C2',
            text: 'Le rendu visuel de la fixture a été capturé à 1440 pixels.',
            evidence: [{ path: view.screenshot, kind: 'screenshot', supports: 'C2' }, { path: 'study.json', kind: 'study', supports: 'C2' }],
          },
          {
            id: 'C3',
            text: 'Les violations d’accessibilité automatiques sont documentées par axe.',
            evidence: [{ path: view.axe, kind: 'axe', supports: 'C3' }],
          },
          {
            id: 'C4',
            text: 'Le texte de synthèse compare les tensions et documente la décision prise.',
            evidence: [{ path: 'synthesis.md', kind: 'document', supports: 'C4' }],
          },
        ],
      }],
      findings: [],
      capabilities: [{ id: 'browser', status: 'verified', evidence: [{ path: view.screenshot, kind: 'screenshot' }] }],
    }
    const gate = await gateTool.execute({ report, artifactsRoot: study.artifactsDir })
    assert.equal(gate.verdict, 'PASS', gate.display)
    assert.equal(gate.summary.claimsProven, 4)

    // Visual regression: capture and compare the same fixture.
    const diffTool = createVisualDiffTool(runtime)
    const baseline = join(dir, 'baseline')
    const candidate = join(dir, 'candidate')
    const capture = await diffTool.execute({
      action: 'capture',
      url: server.url,
      outputDir: baseline,
      viewports: [{ name: 'desktop', width: 1440, height: 900 }],
    }, { signal: new AbortController().signal })
    assert.equal(capture.ok, true, capture.display)
    const again = await diffTool.execute({
      action: 'capture',
      url: server.url,
      outputDir: candidate,
      viewports: [{ name: 'desktop', width: 1440, height: 900 }],
    }, { signal: new AbortController().signal })
    assert.equal(again.ok, true, again.display)
    const compared = await diffTool.execute({ action: 'compare', baseline, candidate, diffPath: join(dir, 'diff') })
    assert.equal(compared.ok, true, compared.display)

    // Portable export must be in sync with the loaded skill bodies.
    const manifest = JSON.parse(await readFile(join(repoRoot, 'portable', 'MANIFEST.json'), 'utf8'))
    assert.equal(manifest.skills.length, 14)
    for (const skill of manifest.skills) {
      const content = await readFile(join(repoRoot, 'portable', 'skills', skill.name, 'SKILL.md'), 'utf8')
      assert.equal(createHash('sha256').update(content).digest('hex'), skill.sha256)
    }
  } finally {
    await server.close()
    await rm(dir, { recursive: true, force: true })
  }
})
