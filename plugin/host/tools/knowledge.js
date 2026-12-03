/** `slop_knowledge`: versioned, evidence-linked design knowledge. */
import { join } from 'node:path'
import { ensureDir, isoNow, listFiles, readJson, safeFileName, stamp, writeJsonAtomic } from '../fsx.js'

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
  if (record.confidence === 'observed' && (record.evidence || []).length === 0) {
    throw new Error('observed knowledge requires at least one evidence entry')
  }
  if (record.confidence === 'triangulated') {
    const evidence = record.evidence || []
    const distinct = new Set(evidence.map((item) => item.studyId || item.url || item.artifact).filter(Boolean))
    if (distinct.size < 2) throw new Error('triangulated knowledge requires evidence from at least two distinct studies or URLs')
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
    description: 'Read and write the versioned design-knowledge base used by the end-ai-slop skills. Records are evidence-linked principles, patterns, anti-patterns, observations, design-system decisions or open questions. Actions: record, revise, get, query, stats, archive. Query it before a new design task; record only distilled, reusable knowledge with provenance.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['record', 'revise', 'get', 'query', 'stats', 'archive'] },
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
          record: summaryOf(stored),
          display: `Connaissance enregistrée: ${id}\n${stored.title} [${stored.kind}/${stored.confidence}]\n${stored.statement}\nPreuves: ${stored.evidence.length} · tags: ${stored.tags.join(', ')}`,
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
