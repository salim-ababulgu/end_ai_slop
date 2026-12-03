#!/usr/bin/env node
/**
 * Reproducible pilot benchmark for End AI Slop.
 *
 * It does not call an LLM. It evaluates two static artifacts produced from the
 * same brief, measures objective signals with slop_study, and combines them
 * with a blind rubric review when one is supplied.
 *
 * Usage:
 *   node benchmark/evaluate.mjs
 *   node benchmark/evaluate.mjs --baseline benchmark/pilot/baseline --system benchmark/pilot/system
 *   node benchmark/evaluate.mjs --review benchmark/pilot/reviews.json
 */
import { createServer } from 'node:http'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRuntime } from '../plugin/host/runtime.js'
import { createStudyTool } from '../plugin/host/tools/study.js'

const scriptDir = resolve(fileURLToPath(new URL('.', import.meta.url)))
const repoRoot = resolve(scriptDir, '..')
const arg = (name, fallback) => {
  const index = process.argv.indexOf(name)
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback
}
const baselineDir = resolve(arg('--baseline', join(scriptDir, 'pilot', 'baseline')))
const systemDir = resolve(arg('--system', join(scriptDir, 'pilot', 'system-agent')))
const outDir = resolve(arg('--out', join(scriptDir, 'pilot', 'results')))
const reviewPath = arg('--review', join(scriptDir, 'pilot', 'reviews.json'))
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
]
const CRITERIA = [
  ['artistic-coherence', 0.25, 'Cohérence artistique'],
  ['ux-journey', 0.2, 'Parcours UX'],
  ['functional-defects', 0.2, 'Défauts fonctionnels'],
  ['decision-fidelity', 0.15, 'Fidélité aux décisions'],
  ['responsive-quality', 0.2, 'Qualité responsive'],
]
const CONTENT_TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' }

