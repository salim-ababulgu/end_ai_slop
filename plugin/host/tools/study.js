/** `slop_study`: capture verifiable visual, structural and interaction evidence. */
import { join, resolve } from 'node:path'
import { collectFacts } from '../facts.js'
import { launchBrowser, normalizeTarget, primePage, runAxe, settlePage, screenshotBudget } from '../browser.js'
import {
  ensureDir, formatBytes, isoNow, newStudyId, relativeDisplay, safeFileName, sha256File, writeJsonAtomic, writeTextAtomic,
} from '../fsx.js'

const MODES = new Set(['reference', 'journey', 'audit'])
const ACTIONS = new Set([
  'click', 'fill', 'press', 'hover', 'wait', 'scroll', 'screenshot', 'assertVisible', 'assertText', 'assertUrl', 'goto',
  'select', 'check', 'uncheck', 'focus', 'blur', 'waitForSelector',
])
const DEFAULT_VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]

function fail(code, message, details) {
  return { ok: false, code, message, ...(details ? { details } : {}) }
}

function readViewports(input, mode) {
  if (!Array.isArray(input) || input.length === 0) {
    return mode === 'audit'
      ? [...DEFAULT_VIEWPORTS, { name: 'tablet', width: 834, height: 1112 }]
      : DEFAULT_VIEWPORTS
  }
  if (input.length > 6) throw new Error('viewports accepts at most 6 entries')
  return input.map((entry, index) => {
    if (!entry || typeof entry !== 'object') throw new Error(`viewports[${index}] must be an object`)
    const width = Math.round(Number(entry.width))
    const height = Math.round(Number(entry.height))
    if (!(width >= 320 && width <= 2560)) throw new Error(`viewports[${index}].width must be between 320 and 2560`)
    if (!(height >= 480 && height <= 2000)) throw new Error(`viewports[${index}].height must be between 480 and 2000`)
    const name = safeFileName(String(entry.name || `${width}x${height}`), `${width}x${height}`)
    return { name, width, height }
  })
}

function readSteps(input, maxSteps) {
  if (input === undefined) return []
  if (!Array.isArray(input)) throw new Error('steps must be an array')
  if (input.length > maxSteps) throw new Error(`steps accepts at most ${maxSteps} entries`)
  return input.map((step, index) => {
    if (!step || typeof step !== 'object') throw new Error(`steps[${index}] must be an object`)
    const action = String(step.action || '')
    if (!ACTIONS.has(action)) throw new Error(`steps[${index}].action must be one of ${[...ACTIONS].join(', ')}`)
    const selector = step.selector === undefined ? undefined : String(step.selector).slice(0, 300)
    if (['click', 'fill', 'press', 'hover', 'assertVisible', 'assertText', 'select', 'check', 'uncheck', 'focus', 'blur', 'waitForSelector'].includes(action) && !selector) {
      throw new Error(`steps[${index}].selector is required for ${action}`)
    }
    if (action === 'fill' && typeof step.text !== 'string') throw new Error(`steps[${index}].text is required for fill`)
    if (action === 'select' && typeof step.value !== 'string') throw new Error(`steps[${index}].value is required for select`)
    if (action === 'assertText' && typeof step.text !== 'string') throw new Error(`steps[${index}].text is required for assertText`)
    if (action === 'assertUrl' && typeof step.text !== 'string') throw new Error(`steps[${index}].text is required for assertUrl`)
    if (action === 'goto' && typeof step.url !== 'string') throw new Error(`steps[${index}].url is required for goto`)
    if (action === 'waitForSelector' && step.state !== undefined && !['attached', 'detached', 'visible', 'hidden'].includes(step.state)) {
      throw new Error(`steps[${index}].state must be attached, detached, visible or hidden`)
    }
    return {
      action,
      ...(selector ? { selector } : {}),
      ...(typeof step.text === 'string' ? { text: step.text.slice(0, 1000) } : {}),
      ...(typeof step.value === 'string' ? { value: step.value.slice(0, 1000) } : {}),
      ...(typeof step.state === 'string' ? { state: step.state } : {}),
      ...(typeof step.key === 'string' ? { key: step.key.slice(0, 40) } : {}),
      ...(typeof step.url === 'string' ? { url: step.url.slice(0, 1000) } : {}),
      ...(Number.isFinite(Number(step.ms)) ? { ms: Math.max(0, Math.min(15000, Math.round(Number(step.ms)))) } : {}),
      ...(Number.isFinite(Number(step.y)) ? { y: Math.max(0, Math.min(100000, Math.round(Number(step.y)))) } : {}),
      ...(typeof step.label === 'string' ? { label: safeFileName(step.label, `step-${index + 1}`) } : {}),
      ...(typeof step.mode === 'string' && ['exact', 'contains'].includes(step.mode) ? { mode: step.mode } : {}),
      ...(Number.isFinite(Number(step.timeoutMs)) ? { timeoutMs: Math.max(500, Math.min(30000, Math.round(Number(step.timeoutMs)))) } : {}),
    }
  })
}

