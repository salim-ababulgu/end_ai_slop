/** `slop_knowledge`: versioned, evidence-linked design knowledge. */
import { copyFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { ensureDir, isoNow, listFiles, pathExists, readJson, safeFileName, stamp, writeJsonAtomic } from '../fsx.js'

const KINDS = new Set(['principle', 'pattern', 'anti-pattern', 'observation', 'design-system', 'open-question'])
const CONFIDENCE = new Set(['observed', 'triangulated', 'inferred', 'hypothesis'])

function asStringArray(value, maxItems, maxLength) {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error('expected an array of strings')
  return value.slice(0, maxItems).map((item) => String(item).trim().slice(0, maxLength)).filter(Boolean)
}

function normalizeEvidence(value) {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error('evidence must be an array')
  return value.slice(0, 12).map((item, index) => {
    if (!item || typeof item !== 'object') throw new Error(`evidence[${index}] must be an object`)
    const evidence = {}
    for (const key of ['studyId', 'url', 'artifact', 'selector', 'note', 'quote']) {
      if (typeof item[key] === 'string' && item[key].trim()) evidence[key] = item[key].trim().slice(key === 'quote' ? 300 : 1000)
    }
    if (Object.keys(evidence).length === 0) throw new Error(`evidence[${index}] has no usable field`)
    return evidence
  })
}

function normalizeRecordInput(input, { partial = false } = {}) {
  const record = {}
  if (input.kind !== undefined || !partial) {
    if (!KINDS.has(input.kind)) throw new Error(`kind must be one of ${[...KINDS].join(', ')}`)
    record.kind = input.kind
  }
  if (input.title !== undefined || !partial) {
    const title = String(input.title || '').trim()
    if (title.length < 3 || title.length > 160) throw new Error('title must be 3-160 characters')
    record.title = title
  }
  if (input.statement !== undefined || !partial) {
    const statement = String(input.statement || '').trim()
    if (statement.length < 30 || statement.length > 2000) throw new Error('statement must be 30-2000 characters')
    record.statement = statement
  }
  if (input.confidence !== undefined || !partial) {
    if (!CONFIDENCE.has(input.confidence)) throw new Error(`confidence must be one of ${[...CONFIDENCE].join(', ')}`)
    record.confidence = input.confidence
  }
  if (input.tags !== undefined || !partial) {
    const tags = asStringArray(input.tags, 12, 40).map((tag) => tag.toLowerCase())
    if (tags.length < 1) throw new Error('at least one tag is required')
    record.tags = [...new Set(tags)]
  }
  if (input.scope !== undefined) record.scope = asStringArray(input.scope, 8, 60)
  if (input.evidence !== undefined) record.evidence = normalizeEvidence(input.evidence)
  if (input.sourceRefs !== undefined) record.sourceRefs = asStringArray(input.sourceRefs, 8, 500)
  if (input.body !== undefined) record.body = String(input.body).slice(0, 12000)
  if (input.supersedes !== undefined) record.supersedes = String(input.supersedes).slice(0, 120)
  return record
}

function validateEvidencePolicy(record) {
  if (['principle', 'pattern'].includes(record.kind) && (record.scope || []).length === 0) {
    throw new Error(`${record.kind} requires at least one scope; a principle without applicability is an unjustified generalization`)
  }
  if (record.confidence === 'observed' && (record.evidence || []).length === 0) {
    throw new Error('observed knowledge requires at least one evidence entry')
  }
  if (record.confidence === 'triangulated') {
    const evidence = record.evidence || []
    const distinct = new Set(evidence.map((item) => item.studyId || item.url).filter(Boolean))
    if (distinct.size < 2) throw new Error('triangulated knowledge requires evidence from at least two distinct studies or URLs')
  }
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'des', 'les', 'une', 'dans', 'pour', 'avec', 'que', 'qui', 'est', 'sont', 'sur', 'par', 'pas', 'plus', 'aux', 'ses', 'son', 'sa', 'du', 'de', 'la', 'le', 'un', 'en', 'et', 'ou', 'au', 'ce', 'cette', 'il', 'elle', 'ils', 'elles', 'ne', 'se', 'a', 'à',
])

