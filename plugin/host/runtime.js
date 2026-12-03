/** Shared, dependency-free runtime helpers for the Host half. */
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

export const PACKAGE_ROOT = fileURLToPath(new URL('..', import.meta.url))
export const REPO_ROOT = resolve(PACKAGE_ROOT, '..')
const NATIVE_REQUIRE = createRequire(import.meta.url)

const BROWSER_PATHS = [
  { channel: 'msedge', path: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' },
  { channel: 'msedge', path: 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe' },
  { channel: 'chrome', path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' },
  { channel: 'chrome', path: 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe' },
  { channel: 'chrome', path: '/usr/bin/google-chrome' },
  { channel: 'chrome', path: '/usr/bin/chromium' },
  { channel: 'chrome', path: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' },
]

function asString(value, fallback) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : fallback
}

function asPositiveInt(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback
}

function asBoolean(value, fallback) {
  return typeof value === 'boolean' ? value : fallback
}

function resolveConfiguredPath(value, base) {
  return isAbsolute(value) ? value : resolve(base, value)
}

/**
 * Build the runtime shared by every tool.
 * @param {object} ctx - Cordis Host context.
 * @param {Record<string, unknown>} config - Row configuration.
 */
export function createRuntime(ctx, config = {}) {
  const dshHome = asString(process.env.DSH_HOME, join(homedir(), '.dsh'))
  const configuredKnowledge = asString(config.knowledgeDir, '')
  const repoKnowledge = join(REPO_ROOT, 'knowledge')
  const fallbackKnowledge = join(dshHome, 'end-ai-slop', 'knowledge')
  const knowledgeDir = configuredKnowledge
    ? resolveConfiguredPath(configuredKnowledge, REPO_ROOT)
    : existsSync(repoKnowledge)
      ? repoKnowledge
      : fallbackKnowledge
  const skillsDir = resolveConfiguredPath(asString(config.skillsDir, join(PACKAGE_ROOT, 'skills')), PACKAGE_ROOT)
  const browserChannel = asString(config.browserChannel, asString(process.env.END_AI_SLOP_BROWSER, 'msedge'))
  const extraDependencyPaths = asString(process.env.END_AI_SLOP_DEPS, '')
    .split(';')
    .map((value) => value.trim())
    .filter(Boolean)
  const profileDir = join(dshHome, 'profiles', asString(process.env.DSH_PROFILE, ''), 'node_modules')

  const runtime = {
    ctx,
    packageRoot: PACKAGE_ROOT,
    repoRoot: REPO_ROOT,
    knowledgeDir,
    recordsDir: join(knowledgeDir, 'records'),
    studiesDir: join(knowledgeDir, 'studies'),
    skillsDir,
    browserChannel,
    allowFileUrls: asBoolean(config.allowFileUrls, false),
    defaultTimeoutMs: asPositiveInt(config.defaultTimeoutMs, 30000),
    maxPages: asPositiveInt(config.maxPages, 5),
    maxSteps: asPositiveInt(config.maxSteps, 30),
    maxScreenshotBytes: asPositiveInt(config.maxScreenshotBytes, 12_000_000),
    maxDomBytes: asPositiveInt(config.maxDomBytes, 1_500_000),
    maxBodyBytes: asPositiveInt(config.maxBodyBytes, 512_000),
    skillsControl: undefined,
    log(level, message) {
      const logger = ctx.logger
      const fn = logger && typeof logger[level] === 'function' ? logger[level].bind(logger) : undefined
      if (fn) fn.call(logger, `[end-ai-slop] ${message}`)
    },
    /** Resolve an optional dependency from the plugin, repo, workspace or profile. */
    resolveModule(specifier) {
      const paths = [
        PACKAGE_ROOT,
        REPO_ROOT,
        process.cwd(),
        profileDir,
        ...extraDependencyPaths,
      ]
      try {
        return { ok: true, path: NATIVE_REQUIRE.resolve(specifier, { paths }) }
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error) }
      }
    },
    async importModule(specifier) {
      const resolved = runtime.resolveModule(specifier)
      if (!resolved.ok) {
        const error = new Error(`optional dependency "${specifier}" is not installed`)
        error.code = 'DEPENDENCY_MISSING'
        error.cause = resolved.error
        throw error
      }
      return await import(pathToFileURL(resolved.path).href)
    },
    axePath() {
      const resolved = runtime.resolveModule('axe-core/axe.min.js')
      return resolved.ok ? resolved.path : undefined
    },
    browserCandidates() {
      const found = []
      if (process.env.END_AI_SLOP_BROWSER_PATH) {
        found.push({ channel: browserChannel, path: process.env.END_AI_SLOP_BROWSER_PATH })
      }
      for (const candidate of BROWSER_PATHS) {
        if (existsSync(candidate.path) && !found.some((item) => item.path === candidate.path)) found.push(candidate)
      }
      return found
    },
  }
  return runtime
}
