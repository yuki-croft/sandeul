import { readResource, listMigrations, openSqlite, dbExists, discardDb, defaultDbFile, sha256Hex } from '#platform'
import { log } from './lib/log.js'

/** V1 기준선: 처음 만들 때만 실행하는 스키마 · 시드 */
export const SQL_FILES = ['schema.sql', 'seeds/catalog.sql', 'seeds/meals.sql', 'seeds/community.sql']

/** db/migrations/v{n}-{설명}.sql을 버전 순서로 */
function migrations() {
  return listMigrations()
    .map(({ name, sql }) => ({ name, sql, m: name.match(/^[vV](\d+)(?:-|__)(.+)\.sql$/) }))
    .filter((x) => x.m)
    .map(({ name, sql, m }) => ({ version: Number(m[1]), description: m[2].replace(/[-_]/g, ' '), name, sql, checksum: sha256Hex(sql).slice(0, 16) }))
    .sort((a, b) => a.version - b.version)
}

/**
 * Flyway처럼 동작한다: schema_history에 적용한 버전을 남기고, 새 버전 파일만 차례로 적용한다.
 * 이미 적용한 파일이 바뀌면(체크섬 불일치) 경고한다 — 적용된 파일은 고치지 말고 새 버전을 더한다.
 */
function migrate(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_history (
    version INTEGER PRIMARY KEY, description TEXT NOT NULL, script TEXT NOT NULL, checksum TEXT NOT NULL,
    installed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')))`)
  const applied = new Map(db.prepare('SELECT version, checksum FROM schema_history').all().map((r) => [r.version, r.checksum]))
  if (!applied.has(1)) db.prepare("INSERT INTO schema_history (version, description, script, checksum) VALUES (1, 'baseline', 'schema.sql + seed', '-')").run()
  for (const m of migrations()) {
    if (m.version <= 1) continue
    if (applied.has(m.version)) {
      if (applied.get(m.version) !== m.checksum) log('warn', 'db.migration_checksum_mismatch', { version: m.version, script: m.name })
      continue
    }
    db.exec('BEGIN')
    try {
      db.exec(m.sql)
      db.prepare('INSERT INTO schema_history (version, description, script, checksum) VALUES (?, ?, ?, ?)').run(m.version, m.description, m.name, m.checksum)
      db.exec('COMMIT')
      log('info', 'db.migration_applied', { version: m.version, script: m.name })
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`마이그레이션 ${m.name} 실패: ${error.message}`)
    }
  }
}

export function openDatabase(file = defaultDbFile()) {
  const memory = file === ':memory:'
  const fresh = !dbExists(file)
  const db = openSqlite(file)
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;')
  if (fresh) {
    db.exec('BEGIN')
    try {
      for (const name of SQL_FILES) db.exec(readResource(`db/${name}`))
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      db.close()
      discardDb(file)
      throw error
    }
    log('info', 'db.baseline_applied', { target: memory ? 'memory' : String(file).split(/[\\/]/).pop() })
  }
  // 마이그레이션 중에는 외래 키 검사를 잠시 끈다(테이블 재구성 대비)
  db.exec('PRAGMA foreign_keys = OFF')
  try {
    migrate(db)
  } finally {
    db.exec('PRAGMA foreign_keys = ON')
  }
  return db
}

/** prepare 캐시와 짧은 헬퍼 */
export function wrap(db) {
  const cache = new Map()
  const stmt = (sql) => {
    let s = cache.get(sql)
    if (!s) cache.set(sql, (s = db.prepare(sql)))
    return s
  }
  const clean = (params) => params.map((v) => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v))
  let depth = 0
  return {
    raw: db,
    all: (sql, ...p) => stmt(sql).all(...clean(p)),
    get: (sql, ...p) => stmt(sql).get(...clean(p)),
    run: (sql, ...p) => stmt(sql).run(...clean(p)),
    /** 트랜잭션. 안쪽에서 다시 부르면 바깥 트랜잭션에 합친다. */
    tx(fn) {
      if (depth > 0) return fn()
      db.exec('BEGIN IMMEDIATE')
      depth++
      try {
        const r = fn()
        db.exec('COMMIT')
        return r
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      } finally {
        depth--
      }
    },
  }
}