function startStaticServer(root) {
  const server = createServer(async (request, response) => {
    try {
      if ((request.url || '').split('?')[0] === '/favicon.ico') { response.writeHead(204).end(); return }
      const requested = decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'
      const path = resolve(root, requested)
      if (!path.startsWith(root)) { response.writeHead(403).end('forbidden'); return }
      const info = await stat(path)
      const file = info.isDirectory() ? join(path, 'index.html') : path
      const body = await readFile(file)
      response.writeHead(200, { 'content-type': CONTENT_TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
      response.end(body)
    } catch {
      response.writeHead(404).end('not found')
    }
  })
  return new Promise((resolvePromise) => {
    server.listen(0, '127.0.0.1', () => resolvePromise({
      origin: `http://127.0.0.1:${server.address().port}`,
      close: () => new Promise((done) => server.close(done)),
    }))
  })
}

function metricOf(study) {
  const page = study.pages?.[0]
  const views = page?.views || []
  const desktop = views.find((view) => view.name === 'desktop') || views[0]
  const mobile = views.find((view) => view.name === 'mobile') || views[views.length - 1]
  const axe = views.reduce((sum, view) => sum + (view.axeSummary?.violations || 0), 0)
  const byImpact = {}
  for (const view of views) {
    for (const [impact, count] of Object.entries(view.axeSummary?.byImpact || {})) byImpact[impact] = (byImpact[impact] || 0) + count
  }
  return {
    studyId: study.studyId,
    studyPath: study.studyPath,
    screenshots: views.flatMap((view) => [view.screenshot, view.viewportScreenshot].filter(Boolean)),
    desktop: {
      overflowPx: desktop?.summary?.layout?.horizontalOverflowPixels ?? null,
      smallTargets: desktop?.summary?.a11y?.smallTargets ?? null,
      missingAlt: desktop?.summary?.a11y?.missingAlt ?? null,
      emptyInteractive: desktop?.summary?.a11y?.emptyInteractive ?? null,
      focusProbeFailures: desktop?.summary?.a11y?.focusProbeFailures ?? null,
      h1Count: desktop?.summary?.a11y?.h1Count ?? null,
      skippedLevels: desktop?.summary?.a11y?.skippedLevels ?? null,
      consoleErrors: desktop?.consoleErrors?.length ?? null,
      failedRequests: desktop?.failedRequests?.length ?? null,
      httpErrors: desktop?.httpErrors?.length ?? null,
      wordCount: desktop?.summary?.wordCount ?? null,
    },
    mobile: mobile ? {
      overflowPx: mobile.summary?.layout?.horizontalOverflowPixels ?? null,
      smallTargets: mobile.summary?.a11y?.smallTargets ?? null,
      consoleErrors: mobile.consoleErrors?.length ?? null,
    } : null,
    axeViolations: axe,
    axeByImpact: byImpact,
    unobservedStates: study.unobservedStates || [],
    limitations: study.limitations || [],
  }
}

function comparison(left, right) {
  const fields = [
    ['axeViolations', 'violations axe', 'lower'],
    ['axeByImpact.critical', 'violations critiques', 'lower'],
    ['axeByImpact.serious', 'violations sérieuses', 'lower'],
    ['desktop.overflowPx', 'débordement desktop (px)', 'lower'],
    ['mobile.overflowPx', 'débordement mobile (px)', 'lower'],
    ['desktop.smallTargets', 'cibles < 24 px (desktop)', 'lower'],
    ['desktop.missingAlt', 'images sans alt', 'lower'],
    ['desktop.emptyInteractive', 'contrôles sans nom', 'lower'],
    ['desktop.focusProbeFailures', 'focus non visible (sonde)', 'lower'],
    ['desktop.skippedLevels', 'sauts de niveau de titre', 'lower'],
    ['desktop.consoleErrors', 'erreurs console', 'lower'],
    ['desktop.failedRequests', 'requêtes échouées', 'lower'],
  ]
  const get = (object, path) => path.split('.').reduce((value, key) => value?.[key], object)
  return fields.map(([path, label, direction]) => {
    const a = get(left, path)
    const b = get(right, path)
    return {
      path, label, direction,
      baseline: a, system: b,
      delta: typeof a === 'number' && typeof b === 'number' ? b - a : null,
      better: typeof a === 'number' && typeof b === 'number' ? (direction === 'lower' ? (b < a ? 'system' : b > a ? 'baseline' : 'tie') : (b > a ? 'system' : b < a ? 'baseline' : 'tie')) : 'unknown',
    }
  })
}

function validateReview(variant, review) {
  if (!review || !review.criteria) return { variant, status: 'missing', scored: {}, weighted: null }
  const issues = []
  const scored = {}
  for (const [key, weight, label] of CRITERIA) {
    const entry = review.criteria[key]
    if (!entry) { issues.push(`${key}: absent`); scored[key] = { label, weight, score: null, status: 'not_scored' }; continue }
    const score = entry.score
    const observation = String(entry.observation || '').trim()
    const evidence = Array.isArray(entry.evidence) ? entry.evidence.filter((item) => typeof item === 'string' && item.trim()) : []
    if (!Number.isInteger(score) || score < 0 || score > 4) issues.push(`${key}: score must be 0-4`)
    if (observation.length < 10) issues.push(`${key}: observation too short`)
    if (evidence.length === 0) issues.push(`${key}: no evidence`)
    scored[key] = { label, weight, score: Number.isInteger(score) ? score : null, confidence: entry.confidence || null, observation, evidence, subjectiveNote: entry.subjectiveNote || '' }
  }
  const complete = CRITERIA.every(([key]) => scored[key].score !== null && scored[key].observation.length >= 10 && scored[key].evidence.length > 0)
  const weighted = complete ? CRITERIA.reduce((sum, [key, weight]) => sum + scored[key].score * weight, 0) : null
  return { variant, status: complete ? 'complete' : 'partial', scored, weighted, issues }
}

async function main() {
  await mkdir(outDir, { recursive: true })
  const baseline = await startStaticServer(baselineDir)
  const system = await startStaticServer(systemDir)
  let reviews = {}
  try {
    reviews = JSON.parse(await readFile(reviewPath, 'utf8'))
  } catch { /* optional */ }
  const runtime = createRuntime({ logger: { info() {}, warn() {}, error() {}, debug() {} } }, { knowledgeDir: join(outDir, 'knowledge') })
  const tool = createStudyTool(runtime)
  const results = {}
  try {
    for (const [name, dir, server] of [['baseline', baselineDir, baseline], ['system', systemDir, system]]) {
      if (!(await stat(join(dir, 'index.html')).then(() => true, () => false))) throw new Error(`missing ${join(dir, 'index.html')}`)
      const studyDir = join(outDir, name, 'study')
      const study = await tool.execute({
        urls: [server.origin],
        mode: 'audit',
        label: `benchmark-${name}`,
        note: 'Benchmark reproductible Atelier Fer & Encre.',
        viewports,
        fullPage: true,
        useAxe: true,
        captureDom: true,
        captureAria: true,
        outputDir: studyDir,
        notObserved: ['lecteur d’écran', 'autres navigateurs', 'parcours de paiement ou formulaire serveur'],
      }, { signal: new AbortController().signal })
      if (!study.ok) throw new Error(`${name}: ${study.display}`)
      results[name] = metricOf(study)
    }
  } finally {
    await baseline.close()
    await system.close()
  }
  const compare = comparison(results.baseline, results.system)
  const reviewA = validateReview('A', reviews.A)
  const reviewB = validateReview('B', reviews.B)
  const report = {
    schemaVersion: 1,
    task: 'benchmark/tasks/01-letterpress.md',
    generatedAt: new Date().toISOString(),
    environment: { browser: 'Microsoft Edge', viewports, tool: 'slop_study', mode: 'audit' },
    blind: true,
    variants: { baseline: results.baseline, system: results.system },
    comparison: compare,
    reviews: { A: reviewA, B: reviewB },
    note: 'A/B are blind labels for the reviewer. The evaluator does not infer which variant used the system.',
  }
  await writeFile(join(outDir, 'metrics.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  const lines = [
    '# Benchmark pilote — Atelier Fer & Encre',
    '',
    `Généré: ${report.generatedAt}`,
    `Tâche: ${report.task}`,
    '',
    '## Métriques objectives',
    '',
    '| Métrique | Baseline | Système | Delta | Meilleur |',
    '|---|---:|---:|---:|---|',
    ...compare.map((item) => `| ${item.label} | ${item.baseline ?? '—'} | ${item.system ?? '—'} | ${item.delta ?? '—'} | ${item.better} |`),
    '',
    '## Revue blindée',
    '',
  ]
  if (reviewA.status === 'missing' && reviewB.status === 'missing') {
    lines.push('Aucune revue fournie. Les scores artistiques/UX ne sont pas calculés ; voir `benchmark/rubric.md`.')
  } else {
    lines.push('| Critère | A | B |', '|---|---:|---:|')
    for (const [key, , label] of CRITERIA) lines.push(`| ${label} | ${reviewA.scored[key]?.score ?? 'non noté'} | ${reviewB.scored[key]?.score ?? 'non noté'} |`)
    const fmt = (value) => typeof value === 'number' ? value.toFixed(2) : (value ?? 'partielle')
  lines.push('', `Synthèse pondérée: A=${fmt(reviewA.weighted)} · B=${fmt(reviewB.weighted)}`)
  }
  lines.push('', '## Limites', '- Le pilote compare deux artefacts statiques de démonstration; ce n’est pas une inférence statistique sur les modèles.', '- Les scores subjectifs sont contextualisés et doivent être lus avec leurs preuves.', '- Un seul navigateur/OS; voir les `unobservedStates` des études.', '')
  await writeFile(join(outDir, 'report.md'), lines.join('\n'), 'utf8')
  console.log(`metrics: ${join(outDir, 'metrics.json')}`)
  console.log(`report: ${join(outDir, 'report.md')}`)
  console.log(compare.map((item) => `${item.label}: ${item.baseline} → ${item.system} (${item.better})`).join('\n'))
}

await main()
