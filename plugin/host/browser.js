/** Browser launch and page helpers. All heavy dependencies stay optional. */
import { pathToFileURL } from 'node:url'

function taggedError(code, message, details) {
  const error = new Error(message)
  error.code = code
  if (details) error.details = details
  return error
}

/** Launch the first available Chromium-family browser through playwright-core. */
export async function launchBrowser(runtime) {
  const resolved = runtime.resolveModule('playwright-core')
  if (!resolved.ok) {
    throw taggedError(
      'DEPENDENCY_MISSING',
      'playwright-core is not installed; browser capture is unavailable',
      { install: 'node plugin/scripts/setup.mjs', cause: resolved.error },
    )
  }
  const module = await import(pathToFileURL(resolved.path).href)
  const chromium = module.chromium ?? module.default?.chromium
  if (!chromium) throw taggedError('DEPENDENCY_BROKEN', 'playwright-core loaded without chromium')

  const candidates = runtime.browserCandidates()
  if (candidates.length === 0) {
    throw taggedError('BROWSER_NOT_FOUND', 'No Microsoft Edge or Google Chrome executable was found', {
      checked: ['Program Files Microsoft Edge', 'Program Files Google Chrome', 'PATH overrides'],
    })
  }
  const preferred = candidates.find((candidate) => candidate.channel === runtime.browserChannel)
  const ordered = preferred ? [preferred, ...candidates.filter((candidate) => candidate !== preferred)] : candidates
  const failures = []
  for (const candidate of ordered) {
    try {
      const browser = await chromium.launch({ headless: true, executablePath: candidate.path })
      return {
        browser,
        channel: candidate.channel,
        executablePath: candidate.path,
        version: browser.version(),
      }
    } catch (error) {
      failures.push(`${candidate.channel} (${candidate.path}): ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`)
    }
  }
  // A channel launch can work when executable discovery missed a custom install.
  for (const channel of [runtime.browserChannel, 'msedge', 'chrome']) {
    try {
      const browser = await chromium.launch({ headless: true, channel })
      return { browser, channel, executablePath: undefined, version: browser.version() }
    } catch (error) {
      failures.push(`${channel}: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`)
    }
  }
  throw taggedError('BROWSER_LAUNCH_FAILED', 'No Chromium browser could be launched', { failures: failures.slice(0, 6) })
}

/** Validate a captured URL and reject non-browser schemes and metadata endpoints. */
export function normalizeTarget(rawUrl, runtime) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') throw taggedError('INVALID_URL', 'URL must be a non-empty string')
  let url
  try {
    url = new URL(rawUrl.trim())
  } catch {
    throw taggedError('INVALID_URL', `Invalid URL: ${rawUrl}`)
  }
  if (url.username || url.password) throw taggedError('INVALID_URL', 'URLs with embedded credentials are not supported')
  if (!['http:', 'https:', 'file:'].includes(url.protocol)) {
    throw taggedError('INVALID_URL', `Unsupported protocol: ${url.protocol}`)
  }
  if (url.protocol === 'file:' && !runtime.allowFileUrls) {
    throw taggedError('FILE_URL_DISABLED', 'file: URLs are disabled; serve the page over http://localhost or enable allowFileUrls')
  }
  if (url.hostname === '169.254.169.254' || url.hostname === 'metadata.google.internal') {
    throw taggedError('BLOCKED_URL', 'Cloud metadata endpoints are not valid design references')
  }
  return url.href
}

/** Wait for the load state, fonts, one paint, and a short settle window. */
export async function settlePage(page, timeoutMs = 15000) {
  const bounded = Math.max(1000, Math.min(timeoutMs, 30000))
  try {
    await page.waitForLoadState('load', { timeout: bounded })
  } catch { /* a stalled load still yields useful evidence */ }
  try {
    await page.evaluate(() => document.fonts?.ready)
  } catch { /* fonts API is optional */ }
  await page.waitForTimeout(350)
}

/**
 * Scroll through the page and return to the top. This triggers lazy images,
 * IntersectionObserver reveals and scroll-driven state before one full-page
 * capture. Failure is non-fatal: the capture still proceeds at the top.
 */
export async function primePage(page) {
  try {
    const height = await page.evaluate(() => Math.min(
      Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0),
      20000,
    ))
    const step = 640
    for (let y = 0; y <= height; y += step) {
      await page.evaluate((position) => window.scrollTo(0, position), y)
      await page.waitForTimeout(70)
    }
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(300)
  } catch {
    // A page that refuses scrolling is still capturable at its current state.
  }
}


/** Run axe-core in the page and return a bounded violation list. */
export async function runAxe(page, axePath) {
  if (!axePath) return { ok: false, reason: 'axe-core is not installed' }
  try {
    await page.addScriptTag({ path: axePath })
    const result = await page.evaluate(async () => {
      if (!window.axe) return { error: 'axe did not attach to the page' }
      const report = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        resultTypes: ['violations'],
      })
      return {
        violations: report.violations.slice(0, 40).map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          description: violation.description,
          nodes: violation.nodes.slice(0, 6).map((node) => ({
            target: node.target,
            html: String(node.html || '').slice(0, 200),
            failureSummary: String(node.failureSummary || '').slice(0, 300),
          })),
          nodeCount: violation.nodes.length,
        })),
        incomplete: report.incomplete ? report.incomplete.length : 0,
      }
    })
    return { ok: true, ...result }
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message.split('\n')[0] : String(error) }
  }
}

/** Convert a screenshot size into a bounded capture decision. */
export function screenshotBudget(bytes, maxBytes) {
  return { bytes, overBudget: bytes > maxBytes }
}
