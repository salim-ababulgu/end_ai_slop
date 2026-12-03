#!/usr/bin/env node
/**
 * Install the optional local dependencies used by the tools.
 * They live in plugin/node_modules so the linked DSH bundle resolves them
 * regardless of the profile's package manager layout.
 */
import { spawn } from 'node:child_process'
import { readFile, mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = resolve(fileURLToPath(new URL('.', import.meta.url)))
const pluginRoot = resolve(scriptDir, '..')
const repoRoot = resolve(pluginRoot, '..')
const cacheDir = join(repoRoot, '.cache', 'npm')
await mkdir(cacheDir, { recursive: true })

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const args = ['install', '--omit=dev', '--no-audit', '--no-fund', '--loglevel=error']
if (process.argv.includes('--force')) args.push('--force')
const env = {
  ...process.env,
  npm_config_cache: cacheDir,
  npm_config_audit: 'false',
  npm_config_fund: 'false',
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1',
}
console.log(`Installing optional dependencies in ${pluginRoot}`)
const code = await new Promise((resolvePromise) => {
  const child = spawn(npm, args, {
    cwd: pluginRoot,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  child.on('error', (error) => {
    console.error(error.message)
    resolvePromise(1)
  })
  child.on('exit', (exitCode) => resolvePromise(exitCode ?? 1))
})
if (code !== 0) {
  console.error(`npm install failed with exit code ${code}`)
  process.exit(code)
}
for (const dependency of ['playwright-core', 'axe-core', 'pngjs', 'pixelmatch']) {
  try {
    const manifest = JSON.parse(await readFile(join(pluginRoot, 'node_modules', dependency, 'package.json'), 'utf8'))
    console.log(`${dependency} ${manifest.version} ${manifest.license ? `(${manifest.license})` : ''}`)
  } catch {
    console.warn(`${dependency} is not installed`)
  }
}
