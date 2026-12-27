/**
 * 산들 정적 사이트의 서비스 워커 = 브라우저 안의 백엔드.
 *  - 같은 폴더(scope)의 `api/v1/*` 요청을 가로채 server/api.js로 처리한다(서버 코드는 Node 버전과 같다).
 *  - DB는 sql.js(WebAssembly SQLite), 데이터 · 쿠키 · 서명 키는 이 브라우저의 IndexedDB에 저장한다.
 *  - 다른 요청(화면 · 이미지 · 글꼴)은 건드리지 않는다.
 */
import initSqlJs from 'sql.js'
import { installSqlJs, storage, exportDb, dbChanges } from '#platform'
import { createApi } from '../server/api.js'
import { setLogLevel } from '../server/lib/log.js'
import { createStaticServer } from './static-server.js'
import { idbGet, idbSet, idbDelete } from './idb.js'

setLogLevel('warn')
const scope = self.registration.scope // 예: https://아이디.github.io/저장소/sandeul/
const API_PREFIX = new URL('api/v1/', scope).pathname

let booting = null
let api = null
let server = null
let lastChanges = 0

function boot() {
  booting ??= (async () => {
    const [SQL, saved] = await Promise.all([
      initSqlJs({ locateFile: (file) => new URL(file, scope).href }),
      idbGet('state').catch(() => null),
    ])
    installSqlJs(SQL, saved?.db)
    storage.load(saved?.kv)
    api = createApi({
      dbFile: 'browser',
      env: {
        SANDEUL_MEDIA_BASE: 'api/v1/media/', // 화면 문서 기준 상대 경로
        SANDEUL_WEB_BASE_URL: `${scope}#`, // 메일 속 재설정 링크: …/#/reset-password?token=
        SANDEUL_AI_LATENCY_MS: '300',
      },
    })
    server = createStaticServer({ api, origin: self.location.origin, jar: saved?.jar ?? {}, onChange: () => save() })
    lastChanges = dbChanges()
    if (!saved) await save(true) // 처음 만든 DB를 바로 저장
    return server
  })().catch((error) => {
    booting = null
    throw error
  })
  return booting
}

/* ── 저장: 바뀐 것이 있을 때만, 짧게 모아서 ── */
let saveTimer = null
let saveWaiters = []
function save(now = false) {
  return new Promise((resolve) => {
    saveWaiters.push(resolve)
    clearTimeout(saveTimer)
    saveTimer = setTimeout(flush, now ? 0 : 300)
  })
}
async function flush() {
  const waiters = saveWaiters
  saveWaiters = []
  try {
    if (server) {
      await idbSet('state', { db: exportDb(), kv: storage.dump(), jar: server.jar(), savedAt: Date.now() })
      lastChanges = dbChanges() // export 뒤 변경 수는 0부터 다시 센다
    }
  } catch (error) {
    console.warn('[sandeul] 데이터를 저장하지 못했어요', error)
  }
  waiters.forEach((r) => r())
}
// 백그라운드 작업(자동 답변 등)이 바꾼 내용도 저장한다
setInterval(() => {
  if (server && dbChanges() !== lastChanges) save()
}, 5000)

/* ── 수명 주기 ── */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})
self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([self.clients.claim(), boot().catch(() => {})]))
})
self.addEventListener('message', (event) => {
  if (event.data === 'claim') event.waitUntil(self.clients.claim())
  if (event.data === 'reset') {
    // 저장 데이터 초기화: 저장분을 지우고 다음 요청에서 새로 만든다
    event.waitUntil(
      (async () => {
        api?.stop()
        api = null
        server = null
        booting = null
        await idbDelete('state')
        event.source?.postMessage('reset-done')
      })(),
    )
  }
})

/* ── API ── */
const problem = (status, detail) =>
  new Response(JSON.stringify({ type: 'about:blank', title: 'Service Unavailable', status, detail, code: 'SERVICE_UNAVAILABLE' }), {
    status,
    headers: { 'Content-Type': 'application/problem+json; charset=utf-8' },
  })

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(API_PREFIX)) return
  const apiPath = '/' + url.pathname.slice(API_PREFIX.length)
  const handled = boot()
    .then((s) => s.handle(event.request, apiPath))
    .catch((error) => {
      console.error('[sandeul] 로컬 서버 오류', error)
      return problem(503, '산들을 준비하지 못했어요. 새로 고침해 주세요.')
    })
  event.respondWith(handled)
  if (!['GET', 'HEAD'].includes(event.request.method)) event.waitUntil(handled.then(() => save()))
})
