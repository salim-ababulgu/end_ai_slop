import test from 'node:test'
import assert from 'node:assert/strict'
import { cp, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

import { createRuntime } from '../host/runtime.js'
import { createStudyTool } from '../host/tools/study.js'
import { createVisualDiffTool } from '../host/tools/visual-diff.js'
import { createGateTool } from '../host/tools/gate.js'
import { startFixtureServer } from '../../tests/fixtures/server.mjs'

const pluginRoot = fileURLToPath(new URL('..', import.meta.url))
const repoRoot = join(pluginRoot, '..')
const requireFromPlugin = createRequire(join(pluginRoot, 'index.js'))
const requireFromRoot = createRequire(join(repoRoot, 'package.json'))
const { PNG } = (() => {
  try { return requireFromPlugin('pngjs') } catch { return requireFromRoot('pngjs') }
})()

function fakeLogger() {
  return { info() {}, warn() {}, error() {}, debug() {} }
}

test('real browser capture, journey, axe evidence, visual diff and gate', { timeout: 240000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'eas-browser-'))
  const server = await startFixtureServer()
  try {
    const ctx = { logger: fakeLogger() }
    const runtime = createRuntime(ctx, { knowledgeDir: dir })
    if (!runtime.resolveModule('playwright-core').ok || runtime.browserCandidates().length === 0) {
      test.skip('playwright-core or a Chromium browser is unavailable')
      return
    }

    const studyTool = createStudyTool(runtime)
    const study = await studyTool.execute({
      urls: [server.url],
      mode: 'journey',
      label: 'fixture-atelier',
      note: 'Vérifier la capture, les faits, axe et un parcours dialogue.',
      viewports: [
        { name: 'desktop', width: 1440, height: 900 },
        { name: 'mobile', width: 390, height: 844 },
      ],
      steps: [
        { action: 'click', selector: '#open' },
        { action: 'assertVisible', selector: '#dialog' },
        { action: 'assertText', selector: '#dialog h2', text: 'Dossier 042' },
        { action: 'screenshot', label: 'dialogue-ouvert' },
        { action: 'click', selector: '#close' },
      ],
      useAxe: true,
      captureDom: true,
      captureAria: true,
      fullPage: true,
      explore: { enabled: true, maxActions: 2 },
    }, { signal: new AbortController().signal })

    assert.equal(study.ok, true, study.display || JSON.stringify(study))
    assert.match(study.studyId, /^ref-/)
    assert.equal(study.pages.length, 1)
    const views = study.pages[0].views
    assert.equal(views.length, 2)
    const desktop = views.find((view) => view.name === 'desktop')
    const mobile = views.find((view) => view.name === 'mobile')
    assert.ok(desktop.screenshot)
    assert.ok(mobile.screenshot)
    assert.ok(desktop.facts)
    assert.ok(desktop.dom)
    assert.ok(desktop.aria)
    assert.ok(desktop.axeSummary.ok)
    assert.ok(desktop.axeSummary.violations >= 2, JSON.stringify(desktop.axeSummary))
    const axeIds = desktop.axeSummary.top.map((item) => item.id)
    assert.ok(axeIds.includes('image-alt'), `expected image-alt, got ${axeIds.join(', ')}`)
    assert.ok(axeIds.includes('color-contrast'), `expected color-contrast, got ${axeIds.join(', ')}`)
    assert.ok(mobile.summary.layout.horizontalOverflowPixels > 0, JSON.stringify(mobile.summary.layout))
    assert.equal(desktop.steps.length, 5)
    assert.equal(desktop.steps.filter((step) => step.ok).length, 5, JSON.stringify(desktop.steps, null, 2))
    assert.ok(desktop.exploration?.explored?.length >= 1, JSON.stringify(desktop.exploration, null, 2))
    assert.ok(desktop.exploration.explored[0].screenshot)
    assert.ok(desktop.steps[3].screenshot)
    assert.ok((await stat(desktop.screenshot)).size > 1000)
    assert.ok((await stat(desktop.steps[3].screenshot)).size > 1000)
    const saved = JSON.parse(await readFile(study.studyPath, 'utf8'))
    assert.equal(saved.studyId, study.studyId)
    assert.ok(saved.limitations.length >= 3)

    const diffTool = createVisualDiffTool(runtime)
    const baselineDir = join(dir, 'visual', 'baseline')
    const candidateDir = join(dir, 'visual', 'candidate')
    const capture = await diffTool.execute({
      action: 'capture',
      url: server.url,
      outputDir: baselineDir,
      viewports: [{ name: 'desktop', width: 1440, height: 900 }],
      fullPage: true,
    }, { signal: new AbortController().signal })
    assert.equal(capture.ok, true, capture.display)
    await cp(baselineDir, candidateDir, { recursive: true })
    const diffDir = join(dir, 'visual', 'diffs')
    const identical = await diffTool.execute({
      action: 'compare',
      baseline: baselineDir,
      candidate: candidateDir,
      diffPath: diffDir,
    })
    assert.equal(identical.ok, true, identical.display)

    const candidatePng = join(candidateDir, 'desktop-1440x900.png')
    const image = PNG.sync.read(await readFile(candidatePng))
    image.data[0] = 255
    image.data[1] = 0
    image.data[2] = 0
    await writeFile(candidatePng, PNG.sync.write(image))
    const changed = await diffTool.execute({
      action: 'compare',
      baseline: baselineDir,
      candidate: candidateDir,
      diffPath: diffDir,
      maxDiffRatio: 0,
    })
    assert.equal(changed.ok, false, changed.display)
    assert.ok(changed.failed >= 1)

    const gateTool = createGateTool(runtime)
    const gate = await gateTool.execute({
      report: {
        project: 'fixture',
        steps: [
          { id: 'reference-study', status: 'done', evidence: [study.studyPath, desktop.screenshot] },
          { id: 'a11y-audit', status: 'done', evidence: [desktop.axe] },
        ],
        findings: [
          { id: 'F1', severity: 'P2', status: 'open', note: 'contraste à corriger dans une itération', evidence: [desktop.facts] },
        ],
        capabilities: [
          { id: 'browser', status: 'verified', evidence: [desktop.screenshot] },
        ],
      },
      artifactsRoot: dir,
    })
    assert.equal(gate.verdict, 'PASS_WITH_RESERVES', gate.display)
    assert.equal(gate.ok, true)
  } finally {
    await server.close()
    await rm(dir, { recursive: true, force: true })
  }
})
