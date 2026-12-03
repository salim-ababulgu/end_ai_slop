#!/usr/bin/env node
/**
 * Verify the *installed* DSH package, not the workspace sources.
 *
 * The running DSH process keeps its Host module cache; this script imports the
 * package from the desktop profile directly and exercises the new schemas and
 * tool chain in a separate Node process. It is evidence about the artifact,
 * not about the live process (a DSH restart is still required for that).
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { startFixtureServer } from '../tests/fixtures/server.mjs'

const installed = process.env.EAS_INSTALLED
  || join(homedir(), '.dsh', 'profiles', 'desktop', 'node_modules', '@salim-ababulgu', 'end-ai-slop')
const host = join(installed, 'plugin', 'host')
const load = (relative) => import(pathToFileURL(join(host, relative)).href)

const checks = []
const add = (id, ok, detail) => checks.push({ id, ok, detail })
const logger = { info() {}, warn() {}, error() {}, debug() {} }

async function main() {
  const { createRuntime } = await load('runtime.js')
  const { createSkillProvider } = await load('skill-provider.js')
  const { createStudyTool } = await load('tools/study.js')
  const { createKnowledgeTool } = await load('tools/knowledge.js')
  const { createGateTool } = await load('tools/gate.js')
  const { createVisualDiffTool } = await load('tools/visual-diff.js')

  const dir = await mkdtemp(join(tmpdir(), 'eas-installed-'))
  const server = await startFixtureServer()
  try {
    const provider = createSkillProvider({ skillsDir: join(installed, 'plugin', 'skills'), logger })
    add('skills.installed', (await provider.provider.list()).length === 14, '14 installed skills')

    const runtime = createRuntime({ logger }, { knowledgeDir: join(dir, 'knowledge') })
    if (!runtime.resolveModule('playwright-core').ok) throw new Error('installed package cannot resolve playwright-core')
    const browser = runtime.browserCandidates()
    add('browser.installed', browser.length > 0, browser[0]?.path || 'none')

    const studyTool = createStudyTool(runtime)
    add('schema.study', Boolean(studyTool.parameters.properties.explore), 'explore is exposed')
    const knowledgeTool = createKnowledgeTool(runtime)
    add('schema.knowledge', knowledgeTool.parameters.properties.action.enum.includes('seed'), 'seed/audit exposed')
    const gateTool = createGateTool(runtime)
    add('schema.gate', /claim/i.test(gateTool.description), 'claim semantics exposed')

    const study = await studyTool.execute({
      urls: [server.url],
      mode: 'journey',
      label: 'installed-e2e',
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
    add('study.installed', study.ok === true && study.pages[0].views[0].screenshot != null, study.ok ? study.studyId : study.display)
    const view = study.pages[0].views[0]

    const synthesis = join(study.artifactsDir, 'synthesis.md')
    await writeFile(synthesis, '# Synthèse installée\n\nObservation, tension et décision vérifiées par le parcours.\n', 'utf8')
    add('synthesis.installed', true, synthesis)

    const seeded = await knowledgeTool.execute({ action: 'seed' })
    add('seed.installed', seeded.ok && seeded.copied === 8, `${seeded.copied} seed(s)`)
    const seededAgain = await knowledgeTool.execute({ action: 'seed' })
    add('seed.idempotent', seededAgain.copied === 0, `${seededAgain.skipped} skipped`)
    const audit = await knowledgeTool.execute({ action: 'audit' })
    add('knowledge.audit', audit.ok === true && Array.isArray(audit.duplicates), 'audit returned')

    const record = await knowledgeTool.execute({
      action: 'record',
      kind: 'observation',
      title: 'Le parcours installé se ferme correctement',
      statement: 'Dans le paquet installé, le dialogue de la fixture s’ouvre et se ferme sans erreur console.',
      confidence: 'observed',
      tags: ['installed', 'dialogue'],
      scope: ['conformance'],
      evidence: [{ studyId: study.studyId, artifact: view.screenshot, note: 'capture installée' }],
    })
    add('knowledge.record', record.ok === true, record.id || record.display)
    const queried = await knowledgeTool.execute({ action: 'query', filterTag: 'installed' })
    add('knowledge.reuse', queried.items.some((item) => item.id === record.id), `${queried.total} result(s)`)

    const gate = await gateTool.execute({
      report: {
        schemaVersion: 2,
        steps: [{
          id: 'installed-chain',
          status: 'done',
          claims: [
            { id: 'C1', text: 'Le parcours a été exécuté et vérifié.', evidence: [{ path: 'study.json', kind: 'study' }] },
            { id: 'C2', text: 'Le rendu visuel est documenté par une capture issue de l’étude.', evidence: [{ path: view.screenshot, kind: 'screenshot' }, { path: 'study.json', kind: 'study' }] },
            { id: 'C3', text: 'Les violations accessibilité sont documentées par axe.', evidence: [{ path: view.axe, kind: 'axe' }] },
            { id: 'C4', text: 'La synthèse documente la décision.', evidence: [{ path: 'synthesis.md', kind: 'document' }] },
          ],
        }],
        findings: [],
      },
      artifactsRoot: study.artifactsDir,
    })
    add('gate.installed', gate.verdict === 'PASS', gate.display?.split('\n')[0] || gate.verdict)

    const diffTool = createVisualDiffTool(runtime)
    const left = join(dir, 'a')
    const right = join(dir, 'b')
    const ca = await diffTool.execute({ action: 'capture', url: server.url, outputDir: left, viewports: [{ name: 'desktop', width: 1440, height: 900 }] }, { signal: new AbortController().signal })
    const cb = await diffTool.execute({ action: 'capture', url: server.url, outputDir: right, viewports: [{ name: 'desktop', width: 1440, height: 900 }] }, { signal: new AbortController().signal })
    const cmp = await diffTool.execute({ action: 'compare', baseline: left, candidate: right, diffPath: join(dir, 'diff') })
    add('diff.installed', ca.ok && cb.ok && cmp.ok === true, cmp.display?.split('\n')[0] || 'diff')
  } finally {
    await server.close()
    await rm(dir, { recursive: true, force: true })
  }
  for (const check of checks) console.log(`${check.ok ? 'PASS' : 'FAIL'} ${check.id}: ${check.detail}`)
  const failed = checks.filter((check) => !check.ok)
  console.log('')
  console.log(failed.length === 0
    ? `Installed package E2E passed (${checks.length} checks) from ${installed}. The live DSH process still needs a restart to load this module.`
    : `Installed package E2E failed (${failed.length}/${checks.length}).`)
  if (failed.length > 0) process.exit(1)
}

await main()
