import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRuntime } from '../host/runtime.js'
import { launchBrowser } from '../host/browser.js'
import { startFixtureServer } from '../../tests/fixtures/server.mjs'

function fakeLogger() {
  return { info() {}, warn() {}, error() {}, debug() {} }
}

test('panel renders in a real browser harness in light and dark themes', { timeout: 120000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'eas-panel-'))
  const server = await startFixtureServer()
  let browser
  try {
    const runtime = createRuntime({ logger: fakeLogger() }, { knowledgeDir: dir })
    if (!runtime.resolveModule('playwright-core').ok || runtime.browserCandidates().length === 0) {
      test.skip('playwright-core or a Chromium browser is unavailable')
      return
    }
    const launched = await launchBrowser(runtime)
    browser = launched.browser
    const artifacts = []
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 1, colorScheme: theme })
      try {
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', (error) => errors.push(String(error.message || error)))
        page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
        await page.goto(`${server.origin}/panel-harness.html?theme=${theme}`, { waitUntil: 'load', timeout: 15000 })
        await page.waitForSelector('.eas-root', { timeout: 15000 })
        assert.equal(await page.locator('#error').isVisible(), false, await page.locator('#error').innerText())
        assert.match(await page.locator('.eas-h1').innerText(), /La fin du/)
        assert.equal(await page.locator('.eas-module').count(), 14)
        const registrations = await page.evaluate(() => window.__PANEL_REGISTRATIONS__)
        assert.ok(registrations.some((entry) => entry.name === 'main' && entry.key === 'end-ai-slop'))
        assert.ok(registrations.some((entry) => entry.name === 'sidebar.panellist' && entry.id === 'end-ai-slop'))
        await page.locator('.eas-module').first().click()
        await page.waitForSelector('.eas-module-detail')
        assert.match(await page.locator('.eas-module-detail').innerText(), /Charger quand/i)
        await page.locator('.eas-action').first().click()
        await page.waitForTimeout(150)
        await page.locator('.eas-root').evaluate((element) => element.scrollTo(0, 0))
        await page.waitForTimeout(120)
        const screenshotPath = join(dir, `panel-${theme}.png`)
        await page.screenshot({ path: screenshotPath, fullPage: false, animations: 'disabled', caret: 'hide' })
        artifacts.push({ theme, screenshotPath, errors })
        assert.deepEqual(errors, [])
      } finally {
        await context.close().catch(() => {})
      }
    }
    const outDir = join(process.cwd(), 'docs', 'assets')
    await mkdir(outDir, { recursive: true })
    for (const artifact of artifacts) {
      const content = await readFile(artifact.screenshotPath)
      await writeFile(join(outDir, `panel-harness-${artifact.theme}.png`), content)
    }
  } finally {
    if (browser) await browser.close().catch(() => {})
    await server.close()
    await rm(dir, { recursive: true, force: true })
  }
})
