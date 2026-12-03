/** `slop_visual_diff`: deterministic screenshots and pixel comparison. */
import { readFile, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { launchBrowser, normalizeTarget, settlePage } from '../browser.js'
import { ensureDir, formatBytes, listFiles, safeFileName } from '../fsx.js'

const MAX_IMAGE_BYTES = 40 * 1024 * 1024

function fail(code, message) {
  return { ok: false, code, message, display: `${code}: ${message}` }
}

async function loadImageTools(runtime) {
  const pngModule = await runtime.importModule('pngjs')
  const pixelmatchModule = await runtime.importModule('pixelmatch')
  const PNG = pngModule.PNG ?? pngModule.default?.PNG
  const pixelmatch = pixelmatchModule.default ?? pixelmatchModule
  if (!PNG || typeof pixelmatch !== 'function') throw new Error('pngjs/pixelmatch did not expose the expected API')
  return { PNG, pixelmatch }
}

async function readPng(path, PNG) {
  const info = await stat(path)
  if (!info.isFile()) throw new Error(`not a file: ${path}`)
  if (info.size > MAX_IMAGE_BYTES) throw new Error(`image exceeds ${formatBytes(MAX_IMAGE_BYTES)}: ${path}`)
  const buffer = await readFile(path)
  return { png: PNG.sync.read(buffer), bytes: info.size }
}

async function comparePair(runtime, tools, baseline, candidate, options) {
  const left = await readPng(baseline, tools.PNG)
  const right = await readPng(candidate, tools.PNG)
  if (left.png.width !== right.png.width || left.png.height !== right.png.height) {
    return {
      baseline, candidate, ok: false, reason: 'dimension-mismatch',
      baselineSize: { width: left.png.width, height: left.png.height },
      candidateSize: { width: right.png.width, height: right.png.height },
    }
  }
  const diff = new tools.PNG({ width: left.png.width, height: left.png.height })
  const diffPixels = tools.pixelmatch(
    left.png.data,
    right.png.data,
    diff.data,
    left.png.width,
    left.png.height,
    { threshold: options.threshold, includeAA: false, alpha: 0.15, diffColor: [228, 87, 46] },
  )
  const total = left.png.width * left.png.height
  const ratio = total === 0 ? 0 : diffPixels / total
  const diffPath = options.diffPath || `${candidate}.diff.png`
  await ensureDir(dirname(diffPath))
  await writeFile(diffPath, tools.PNG.sync.write(diff))
  return {
    baseline, candidate, ok: ratio <= options.maxDiffRatio,
    width: left.png.width, height: left.png.height,
    diffPixels, totalPixels: total, diffRatio: Math.round(ratio * 1e6) / 1e6,
    maxDiffRatio: options.maxDiffRatio, diffPath,
    baselineBytes: left.bytes, candidateBytes: right.bytes,
  }
}

async function capture(runtime, input, exec) {
  if (typeof input.url !== 'string') throw new Error('capture requires url')
  const target = normalizeTarget(input.url, runtime)
  const outputDir = resolve(String(input.outputDir || join(runtime.studiesDir, `capture-${safeFileName(new URL(target).hostname)}`)))
  await ensureDir(outputDir)
  const viewports = Array.isArray(input.viewports) && input.viewports.length > 0
    ? input.viewports.slice(0, 6).map((entry, index) => {
      const width = Math.round(Number(entry.width))
      const height = Math.round(Number(entry.height))
      if (!(width >= 320 && width <= 2560) || !(height >= 480 && height <= 2000)) throw new Error(`invalid viewport at index ${index}`)
      return { name: safeFileName(String(entry.name || `${width}x${height}`), `${width}x${height}`), width, height }
    })
    : [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }]
  const timeoutMs = Number.isFinite(Number(input.timeoutMs)) ? Math.max(5000, Math.min(120000, Math.round(Number(input.timeoutMs)))) : runtime.defaultTimeoutMs
  let browser
  const onAbort = () => { browser?.close().catch(() => {}) }
  if (exec?.signal) {
    if (exec.signal.aborted) return fail('ABORTED', 'capture aborted before launch')
    exec.signal.addEventListener('abort', onAbort, { once: true })
  }
  try {
    browser = (await launchBrowser(runtime)).browser
    const shots = []
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        colorScheme: input.colorScheme === 'dark' ? 'dark' : input.colorScheme === 'no-preference' ? 'no-preference' : 'light',
        reducedMotion: input.reducedMotion === 'reduce' ? 'reduce' : 'no-preference',
      })
      try {
        const page = await context.newPage()
        page.setDefaultTimeout(timeoutMs)
        await page.goto(target, { waitUntil: 'load', timeout: timeoutMs })
        await settlePage(page, Math.min(timeoutMs, 15000))
        const path = join(outputDir, `${viewport.name}-${viewport.width}x${viewport.height}.png`)
        const buffer = await page.screenshot({ path, fullPage: input.fullPage === true, animations: 'disabled', caret: 'hide', timeout: timeoutMs })
        shots.push({ name: viewport.name, width: viewport.width, height: viewport.height, path, bytes: buffer.length })
      } finally {
        await context.close().catch(() => {})
      }
    }
    return {
      ok: true,
      url: target,
      outputDir,
      screenshots: shots,
      display: `Captures de ${target} dans ${outputDir}\n${shots.map((shot) => `- ${shot.name}: ${shot.path} (${formatBytes(shot.bytes)})`).join('\n')}`,
    }
  } catch (error) {
    return fail(error?.code || 'CAPTURE_FAILED', error instanceof Error ? error.message : String(error))
  } finally {
    if (exec?.signal) exec.signal.removeEventListener('abort', onAbort)
    if (browser) await browser.close().catch(() => {})
  }
}

