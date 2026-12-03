/** Small filesystem helpers shared by the tools. */
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export function isoNow() {
  return new Date().toISOString()
}

export function stamp() {
  return isoNow().replace(/[-:]/g, '').replace(/\..+$/, '').replace('T', '-')
}

export function slugify(value, fallback = 'study') {
  const slug = String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return slug || fallback
}

export function newStudyId(label) {
  return `ref-${stamp()}-${slugify(label, 'page')}`
}

export function safeFileName(value, fallback = 'file') {
  return slugify(value, fallback).slice(0, 64) || fallback
}

export async function ensureDir(path) {
  await mkdir(path, { recursive: true })
  return path
}

export async function pathExists(path) {
  try {
    await stat(path)
    return true
  } catch {
    return false
  }
}

export async function writeTextAtomic(path, text) {
  const temporary = `${path}.tmp-${process.pid}-${Date.now()}`
  await writeFile(temporary, text, 'utf8')
  await rm(path, { force: true })
  await rename(temporary, path)
  return path
}

export async function writeJsonAtomic(path, value) {
  return await writeTextAtomic(path, `${JSON.stringify(value, null, 2)}\n`)
}

export async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'))
}

export async function listFiles(dir, predicate = () => true) {
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    return entries.filter((entry) => entry.isFile() && predicate(entry.name)).map((entry) => join(dir, entry.name))
  } catch {
    return []
  }
}

export async function sha256File(path) {
  const data = await readFile(path)
  return createHash('sha256').update(data).digest('hex')
}

export function formatBytes(bytes) {
  const value = Number(bytes) || 0
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KiB`
  return `${(value / (1024 * 1024)).toFixed(1)} MiB`
}

export function relativeDisplay(base, path) {
  const normalizedBase = String(base).replace(/\\/g, '/').replace(/\/$/, '')
  const normalizedPath = String(path).replace(/\\/g, '/')
  return normalizedPath.startsWith(`${normalizedBase}/`) ? normalizedPath.slice(normalizedBase.length + 1) : normalizedPath
}
