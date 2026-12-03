/** `slop_doctor`: honest, evidence-backed integrity check for this system. */
import { readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ensureDir, isoNow, listFiles, pathExists } from '../fsx.js'

const EXPECTED_TOOLS = ['slop_study', 'slop_knowledge', 'slop_visual_diff', 'slop_gate', 'slop_doctor']
const EXPECTED_FILES = [
  'index.js',
  'client.js',
  'icon.svg',
  'skills',
  'locale/en.json',
  'locale/fr.json',
  'docs/DETAIL.md',
]

function check(id, status, detail, evidence) {
  return { id, status, detail, ...(evidence ? { evidence } : {}) }
}

function humanize(title) {
  return title.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

async function packageVersion(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8')).version || 'unknown'
  } catch {
    return 'unknown'
  }
}

export function createDoctorTool(runtime, skillProvider) {
  return {
    name: 'slop_doctor',
    description: 'Check whether the end-ai-slop system is actually usable: every module skill parsed and present in the live skill registry, the five tools registered, optional browser/image dependencies and a Chromium executable available, knowledge store writable, and client bundle metadata present. Actions: check (default), refresh (invalidate the skill catalog), launch (also launch and close a real browser). Reports pass/warn/fail per check; never upgrades availability claims.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['check', 'refresh', 'launch'] },
        cwd: { type: 'string', description: 'Optional workspace used for the skill snapshot.' },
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
      const action = input.action || 'check'
      const checks = []

      if (action === 'refresh') {
        skillProvider.refresh()
        runtime.skillsControl?.invalidate?.()
        checks.push(check('skills.refresh', 'pass', 'catalog cache invalidated; next snapshot rescans skills/'))
      }

      // 1. Files and skill parsing.
      const missingFiles = []
      for (const relative of EXPECTED_FILES) {
        if (!(await pathExists(join(runtime.packageRoot, relative)))) missingFiles.push(relative)
      }
      checks.push(missingFiles.length
        ? check('bundle.files', 'fail', `missing required files: ${missingFiles.join(', ')}`)
        : check('bundle.files', 'pass', 'required bundle files present'))

      const inspected = await skillProvider.inspect()
      const parsed = inspected.candidates || []
      checks.push(check(
        'skills.parse',
        inspected.complete && parsed.length > 0 ? 'pass' : 'fail',
        `${parsed.length} skills parsed${inspected.complete ? '' : ' (discovery incomplete)'}`,
        parsed.map((skill) => skill.name),
      ))
      const skillDirs = (await readdir(runtime.skillsDir, { withFileTypes: true }).catch(() => []))
        .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()
      const unparsed = skillDirs.filter((name) => !parsed.some((skill) => skill.name === name))
      checks.push(unparsed.length
        ? check('skills.files', 'warn', `directories without a valid SKILL.md: ${unparsed.join(', ')}`)
        : check('skills.files', 'pass', `${skillDirs.length} module directories have a valid SKILL.md`))

      // 2. Live registry: discovery is not proof of loadability.
      try {
        const snapshot = await runtime.ctx.skills.snapshot({ ...(input.cwd ? { cwd: input.cwd } : {}) })
        const names = new Set(snapshot.skills.map((skill) => skill.name))
        const missing = parsed.map((skill) => skill.name).filter((name) => !names.has(name))
        checks.push(check(
          'skills.registry',
          snapshot.complete && missing.length === 0 ? 'pass' : 'fail',
          missing.length
            ? `missing from live registry: ${missing.join(', ')}`
            : `${parsed.length} skills visible in the live registry${snapshot.complete ? '' : ' (snapshot incomplete; retry)'}`,
          { visible: [...names].length, complete: snapshot.complete },
        ))
      } catch (error) {
        checks.push(check('skills.registry', 'fail', `cannot query ctx.skills.snapshot: ${error instanceof Error ? error.message : String(error)}`))
      }

      // 3. Tools registered in this context.
      try {
        const visible = runtime.ctx.tools.definitions().map((definition) => definition.name)
        const missing = EXPECTED_TOOLS.filter((name) => !visible.includes(name))
        checks.push(missing.length
          ? check('tools.registry', 'fail', `tools not visible: ${missing.join(', ')}`, visible)
          : check('tools.registry', 'pass', `${EXPECTED_TOOLS.length} tools visible`, EXPECTED_TOOLS))
      } catch (error) {
        checks.push(check('tools.registry', 'warn', `cannot enumerate tools: ${error instanceof Error ? error.message : String(error)}`))
      }

      // 4. Optional dependencies.
      const dependencyChecks = [
        ['playwright-core', 'playwright-core'],
        ['axe-core', 'axe-core'],
        ['pngjs', 'pngjs'],
        ['pixelmatch', 'pixelmatch'],
      ]
      for (const [label, specifier] of dependencyChecks) {
        const resolved = runtime.resolveModule(specifier)
        checks.push(check(
          `dependency.${label}`,
          resolved.ok ? 'pass' : 'warn',
          resolved.ok ? `resolved at ${resolved.path}` : `not resolved: ${resolved.error}`,
        ))
      }
      const playwrightVersion = await packageVersion(join(runtime.packageRoot, 'node_modules', 'playwright-core', 'package.json'))
      if (playwrightVersion !== 'unknown') {
        checks.push(check('dependency.playwright-core.version', 'pass', `playwright-core ${playwrightVersion}`))
      }

      // 5. Browser executables, with an optional real launch.
      const candidates = runtime.browserCandidates()
      checks.push(candidates.length
        ? check('browser.executable', 'pass', `${candidates.length} Chromium executable(s) found; preferred ${runtime.browserChannel}`, candidates.map((candidate) => candidate.path))
        : check('browser.executable', 'warn', 'no Edge/Chrome executable found; slop_study cannot capture'))
      if (action === 'launch') {
        try {
          const { launchBrowser } = await import('../browser.js')
          const launched = await launchBrowser(runtime)
          checks.push(check('browser.launch', 'pass', `${launched.channel} ${launched.version} launched headlessly`))
          await launched.browser.close()
        } catch (error) {
          checks.push(check('browser.launch', 'fail', `launch failed: ${error instanceof Error ? error.message : String(error)}`))
        }
      }

      // 6. Knowledge store writability and contents.
      try {
        await ensureDir(runtime.knowledgeDir)
        await ensureDir(runtime.recordsDir)
        const probe = join(runtime.knowledgeDir, `.write-probe-${process.pid}-${Date.now()}`)
        await writeFile(probe, 'ok', 'utf8')
        await rm(probe, { force: true })
        const records = await listFiles(runtime.recordsDir, (name) => name.endsWith('.json'))
        checks.push(check('knowledge.write', 'pass', `${records.length} knowledge records; store writable at ${runtime.knowledgeDir}`, records.slice(0, 8)))
      } catch (error) {
        checks.push(check('knowledge.write', 'fail', `knowledge store not writable: ${error instanceof Error ? error.message : String(error)}`))
      }

      // 7. Catalog/client source consistency (static check only).
      try {
        const catalog = JSON.parse(await readFile(join(runtime.packageRoot, 'catalog.json'), 'utf8'))
        const catalogNames = (catalog.modules || []).map((module) => module.name).sort()
        const parsedNames = parsed.map((skill) => skill.name).sort()
        const missingCatalog = parsedNames.filter((name) => !catalogNames.includes(name))
        const staleCatalog = catalogNames.filter((name) => !parsedNames.includes(name))
        checks.push(missingCatalog.length || staleCatalog.length
          ? check('catalog.modules', 'warn', `catalog drift: missing [${missingCatalog.join(', ')}], stale [${staleCatalog.join(', ')}]`)
          : check('catalog.modules', 'pass', `catalog matches ${parsedNames.length} skills`))
      } catch (error) {
        checks.push(check('catalog.modules', 'warn', `cannot read catalog.json: ${error instanceof Error ? error.message : String(error)}`))
      }
      try {
        const client = await readFile(join(runtime.packageRoot, 'client.js'), 'utf8')
        const hasPanel = client.includes("'sidebar.panellist'") && client.includes("'main'") && client.includes('end-ai-slop')
        checks.push(hasPanel
          ? check('client.registration', 'pass', 'client source registers the sidebar panel and matching main panel')
          : check('client.registration', 'fail', 'client source lacks the sidebar/main registration'))
      } catch (error) {
        checks.push(check('client.registration', 'fail', `cannot read client.js: ${error instanceof Error ? error.message : String(error)}`))
      }

      const failed = checks.filter((item) => item.status === 'fail')
      const warnings = checks.filter((item) => item.status === 'warn')
      const status = failed.length > 0 ? 'broken' : warnings.length > 0 ? 'degraded' : 'ok'
      const lines = [
        `End AI Slop doctor — ${status.toUpperCase()} (${checks.length} checks)`,
        `Package ${runtime.packageRoot}`,
        `Knowledge ${runtime.knowledgeDir}`,
        `Skills ${runtime.skillsDir}`,
        '',
        ...checks.map((item) => `${item.status === 'pass' ? 'PASS' : item.status === 'warn' ? 'WARN' : 'FAIL'} ${item.id}: ${item.detail}`),
      ]
      if (action === 'launch' && failed.length === 0) lines.push('', 'Le lancement réel du navigateur a été vérifié.')
      if (failed.length > 0) lines.push('', 'Une capacité en échec ne doit pas être présentée comme disponible.')
      return {
        ok: failed.length === 0,
        status,
        checkedAt: isoNow(),
        checks,
        summary: { pass: checks.filter((item) => item.status === 'pass').length, warn: warnings.length, fail: failed.length },
        display: lines.join('\n'),
      }
    },
  }
}
