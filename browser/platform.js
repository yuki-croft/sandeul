/**
 * 브라우저 플랫폼 (GitHub Pages 정적 사이트, 서비스 워커 안에서 실행).
 * server/platform/node.js와 같은 이름 · 같은 기능을 준다. package.json "imports"의 #platform이 browser 조건에서 이 파일을 고른다.
 */
import { sha256, hmacSha256 as hmac, scrypt } from './crypto-lite.js'
import { toHex } from '../server/lib/bytes.js'
import { createSqlJsDriver } from './sqljs-driver.js'
import schema from '../db/schema.sql?raw'
import seedCatalog from '../db/seeds/catalog.sql?raw'
import seedMeals from '../db/seeds/meals.sql?raw'
import seedCommunity from '../db/seeds/community.sql?raw'
import migrationV2 from '../db/migrations/v2-auth-jobs-recovery.sql?raw'
import ko from '../server/profanity/ko.txt?raw'
import en from '../server/profanity/en.txt?raw'
import allow from '../server/profanity/allow.txt?raw'
import review from '../server/profanity/review.txt?raw'

export const name = 'browser'
/** 서비스 워커가 시작할 때 채운다 */
export const env = {}
/** 브라우저에는 SMTP가 없다: 메일은 로컬 메일함으로 */
export const sendSmtp = null

/* ── 암호화 ── */
export const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n))
export const randomUUID = () => crypto.randomUUID()
export const sha256Hex = (text) => toHex(sha256(text))
export const hmacSha256 = (key, data) => hmac(key, data)
export const scryptHex = (password, salt, length) => toHex(scrypt(password, salt, { length }))

/* ── 요청 컨텍스트: 동기 구간에서만 유지(로그용) ── */
export function createContextStore() {
  let current
  return {
    run(store, fn) {
      const prev = current
      current = store
      try {
        return fn()
      } finally {
        current = prev
      }
    },
    get: () => current,
  }
}

/* ── 리소스: 빌드할 때 문자열로 묶는다 ── */
const RESOURCES = {
  'db/schema.sql': schema,
  'db/seeds/catalog.sql': seedCatalog,
  'db/seeds/meals.sql': seedMeals,
  'db/seeds/community.sql': seedCommunity,
  'server/profanity/ko.txt': ko,
  'server/profanity/en.txt': en,
  'server/profanity/allow.txt': allow,
  'server/profanity/review.txt': review,
}
export function readResource(rel) {
  const text = RESOURCES[rel]
  if (text == null) throw new Error(`정적 빌드에 없는 리소스: ${rel}`)
  return text
}
/** db/migrations에 새 버전을 더하면 여기에도 import 한 줄과 항목 하나를 더한다 */
export const listMigrations = () => [{ name: 'v2-auth-jobs-recovery.sql', sql: migrationV2 }]

/* ── SQLite(sql.js) ── */
let SQL = null
let savedBytes = null
let driver = null
/** 서비스 워커가 sql.js를 불러온 뒤 저장해 둔 DB 바이트(없으면 새로 만든다)와 함께 넘긴다 */
export function installSqlJs(sqljs, bytes) {
  SQL = sqljs
  savedBytes = bytes ?? null
}
export const defaultDbFile = () => 'browser'
export const dbExists = () => !!savedBytes
export function openSqlite() {
  if (!SQL) throw new Error('sql.js가 준비되지 않았어요')
  driver = createSqlJsDriver(SQL, savedBytes)
  return driver
}
export const discardDb = () => {
  savedBytes = null
}
export const exportDb = () => driver.export()
export const dbChanges = () => (driver ? driver.totalChanges() : 0)

/* ── 작은 키-값 저장소(JWT 서명 키): IndexedDB에 함께 저장된다 ── */
const kv = new Map()
export const storage = {
  get: (key) => kv.get(key) ?? null,
  set: (key, value) => void kv.set(key, value),
  load: (obj) => Object.entries(obj ?? {}).forEach(([k, v]) => kv.set(k, v)),
  dump: () => Object.fromEntries(kv),
}
