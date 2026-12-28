import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {openDatabase} from '../server/db.js'

const files = new Set(execFileSync('git', ['ls-files', '-z'], {
  encoding: 'utf8',
}).split('\0').filter(Boolean))
const read = path => readFileSync(path, 'utf8')

test('문서 링크와 패키지 이름이 저장소 경로와 일치한다', () => {
  const name = JSON.parse(read('package.json')).name
  const lock = JSON.parse(read('package-lock.json'))
  assert.equal(name, 'sandeul')
  assert.equal(lock.name, name)
  assert.equal(lock.packages[''].name, name)
  const readme = read('README.md')
  assert.ok(readme.includes('](https://yuki-croft.github.io/' + name + '/)'))
  for (const [, target] of readme.matchAll(/\]\(([^)]+)\)/g)) {
    if (!/^https?:/.test(target)) assert.ok(files.has(target), target)
  }
})

test('소스 파일명은 언어별 표기법을 따르고 대소문자로 충돌하지 않는다', () => {
  const valid = file => file.endsWith('.js') ?
    /^[a-z0-9-]+\.js$/.test(file) : /^[a-z0-9_]+(?:\.d)?\.tsx?$/.test(file)
  assert.equal(valid('Sample.tsx'), false)
  assert.equal(valid('two-words.tsx'), false)
  assert.equal(valid('two_words.tsx'), true)
  assert.equal(valid('two-words.js'), true)
  const unique = new Set()
  for (const path of files) {
    const lower = path.toLowerCase()
    assert.ok(!unique.has(lower), path)
    unique.add(lower)
    if (path.includes('/') && /\.(?:js|tsx?)$/.test(path)) {
      assert.ok(valid(path.split('/').at(-1)), path)
    }
  }
})

test('초기화 시 인증 마이그레이션이 한 번 적용된다', () => {
  const db = openDatabase(':memory:')
  try {
    const records = db.prepare('SELECT script FROM schema_history WHERE version = ?').all(2)
    assert.equal(records.length, 1)
    assert.equal(records[0].script, 'v2-auth-jobs-recovery.sql')
    assert.ok(files.has('db/migrations/' + records[0].script))
  } finally {
    db.close()
  }
})