function tokensOf(text) {
  return new Set(String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token)))
}

function jaccard(left, right) {
  const a = left instanceof Set ? left : tokensOf(left)
  const b = right instanceof Set ? right : tokensOf(right)
  if (a.size === 0 || b.size === 0) return 0
  let intersection = 0
  for (const token of a) if (b.has(token)) intersection += 1
  return intersection / (a.size + b.size - intersection)
}

function normalizedTitle(value) {
  return String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

function duplicateCandidates(records, title, statement, id) {
  const titleKey = normalizedTitle(title)
  const tokens = tokensOf(statement)
  const exact = []
  const near = []
  for (const record of records) {
    if (record.id === id || record.status === 'archived') continue
    const sameTitle = normalizedTitle(record.title) === titleKey
    const statementSimilarity = jaccard(tokens, tokensOf(record.statement))
    const titleSimilarity = jaccard(tokensOf(title), tokensOf(record.title))
    if (sameTitle || statementSimilarity >= 0.9) exact.push({ id: record.id, title: record.title, reason: sameTitle ? 'same title' : 'near-identical statement', statementSimilarity })
    else if (statementSimilarity >= 0.7 || titleSimilarity >= 0.8) near.push({ id: record.id, title: record.title, reason: 'similar wording', statementSimilarity, titleSimilarity })
  }
  return { exact, near }
}

function hasNegation(text) {
  return /\b(ne|pas|jamais|aucun|sans|éviter|eviter|avoid|never|not|no)\b/i.test(String(text || ''))
}

function auditRecords(records) {
  const active = records.filter((record) => record.status !== 'archived')
  const duplicates = []
  const possibleContradictions = []
  const generalizations = []
  for (let i = 0; i < active.length; i += 1) {
    const left = active[i]
    if (['principle', 'pattern'].includes(left.kind) && (left.scope || []).length === 0) {
      generalizations.push({ id: left.id, title: left.title, reason: 'principle/pattern without scope' })
    }
    if (['observed', 'triangulated'].includes(left.confidence) && (left.evidence || []).length === 0) {
      generalizations.push({ id: left.id, title: left.title, reason: `${left.confidence} without evidence` })
    }
    for (let j = i + 1; j < active.length; j += 1) {
      const right = active[j]
      const statementSimilarity = jaccard(tokensOf(left.statement), tokensOf(right.statement))
      const titleSimilarity = jaccard(tokensOf(left.title), tokensOf(right.title))
      if (statementSimilarity >= 0.75 || titleSimilarity >= 0.85) {
        duplicates.push({ a: left.id, b: right.id, statementSimilarity: Number(statementSimilarity.toFixed(3)), titleSimilarity: Number(titleSimilarity.toFixed(3)) })
        continue
      }
      const sharedTags = (left.tags || []).filter((tag) => (right.tags || []).includes(tag))
      const sharedScope = (left.scope || []).filter((scope) => (right.scope || []).includes(scope))
      if (sharedTags.length >= 2 && sharedScope.length >= 1 && statementSimilarity >= 0.25 && hasNegation(left.statement) !== hasNegation(right.statement)) {
        possibleContradictions.push({ a: left.id, b: right.id, sharedTags, sharedScope, statementSimilarity: Number(statementSimilarity.toFixed(3)), reason: 'polarity differs; verify manually' })
      }
    }
  }
  return {
    duplicates,
    possibleContradictions,
    generalizations,
    hypotheses: active.filter((record) => record.confidence === 'hypothesis').map((record) => ({ id: record.id, title: record.title, evidenceCount: (record.evidence || []).length })),
  }
}

function newRecordId(title) {
  return `kb-${stamp()}-${safeFileName(title, 'note')}`
}

function summaryOf(record) {
  return {
    id: record.id,
    kind: record.kind,
    title: record.title,
    statement: record.statement,
    confidence: record.confidence,
    tags: record.tags,
    scope: record.scope || [],
    status: record.status || 'active',
    revision: record.revision || 1,
    updatedAt: record.updatedAt,
    evidenceCount: (record.evidence || []).length,
  }
}

function matches(record, query, filters) {
  if (!filters.includeArchived && record.status === 'archived') return false
  if (filters.kind && record.kind !== filters.kind) return false
  if (filters.confidence && record.confidence !== filters.confidence) return false
  if (filters.tag && !(record.tags || []).map((tag) => tag.toLowerCase()).includes(filters.tag.toLowerCase())) return false
  if (filters.scope && !(record.scope || []).some((item) => item.toLowerCase().includes(filters.scope.toLowerCase()))) return false
  if (!query) return true
  const haystack = [record.title, record.statement, record.body, ...(record.tags || []), ...(record.scope || [])].join('\n').toLowerCase()
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((term) => haystack.includes(term))
}

async function readAllRecords(runtime) {
  const files = await listFiles(runtime.recordsDir, (name) => name.endsWith('.json'))
  const records = []
  const invalid = []
  for (const file of files) {
    try {
      const record = await readJson(file)
      if (record && typeof record.id === 'string') records.push(record)
      else invalid.push(file)
    } catch {
      invalid.push(file)
    }
  }
  return { records, invalid }
}

export function createKnowledgeTool(runtime) {
  return {
    name: 'slop_knowledge',
    description: 'Read and write the versioned design-knowledge base used by the end-ai-slop skills. Records are evidence-linked principles, patterns, anti-patterns, observations, design-system decisions or open questions. Actions: record, revise, get, query, stats, audit, seed, archive. Query it before a new design task; record only distilled, reusable knowledge with provenance. Audit reports duplicates, possible contradictions and unjustified generalizations. Seed copies the curated plugin/seed records into an empty store; it never overwrites existing records.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['record', 'revise', 'get', 'query', 'stats', 'audit', 'seed', 'archive'] },
        id: { type: 'string', description: 'Record id for get, revise, archive.' },
        kind: { type: 'string', enum: [...KINDS] },
        title: { type: 'string' },
        statement: { type: 'string', description: 'One testable, specific claim (30-2000 chars).' },
        confidence: { type: 'string', enum: [...CONFIDENCE] },
        tags: { type: 'array', items: { type: 'string' } },
        scope: { type: 'array', items: { type: 'string' }, description: 'Applicability, e.g. ["saas-marketing","editorial"].' },
        evidence: {
          type: 'array',
          maxItems: 12,
          items: {
            type: 'object',
            properties: {
              studyId: { type: 'string' },
              url: { type: 'string' },
              artifact: { type: 'string' },
              selector: { type: 'string' },
              note: { type: 'string' },
              quote: { type: 'string' },
            },
            additionalProperties: false,
          },
        },
        sourceRefs: { type: 'array', items: { type: 'string' } },
        body: { type: 'string', description: 'Optional method, counterexample, implementation notes.' },
        supersedes: { type: 'string' },
        changeNote: { type: 'string' },
        query: { type: 'string' },
        filterKind: { type: 'string' },
        filterTag: { type: 'string' },
        filterConfidence: { type: 'string' },
        filterScope: { type: 'string' },
        includeArchived: { type: 'boolean' },
        limit: { type: 'number' },
      },
      required: ['action'],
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
      const action = String(input.action || '')
      await ensureDir(runtime.recordsDir)

      if (action === 'record') {
        const record = normalizeRecordInput(input)
        validateEvidencePolicy(record)
        const { records } = await readAllRecords(runtime)
        const duplicates = duplicateCandidates(records, record.title, record.statement)
        const allowedExact = duplicates.exact.filter((candidate) => candidate.id === input.supersedes)
        if (duplicates.exact.length > 0 && allowedExact.length === 0) {
          return {
            ok: false,
            code: 'DUPLICATE',
            duplicateOf: duplicates.exact,
            display: `Connaissance refusée: doublon probable de ${duplicates.exact.map((item) => item.id).join(', ')}.\nUtiliser revise sur la fiche existante, ou préciser supersedes si le remplacement est intentionnel.`,
          }
        }
        const now = isoNow()
        const id = newRecordId(record.title)
        const stored = {
          schemaVersion: 1,
          id,
          ...record,
          evidence: record.evidence || [],
          scope: record.scope || [],
          sourceRefs: record.sourceRefs || [],
          status: 'active',
          revision: 1,
          createdAt: now,
          updatedAt: now,
          history: [{ at: now, action: 'created', changeNote: String(input.changeNote || '').slice(0, 500) }],
        }
        const path = join(runtime.recordsDir, `${id}.json`)
        await writeJsonAtomic(path, stored)
        return {
          ok: true,
          id,
          path,
          warnings: duplicates.near.map((candidate) => ({ code: 'NEAR_DUPLICATE', ...candidate })),
          record: summaryOf(stored),
          display: `Connaissance enregistrée: ${id}\n${stored.title} [${stored.kind}/${stored.confidence}]\n${stored.statement}\nPreuves: ${stored.evidence.length} · tags: ${stored.tags.join(', ')}${duplicates.near.length ? `\nVoisinage proche: ${duplicates.near.map((item) => item.id).join(', ')} — vérifier avant de promouvoir` : ''}`,
        }
      }

      if (action === 'revise') {
        const id = String(input.id || '')
        if (!/^kb-[a-z0-9-]+$/.test(id)) throw new Error('a valid record id is required')
        const path = join(runtime.recordsDir, `${id}.json`)
        let previous
        try {
          previous = await readJson(path)
        } catch {
          throw new Error(`unknown record: ${id}`)
        }
        const patch = normalizeRecordInput(input, { partial: true })
        const merged = { ...previous, ...patch }
        validateEvidencePolicy(merged)
        const now = isoNow()
        merged.revision = (previous.revision || 1) + 1
        merged.updatedAt = now
        merged.history = [...(previous.history || []), {
          at: now,
          action: 'revised',
          revision: merged.revision,
          changeNote: String(input.changeNote || '').slice(0, 500),
          previousStatement: previous.statement,
        }]
        await writeJsonAtomic(path, merged)
        return {
          ok: true,
          id,
          record: summaryOf(merged),
          display: `Connaissance révisée: ${id} (révision ${merged.revision})\n${merged.title}\n${merged.statement}`,
        }
      }

      if (action === 'get') {
        const id = String(input.id || '')
        if (!/^kb-[a-z0-9-]+$/.test(id)) throw new Error('a valid record id is required')
        try {
          const record = await readJson(join(runtime.recordsDir, `${id}.json`))
          return { ok: true, record, display: `${record.title}\n\n${record.statement}\n\nConfiance: ${record.confidence} · révision ${record.revision}\nPreuves:\n${(record.evidence || []).map((item) => `- ${item.url || item.studyId || item.artifact || ''}${item.selector ? ` (${item.selector})` : ''}${item.note ? ` — ${item.note}` : ''}`).join('\n') || '- aucune'}\n\n${record.body || ''}` }
        } catch {
          return { ok: false, code: 'NOT_FOUND', message: `unknown record: ${id}`, display: `Connaissance introuvable: ${id}` }
        }
      }

      if (action === 'query') {
        const { records, invalid } = await readAllRecords(runtime)
        const limit = Math.max(1, Math.min(50, Number.isInteger(input.limit) ? input.limit : 12))
        const filtered = records
          .filter((record) => matches(record, typeof input.query === 'string' ? input.query : '', {
            kind: input.filterKind,
            confidence: input.filterConfidence,
            tag: input.filterTag,
            scope: input.filterScope,
            includeArchived: input.includeArchived === true,
          }))
          .sort((left, right) => String(right.updatedAt).localeCompare(String(left.updatedAt)))
        const items = filtered.slice(0, limit).map(summaryOf)
        return {
          ok: true,
          total: filtered.length,
          items,
          invalidFiles: invalid.length,
          display: items.length
            ? `Connaissances (${filtered.length}, affichées ${items.length}):\n${items.map((item) => `- ${item.id} [${item.kind}/${item.confidence}] ${item.title} — ${item.statement.slice(0, 180)}`).join('\n')}`
            : 'Aucune connaissance ne correspond à cette requête.',
        }
      }

      if (action === 'stats') {
        const { records, invalid } = await readAllRecords(runtime)
        const byKind = {}
        const byConfidence = {}
        for (const record of records) {
          byKind[record.kind] = (byKind[record.kind] || 0) + 1
          byConfidence[record.confidence] = (byConfidence[record.confidence] || 0) + 1
        }
        const latest = [...records].sort((left, right) => String(right.updatedAt).localeCompare(String(left.updatedAt))).slice(0, 5).map(summaryOf)
        return {
          ok: true,
          recordsDir: runtime.recordsDir,
          total: records.length,
          invalidFiles: invalid.length,
          byKind,
          byConfidence,
          latest,
          display: `Base de connaissances: ${records.length} enregistrements dans ${runtime.recordsDir}\n${Object.entries(byKind).map(([kind, count]) => `${kind}: ${count}`).join(' · ')}\nDerniers: ${latest.map((item) => item.title).join('; ') || 'aucun'}`,
        }
      }

      if (action === 'audit') {
        const { records, invalid } = await readAllRecords(runtime)
        const report = auditRecords(records)
        const lines = [
          `Audit de la base: ${records.length} fiches (${invalid.length} fichier(s) invalide(s))`,
          `Doublons probables: ${report.duplicates.length}`,
          `Contradictions potentielles: ${report.possibleContradictions.length}`,
          `Généralisations injustifiées: ${report.generalizations.length}`,
          `Hypothèses ouvertes: ${report.hypotheses.length}`,
        ]
        if (report.duplicates.length) lines.push('', ...report.duplicates.map((pair) => `- doublon ${pair.a} ↔ ${pair.b} (similitude ${pair.statementSimilarity})`))
        if (report.possibleContradictions.length) lines.push('', ...report.possibleContradictions.map((pair) => `- contradiction à vérifier ${pair.a} ↔ ${pair.b} (${pair.reason})`))
        if (report.generalizations.length) lines.push('', ...report.generalizations.map((item) => `- généralisation ${item.id}: ${item.reason}`))
        return {
          ok: true,
          total: records.length,
          invalidFiles: invalid.length,
          ...report,
          display: lines.join('\n'),
        }
      }

      if (action === 'seed') {
        const seedDir = join(runtime.packageRoot, 'seed', 'records')
        const seedFiles = await listFiles(seedDir, (name) => name.endsWith('.json'))
        if (seedFiles.length === 0) {
          return { ok: false, code: 'SEED_MISSING', message: `no seed records in ${seedDir}`, display: `Aucune graine trouvée dans ${seedDir}.` }
        }
        let copied = 0
        let skipped = 0
        for (const file of seedFiles) {
          let record
          try {
            record = await readJson(file)
          } catch {
            skipped += 1
            continue
          }
          if (!record || typeof record.id !== 'string' || !/^kb-[a-z0-9-]+$/.test(record.id)) {
            skipped += 1
            continue
          }
          const destination = join(runtime.recordsDir, `${record.id}.json`)
          if (await pathExists(destination)) {
            skipped += 1
            continue
          }
          await copyFile(file, destination)
          copied += 1
        }
        return {
          ok: true,
          copied,
          skipped,
          seedDir,
          recordsDir: runtime.recordsDir,
          display: `Graine: ${copied} fiche(s) copiée(s), ${skipped} ignorée(s) (existante ou invalide).\nSource: ${seedDir}\nDestination: ${runtime.recordsDir}`,
        }
      }

      if (action === 'archive') {
        const id = String(input.id || '')
        if (!/^kb-[a-z0-9-]+$/.test(id)) throw new Error('a valid record id is required')
        const path = join(runtime.recordsDir, `${id}.json`)
        let record
        try {
          record = await readJson(path)
        } catch {
          throw new Error(`unknown record: ${id}`)
        }
        record.status = 'archived'
        record.updatedAt = isoNow()
        record.revision = (record.revision || 1) + 1
        record.history = [...(record.history || []), { at: record.updatedAt, action: 'archived', changeNote: String(input.changeNote || '').slice(0, 500) }]
        await writeJsonAtomic(path, record)
        return { ok: true, id, display: `Connaissance archivée: ${id}` }
      }

      throw new Error(`unknown action: ${action}`)
    },
  }
}
