/** `slop_gate`: refuse a quality claim that is not backed by adequate evidence. */
import { createHash } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import { dirname, extname, isAbsolute, resolve } from 'node:path'
import { pathExists } from '../fsx.js'

const STEP_STATUSES = new Set(['done', 'partial', 'not_run', 'blocked', 'not_applicable'])
const FINDING_STATUSES = new Set(['open', 'fixed', 'accepted', 'not_verified'])
const SEVERITIES = new Set(['P0', 'P1', 'P2', 'P3'])
const EVIDENCE_KINDS = new Set([
  'study', 'screenshot', 'axe', 'facts', 'dom', 'aria', 'test', 'code', 'report', 'document', 'text', 'config', 'url',
])
const MAX_EVIDENCE_BYTES = 50 * 1024 * 1024

const CATEGORY_PATTERNS = [
  ['visual', /contraste|couleur|typograph|visuel|rendu|capture|screenshot|responsiv|layout|mise en page|ombre|espacement|police|align|hiérarchie|composition|image|iconograph|mouvement|animation/i],
  ['functional', /parcours|interaction|clic|focus|clavier|formulaire|erreur|charg|état|etat|navigation|scroll|modal|dialogue|parcours|test fonctionnel|comportement/i],
  ['accessibility', /accessib|wcag|aria|lecteur d'écran|screen reader|alt|target|contraste|focus|clavier|tabulation/i],
  ['performance', /performance|lcp|cls|inp|poids|latence|transfer|chargement|bundle|requête/i],
  ['content', /texte|copy|microcopy|voix|message|titre|cta|contenu|libellé/i],
  ['code', /implément|implementation|fichier|code|token|composant|build|lint|test unitaire|api|fonction/i],
]

const CATEGORY_SUPPORT = {
  study: ['visual', 'functional', 'accessibility', 'performance', 'content'],
  screenshot: ['visual', 'functional', 'accessibility'],
  axe: ['accessibility', 'visual'],
  facts: ['visual', 'performance'],
  dom: ['visual', 'functional', 'accessibility', 'content'],
  aria: ['accessibility', 'functional'],
  test: ['functional', 'code', 'accessibility'],
  code: ['code'],
  report: ['content', 'code'],
  document: ['content'],
  text: ['content'],
  config: ['code'],
  url: [],
}

function issue(severity, code, message, extra = {}) {
  return { severity, code, message, ...extra }
}

function normalizeEvidenceItems(value) {
  if (value === undefined) return []
  if (!Array.isArray(value)) return []
  const items = []
  for (const item of value) {
    if (typeof item === 'string' && item.trim()) {
      items.push({ path: item.trim(), legacy: true })
      continue
    }
    if (!item || typeof item !== 'object') continue
    const path = item.path || item.artifact || item.file
    if (typeof path !== 'string' || !path.trim()) {
      items.push({ invalid: true, reason: 'EVIDENCE_WITHOUT_PATH', entry: item })
      continue
    }
    items.push({
      path: path.trim(),
      kind: typeof item.kind === 'string' ? item.kind.trim().toLowerCase() : undefined,
      supports: typeof item.supports === 'string' ? item.supports.trim() : undefined,
      sha256: typeof item.sha256 === 'string' ? item.sha256.trim().toLowerCase() : undefined,
      coverage: Array.isArray(item.coverage) ? item.coverage.map(String).slice(0, 12) : undefined,
      note: typeof item.note === 'string' ? item.note.slice(0, 500) : undefined,
      legacy: false,
    })
  }
  return items
}

function categoriesOf(text) {
  const categories = new Set()
  for (const [category, pattern] of CATEGORY_PATTERNS) if (pattern.test(text)) categories.add(category)
  return [...categories]
}

function normalizeClaim(entry, index) {
  if (!entry || typeof entry !== 'object') return { id: `claim-${index + 1}`, text: '', evidence: [], invalid: true }
  const text = String(entry.text || entry.claim || entry.statement || '').trim()
  const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : `claim-${index + 1}`
  return {
    id,
    text,
    evidence: normalizeEvidenceItems(entry.evidence),
    invalid: text.length < 10,
  }
}

function imageMeta(buffer) {
  if (buffer.length >= 24 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { format: 'png', width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
  }
  if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) return { format: 'jpeg', width: null, height: null }
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return { format: 'webp', width: null, height: null }
  }
  return { format: 'unknown', width: null, height: null }
}

