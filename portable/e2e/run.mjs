#!/usr/bin/env node
/**
 * Host-agnostic E2E for the portable skills.
 *
 * It does not import DeepSeek Harness packages. It loads the exported
 * `portable/skills` Markdown, then uses the repository's reference Node tools
 * (Playwright capture, knowledge store, semantic gate, pixel diff) to run the
 * same chain an external agent would run:
 *
 *   skills -> evidence -> synthesis -> memory -> final gate -> diff.
 *
 * Any agent that can execute Node scripts or call equivalent tools can use the
 * scenario; only the adapter changes.
 */
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRuntime } from '../../plugin/host/runtime.js'
import { createSkillProvider } from '../../plugin/host/skill-provider.js'
import { createStudyTool } from '../../plugin/host/tools/study.js'
import { createKnowledgeTool } from '../../plugin/host/tools/knowledge.js'
import { createGateTool } from '../../plugin/host/tools/gate.js'
import { createVisualDiffTool } from '../../plugin/host/tools/visual-diff.js'
import { startFixtureServer } from '../../tests/fixtures/server.mjs'

const repoRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const portableRoot = join(repoRoot, 'portable')
const logger = { info() {}, warn() {}, error() {}, debug() {} }

async function main() {
  const dir = await mkdtemp(join(tmpdir(), 'eas-portable-e2e-'))
  const server = await startFixtureServer()
  const checks = []
  const add = (id, ok, detail) => checks.push({ id, ok, detail })
  try {
    const provider = createSkillProvider({ skillsDir: join(portableRoot, 'skills'), logger })
    const listed = await provider.provider.list()
    add('skills.catalog', listed.length === 14, `${listed.length} portable skills`)
    const orchestrator = await provider.provider.get(listed.find((skill) => skill.name === 'end-ai-slop'))
    add('skills.load', Boolean(orchestrator && orchestrator.content.includes('## Mission')), 'end-ai-slop body loaded')

    const ctx = { logger }
    const runtime = createRuntime(ctx, { knowledgeDir: join(dir, 'knowledge') })
    if (!runtime.resolveModule('playwright-core').ok || runtime.browserCandidates().length === 0) {
      throw new Error('portable E2E needs playwright-core and a Chromium browser')
    }

    const studyTool = createStudyTool(runtime)
    const study = await studyTool.execute({
      urls: [server.url],
      mode: 'journey',
      label: 'portable-e2e',
      steps: [
        { action: 'click', selector: '#open' },
        { action: 'assertVisible', selector: '#dialog' },
        { action: 'assertText', selector: '#dialog h2', text: 'Dossier 042' },
        { action: 'click', selector: '#close' },
      ],
      explore: { enabled: true, maxActions: 2 },
      useAxe: true,
      outputDir: join(dir, 'study'),
      viewports: [{ name: 'desktop', width: 1440, height: 900 }],
    }, { signal: new AbortController().signal })
    add('study.evidence', study.ok === true && study.pages[0].views[0].screenshot != null, study.ok ? study.studyId : study.display)
    const view = study.pages[0].views[0]

    const synthesisPath = join(study.artifactsDir, 'synthesis.md')
    await writeFile(synthesisPath, [
      '# Synthèse portable',
      '',
      '## Observation',
      'La fixture ouvre un dialogue et le ferme sans erreur.',
      '',
      '## Tension',
      'Respiration éditoriale contre densité de navigation.',
      '',
      '## Décision',
      'Conserver une mesure de lecture courte et une navigation compacte.',
      '',
    ].join('\n'), 'utf8')
    add('synthesis.artifact', true, synthesisPath)

    const knowledgeTool = createKnowledgeTool(runtime)
    const record = await knowledgeTool.execute({
      action: 'record',
      kind: 'observation',
      title: 'Le dialogue portable se ferme correctement',
      statement: 'Dans le scénario portable, le dialogue modal s’ouvre et se ferme sans erreur console, ce qui constitue un parcours vérifié.',
      confidence: 'observed',
      tags: ['portable', 'dialogue'],
      scope: ['conformance'],
      evidence: [{ studyId: study.studyId, artifact: view.screenshot, note: 'capture du scénario portable' }],
    })
    add('knowledge.record', record.ok === true, record.id || record.display)
    const queried = await knowledgeTool.execute({ action: 'query', query: 'dialogue', filterTag: 'portable' })
    add('knowledge.reuse', queried.items.some((item) => item.id === record.id), `${queried.total} résultat(s)`)

    const gateTool = createGateTool(runtime)
    const gate = await gateTool.execute({
      report: {
        schemaVersion: 2,
        steps: [{
          id: 'portable-chain',
          status: 'done',
          claims: [
            { id: 'C1', text: 'Le parcours du dialogue a été exécuté et vérifié.', evidence: [{ path: 'study.json', kind: 'study' }] },
            { id: 'C2', text: 'Le rendu visuel est documenté par une capture.', evidence: [{ path: view.screenshot, kind: 'screenshot' }, { path: 'study.json', kind: 'study' }] },
            { id: 'C3', text: 'Les violations accessibilité sont documentées par axe.', evidence: [{ path: view.axe, kind: 'axe' }] },
            { id: 'C4', text: 'Le texte de synthèse compare les tensions et documente la décision.', evidence: [{ path: 'synthesis.md', kind: 'document' }] },
          ],
        }],
        findings: [],
      },
      artifactsRoot: study.artifactsDir,
    })
    add('gate.semantic', gate.verdict === 'PASS', gate.display?.split('\n')[0] || gate.verdict)

    const diffTool = createVisualDiffTool(runtime)
    const left = join(dir, 'capture-a')
    const right = join(dir, 'capture-b')
    const captureA = await diffTool.execute({ action: 'capture', url: server.url, outputDir: left, viewports: [{ name: 'desktop', width: 1440, height: 900 }] }, { signal: new AbortController().signal })
    const captureB = await diffTool.execute({ action: 'capture', url: server.url, outputDir: right, viewports: [{ name: 'desktop', width: 1440, height: 900 }] }, { signal: new AbortController().signal })
    add('diff.capture', captureA.ok && captureB.ok, 'two captures')
    const compare = await diffTool.execute({ action: 'compare', baseline: left, candidate: right, diffPath: join(dir, 'diff') })
    add('diff.compare', compare.ok === true, compare.display?.split('\n')[0] || 'compare')

    const manifest = JSON.parse(await readFile(join(portableRoot, 'MANIFEST.json'), 'utf8'))
    add('portable.manifest', manifest.skills.length === 14, `${manifest.skills.length} entries`)
  } finally {
    await server.close()
    await rm(dir, { recursive: true, force: true })
  }
  for (const check of checks) console.log(`${check.ok ? 'PASS' : 'FAIL'} ${check.id}: ${check.detail}`)
  const failed = checks.filter((check) => !check.ok)
  console.log('')
  console.log(failed.length === 0
    ? `Portable E2E passed (${checks.length} checks). No DSH import was used.`
    : `Portable E2E failed (${failed.length}/${checks.length}).`)
  if (failed.length > 0) process.exit(1)
}

await main()