function summarizeFacts(facts) {
  if (!facts) return null
  const fonts = []
  const seen = new Set()
  for (const sample of facts.typography?.samples || []) {
    const key = `${sample.family}|${sample.size}|${sample.weight}`
    if (seen.has(key)) continue
    seen.add(key)
    fonts.push({ role: sample.role, family: String(sample.family).split(',')[0].replace(/["']/g, '').trim(), size: sample.size, weight: sample.weight, lineHeight: sample.lineHeight })
    if (fonts.length >= 8) break
  }
  const lowContrast = (facts.typography?.samples || [])
    .filter((sample) => sample.contrast !== null && sample.contrast < 4.5 && !sample.backgroundUncertain)
    .map((sample) => ({ role: sample.role, selector: sample.selector, contrast: sample.contrast, text: sample.text }))
    .slice(0, 6)
  return {
    title: facts.page?.title,
    lang: facts.page?.lang,
    wordCount: facts.page?.wordCount,
    fonts,
    colors: {
      text: facts.color?.text?.slice(0, 6) || [],
      background: facts.color?.background?.slice(0, 6) || [],
    },
    layout: {
      gridCount: facts.layout?.gridCount,
      flexCount: facts.layout?.flexCount,
      maxWidths: facts.layout?.maxWidths?.slice(0, 4) || [],
      horizontalOverflowPixels: facts.layout?.horizontalOverflowPixels,
      breakpoints: facts.layout?.breakpoints?.slice(0, 8) || [],
    },
    a11y: {
      h1Count: facts.a11y?.h1Count,
      skippedLevels: facts.a11y?.skippedLevels,
      missingAlt: facts.a11y?.missingAlt,
      emptyInteractive: facts.a11y?.emptyInteractive?.length || 0,
      smallTargets: facts.interaction?.smallTargets?.length || 0,
      lowContrast,
      focusProbeFailures: (facts.a11y?.focusProbe || []).filter((probe) => !probe.visibleChange).length,
    },
    motion: {
      animatedElements: facts.motion?.animatedElements?.length || 0,
      reducedMotionCss: facts.a11y?.reducedMotionCss,
    },
    interaction: {
      inventoryCount: facts.interaction?.inventory?.length || 0,
      dialogsCount: facts.interaction?.dialogsCount || 0,
      shadowHosts: facts.interaction?.shadowHosts || 0,
      iframes: facts.interaction?.iframes || 0,
      canvases: facts.interaction?.canvases || 0,
    },
    assets: facts.assets,
    frameworkHints: facts.meta?.frameworkHints,
  }
}

function summarizeAxe(axe) {
  if (!axe) return null
  if (axe.ok === false) return { ok: false, reason: axe.reason }
  const byImpact = {}
  for (const violation of axe.violations || []) {
    byImpact[violation.impact || 'unknown'] = (byImpact[violation.impact || 'unknown'] || 0) + 1
  }
  return {
    ok: true,
    violations: (axe.violations || []).length,
    byImpact,
    top: (axe.violations || []).slice(0, 8).map((violation) => ({
      id: violation.id, impact: violation.impact, help: violation.help, nodes: violation.nodeCount,
    })),
  }
}

async function captureScreenshot(page, path, fullPage, maxBytes, timeoutMs) {
  const buffer = await page.screenshot({ path, fullPage, animations: 'disabled', caret: 'hide', timeout: timeoutMs })
  const budget = screenshotBudget(buffer.length, maxBytes)
  if (budget.overBudget && fullPage) {
    const fallback = await page.screenshot({ path, fullPage: false, animations: 'disabled', caret: 'hide', timeout: timeoutMs })
    return { path, bytes: fallback.length, fullPage: false, limited: true, originalBytes: buffer.length }
  }
  return { path, bytes: buffer.length, fullPage, limited: false }
}

async function runStep(page, step, artifactsDir, index, runtime, capture, captureAria) {  const timeout = step.timeoutMs || Math.min(runtime.defaultTimeoutMs, 10000)
  const locator = step.selector ? page.locator(step.selector).first() : undefined
  const record = { index: index + 1, action: step.action, selector: step.selector, text: step.text, ok: true }
  try {
    switch (step.action) {
      case 'click':
        await locator.click({ timeout })
        break
      case 'fill':
        await locator.fill(step.text, { timeout })
        break
      case 'select':
        await locator.selectOption(step.value, { timeout })
        break
      case 'check':
        await locator.check({ timeout })
        break
      case 'uncheck':
        await locator.uncheck({ timeout })
        break
      case 'focus':
        await locator.focus({ timeout })
        break
      case 'blur':
        await locator.blur({ timeout })
        break
      case 'waitForSelector':
        await locator.waitFor({ state: step.state || 'visible', timeout })
        break
      case 'press':
        if (locator) await locator.press(step.key || 'Enter', { timeout })
        else await page.keyboard.press(step.key || 'Enter')
        break
      case 'hover':
        await locator.hover({ timeout })
        break
      case 'wait':
        await page.waitForTimeout(step.ms ?? 500)
        break
      case 'scroll':
        if (locator) await locator.scrollIntoViewIfNeeded({ timeout })
        else await page.evaluate((y) => window.scrollTo(0, y), step.y ?? 0)
        break
      case 'goto':
        await page.goto(normalizeTarget(step.url, runtime), { waitUntil: 'load', timeout })
        await settlePage(page, Math.min(timeout, 15000))
        break
      case 'assertVisible':
        await locator.waitFor({ state: 'visible', timeout })
        break
      case 'assertText': {
        const value = await locator.innerText({ timeout })
        const mode = step.mode || 'contains'
        const passed = mode === 'exact' ? value.trim() === step.text.trim() : value.includes(step.text)
        if (!passed) throw new Error(`expected ${mode} text "${step.text}", got "${value.slice(0, 200)}"`)
        break
      }
      case 'assertUrl': {
        if (!page.url().includes(step.text)) throw new Error(`expected URL to contain "${step.text}", got ${page.url()}`)
        break
      }
      case 'screenshot':
        break
      default:
        throw new Error(`unsupported action ${step.action}`)
    }
    record.finalUrl = page.url()
  } catch (error) {
    record.ok = false
    record.error = error instanceof Error ? error.message.split('\n')[0].slice(0, 400) : String(error)
  }
  await page.waitForTimeout(180)
  if (capture) {
    const label = step.label || `step-${String(index + 1).padStart(2, '0')}-${step.action}`
    const screenshotPath = join(artifactsDir, `${safeFileName(label)}.png`)
    try {
      const shot = await page.screenshot({ path: screenshotPath, fullPage: false, animations: 'disabled', caret: 'hide', timeout })
      record.screenshot = screenshotPath
      record.screenshotBytes = shot.length
      record.sha256 = await sha256File(screenshotPath)
    } catch (error) {
      record.screenshotError = error instanceof Error ? error.message.split('\n')[0] : String(error)
    }
    if (captureAria !== false) {
      try {
        const ariaPath = join(artifactsDir, `${safeFileName(label)}.aria.txt`)
        const aria = await page.locator('body').ariaSnapshot({ timeout: Math.min(timeout, 5000) })
        await writeTextAtomic(ariaPath, aria)
        record.aria = ariaPath
      } catch { /* optional accessibility tree */ }
    }
  }
  return record
}

const DESTRUCTIVE_LABEL = /delete|remove|supprim|détruire|acheter|payer|purchase|pay\b|logout|déconnex|disconnect|unsubscribe|désabonn|submit|envoyer|publier|publish|reset|réinitial|archive|bloquer|block|signaler|report\b|annuler|abort|cancel/i

function readExplore(value) {
  if (value === undefined || value === false) return { enabled: false, maxActions: 0, includeLinks: false }
  if (value === true) return { enabled: true, maxActions: 4, includeLinks: false }
  if (!value || typeof value !== 'object') throw new Error('explore must be a boolean or an object')
  return {
    enabled: value.enabled !== false,
    maxActions: Math.max(1, Math.min(8, Number.isInteger(value.maxActions) ? value.maxActions : 4)),
    includeLinks: value.includeLinks === true,
  }
}

async function exploreInteractions(page, artifactsDir, options, runtime) {
  const result = { enabled: true, maxActions: options.maxActions, inventoryCount: 0, explored: [], skipped: [], truncated: false }
  let candidates = []
  try {
    candidates = await page.evaluate(() => {
      const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
      const visible = (element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 1 && rect.height > 1
      }
      const selectorOf = (element) => {
        if (element.id) return `#${CSS.escape(element.id)}`
        const parts = []
        let node = element
        let depth = 0
        while (node && node.nodeType === 1 && depth < 3) {
          let part = node.tagName.toLowerCase()
          const parent = node.parentElement
          if (parent) {
            const siblings = Array.from(parent.children).filter((child) => child.tagName === node.tagName)
            if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`
          }
          parts.unshift(part)
          node = parent
          depth += 1
        }
        return parts.join(' > ')
      }
      return Array.from(document.querySelectorAll('button, [role="button"], summary, input[type="checkbox"], input[type="radio"], [aria-expanded]'))
        .filter(visible)
        .slice(0, 60)
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          type: element.getAttribute('type') || '',
          role: element.getAttribute('role') || '',
          text: clean(element.innerText || element.textContent).slice(0, 100),
          accessibleName: clean(element.getAttribute('aria-label') || element.getAttribute('title') || '').slice(0, 100),
          selector: selectorOf(element),
          disabled: element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true',
          inForm: Boolean(element.closest('form')),
          expanded: element.getAttribute('aria-expanded'),
        }))
    })
  } catch (error) {
    result.error = error instanceof Error ? error.message.split('\n')[0] : String(error)
    return result
  }
  result.inventoryCount = candidates.length
  const seen = new Set()
  const skip = (candidate, reason) => result.skipped.push({ label: candidate.accessibleName || candidate.text || '', selector: candidate.selector, reason })
  for (const candidate of candidates) {
    if (result.explored.length >= options.maxActions) {
      result.truncated = true
      break
    }
    const label = (candidate.accessibleName || candidate.text || '').trim()
    if (!label) { skip(candidate, 'sans nom accessible'); continue }
    const key = label.toLowerCase()
    if (seen.has(key)) { skip(candidate, 'doublon de libellé'); continue }
    seen.add(key)
    if (candidate.disabled) { skip(candidate, 'désactivé'); continue }
    if (!options.includeLinks && candidate.tag === 'a') { skip(candidate, 'lien non exploré (includeLinks=false)'); continue }
    if (candidate.type === 'submit' || candidate.tag === 'input' && ['submit', 'button', 'image'].includes(candidate.type)) { skip(candidate, 'soumission potentielle'); continue }
    if (candidate.inForm) { skip(candidate, 'contrôle dans un formulaire'); continue }
    if (DESTRUCTIVE_LABEL.test(label)) { skip(candidate, 'libellé potentiellement destructif'); continue }
    const locator = page.locator(candidate.selector).first()
    try {
      const beforeUrl = page.url()
      await locator.click({ timeout: 4000 })
      await page.waitForTimeout(320)
      const afterUrl = page.url()
      let dialogs = 0
      try { dialogs = await page.locator('dialog[open], [role="dialog"]').count() } catch { /* optional */ }
      const baseName = safeFileName(`explore-${result.explored.length + 1}-${label}`, `explore-${result.explored.length + 1}`)
      const screenshotPath = join(artifactsDir, `${baseName}.png`)
      const shot = await page.screenshot({ path: screenshotPath, fullPage: false, animations: 'disabled', caret: 'hide', timeout: 5000 })
      const record = {
        label,
        selector: candidate.selector,
        beforeUrl,
        afterUrl,
        urlChanged: afterUrl !== beforeUrl,
        dialogs,
        screenshot: screenshotPath,
        screenshotBytes: shot.length,
        sha256: await sha256File(screenshotPath),
      }
      try {
        const aria = await page.locator('body').ariaSnapshot({ timeout: 4000 })
        const ariaPath = join(artifactsDir, `${baseName}.aria.txt`)
        await writeTextAtomic(ariaPath, aria)
        record.aria = ariaPath
      } catch { /* optional */ }
      result.explored.push(record)
      if (page.url() !== beforeUrl) {
        await page.goBack({ waitUntil: 'load', timeout: 10000 }).catch(() => {})
      } else {
        await page.keyboard.press('Escape').catch(() => {})
        await page.waitForTimeout(180)
      }
    } catch (error) {
      result.skipped.push({ label, selector: candidate.selector, reason: `échec: ${error instanceof Error ? error.message.split('\n')[0].slice(0, 200) : String(error)}` })
      await page.keyboard.press('Escape').catch(() => {})
    }
  }
  return result
}

async function studyOneUrl(runtime, browser, url, options) {
  const target = normalizeTarget(url, runtime)
  const pageRecord = { url: target, title: '', lang: '', views: [], finalUrl: target }
  const namePrefix = options.artifactPrefix ? `${options.artifactPrefix}-` : ''
  let context
  for (let viewIndex = 0; viewIndex < options.viewports.length; viewIndex += 1) {
    const viewport = options.viewports[viewIndex]
    const view = { name: viewport.name, width: viewport.width, height: viewport.height, consoleErrors: [], pageErrors: [], failedRequests: [], httpErrors: [] }
    try {
      context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        colorScheme: options.colorScheme,
        reducedMotion: options.reducedMotion,
        locale: options.locale,
      })
      const page = await context.newPage()
      page.setDefaultTimeout(options.timeoutMs)
      page.on('console', (message) => {
        if (message.type() !== 'error' || view.consoleErrors.length >= 15) return
        view.consoleErrors.push(String(message.text()).slice(0, 300))
      })
      page.on('pageerror', (error) => {
        if (view.pageErrors.length < 10) view.pageErrors.push(String(error.message || error).slice(0, 300))
      })
      page.on('requestfailed', (request) => {
        if (view.failedRequests.length < 20) view.failedRequests.push({ url: request.url().slice(0, 300), error: request.failure()?.errorText || '' })
      })
      page.on('response', (response) => {
        if (response.status() < 400 || view.httpErrors.length >= 20) return
        view.httpErrors.push({ status: response.status(), url: response.url().slice(0, 300) })
      })
      const response = await page.goto(target, { waitUntil: 'load', timeout: options.timeoutMs })
      await settlePage(page, Math.min(options.timeoutMs, 15000))
      if (options.primeScroll) await primePage(page)
      pageRecord.finalUrl = page.url()
      pageRecord.title = await page.title().catch(() => '')
      pageRecord.lang = await page.evaluate(() => document.documentElement.lang || '').catch(() => '')
      view.status = response ? response.status() : null
      view.finalUrl = page.url()

      const facts = await page.evaluate(collectFacts).catch((error) => {
        view.factsError = error instanceof Error ? error.message.split('\n')[0] : String(error)
        options.limitations.add(`la collecte de faits a échoué pour ${viewport.name}: ${view.factsError}`)
        return null
      })
      if (facts) {
        const factsPath = join(options.artifactsDir, `${namePrefix}facts-${viewport.name}.json`)
        await writeJsonAtomic(factsPath, facts)
        view.facts = factsPath
        view.summary = summarizeFacts(facts)
      }

      if (options.useAxe) {
        const axe = await runAxe(page, runtime.axePath())
        const axePath = join(options.artifactsDir, `${namePrefix}axe-${viewport.name}.json`)
        await writeJsonAtomic(axePath, axe)
        view.axe = axePath
        view.axeSummary = summarizeAxe(axe)
        if (axe.ok === false) options.limitations.add(`axe indisponible: ${axe.reason}`)
      }

      const shotName = `${namePrefix}shot-${viewport.name}`
      const fullShotPath = join(options.artifactsDir, `${shotName}.png`)
      try {
        const shot = await captureScreenshot(page, fullShotPath, options.fullPage, runtime.maxScreenshotBytes, options.timeoutMs)
        view.screenshot = shot.path
        view.screenshotBytes = shot.bytes
        view.screenshotLimited = shot.limited
        view.sha256 = await sha256File(shot.path)
        if (shot.limited) options.limitations.add(`capture pleine page dépassant ${formatBytes(runtime.maxScreenshotBytes)} pour ${viewport.name}; repli sur la fenêtre visible`)
      } catch (error) {
        view.screenshotError = error instanceof Error ? error.message.split('\n')[0] : String(error)
      }
      try {
        const viewportPath = join(options.artifactsDir, `${shotName}-viewport.png`)
        const viewportShot = await page.screenshot({ path: viewportPath, fullPage: false, animations: 'disabled', caret: 'hide', timeout: options.timeoutMs })
        view.viewportScreenshot = viewportPath
        view.viewportScreenshotBytes = viewportShot.length
      } catch { /* the full-page capture is enough */ }

      if (options.captureDom) {
        try {
          const html = await page.content()
          const bounded = html.length > runtime.maxDomBytes ? `${html.slice(0, runtime.maxDomBytes)}\n<!-- truncated by end-ai-slop -->` : html
          const domPath = join(options.artifactsDir, `${namePrefix}dom-${viewport.name}.html`)
          await writeTextAtomic(domPath, bounded)
          view.dom = domPath
          view.domTruncated = html.length > runtime.maxDomBytes
        } catch (error) {
          view.domError = error instanceof Error ? error.message.split('\n')[0] : String(error)
        }
      }
      if (options.captureAria) {
        try {
          const aria = await page.locator('body').ariaSnapshot({ timeout: Math.min(options.timeoutMs, 8000) })
          const ariaPath = join(options.artifactsDir, `${namePrefix}aria-${viewport.name}.txt`)
          await writeTextAtomic(ariaPath, aria)
          view.aria = ariaPath
        } catch { /* optional */ }
      }

      // Interaction evidence runs once, in the first viewport, on the live page.
      if (viewIndex === 0 && options.steps.length > 0) {
        view.steps = []
        for (let index = 0; index < options.steps.length; index += 1) {
          const step = options.steps[index]
          const result = await runStep(page, step, options.artifactsDir, index, runtime, options.captureSteps, options.captureAria)
          view.steps.push(result)
          if (!result.ok && options.stopOnError) {
            for (let rest = index + 1; rest < options.steps.length; rest += 1) {
              view.steps.push({ index: rest + 1, action: options.steps[rest].action, ok: false, skipped: true, reason: 'stopOnError after a failed step' })
            }
            break
          }
        }
        view.finalUrlAfterSteps = page.url()
      }

      if (viewIndex === 0 && options.explore.enabled) {
        try {
          view.exploration = await exploreInteractions(page, options.artifactsDir, options.explore, runtime)
          if (view.exploration.skipped.length > 0) {
            options.limitations.add(`exploration: ${view.exploration.skipped.length} interaction(s) non testée(s) pour ${target}; voir skipped`)
          }
        } catch (error) {
          view.exploration = { enabled: true, error: error instanceof Error ? error.message.split('\n')[0] : String(error) }
          options.limitations.add(`exploration interrompue pour ${target}: ${view.exploration.error}`)
        }
      }
    } catch (error) {
      view.error = error instanceof Error ? error.message.split('\n')[0].slice(0, 500) : String(error)
      options.limitations.add(`une vue (${viewport.name}) de ${target} n'a pas pu être capturée: ${view.error}`)
    } finally {
      if (context) await context.close().catch(() => {})
      context = undefined
    }
    pageRecord.views.push(view)
  }
  return pageRecord
}

function displayForStudy(study) {
  const lines = []
  lines.push(`Étude ${study.studyId} — ${study.mode}`)
  lines.push(`Artefacts: ${study.artifactsDir}`)
  for (const page of study.pages) {
    lines.push('')
    lines.push(`## ${page.url}`)
    if (page.error) lines.push(`ÉCHEC: ${page.error}`)
    for (const view of page.views) {
      if (view.error) {
        lines.push(`- ${view.name}: échec — ${view.error}`)
        continue
      }
      const bits = [`${view.width}×${view.height}`, `HTTP ${view.status ?? '?'}`]
      if (view.screenshot) bits.push(`capture ${relativeDisplay(study.artifactsDir, view.screenshot)} (${formatBytes(view.screenshotBytes)})`)
      if (view.axeSummary?.ok) bits.push(`axe ${view.axeSummary.violations} violations`)
      else if (view.axeSummary) bits.push('axe indisponible')
      if (view.summary?.layout?.horizontalOverflowPixels) bits.push(`débordement ${view.summary.layout.horizontalOverflowPixels}px`)
      lines.push(`- ${view.name}: ${bits.join(', ')}`)
      if (view.summary?.fonts?.length) {
        lines.push(`  typo: ${view.summary.fonts.slice(0, 4).map((font) => `${font.role} ${font.family} ${font.size}px/${font.weight}`).join('; ')}`)
      }
      if (view.summary?.a11y?.lowContrast?.length) {
        lines.push(`  contraste faible: ${view.summary.a11y.lowContrast.map((item) => `${item.contrast}:1 ${item.role}`).join(', ')}`)
      }
      if (view.axeSummary?.top?.length) {
        lines.push(`  axe: ${view.axeSummary.top.slice(0, 5).map((item) => `${item.id}(${item.nodes})`).join(', ')}`)
      }
      if (view.consoleErrors?.length) lines.push(`  console: ${view.consoleErrors.slice(0, 3).join(' | ')}`)
      if (view.steps?.length) {
        const passed = view.steps.filter((step) => step.ok).length
        const failed = view.steps.filter((step) => !step.ok && !step.skipped)
        lines.push(`  parcours: ${passed}/${view.steps.length} étapes OK${failed.length ? `; échec: ${failed.map((step) => `#${step.index} ${step.action} — ${step.error}`).join(' | ')}` : ''}`)
      }
      if (view.dom) lines.push(`  DOM: ${relativeDisplay(study.artifactsDir, view.dom)}`)
    }
  }
  if (study.summary?.stepFailures) lines.push('', `Étapes en échec: ${study.summary.stepFailures}`)
  if (study.summary?.exploredStates) lines.push(`États explorés: ${study.summary.exploredStates}`)
  if (study.unobservedStates?.length) lines.push(`Non observé: ${study.unobservedStates.slice(0, 4).join('; ')}${study.unobservedStates.length > 4 ? ` (+${study.unobservedStates.length - 4})` : ''}`)
  if (study.limitations.length) {
    lines.push('', 'Limites:')
    for (const limitation of study.limitations.slice(0, 8)) lines.push(`- ${limitation}`)
  }
  return lines.join('\n')
}

export function createStudyTool(runtime) {
  return {
    name: 'slop_study',
    description: 'Capture verifiable evidence from one or more web pages with a real browser: screenshots, computed typography/colors/layout, DOM and accessibility tree, axe WCAG violations, console/network errors, and scripted interaction or audit steps. Writes artifacts and study.json; returns paths and a compact digest. Use before making claims about a reference. Requires playwright-core and Edge/Chrome; if unavailable, returns ok:false with the reason.',
    parameters: {
      type: 'object',
      properties: {
        urls: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 5, description: 'Absolute http(s) URLs. Multiple URLs only for mode reference/audit without steps.' },
        url: { type: 'string', description: 'Single URL shorthand when urls is omitted.' },
        mode: { type: 'string', enum: ['reference', 'journey', 'audit'], description: 'reference: visual facts; journey: scripted interactions; audit: extra viewport and accessibility emphasis. Default reference.' },
        label: { type: 'string', description: 'Short human label used in the study id and artifact folder.' },
        note: { type: 'string', description: 'What the study is meant to answer; stored with the evidence.' },
        viewports: {
          type: 'array',
          maxItems: 6,
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              width: { type: 'number' },
              height: { type: 'number' },
            },
            required: ['width', 'height'],
            additionalProperties: false,
          },
          description: 'Viewport list; defaults to 1440×900 and 390×844 (audit adds 834×1112).',
        },
        steps: {
          type: 'array',
          maxItems: 30,
          description: 'Interaction steps, single URL only. Actions: click, fill, select, check, uncheck, focus, blur, press, hover, wait, scroll, screenshot, assertVisible, waitForSelector, assertText, assertUrl, goto.',
          items: {
            type: 'object',
            properties: {
              action: { type: 'string' },
              selector: { type: 'string' },
              text: { type: 'string' },
              value: { type: 'string', description: 'Option value for action select.' },
              state: { type: 'string', enum: ['attached', 'detached', 'visible', 'hidden'], description: 'State for waitForSelector.' },
              key: { type: 'string' },
              url: { type: 'string' },
              ms: { type: 'number' },
              y: { type: 'number' },
              label: { type: 'string' },
              mode: { type: 'string', enum: ['exact', 'contains'] },
              timeoutMs: { type: 'number' },
            },
            required: ['action'],
            additionalProperties: false,
          },
        },
        explore: {
          type: 'object',
          description: 'Explore safe interactive controls after the scripted steps: click buttons/summary/checkbox controls, capture each resulting state, close dialogs, and record skipped interactions. Default disabled. Never submits forms or follows destructive labels.',
          properties: {
            enabled: { type: 'boolean', description: 'Enable bounded exploration. Default true when the object is present.' },
            maxActions: { type: 'number', description: '1–8 interactions per URL. Default 4.' },
            includeLinks: { type: 'boolean', description: 'Also click links (may navigate). Default false.' },
          },
          additionalProperties: false,
        },
        notObserved: {
          type: 'array',
          items: { type: 'string' },
          maxItems: 20,
          description: 'States or zones explicitly not observed, stored in study.json and returned in unobservedStates.',
        },
        fullPage: { type: 'boolean', description: 'Capture the full page, with viewport fallback above the size budget. Default true.' },
        useAxe: { type: 'boolean', description: 'Run axe-core WCAG 2.x checks when installed. Default true.' },
        captureDom: { type: 'boolean', description: 'Save bounded outer HTML. Default true.' },
        captureAria: { type: 'boolean', description: 'Save the ARIA snapshot of the body. Default true.' },
        captureSteps: { type: 'boolean', description: 'Capture a screenshot and ARIA snapshot after every step. Default true.' },
        primeScroll: { type: 'boolean', description: 'Scroll through the page before capture to trigger lazy content and reveals. Default true.' },
        stopOnError: { type: 'boolean', description: 'Stop the scripted sequence after the first failed step. Default true.' },
        colorScheme: { type: 'string', enum: ['light', 'dark', 'no-preference'], description: 'Emulated color scheme. Default light.' },
        reducedMotion: { type: 'string', enum: ['reduce', 'no-preference'], description: 'Emulated motion preference. Default no-preference.' },
        locale: { type: 'string', description: 'Browser locale, e.g. fr-FR. Default en-US.' },
        timeoutMs: { type: 'number', description: 'Per-page timeout, 5–120 seconds. Default 30s.' },
        outputDir: { type: 'string', description: 'Absolute artifact directory. Relative paths resolve against the Host process cwd and are unreliable; pass an absolute path. Default knowledge/studies/<studyId>.' },
      },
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
      const rawUrls = Array.isArray(input.urls) && input.urls.length > 0 ? input.urls : input.url ? [input.url] : []
      if (rawUrls.length === 0) throw new Error('slop_study requires urls (1-5) or url')
      if (rawUrls.length > runtime.maxPages) throw new Error(`slop_study accepts at most ${runtime.maxPages} URLs`)
      const urls = rawUrls.map((url) => normalizeTarget(url, runtime))
      const mode = MODES.has(input.mode) ? input.mode : 'reference'
      const steps = readSteps(input.steps, runtime.maxSteps)
      if (steps.length > 0 && urls.length !== 1) throw new Error('scripted steps require exactly one URL')
      const viewports = readViewports(input.viewports, mode)
      const explore = readExplore(input.explore)
      const explicitUnobserved = Array.isArray(input.notObserved)
        ? input.notObserved.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim().slice(0, 300)).slice(0, 20)
        : []
      const timeoutMs = Number.isFinite(Number(input.timeoutMs))
        ? Math.max(5000, Math.min(120000, Math.round(Number(input.timeoutMs))))
        : runtime.defaultTimeoutMs
      const studyId = input.studyId
        ? safeFileName(String(input.studyId), newStudyId(input.label))
        : newStudyId(input.label || new URL(urls[0]).hostname)
      const artifactsDir = input.outputDir
        ? resolve(String(input.outputDir))
        : join(runtime.studiesDir, studyId)
      await ensureDir(artifactsDir)

      const limitations = new Set()
      if (mode === 'journey') limitations.add('les captures de parcours ne prouvent pas les états non atteints (erreurs serveur, permissions, données réelles)')
      limitations.add('le contenu derrière authentification, paywall ou personnalisation n’est pas accessible sans session fournie')
      limitations.add('axe-core ne couvre pas tous les critères WCAG; une vérification manuelle clavier/lecteur d’écran reste requise')
      limitations.add('les iframes cross-origin et les canvas ne sont pas analysés en profondeur')
      limitations.add('les animations sont neutralisées pour les captures; leur inventaire ne vaut pas jugement')
      limitations.add('un défilement complet est effectué avant capture pour amorcer les contenus différés; un état dépendant d’une interaction précise peut rester absent')
      if (!runtime.axePath()) limitations.add('axe-core absent: les contrôles WCAG automatisés ne sont pas exécutés')
      const unobservedStates = new Set([
        'authentification, paywall ou contenu privé',
        'erreurs serveur et pannes réseau non provoquées',
        'données réelles et personnalisation',
        'lecteur d’écran et parcours clavier manuel complet',
        'autres navigateurs, appareils et conditions réseau',
      ])
      if (steps.length === 0) unobservedStates.add('parcours scriptés par l’utilisateur')
      if (!explore.enabled) unobservedStates.add('états révélés par interaction')
      else unobservedStates.add('interactions destructives, soumissions de formulaire et liens non inclus')
      for (const item of explicitUnobserved) unobservedStates.add(item)
      limitations.add(`états non observés: ${[...unobservedStates].length} (voir unobservedStates)`)

      let browser
      const onAbort = () => { browser?.close().catch(() => {}) }
      if (exec?.signal) {
        if (exec.signal.aborted) return fail('ABORTED', 'study aborted before launch')
        exec.signal.addEventListener('abort', onAbort, { once: true })
      }
      try {
        const launched = await launchBrowser(runtime)
        browser = launched.browser
        limitations.add(`navigateur: ${launched.channel} ${launched.version}`)
        const pages = []
        for (let urlIndex = 0; urlIndex < urls.length; urlIndex += 1) {
          pages.push(await studyOneUrl(runtime, browser, urls[urlIndex], {
            artifactPrefix: urls.length > 1 ? `url-${urlIndex + 1}` : '',
            viewports,
            steps,
            explore,
            mode,
            fullPage: input.fullPage !== false,
            useAxe: input.useAxe !== false,
            captureDom: input.captureDom !== false,
            captureAria: input.captureAria !== false,
            captureSteps: input.captureSteps !== false,
            stopOnError: input.stopOnError !== false,
            primeScroll: input.primeScroll !== false,
            colorScheme: ['light', 'dark', 'no-preference'].includes(input.colorScheme) ? input.colorScheme : 'light',
            reducedMotion: input.reducedMotion === 'reduce' ? 'reduce' : 'no-preference',
            locale: typeof input.locale === 'string' && input.locale.trim() ? input.locale.trim().slice(0, 20) : 'en-US',
            timeoutMs,
            artifactsDir,
            limitations,
          }))
        }

        let screenshots = 0
        let axeViolations = 0
        let consoleErrors = 0
        let failedRequests = 0
        let stepFailures = 0
        let exploredStates = 0
        for (const page of pages) {
          for (const view of page.views) {
            if (view.screenshot) screenshots += 1
            if (view.axeSummary?.ok) axeViolations += view.axeSummary.violations
            consoleErrors += view.consoleErrors?.length || 0
            failedRequests += view.failedRequests?.length || 0
            exploredStates += view.exploration?.explored?.length || 0
            for (const step of view.steps || []) if (!step.ok && !step.skipped) stepFailures += 1
          }
        }

        const study = {
          schemaVersion: 1,
          studyId,
          createdAt: isoNow(),
          tool: 'slop_study',
          toolVersion: '0.1.0',
          mode,
          label: typeof input.label === 'string' ? input.label.slice(0, 120) : '',
          note: typeof input.note === 'string' ? input.note.slice(0, 1000) : '',
          artifactsDir,
          browser: { channel: launched.channel, version: launched.version, executablePath: launched.executablePath || '' },
          viewports,
          pages,
          summary: { pages: pages.length, screenshots, axeViolations, consoleErrors, failedRequests, stepFailures, exploredStates, unobservedStates: [...unobservedStates] },
          unobservedStates: [...unobservedStates],
          explore: { enabled: explore.enabled, maxActions: explore.maxActions, includeLinks: explore.includeLinks },
          limitations: [...limitations],
        }
        study.studyPath = join(artifactsDir, 'study.json')
        study.display = displayForStudy(study)
        await writeJsonAtomic(study.studyPath, study)
        return {
          ok: true,
          studyId,
          studyPath: study.studyPath,
          artifactsDir,
          mode,
          summary: study.summary,
          pages: pages.map((page) => ({
            url: page.url,
            finalUrl: page.finalUrl,
            title: page.title,
            views: page.views.map((view) => ({
              name: view.name,
              status: view.status,
              screenshot: view.screenshot,
              viewportScreenshot: view.viewportScreenshot,
              facts: view.facts,
              axe: view.axe,
              axeSummary: view.axeSummary,
              dom: view.dom,
              aria: view.aria,
              error: view.error,
              steps: view.steps,
              exploration: view.exploration,
              consoleErrors: view.consoleErrors,
              pageErrors: view.pageErrors,
              failedRequests: view.failedRequests,
              httpErrors: view.httpErrors,
              summary: view.summary,
            })),
          })),
          limitations: study.limitations,
          unobservedStates: study.unobservedStates,
          display: study.display,
        }
      } catch (error) {
        const code = error?.code || 'STUDY_FAILED'
        const hints = error?.details?.install
          ? [`Installer les dépendances optionnelles: ${error.details.install}`]
          : error?.details?.failures
            ? error.details.failures
            : []
        runtime.log('warn', `study failed: ${error instanceof Error ? error.message : String(error)}`)
        return {
          ok: false,
          code,
          message: error instanceof Error ? error.message : String(error),
          hints,
          limitations: [...limitations],
          display: `Étude impossible (${code}): ${error instanceof Error ? error.message : String(error)}${hints.length ? `\n${hints.join('\n')}` : ''}`,
        }
      } finally {
        if (exec?.signal) exec.signal.removeEventListener('abort', onAbort)
        if (browser) await browser.close().catch(() => {})
      }
    },
  }
}
