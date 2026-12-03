/** `slop_gate`: refuse a quality claim that is not backed by existing evidence. */
import { readFile } from 'node:fs/promises'
import { dirname, isAbsolute, resolve } from 'node:path'
import { pathExists } from '../fsx.js'

const STEP_STATUSES = new Set(['done', 'partial', 'not_run', 'blocked', 'not_applicable'])
const FINDING_STATUSES = new Set(['open', 'fixed', 'accepted', 'not_verified'])
const SEVERITIES = new Set(['P0', 'P1', 'P2', 'P3'])

function normalizeEvidence(value) {
  if (value === undefined) return []
  if (!Array.isArray(value)) return []
  return value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
}

async function checkEvidence(evidence, baseDir) {
  const results = []
  for (const entry of evidence) {
    if (/^https?:\/\//i.test(entry)) {
      results.push({ entry, kind: 'url', exists: false, verifiable: false })
      continue
    }
    const path = isAbsolute(entry) ? entry : resolve(baseDir, entry)
    results.push({ entry, path, kind: 'file', exists: await pathExists(path), verifiable: true })
  }
  return results
}

export function createGateTool(runtime) {
  return {
    name: 'slop_gate',
    description: 'Audit a structured quality report before delivery. A step marked done must cite at least one existing local evidence file; partial, blocked and not_run require a reason; open P0/P1 findings block PASS. Returns PASS, PASS_WITH_RESERVES, FAIL or NOT_VERIFIED plus the exact gaps. Use it instead of asserting that work was done.',
    parameters: {
      type: 'object',
      properties: {
        reportPath: { type: 'string', description: 'Path to a JSON quality report. Use an absolute path; a relative path resolves against the Host process cwd.' },
        report: { type: 'object', description: 'Inline report object when no file is available.' },
        artifactsRoot: { type: 'string', description: 'Base directory for relative evidence paths. Defaults to the report file directory, else the current working directory.' },
        strict: { type: 'boolean', description: 'When true, a done step needs at least one verifiable local file. Default true.' },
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
      const steps = Array.isArray(report.steps) ? report.steps : []
      if (steps.length === 0) issues.push({ severity: 'P1', code: 'NO_STEPS', message: 'le rapport ne déclare aucune étape' })

      const evaluatedSteps = []
      for (const [index, step] of steps.entries()) {
        const id = typeof step?.id === 'string' && step.id.trim() ? step.id.trim() : `step-${index + 1}`
        const status = String(step?.status || '')
        const required = step?.required !== false
        const note = typeof step?.note === 'string' ? step.note.trim() : ''
        const evidence = normalizeEvidence(step?.evidence)
        const checked = await checkEvidence(evidence, baseDir)
        const localFiles = checked.filter((item) => item.kind === 'file')
        const existing = localFiles.filter((item) => item.exists)
        const result = { id, required, status, note, evidence: checked, evidenceCount: existing.length }
        if (!STEP_STATUSES.has(status)) {
          issues.push({ severity: 'P1', code: 'INVALID_STEP_STATUS', step: id, message: `statut d'étape inconnu: ${status || '(vide)'}` })
          result.verdict = 'invalid'
        } else if (status === 'done') {
          if (input.strict !== false && existing.length === 0) {
            issues.push({ severity: 'P1', code: 'DONE_WITHOUT_EVIDENCE', step: id, message: 'étape déclarée terminée sans fichier de preuve existant' })
            result.verdict = 'unproven'
          } else {
            result.verdict = 'proven'
          }
        } else {
          if (!note) issues.push({ severity: status === 'blocked' ? 'P1' : 'P2', code: 'STATUS_WITHOUT_REASON', step: id, message: `statut ${status} sans raison` })
          result.verdict = status
        }
        if (required && (result.verdict === 'not_run' || result.verdict === 'blocked' || result.verdict === 'invalid' || result.verdict === 'unproven')) {
          result.requiredGap = true
        }
        evaluatedSteps.push(result)
      }

      const findings = Array.isArray(report.findings) ? report.findings : []
      const evaluatedFindings = []
      for (const [index, finding] of findings.entries()) {
        const id = typeof finding?.id === 'string' && finding.id.trim() ? finding.id.trim() : `finding-${index + 1}`
        const severity = String(finding?.severity || '')
        const status = String(finding?.status || 'open')
        const evidence = await checkEvidence(normalizeEvidence(finding?.evidence), baseDir)
        const result = { id, severity, status, evidence }
        if (!SEVERITIES.has(severity)) issues.push({ severity: 'P2', code: 'INVALID_SEVERITY', finding: id, message: `sévérité inconnue: ${severity || '(vide)'}` })
        if (!FINDING_STATUSES.has(status)) issues.push({ severity: 'P2', code: 'INVALID_FINDING_STATUS', finding: id, message: `statut inconnu: ${status}` })
        if ((severity === 'P0' || severity === 'P1') && status !== 'fixed' && status !== 'accepted') {
          issues.push({ severity, code: 'OPEN_BLOCKER', finding: id, message: `finding ${severity} encore ouvert (${status})` })
        }
        if (status === 'accepted' && !(typeof finding?.note === 'string' && finding.note.trim())) {
          issues.push({ severity: 'P2', code: 'ACCEPTED_WITHOUT_REASON', finding: id, message: 'finding accepté sans justification' })
        }
        evaluatedFindings.push(result)
      }

      const capabilities = Array.isArray(report.capabilities) ? report.capabilities : []
      const evaluatedCapabilities = capabilities.map((capability, index) => {
        const id = typeof capability?.id === 'string' ? capability.id : `capability-${index + 1}`
        const status = String(capability?.status || '')
        if (status === 'unavailable' && !(typeof capability?.note === 'string' && capability.note.trim())) {
          issues.push({ severity: 'P2', code: 'UNAVAILABLE_WITHOUT_REASON', capability: id, message: 'capacité indisponible sans explication' })
        }
        if (status === 'verified' && !(Array.isArray(capability?.evidence) && capability.evidence.length > 0)) {
          issues.push({ severity: 'P1', code: 'CAPABILITY_WITHOUT_EVIDENCE', capability: id, message: 'capacité vérifiée sans preuve' })
        }
        return { id, status, note: capability?.note || '' }
      })

      const unverifiedCodes = new Set(['DONE_WITHOUT_EVIDENCE', 'NO_STEPS', 'CAPABILITY_WITHOUT_EVIDENCE'])
      const blocking = issues.filter((issue) => (issue.severity === 'P0' || issue.severity === 'P1') && !unverifiedCodes.has(issue.code))
      const requiredGaps = evaluatedSteps.filter((step) => step.requiredGap)
      const openP2 = evaluatedFindings.filter((finding) => finding.status === 'open' && finding.severity === 'P2')
      const unavailable = evaluatedCapabilities.filter((capability) => capability.status === 'unavailable')
      const unverified = issues.filter((issue) => unverifiedCodes.has(issue.code))

      let verdict
      if (blocking.length > 0) verdict = 'FAIL'
      else if (unverified.length > 0 || requiredGaps.length > 0) verdict = 'NOT_VERIFIED'
      else if (openP2.length > 0 || unavailable.length > 0 || evaluatedSteps.some((step) => step.status === 'partial') || evaluatedFindings.some((finding) => finding.status === 'open' && finding.severity === 'P3')) verdict = 'PASS_WITH_RESERVES'
      else verdict = 'PASS'

      const summary = {
        steps: evaluatedSteps.length,
        proven: evaluatedSteps.filter((step) => step.verdict === 'proven').length,
        requiredGaps: requiredGaps.length,
        findings: evaluatedFindings.length,
        blocking: blocking.length,
        unavailableCapabilities: unavailable.length,
      }
      const displayLines = [
        `Porte de qualité — ${verdict}`,
        `Étapes prouvées: ${summary.proven}/${summary.steps} · blocages: ${summary.blocking} · capacités indisponibles: ${summary.unavailableCapabilities}`,
        '',
        ...evaluatedSteps.map((step) => `- ${step.verdict === 'proven' ? 'PASS' : step.verdict.toUpperCase()} ${step.id} (${step.status})${step.evidenceCount ? ` · ${step.evidenceCount} preuve(s)` : ''}`),
        ...(issues.length ? ['', 'Problèmes:', ...issues.map((issue) => `- [${issue.severity}] ${issue.code}: ${issue.message}`)] : []),
        '',
        verdict === 'PASS' ? 'Toutes les étapes requises ont une preuve; aucun bloqueur ouvert.' : 'Ne pas présenter ce travail comme vérifié au-delà de ce verdict.',
      ]
      return {
        ok: verdict === 'PASS' || verdict === 'PASS_WITH_RESERVES',
        verdict,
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
