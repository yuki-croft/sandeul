import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

const output = resolve(process.env.PAGES_OUT ?? 'dist-pages')
const worker = readFileSync(resolve(output, 'sw.js'), 'utf8')

test('서비스 워커가 요청하는 SQLite 파일을 브라우저가 컴파일할 수 있다', () => {
  const names = new Set(worker.match(/sql-wasm[\w-]*\.wasm/g))
  assert.ok(names.size > 0, '서비스 워커에 SQLite 파일명이 없습니다')
  for (const name of names) {
    const bytes = readFileSync(resolve(output, name))
    assert.ok(WebAssembly.validate(bytes), '올바른 WebAssembly 파일이 아닙니다')
  }
})
