// GitHub Pages 정적 사이트의 부품 시험: 순수 JS 암호화 · 서비스 워커용 요청 처리기(browser/static-server.js)
import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { sha256, hmacSha256, pbkdf2Sha256, scrypt } from '../browser/crypto-lite.js'
import { createStaticServer } from '../browser/static-server.js'
import { createApi } from '../server/api.js'
import { setLogLevel } from '../server/lib/log.js'
import { readResource } from '../server/platform/node.js'

setLogLevel('warn')
const hex = (b) => Buffer.from(b).toString('hex')

test('브라우저 암호화가 Node crypto와 같다(SHA-256 · HMAC · PBKDF2 · scrypt, 시드 계정 해시)', () => {
  for (const m of ['', 'abc', 'a'.repeat(55), 'a'.repeat(64), '한글 🍸', 'x'.repeat(999)]) {
    assert.equal(hex(sha256(m)), crypto.createHash('sha256').update(m).digest('hex'))
    assert.equal(hex(hmacSha256('k'.repeat(70), m)), crypto.createHmac('sha256', 'k'.repeat(70)).update(m).digest('hex'))
  }
  assert.equal(hex(pbkdf2Sha256('pw', 'salt', 2, 70)), crypto.pbkdf2Sync('pw', 'salt', 2, 70, 'sha256').toString('hex'))
  assert.equal(hex(scrypt('sandeul1234', 'abc123')), crypto.scryptSync('sandeul1234', 'abc123', 32).toString('hex'))
  const [, salt, hash] = readResource('db/seeds/community.sql').match(/scrypt\$([\w-]+)\$([0-9a-f]+)'/)
  assert.equal(hex(scrypt('sandeul1234', salt)), hash, '시드 계정으로 로그인할 수 있다')
})

test('서비스 워커 요청 처리기: 쿠키 저장소(HttpOnly처럼) · 갱신 · 로그아웃 · 상대 경로 이미지', async () => {
  const api = createApi({ dbFile: ':memory:', startJobs: false, env: { SANDEUL_MEDIA_BASE: 'api/v1/media/', SANDEUL_WEB_BASE_URL: 'https://sandeul.example/sandeul/#' } })
  const origin = 'https://sandeul.example'
  let changes = 0
  const server = createStaticServer({ api, origin, onChange: () => changes++ })
  const call = async (method, path, body, token) => {
    const res = await server.handle(
      new Request(`${origin}/sandeul/api/v1${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      }),
      path,
    )
    const type = res.headers.get('content-type') ?? ''
    return { status: res.status, headers: res.headers, body: type.includes('json') ? await res.json() : new Uint8Array(await res.arrayBuffer()) }
  }

  const login = await call('POST', '/auth/login', { email: 'me@sandeul.test', password: 'sandeul1234' })
  assert.equal(login.status, 200)
  assert.equal(login.headers.get('set-cookie'), null, '쿠키는 응답으로 나가지 않고 저장소에만')
  assert.ok(server.jar().sandeul_refresh?.value)
  assert.equal(server.jar().sandeul_refresh.path, '/api/v1/auth')
  assert.ok(changes > 0)

  // 갱신: 저장소의 쿠키로 새 토큰, 쿠키도 교체
  const before = server.jar().sandeul_refresh.value
  const refreshed = await call('POST', '/auth/refresh')
  assert.equal(refreshed.status, 200)
  assert.notEqual(server.jar().sandeul_refresh.value, before)
  assert.equal((await call('GET', '/me', null, refreshed.body.accessToken)).body.email, 'me@sandeul.test')

  // 사진: 정적 사이트는 상대 경로로 돌려주고, 같은 처리기가 바이트를 준다
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
  const up = await call('POST', '/media', { contentType: 'image/png', data: png.toString('base64') }, refreshed.body.accessToken)
  assert.equal(up.status, 201)
  assert.match(up.body.url, /^api\/v1\/media\/\d+$/)
  const img = await call('GET', '/' + up.body.url.slice('api/v1/'.length))
  assert.equal(img.status, 200)
  assert.equal(Buffer.from(img.body).equals(png), true)

  // 재설정 메일 링크는 해시 주소
  await call('POST', '/auth/password-reset-requests', { email: 'me@sandeul.test' })
  await new Promise((r) => setTimeout(r, 20))
  assert.match(api.mailer.list('me@sandeul.test')[0].text, /https:\/\/sandeul\.example\/sandeul\/#\/reset-password\?token=/)

  // 로그아웃: 저장소에서 쿠키가 지워지고 갱신은 401
  assert.equal((await call('POST', '/auth/logout')).status, 204)
  assert.equal(server.jar().sandeul_refresh, undefined)
  assert.equal((await call('POST', '/auth/refresh')).status, 401)
  // 오류는 problem+json 그대로
  const missing = await call('GET', '/nope')
  assert.equal(missing.status, 404)
  assert.match(missing.headers.get('content-type'), /problem\+json/)
  api.stop()
})
