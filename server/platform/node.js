/**
 * Node 플랫폼 (npm run dev · npm start · npm test).
 * 브라우저 정적 사이트는 browser/platform.js가 같은 이름으로 같은 기능을 준다(package.json "imports"의 #platform).
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { AsyncLocalStorage } from 'node:async_hooks'
import { DatabaseSync } from 'node:sqlite'

export { sendSmtp } from './smtp.js'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const DATA_DIR = path.join(ROOT, 'data')
export const env = process.env
export const name = 'node'

/* ── 암호화 ── */
export const randomBytes = (n) => new Uint8Array(crypto.randomBytes(n))
export const randomUUID = () => crypto.randomUUID()
export const sha256Hex = (text) => crypto.createHash('sha256').update(text).digest('hex')
export const hmacSha256 = (key, data) => new Uint8Array(crypto.createHmac('sha256', key).update(data).digest())
/** Node scryptSync 기본값(N=16384, r=8, p=1) */
export const scryptHex = (password, salt, length) => crypto.scryptSync(password, salt, length).toString('hex')

/* ── 요청 컨텍스트 ── */
export function createContextStore() {
  const als = new AsyncLocalStorage()
  return { run: (store, fn) => als.run(store, fn), get: () => als.getStore() }
}

/* ── 리소스(SQL · 사전 파일): 프로젝트 루트 기준 경로 ── */
export const readResource = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
export function listMigrations() {
  const dir = path.join(ROOT, 'db', 'migrations')
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((n) => n.endsWith('.sql')).map((name) => ({ name, sql: fs.readFileSync(path.join(dir, name), 'utf8') }))
}

/* ── SQLite ── */
export const defaultDbFile = () => env.SANDEUL_DB ?? path.join(DATA_DIR, 'sandeul.db')
export const dbExists = (file) => file !== ':memory:' && fs.existsSync(file)
export function openSqlite(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true })
  return new DatabaseSync(file)
}
export function discardDb(file) {
  if (file !== ':memory:') fs.rmSync(file, { force: true })
}

/* ── 작은 키-값 저장소(JWT 서명 키 등): data/ 아래 파일 ── */
export const storage = {
  get(key) {
    const file = path.join(DATA_DIR, key)
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : null
  },
  set(key, value) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(path.join(DATA_DIR, key), value, { mode: 0o600 })
  },
}
