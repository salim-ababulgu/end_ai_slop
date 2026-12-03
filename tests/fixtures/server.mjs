import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const fixtureRoot = here
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
}

/** Start a bound local server for deterministic browser tests. */
export async function startFixtureServer() {
  const server = createServer(async (request, response) => {
    try {
      const requested = normalize(decodeURIComponent((request.url || '/').split('?')[0])).replace(/^([/\\])+/, '')
      const path = join(fixtureRoot, requested || 'reference.html')
      if (!path.startsWith(fixtureRoot)) {
        response.writeHead(403).end('forbidden')
        return
      }
      const body = await readFile(path)
      response.writeHead(200, { 'content-type': contentTypes[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' })
      response.end(body)
    } catch {
      response.writeHead(404).end('not found')
    }
  })
  await new Promise((resolvePromise) => server.listen(0, '127.0.0.1', resolvePromise))
  const address = server.address()
  const origin = `http://127.0.0.1:${address.port}`
  return {
    origin,
    url: `${origin}/reference.html`,
    async close() {
      await new Promise((resolvePromise) => server.close(resolvePromise))
    },
  }
}
