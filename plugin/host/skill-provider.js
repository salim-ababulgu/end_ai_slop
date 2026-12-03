/** SkillProvider publishing this bundle's own module skills. */
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseSkillMarkdown } from './frontmatter.js'

const PROVIDER_NAME = 'end-ai-slop'
const RANK = 50
const INVOCATION = { modelInvocable: true, userInvocable: true }

/**
 * @param {{skillsDir: string, logger?: object}} options
 */
export function createSkillProvider({ skillsDir, logger }) {
  let cache

  async function discover() {
    if (cache) return cache
    const candidates = []
    let complete = true
    let entries = []
    try {
      entries = await readdir(skillsDir, { withFileTypes: true })
    } catch (error) {
      complete = false
      logger?.warn?.(`[end-ai-slop] cannot read skills directory ${skillsDir}: ${error instanceof Error ? error.message : String(error)}`)
      cache = { candidates, complete }
      return cache
    }
    for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
      if (!entry.isDirectory()) continue
      const path = join(skillsDir, entry.name, 'SKILL.md')
      try {
        const parsed = parseSkillMarkdown(await readFile(path, 'utf8'), entry.name)
        if (!parsed.ok) {
          complete = false
          logger?.warn?.(`[end-ai-slop] skill "${entry.name}" ignored: ${parsed.error}`)
          continue
        }
        candidates.push({
          name: parsed.name,
          description: parsed.description,
          ...(parsed.whenToUse === undefined ? {} : { whenToUse: parsed.whenToUse }),
          invocation: INVOCATION,
          provider: PROVIDER_NAME,
          source: 'bundled',
          rank: RANK,
          locator: { path, directory: join(skillsDir, entry.name) },
          resourceBase: { kind: 'directory', path: join(skillsDir, entry.name) },
          path,
        })
      } catch (error) {
        complete = false
        logger?.warn?.(`[end-ai-slop] skill "${entry.name}" unreadable: ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    cache = { candidates, complete }
    return cache
  }

  const provider = {
    name: PROVIDER_NAME,
    async list() {
      const { candidates, complete } = await discover()
      return complete ? candidates : { candidates, complete: false }
    },
    async get(candidate) {
      const locator = candidate?.locator
      if (!locator || typeof locator.path !== 'string') return undefined
      let raw
      try {
        raw = await readFile(locator.path, 'utf8')
      } catch {
        return undefined
      }
      const parsed = parseSkillMarkdown(raw, candidate.name)
      if (!parsed.ok || parsed.name !== candidate.name) return undefined
      return {
        name: parsed.name,
        description: parsed.description,
        ...(parsed.whenToUse === undefined ? {} : { whenToUse: parsed.whenToUse }),
        invocation: INVOCATION,
        provider: PROVIDER_NAME,
        source: 'bundled',
        resourceBase: { kind: 'directory', path: locator.directory },
        path: locator.path,
        content: parsed.body,
      }
    },
  }

  return {
    provider,
    count() {
      return cache?.candidates.length ?? 0
    },
    refresh() {
      cache = undefined
    },
    async inspect() {
      return await discover()
    },
  }
}
