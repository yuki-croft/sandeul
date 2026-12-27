import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApi, apiMiddleware } from './api.js'
import { log } from './lib/log.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const PORT = Number(process.env.PORT ?? 3200)
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2',
}

const api = apiMiddleware(createApi())
http
  .createServer((req, res) => {
    api(req, res, () => {
      const url = new URL(req.url, 'http://localhost')
      let file = path.join(DIST, decodeURIComponent(url.pathname))
      if (!file.startsWith(DIST)) {
        res.writeHead(403)
        return res.end()
      }
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html') // SPA
      if (!fs.existsSync(file)) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
        return res.end('dist/가 없어요. 먼저 npm run build를 실행하세요.')
      }
      const ext = path.extname(file)
      res.writeHead(200, {
        'Content-Type': TYPES[ext] ?? 'application/octet-stream',
        'Cache-Control': file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
      })
      fs.createReadStream(file).pipe(res)
    })
  })
  .listen(PORT, () => log('info', 'server.started', { url: `http://localhost:${PORT}` }))