export function createVisualDiffTool(runtime) {
  return {
    name: 'slop_visual_diff',
    description: 'Capture deterministic screenshots of a page at explicit viewports, or compare PNG images/directories pixel by pixel with pngjs + pixelmatch and write a diff image. Use for visual regression and responsive checks. Returns structural pass/fail and file paths; it does not judge aesthetics. Requires playwright-core for capture and pngjs/pixelmatch for comparison.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['capture', 'compare'] },
        url: { type: 'string', description: 'http(s) URL for action capture.' },
        outputDir: { type: 'string', description: 'Absolute output directory for captures. Relative paths resolve against the Host process cwd; pass an absolute path.' },
        viewports: {
          type: 'array',
          maxItems: 6,
          items: {
            type: 'object',
            properties: { name: { type: 'string' }, width: { type: 'number' }, height: { type: 'number' } },
            required: ['width', 'height'],
            additionalProperties: false,
          },
        },
        fullPage: { type: 'boolean' },
        colorScheme: { type: 'string', enum: ['light', 'dark', 'no-preference'] },
        reducedMotion: { type: 'string', enum: ['reduce', 'no-preference'] },
        timeoutMs: { type: 'number' },
        baseline: { type: 'string', description: 'Baseline PNG file or directory (action compare). Use an absolute path.' },
        candidate: { type: 'string', description: 'Candidate PNG file or directory (action compare). Use an absolute path.' },
        diffPath: { type: 'string', description: 'Absolute diff PNG path for a single-image comparison, or absolute directory for a directory comparison.' },
        threshold: { type: 'number', description: 'Per-pixel color threshold, 0-1. Default 0.12.' },
        maxDiffRatio: { type: 'number', description: 'Allowed mismatch ratio, default 0.002 (0.2%).' },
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
    async execute(args, exec) {
      const input = args && typeof args === 'object' ? args : {}
      const action = String(input.action || '')
      if (action === 'capture') return await capture(runtime, input, exec)
      if (action !== 'compare') throw new Error('action must be capture or compare')

      if (typeof input.baseline !== 'string' || typeof input.candidate !== 'string') {
        throw new Error('compare requires baseline and candidate paths')
      }
      const baselinePath = resolve(input.baseline)
      const candidatePath = resolve(input.candidate)
      const options = {
        threshold: Number.isFinite(Number(input.threshold)) ? Math.max(0, Math.min(1, Number(input.threshold))) : 0.12,
        maxDiffRatio: Number.isFinite(Number(input.maxDiffRatio)) ? Math.max(0, Math.min(1, Number(input.maxDiffRatio))) : 0.002,
        diffPath: typeof input.diffPath === 'string' ? resolve(input.diffPath) : undefined,
      }
      let tools
      try {
        tools = await loadImageTools(runtime)
      } catch (error) {
        return fail('DEPENDENCY_MISSING', `${error instanceof Error ? error.message : String(error)} — install pngjs and pixelmatch (node plugin/scripts/setup.mjs)`)
      }
      try {
        const baselineInfo = await stat(baselinePath)
        const candidateInfo = await stat(candidatePath)
        if (baselineInfo.isDirectory() && candidateInfo.isDirectory()) {
          const baselineFiles = (await listFiles(baselinePath, (name) => extname(name).toLowerCase() === '.png')).map((path) => basename(path)).sort()
          const candidateFiles = new Set((await listFiles(candidatePath, (name) => extname(name).toLowerCase() === '.png')).map((path) => basename(path)))
          if (baselineFiles.length === 0) return fail('NO_BASELINE', `no PNG files in ${baselinePath}`)
          if (baselineFiles.length > 20) return fail('TOO_MANY_IMAGES', 'at most 20 baseline images per comparison')
          const results = []
          for (const name of baselineFiles) {
            if (!candidateFiles.has(name)) {
              results.push({ candidate: join(candidatePath, name), ok: false, reason: 'missing-candidate' })
              continue
            }
            const diffPath = options.diffPath ? join(options.diffPath, `${name}.diff.png`) : undefined
            results.push(await comparePair(runtime, tools, join(baselinePath, name), join(candidatePath, name), { ...options, diffPath }))
          }
          const failed = results.filter((result) => !result.ok)
          return {
            ok: failed.length === 0,
            mode: 'directory',
            baseline: baselinePath,
            candidate: candidatePath,
            results: results.map((result) => ({
              ...result,
              baseline: result.baseline ? basename(result.baseline) : undefined,
              candidate: result.candidate ? basename(result.candidate) : undefined,
            })),
            failed: failed.length,
            display: `Comparaison visuelle: ${results.length - failed.length}/${results.length} images conformes (seuil ${(options.maxDiffRatio * 100).toFixed(2)}%)\n${results.map((result) => `- ${result.candidate ? basename(result.candidate) : '?'}: ${result.ok ? 'OK' : `ÉCHEC (${result.reason || `${(result.diffRatio * 100).toFixed(2)}%`})`}${result.diffPath ? ` → ${result.diffPath}` : ''}`).join('\n')}`,
          }
        }
        if (baselineInfo.isDirectory() !== candidateInfo.isDirectory()) {
          return fail('TYPE_MISMATCH', 'baseline and candidate must both be files or both be directories')
        }
        const result = await comparePair(runtime, tools, baselinePath, candidatePath, options)
        return {
          ok: result.ok,
          mode: 'file',
          ...result,
          display: `Comparaison ${result.ok ? 'conforme' : 'ÉCHEC'}: ${result.diffPixels}/${result.totalPixels} pixels (${(result.diffRatio * 100).toFixed(3)}%, seuil ${(options.maxDiffRatio * 100).toFixed(2)}%)\nBaseline: ${baselinePath}\nCandidate: ${candidatePath}\nDiff: ${result.diffPath}`,
        }
      } catch (error) {
        return fail('COMPARE_FAILED', error instanceof Error ? error.message : String(error))
      }
    },
  }
}
