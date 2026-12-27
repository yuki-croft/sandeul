/**
 * sql.js(WebAssembly SQLite)를 node:sqlite(DatabaseSync)와 같은 모양으로 감싼다:
 *   exec(sql) · prepare(sql).all/get/run(...params) · close()
 * sql.js의 export()는 열린 문장을 모두 해제하고 DB를 다시 연다 → 세대(generation)를 올려 문장을 다시 준비하고, PRAGMA를 다시 건다.
 */
export function createSqlJsDriver(SQL, bytes) {
  const db = bytes ? new SQL.Database(bytes) : new SQL.Database()
  let generation = 0
  const lastId = () => db.exec('SELECT last_insert_rowid()')[0].values[0][0]

  function prepare(sql) {
    let stmt = null
    let gen = -1
    const ready = (params) => {
      if (gen !== generation) {
        stmt = db.prepare(sql)
        gen = generation
      }
      stmt.reset()
      if (params.length) stmt.bind(params)
      return stmt
    }
    return {
      all(...params) {
        const s = ready(params)
        const rows = []
        try {
          while (s.step()) rows.push(s.getAsObject())
        } finally {
          s.reset()
        }
        return rows
      },
      get(...params) {
        const s = ready(params)
        try {
          return s.step() ? s.getAsObject() : undefined
        } finally {
          s.reset()
        }
      },
      run(...params) {
        const s = ready(params)
        try {
          s.step()
        } finally {
          s.reset()
        }
        return { changes: db.getRowsModified(), lastInsertRowid: lastId() }
      },
    }
  }

  return {
    exec: (sql) => void db.exec(sql),
    prepare,
    close: () => db.close(),
    /** 지금까지의 변경 수(저장이 필요한지 판단) */
    totalChanges: () => db.exec('SELECT total_changes()')[0].values[0][0],
    /** 저장용 바이트. 내보낸 뒤 문장을 다시 준비하고 외래 키 검사를 다시 켠다. */
    export() {
      const out = db.export()
      generation++
      db.exec('PRAGMA foreign_keys = ON;')
      return out
    },
  }
}