function inferKind(path, content, parsed) {
  const ext = extname(path).toLowerCase()
  if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) return 'screenshot'
  if (ext === '.html' || ext === '.htm') return 'dom'
  if (ext === '.txt') return 'aria'
  if (ext === '.md' || ext === '.mdx') return 'document'
  if (['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.vue', '.svelte', '.css', '.scss'].includes(ext)) return 'code'
  if (['.yml', '.yaml'].includes(ext)) return 'config'
  if (ext === '.json') {
    if (parsed && typeof parsed === 'object') {
      if (typeof parsed.studyId === 'string' && Array.isArray(parsed.pages)) return 'study'
      if (Array.isArray(parsed.violations)) return 'axe'
      if (parsed.typography || parsed.layout || parsed.a11y) return 'facts'
      return 'report'
    }
    return 'report'
  }
  if (content && /[{}]/.test(content) && parsed) return 'report'
  return 'text'
}

async function evaluateEvidence(item, baseDir) {
  if (item.invalid) {
    return {
      entry: item.entry,
      path: undefined,
      kind: 'invalid',
      exists: false,
      valid: false,
      reason: item.reason,
      categories: [],
    }
  }
  if (/^https?:\/\//i.test(item.path)) {
    return {
      entry: item,
      path: item.path,
      kind: 'url',
      exists: false,
      valid: false,
      reason: 'URL_NOT_FILE',
      categories: [],
    }
  }
  const path = isAbsolute(item.path) ? item.path : resolve(baseDir, item.path)
  if (!(await pathExists(path))) {
    return { entry: item, path, kind: item.kind || 'unknown', exists: false, valid: false, reason: 'MISSING', categories: [] }
  }
  let info
  try {
    info = await stat(path)
  } catch {
    return { entry: item, path, kind: item.kind || 'unknown', exists: false, valid: false, reason: 'UNREADABLE', categories: [] }
  }
  if (!info.isFile()) return { entry: item, path, kind: item.kind || 'unknown', exists: false, valid: false, reason: 'NOT_A_FILE', categories: [] }
  if (info.size === 0) return { entry: item, path, kind: item.kind || 'unknown', exists: true, valid: false, reason: 'EMPTY', bytes: 0, categories: [] }
  if (info.size > MAX_EVIDENCE_BYTES) {
    return { entry: item, path, kind: item.kind || 'unknown', exists: true, valid: false, reason: 'TOO_LARGE', bytes: info.size, categories: [] }
  }

  let buffer
  try {
    buffer = await readFile(path)
  } catch {
    return { entry: item, path, kind: item.kind || 'unknown', exists: true, valid: false, reason: 'UNREADABLE', bytes: info.size, categories: [] }
  }
  const sha256 = createHash('sha256').update(buffer).digest('hex')
  if (item.sha256 && item.sha256 !== sha256) {
    return { entry: item, path, kind: item.kind || 'unknown', exists: true, valid: false, reason: 'HASH_MISMATCH', bytes: info.size, sha256, categories: [] }
  }

  const text = buffer.length <= 2_500_000 ? buffer.toString('utf8') : ''
  let parsed
  if (text && /^[\s]*[[{]/.test(text) && extname(path).toLowerCase() === '.json') {
    try { parsed = JSON.parse(text) } catch { parsed = undefined }
  }
  const inferred = inferKind(path, text, parsed)
  const kind = item.kind || inferred
  if (!EVIDENCE_KINDS.has(kind)) {
    return { entry: item, path, kind, exists: true, valid: false, reason: 'INVALID_KIND', bytes: info.size, sha256, categories: [] }
  }
  if (item.kind && item.kind !== inferred && !(item.kind === 'test' && inferred === 'code')) {
    // An explicit kind can be more specific (test vs code), but not contradict the file type.
    const compatible = (item.kind === 'study' && inferred === 'report') || (item.kind === 'axe' && inferred === 'report')
    if (!compatible) {
      return { entry: item, path, kind, exists: true, valid: false, reason: 'KIND_MISMATCH', bytes: info.size, sha256, categories: [] }
    }
  }

  let valid = true
  let reason
  const meta = { format: undefined, width: null, height: null, studyScreenshots: 0, violations: null }
  if (kind === 'screenshot') {
    const image = imageMeta(buffer)
    meta.format = image.format
    meta.width = image.width
    meta.height = image.height
    if (image.format === 'unknown') { valid = false; reason = 'INVALID_IMAGE' }
    else if (buffer.length < 500) { valid = false; reason = 'IMAGE_TOO_SMALL' }
    else if (image.width !== null && (image.width < 100 || image.height < 100)) { valid = false; reason = 'IMAGE_TOO_SMALL' }
  }
  if (kind === 'study') {
    if (!parsed || typeof parsed.studyId !== 'string' || !Array.isArray(parsed.pages)) {
      valid = false
      reason = 'INVALID_STUDY'
    } else {
      meta.study = parsed
      for (const page of parsed.pages) {
        for (const view of Array.isArray(page?.views) ? page.views : []) {
          if (typeof view?.screenshot === 'string' && view.screenshot.trim()) meta.studyScreenshots += 1
          if (typeof view?.viewportScreenshot === 'string' && view.viewportScreenshot.trim()) meta.studyScreenshots += 1
        }
      }
    }
  }
  if (kind === 'axe') {
    if (!parsed || !Array.isArray(parsed.violations)) { valid = false; reason = 'INVALID_AXE' }
    else meta.violations = parsed.violations.length
  }
  if (kind === 'facts') {
    if (!parsed || typeof parsed !== 'object') { valid = false; reason = 'INVALID_FACTS' }
  }
  if (kind === 'dom' && info.size < 20) { valid = false; reason = 'EMPTY_DOM' }
  return {
    entry: item,
    path,
    kind,
    exists: true,
    valid,
    reason,
    bytes: info.size,
    sha256,
    meta,
    categories: CATEGORY_SUPPORT[kind] || [],
  }
}

function supportsCategory(evidence, category) {
  if (!evidence.valid) return false
  if (evidence.kind === 'study' && category === 'visual' && evidence.meta?.studyScreenshots === 0) return false
  return (CATEGORY_SUPPORT[evidence.kind] || []).includes(category)
}

function evaluateClaimSupport(claim, evidence, issues) {
  const categories = categoriesOf(claim.text)
  const studies = evidence.filter((item) => item.valid && item.kind === 'study' && item.meta?.study)
  for (const shot of evidence) {
    if (!shot.valid || shot.kind !== 'screenshot') continue
    let referenced = false
    for (const study of studies) {
      for (const page of study.meta.study.pages || []) {
        for (const view of Array.isArray(page?.views) ? page.views : []) {
          for (const candidate of [view?.screenshot, view?.viewportScreenshot]) {
            if (typeof candidate !== 'string' || !candidate.trim()) continue
            const candidatePath = isAbsolute(candidate) ? candidate : resolve(dirname(study.path), candidate)
            if (candidatePath === shot.path) referenced = true
            if (view?.sha256 && shot.sha256 && String(view.sha256).toLowerCase() === shot.sha256) referenced = true
          }
        }
      }
    }
    if (!referenced) {
      shot.valid = false
      shot.reason = 'SCREENSHOT_WITHOUT_STUDY_PROVENANCE'
      issues.push(issue('P1', 'SCREENSHOT_WITHOUT_PROVENANCE', `capture non référencée par une étude pour ${claim.id}`, { claim: claim.id }))
    }
  }
  const validEvidence = evidence.filter((item) => item.valid)
  const unsupported = categories.filter((category) => !validEvidence.some((item) => supportsCategory(item, category)))
  if (categories.length === 0) issues.push(issue('P2', 'UNCLASSIFIED_CLAIM', `claim sans catégorie reconnaissable: ${claim.id}`, { claim: claim.id }))
  if (validEvidence.length === 0) issues.push(issue('P1', 'CLAIM_WITHOUT_EVIDENCE', `claim sans preuve valide: ${claim.id}`, { claim: claim.id }))
  if (unsupported.length > 0) {
    issues.push(issue('P1', 'EVIDENCE_KIND_MISMATCH', `preuve inadéquate pour ${claim.id}: ${unsupported.join(', ')}`, { claim: claim.id, categories: unsupported }))
  }
  return {
    ...claim,
    categories,
    evidence,
    validEvidence: validEvidence.length,
    unsupportedCategories: unsupported,
    proven: validEvidence.length > 0 && unsupported.length === 0,
  }
}

export function createGateTool(runtime) {
  return {
    name: 'slop_gate',
    description: 'Audit a quality report before delivery. A step marked done must cite adequate, existing artifacts, and each important claim must be linked to evidence whose kind matches the claim (a screenshot or study for visual claims, a test or study for functional claims, not a README or source file). Findings and verified capabilities are checked the same way. Returns PASS, PASS_WITH_RESERVES, FAIL or NOT_VERIFIED with exact gaps. Legacy reports without claims keep existence-only compatibility; schemaVersion 2 requires claims.',
    parameters: {
      type: 'object',
      properties: {
        reportPath: { type: 'string', description: 'Path to a JSON quality report. Use an absolute path; a relative path resolves against the Host process cwd.' },
        report: { type: 'object', description: 'Inline report object when no file is available.' },
        artifactsRoot: { type: 'string', description: 'Base directory for relative evidence paths. Defaults to the report file directory, else the current working directory.' },
        strict: { type: 'boolean', description: 'When true (default), enforce claim-to-evidence semantics and reject inadequate evidence. False keeps legacy existence checks.' },
      },
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render(_args, value) {
        return [{ type: 'text', text: value?.display || JSON.stringify(value, null, 2) }]
      },
    },
    async execute(args) {
      const input = args && typeof args === 'object' ? args : {}
      let report = input.report
      let baseDir = input.artifactsRoot ? resolve(String(input.artifactsRoot)) : process.cwd()
      if (typeof input.reportPath === 'string' && input.reportPath.trim()) {
        const reportPath = resolve(input.reportPath)
        try {
          report = JSON.parse(await readFile(reportPath, 'utf8'))
        } catch (error) {
          return { ok: false, code: 'REPORT_UNREADABLE', message: error instanceof Error ? error.message : String(error), display: `Rapport illisible: ${reportPath}` }
        }
        if (!input.artifactsRoot) baseDir = dirname(reportPath)
      }
      if (!report || typeof report !== 'object') {
        return { ok: false, code: 'REPORT_REQUIRED', message: 'reportPath or report is required', display: 'slop_gate requiert reportPath ou report.' }
      }

      const issues = []
      const schemaVersion = Number(report.schemaVersion) || 1
      const semantic = input.strict !== false && (schemaVersion >= 2 || (Array.isArray(report.steps) && report.steps.some((step) => Array.isArray(step?.claims))))
      const steps = Array.isArray(report.steps) ? report.steps : []
      if (steps.length === 0) issues.push(issue('P1', 'NO_STEPS', 'le rapport ne déclare aucune étape'))

      const evaluatedSteps = []
      for (const [index, step] of steps.entries()) {
        const id = typeof step?.id === 'string' && step.id.trim() ? step.id.trim() : `step-${index + 1}`
        const status = String(step?.status || '')
        const required = step?.required !== false
        const note = typeof step?.note === 'string' ? step.note.trim() : ''
        const stepEvidenceItems = normalizeEvidenceItems(step?.evidence)
        const rawClaims = Array.isArray(step?.claims) ? step.claims : []
        const claims = rawClaims.map(normalizeClaim)
        const claimIds = new Set(claims.map((claim) => claim.id))
        const evaluatedClaims = []
        const usedEvidence = new Set()
        const stepIssueStart = issues.length

        if (status === 'done' && semantic && claims.length === 0) {
          issues.push(issue('P1', 'NO_CLAIMS', `étape ${id} déclarée done sans claims vérifiables`, { step: id }))
        }

        for (const claim of claims) {
          if (claim.invalid) issues.push(issue('P1', 'CLAIM_TOO_SHORT', `claim invalide ou trop court: ${claim.id}`, { step: id, claim: claim.id }))
          const scoped = stepEvidenceItems.filter((item) => item.supports === claim.id)
          const unscoped = stepEvidenceItems.filter((item) => !item.supports)
          const inherited = claims.length === 1 && scoped.length === 0 ? unscoped : []
          if (claims.length > 1 && unscoped.some((item) => !item.supports) && claim === claims[0]) {
            issues.push(issue('P2', 'UNSCOPED_EVIDENCE', `preuves d'étape sans supports pour ${id}; rattacher chaque preuve à un claim`, { step: id }))
          }
          const evidence = []
          for (const item of [...claim.evidence, ...scoped, ...inherited]) {
            if (item.supports) usedEvidence.add(`${item.supports}|${item.path}`)
            else usedEvidence.add(`${claim.id}|${item.path}`)
            evidence.push(await evaluateEvidence(item, baseDir))
          }
          for (const item of evidence) {
            if (!item.valid) issues.push(issue('P1', 'EVIDENCE_INVALID', `preuve invalide pour ${claim.id}: ${item.reason || 'inconnue'} (${item.entry?.path || 'sans chemin'})`, { step: id, claim: claim.id }))
          }
          evaluatedClaims.push(evaluateClaimSupport(claim, evidence, issues))
        }

        for (const item of stepEvidenceItems) {
          if (item.supports && !claimIds.has(item.supports)) {
            const evaluated = await evaluateEvidence(item, baseDir)
            issues.push(issue('P2', 'ORPHAN_EVIDENCE', `preuve liée à un claim inconnu ${item.supports}: ${item.path}`, { step: id }))
            evaluatedClaims.push({
              id: item.supports,
              text: '',
              categories: [],
              evidence: [evaluated],
              validEvidence: evaluated.valid ? 1 : 0,
              unsupportedCategories: [],
              proven: false,
              orphan: true,
            })
          }
        }

        let verdict
        if (!STEP_STATUSES.has(status)) {
          issues.push(issue('P1', 'INVALID_STEP_STATUS', `statut d'étape inconnu: ${status || '(vide)'}`, { step: id }))
          verdict = 'invalid'
        } else if (status === 'done') {
          if (semantic) {
            if (claims.length === 0) verdict = 'unproven'
            else if (evaluatedClaims.every((claim) => claim.proven)) verdict = 'proven'
            else {
              verdict = 'unproven'
              issues.push(issue('P1', 'DONE_WITHOUT_EVIDENCE', `étape ${id} déclarée done avec des claims non prouvés`, { step: id }))
            }
          } else {
            const legacy = await Promise.all(stepEvidenceItems.map((item) => evaluateEvidence(item, baseDir)))
            const existing = legacy.filter((item) => item.valid)
            if (existing.length === 0) {
              verdict = 'unproven'
              issues.push(issue('P1', 'DONE_WITHOUT_EVIDENCE', `étape ${id} déclarée terminée sans fichier de preuve existant`, { step: id }))
            } else {
              verdict = 'proven'
            }
          }
        } else {
          if (!note) issues.push(issue(status === 'blocked' ? 'P1' : 'P2', 'STATUS_WITHOUT_REASON', `statut ${status} sans raison`, { step: id }))
          verdict = status
        }

        const allEvidence = [...evaluatedClaims.flatMap((claim) => claim.evidence)]
        const validCount = allEvidence.filter((item) => item.valid).length
        const result = {
          id,
          required,
          status,
          note,
          claims: evaluatedClaims,
          evidence: allEvidence,
          evidenceCount: validCount,
          verdict,
          issueCount: issues.length - stepIssueStart,
        }
        if (required && ['not_run', 'blocked', 'invalid', 'unproven'].includes(verdict)) result.requiredGap = true
        evaluatedSteps.push(result)
      }

      const findings = Array.isArray(report.findings) ? report.findings : []
      const evaluatedFindings = []
      for (const [index, finding] of findings.entries()) {
        const id = typeof finding?.id === 'string' && finding.id.trim() ? finding.id.trim() : `finding-${index + 1}`
        const severity = String(finding?.severity || '')
        const status = String(finding?.status || 'open')
        const claimText = String(finding?.claim || finding?.finding || finding?.title || finding?.description || '').trim()
        const evidence = []
        for (const item of normalizeEvidenceItems(finding?.evidence)) {
          const evaluated = await evaluateEvidence(item, baseDir)
          evidence.push(evaluated)
          if (!evaluated.valid) issues.push(issue('P1', 'FINDING_EVIDENCE_INVALID', `preuve invalide pour ${id}: ${evaluated.reason || 'inconnue'}`, { finding: id }))
        }
        const categories = claimText ? categoriesOf(claimText) : []
        const unsupported = categories.filter((category) => !evidence.some((item) => supportsCategory(item, category)))
        const result = { id, severity, status, claim: claimText, categories, evidence, unsupportedCategories: unsupported }
        if (!SEVERITIES.has(severity)) issues.push(issue('P2', 'INVALID_SEVERITY', `sévérité inconnue: ${severity || '(vide)'}`, { finding: id }))
        if (!FINDING_STATUSES.has(status)) issues.push(issue('P2', 'INVALID_FINDING_STATUS', `statut inconnu: ${status}`, { finding: id }))
        if (!claimText) issues.push(issue('P2', 'FINDING_WITHOUT_CLAIM', `finding sans énoncé: ${id}`, { finding: id }))
        if ((severity === 'P0' || severity === 'P1') && status !== 'fixed' && status !== 'accepted') {
          issues.push(issue(severity, 'OPEN_BLOCKER', `finding ${severity} encore ouvert (${status})`, { finding: id }))
        }
        if ((severity === 'P0' || severity === 'P1') && evidence.filter((item) => item.valid).length === 0) {
          issues.push(issue('P1', 'FINDING_WITHOUT_EVIDENCE', `finding ${severity} sans preuve valide: ${id}`, { finding: id }))
        }
        if (unsupported.length > 0) issues.push(issue('P1', 'FINDING_EVIDENCE_MISMATCH', `preuve inadéquate pour ${id}: ${unsupported.join(', ')}`, { finding: id }))
        if (status === 'accepted' && !(typeof finding?.note === 'string' && finding.note.trim())) {
          issues.push(issue('P2', 'ACCEPTED_WITHOUT_REASON', 'finding accepté sans justification', { finding: id }))
        }
        evaluatedFindings.push(result)
      }

      const capabilities = Array.isArray(report.capabilities) ? report.capabilities : []
      const evaluatedCapabilities = []
      for (const [index, capability] of capabilities.entries()) {
        const id = typeof capability?.id === 'string' ? capability.id : `capability-${index + 1}`
        const status = String(capability?.status || '')
        const evidence = []
        for (const item of normalizeEvidenceItems(capability?.evidence)) {
          const evaluated = await evaluateEvidence(item, baseDir)
          evidence.push(evaluated)
          if (!evaluated.valid) issues.push(issue('P1', 'CAPABILITY_EVIDENCE_INVALID', `preuve invalide pour la capacité ${id}: ${evaluated.reason || 'inconnue'}`, { capability: id }))
        }
        if (status === 'unavailable' && !(typeof capability?.note === 'string' && capability.note.trim())) {
          issues.push(issue('P2', 'UNAVAILABLE_WITHOUT_REASON', 'capacité indisponible sans explication', { capability: id }))
        }
        if (status === 'verified' && evidence.filter((item) => item.valid).length === 0) {
          issues.push(issue('P1', 'CAPABILITY_WITHOUT_EVIDENCE', 'capacité vérifiée sans preuve', { capability: id }))
        }
        evaluatedCapabilities.push({ id, status, note: capability?.note || '', evidence, evidenceCount: evidence.filter((item) => item.valid).length })
      }

      const unverifiedCodes = new Set([
        'DONE_WITHOUT_EVIDENCE', 'NO_STEPS', 'CAPABILITY_WITHOUT_EVIDENCE', 'NO_CLAIMS',
        'CLAIM_WITHOUT_EVIDENCE', 'CLAIM_TOO_SHORT', 'EVIDENCE_INVALID', 'EVIDENCE_KIND_MISMATCH',
        'SCREENSHOT_WITHOUT_PROVENANCE', 'URL_NOT_FILE', 'FINDING_WITHOUT_EVIDENCE', 'FINDING_EVIDENCE_INVALID', 'FINDING_EVIDENCE_MISMATCH',
        'CAPABILITY_EVIDENCE_INVALID',
      ])
      const blocking = issues.filter((item) => (item.severity === 'P0' || item.severity === 'P1') && !unverifiedCodes.has(item.code))
      const requiredGaps = evaluatedSteps.filter((step) => step.requiredGap)
      const openP2 = evaluatedFindings.filter((finding) => finding.status === 'open' && finding.severity === 'P2')
      const unavailable = evaluatedCapabilities.filter((capability) => capability.status === 'unavailable')
      const unverified = issues.filter((item) => unverifiedCodes.has(item.code))

      let verdict
      if (blocking.length > 0) verdict = 'FAIL'
      else if (unverified.length > 0 || requiredGaps.length > 0) verdict = 'NOT_VERIFIED'
      else if (openP2.length > 0 || unavailable.length > 0 || evaluatedSteps.some((step) => step.status === 'partial') || evaluatedFindings.some((finding) => finding.status === 'open' && finding.severity === 'P3')) verdict = 'PASS_WITH_RESERVES'
      else verdict = 'PASS'

      const summary = {
        semantic,
        schemaVersion,
        steps: evaluatedSteps.length,
        proven: evaluatedSteps.filter((step) => step.verdict === 'proven').length,
        claims: evaluatedSteps.reduce((sum, step) => sum + step.claims.length, 0),
        claimsProven: evaluatedSteps.reduce((sum, step) => sum + step.claims.filter((claim) => claim.proven).length, 0),
        requiredGaps: requiredGaps.length,
        findings: evaluatedFindings.length,
        blocking: blocking.length,
        unavailableCapabilities: unavailable.length,
      }
      const displayLines = [
        `Porte de qualité — ${verdict}${semantic ? ' (preuves sémantiques)' : ' (compatibilité: existence)'}`,
        `Étapes prouvées: ${summary.proven}/${summary.steps} · claims: ${summary.claimsProven}/${summary.claims} · blocages: ${summary.blocking} · capacités indisponibles: ${summary.unavailableCapabilities}`,
        '',
        ...evaluatedSteps.map((step) => `- ${step.verdict === 'proven' ? 'PASS' : step.verdict.toUpperCase()} ${step.id} (${step.status}) · ${step.evidenceCount} preuve(s)${step.claims.length ? ` · ${step.claims.filter((claim) => claim.proven).length}/${step.claims.length} claim(s)` : ''}`),
        ...(issues.length ? ['', 'Problèmes:', ...issues.map((item) => `- [${item.severity}] ${item.code}: ${item.message}`)] : []),
        '',
        verdict === 'PASS' ? 'Toutes les étapes requises ont une preuve adéquate; aucun bloqueur ouvert.' : 'Ne pas présenter ce travail comme vérifié au-delà de ce verdict.',
      ]
      return {
        ok: verdict === 'PASS' || verdict === 'PASS_WITH_RESERVES',
        verdict,
        semantic,
        issues,
        steps: evaluatedSteps,
        findings: evaluatedFindings,
        capabilities: evaluatedCapabilities,
        summary,
        display: displayLines.join('\n'),
      }
    },
  }
}
