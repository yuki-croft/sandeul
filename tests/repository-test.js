import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { openDatabase } from '../server/db.js'

test('배포 대상에서 개인 설정과 로컬 실행 데이터 제외', () => {
  const privateFiles = [
    'data/session', 'backup.db-wal', 'snapshot.sqlite3', 'local.secret', '.env.local',
    'private.pem', 'client.key', 'dist-pages/index.html', '.npmrc', 'backup.db-shm',
  ]
  const files = [...privateFiles, 'db/schema.sql', 'src/main.tsx']
  const ignored = execFileSync('git', ['check-ignore', '--no-index', '--stdin'], {
    input: files.join('\n') + '\n', encoding: 'utf8',
  })
  assert.deepEqual(ignored.trim().split(/\r?\n/), privateFiles)
})

test('초기화 SQL은 가상 계정과 페어링 자료만으로 시작 가능', () => {
  const db = openDatabase(':memory:')
  try {
    const count = sql => db.prepare(sql).get().n
    assert.equal(count('SELECT COUNT(*) AS n FROM users'), 13)
    assert.equal(count("SELECT COUNT(*) AS n FROM users WHERE email NOT LIKE '%@sandeul.test'"), 0)
    assert.equal(count('SELECT COUNT(*) AS n FROM meals'), 48)
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0)
  } finally {
    db.close()
  }
})

test('로그인과 가입 폼 위에 개인정보 입력 주의 표시', () => {
  const source = readFileSync(new URL('../src/pages/auth.tsx', import.meta.url), 'utf8')
  const notice = source.indexOf('실제 이메일이나 비밀번호를 입력하지 마세요')
  assert.ok(notice >= 0 && notice < source.indexOf('<form'))
})
