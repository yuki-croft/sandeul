import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { createApi, apiMiddleware } from '../server/api.js'
import { setLogLevel } from '../server/lib/log.js'
import { createTicketReplyWorker } from '../server/services/jobs.js'
import { createProfanityFilter } from '../server/services/profanity.js'

setLogLevel(process.env.SANDEUL_LOG_LEVEL ?? 'warn')
const api = createApi({ dbFile: ':memory:', env: { ...process.env, SANDEUL_AI_LATENCY_MS: '50' }, startJobs: false })
const server = http.createServer((req, res) => apiMiddleware(api)(req, res, () => { res.writeHead(404); res.end() }))
await new Promise((r) => server.listen(0, r))
const origin = `http://127.0.0.1:${server.address().port}`
const base = `${origin}/api/v1`
test.after(() => (server.close(), api.stop()))

async function call(method, path, body, token, { cookie, headers = {}, noOrigin } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(noOrigin ? {} : { Origin: origin }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  const setCookie = res.headers.get('set-cookie')
  return { status: res.status, body: text ? JSON.parse(text) : null, headers: res.headers, setCookie, cookie: setCookie?.split(';')[0] }
}
const login = async (email, password = 'sandeul1234') => (await call('POST', '/auth/login', { email, password })).body.accessToken

test('도감: 공식 597종과 유저 레시피, 검색·필터, 상세', async () => {
  const official = await call('GET', '/cocktails?size=1')
  assert.equal(official.body.totalElements, 597)
  const community = await call('GET', '/cocktails?source=community&size=1')
  assert.equal(community.body.totalElements, 22)
  const search = await call('GET', `/cocktails?q=${encodeURIComponent('모히토')}`)
  assert.ok(search.body.items.some((c) => c.slug === 'mojito'))
  const none = await call('GET', '/cocktails?abv=none&size=60')
  assert.ok(none.body.items.every((c) => !c.abv))
  const detail = await call('GET', '/cocktails/mojito')
  assert.equal(detail.body.name, '모히토')
  assert.ok(detail.body.ingredients.length >= 4)
  assert.ok(detail.body.instructions.length >= 2)
  const filters = await call('GET', '/catalog/filters')
  assert.equal(filters.body.ingredientCategories.length, 9)
  const ingredients = await call('GET', '/ingredients')
  assert.equal(ingredients.body.length, 330)
})

test('홈: 오늘의 칵테일 · 인기 · 커뮤니티', async () => {
  const home = await call('GET', '/home')
  assert.ok(home.body.today.name)
  assert.equal(home.body.popular.length, 8)
  assert.ok(home.body.latestPosts.length > 0)
  const again = await call('GET', '/home')
  assert.equal(again.body.today.slug, home.body.today.slug, '하루 동안 같은 칵테일')
})

test('AI 추천: 분위기 · 내 재료', async () => {
  const moods = await call('GET', '/recommend/moods')
  assert.equal(moods.body.length, 6)
  const warm = await call('POST', '/recommend/mood', { warmth: 0.8, brightness: 0.4, vividness: 0.35 })
  assert.equal(warm.body.mood.slug, 'cozy')
  assert.ok(warm.body.cocktails.length > 0)
  const byMood = await call('POST', '/recommend/mood', { mood: 'calm' })
  assert.equal(byMood.body.mood.name, '차분한')
  const r = await call('POST', '/recommend/ingredients', { ingredients: ['light-rum', 'lime', 'mint', 'soda-water'] })
  const mojito = r.body.cocktails.find((c) => c.slug === 'mojito')
  assert.ok(mojito, '모히토가 추천돼야 한다')
  assert.equal(r.body.cocktails[0].missing.length <= mojito.missing.length, true)
})

test('안주 페어링: 3개', async () => {
  const p = await call('GET', '/cocktails/margarita/pairings')
  assert.equal(p.body.meals.length, 3)
  assert.ok(p.body.flavors.length > 0)
  assert.ok(p.body.meals.every((m) => m.reason && m.name))
  const meal = await call('GET', `/meals/${p.body.meals[0].slug}`)
  assert.ok(meal.body.ingredients.length > 0)
  assert.ok(meal.body.instructions.length > 0)
  const community = await call('GET', '/cocktails/recipe-1/pairings')
  assert.equal(community.body.meals.length, 3)
})

test('회원가입 → 레시피 글 → 도감 자동 등록 → 댓글 알림 → 좋아요', async () => {
  const signup = await call('POST', '/auth/signup', { email: 'new@sandeul.test', nickname: '새회원', password: 'abc12345', termsAgreed: true })
  assert.equal(signup.status, 201)
  const token = signup.body.accessToken
  const dup = await call('POST', '/auth/signup', { email: 'new@sandeul.test', nickname: '다른이름', password: 'abc12345', termsAgreed: true })
  assert.equal(dup.status, 409)

  const post = await call('POST', '/posts', {
    board: 'recipes', title: '집에서 만든 진 바질 스매시', body: '바질 향이 좋아요',
    recipe: { name: '진 바질 스매시', categorySlug: 'cocktail', abv: null,
      ingredients: [{ ingredientSlug: 'gin', amount: 50, unit: 'ml' }, { ingredientSlug: 'lemon-juice', amount: 25, unit: 'ml' }, { ingredientSlug: 'sugar-syrup', amount: 15, unit: 'ml' }],
      instructions: ['바질과 레몬을 으깬다', '진과 시럽을 넣고 흔든다'] },
  }, token)
  assert.equal(post.status, 201)
  assert.ok(post.body.recipe.abv > 15 && post.body.recipe.abv < 30, `추정 도수 ${post.body.recipe.abv}`)
  assert.equal(post.body.recipe.abvEstimated, true)
  assert.ok(post.body.catalogSlug)
  const inCatalog = await call('GET', `/cocktails/${post.body.catalogSlug}`)
  assert.equal(inCatalog.body.name, '진 바질 스매시')

  const me3 = await login('me@sandeul.test')
  assert.equal((await call('POST', `/posts/${post.body.id}/comments`, { body: '맛있겠네요!' }, me3)).status, 201)
  const notes = await call('GET', '/notifications', null, token)
  assert.equal(notes.body[0].type, 'comment')
  const like = await call('POST', `/posts/${post.body.id}/like`, null, me3)
  assert.equal(like.body.likeCount, 1)

  const forbidden = await call('PUT', `/posts/${post.body.id}`, { board: 'questions', title: 'x', body: '' }, me3)
  assert.equal(forbidden.status, 403)
  assert.equal((await call('DELETE', `/posts/${post.body.id}`, null, token)).status, 204)
  assert.equal((await call('GET', `/cocktails/${post.body.catalogSlug}`)).status, 404)
})

test('고객 지원: 문의 → AI 자동 답변, 상담 채팅', async () => {
  const token = await login('me@sandeul.test')
  const t = await call('POST', '/support/tickets', { title: '비밀번호 변경', body: '비밀번호를 어디서 바꾸나요?' }, token)
  assert.equal(t.body.aiReplyState, 'pending')
  assert.equal(t.status, 201)
  await new Promise((r) => setTimeout(r, 600))
  const after = await call('GET', `/support/tickets/${t.body.id}`, null, token)
  assert.equal(after.body.aiReplyState, 'complete')
  assert.ok(after.body.comments[0].body.includes('설정'))

  const chat = await call('POST', '/support/chats', { content: '진이랑 토닉 워터가 있어요' }, token)
  assert.equal(chat.body.messages.length, 2)
  assert.ok(chat.body.messages[1].content.includes('칵테일'))
  const esc = await call('POST', `/support/chats/${chat.body.id}/ticket`, null, token)
  assert.ok(esc.body.ticketId)
})

test('운영: 권한, 통계, 신고 처리, 회원 제재', async () => {
  const member = await login('me@sandeul.test')
  assert.equal((await call('GET', '/admin/tickets', null, member)).status, 403)
  const adminToken = await login('admin@sandeul.test')
  await api.jobs['ticket-classify']()
  const stats = await call('GET', '/admin/support/stats?days=60', null, adminToken)
  assert.ok(stats.body.totalTickets >= 8)
  assert.ok(stats.body.groups.length > 0)
  const opinions = await call('GET', '/admin/opinions', null, adminToken)
  assert.equal(opinions.body.totalPosts, 50)

  assert.equal((await call('POST', '/posts/2/report', { reason: '광고 같아요' }, member)).status, 201)
  assert.equal((await call('POST', '/posts/2/report', { reason: '또' }, member)).status, 409)
  const reports = await call('GET', '/admin/reports', null, adminToken)
  assert.equal(reports.body[0].snapshot.title.length > 0, true)
  await call('PATCH', `/admin/reports/${reports.body[0].id}`, { state: 'actioned' }, adminToken)
  assert.equal((await call('GET', '/posts/2')).status, 404)

  const users = await call('GET', '/admin/users?q=member01', null, adminToken)
  const targetUser = users.body[0]
  const s = await call('POST', `/admin/users/${targetUser.id}/actions`, { action: 'suspend', reason: '도배', days: 3 }, adminToken)
  assert.equal(s.body.status, 'suspended')
  const grant = await call('POST', `/admin/users/${targetUser.id}/actions`, { action: 'grant_admin', reason: '도움' }, adminToken)
  assert.equal(grant.status, 403, '관리자 권한은 마스터만')
  const memberToken = await login('member01@sandeul.test', 'member1234')
  const blocked = await call('POST', '/posts', { board: 'questions', title: '안녕하세요', body: '' }, memberToken)
  assert.equal(blocked.body.code, 'ACCOUNT_SUSPENDED')
})

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

test('인증: JWT 액세스 + HttpOnly 갱신 쿠키, 회전 · 30초 경합 허용 · 재사용 탐지 · 로그아웃', async () => {
  const login1 = await call('POST', '/auth/login', { email: 'me@sandeul.test', password: 'sandeul1234' })
  assert.equal(login1.status, 200)
  assert.match(login1.setCookie, /HttpOnly/)
  assert.match(login1.setCookie, /SameSite=Strict/)
  assert.match(login1.setCookie, /Path=\/api\/v1\/auth/)
  assert.equal(login1.headers.get('cache-control'), 'no-store')
  const [, payload] = login1.body.accessToken.split('.')
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString())
  assert.equal(claims.exp - claims.iat, 900, '액세스 토큰 15분')
  assert.equal(typeof claims.ver, 'number')
  assert.equal((await call('GET', '/auth/me', null, login1.body.accessToken)).body.email, 'me@sandeul.test')

  // 회전: 새 쿠키 · 새 액세스 토큰
  const r1 = await call('POST', '/auth/refresh', null, null, { cookie: login1.cookie })
  assert.equal(r1.status, 200)
  assert.notEqual(r1.cookie, login1.cookie)
  // 30초 안에 이전 쿠키가 다시 오면(탭 경합) 허용
  const race = await call('POST', '/auth/refresh', null, null, { cookie: login1.cookie })
  assert.equal(race.status, 200)
  // 30초가 지난 뒤 다시 오면 탈취로 보고 계열 전체 폐기
  api.db.run("UPDATE refresh_tokens SET rotated_at = '2000-01-01T00:00:00.000Z' WHERE rotated_at IS NOT NULL")
  const reuse = await call('POST', '/auth/refresh', null, null, { cookie: login1.cookie })
  assert.equal(reuse.status, 401)
  assert.equal(reuse.body.code, 'SESSION_EXPIRED')
  assert.equal((await call('POST', '/auth/refresh', null, null, { cookie: r1.cookie })).status, 401, '같은 계열의 새 토큰도 폐기')

  // Origin 검사 · 만료 · 위조 토큰
  const noOrigin = await call('POST', '/auth/login', { email: 'me@sandeul.test', password: 'sandeul1234' }, null, { noOrigin: true })
  assert.equal(noOrigin.status, 403)
  assert.equal(noOrigin.body.code, 'ORIGIN_NOT_ALLOWED')
  assert.match(noOrigin.headers.get('content-type'), /application\/problem\+json/)
  const evil = await call('POST', '/auth/login', { email: 'me@sandeul.test', password: 'sandeul1234' }, null, { headers: { Origin: 'https://evil.example' } })
  assert.equal(evil.status, 403)
  const forged = login1.body.accessToken.slice(0, -2) + 'xx'
  assert.equal((await call('GET', '/me', null, forged)).body.code, 'TOKEN_INVALID')

  // 로그아웃: 그 계열만 폐기, 쿠키가 없어도 204
  const login2 = await call('POST', '/auth/login', { email: 'me@sandeul.test', password: 'sandeul1234' })
  const other = await call('POST', '/auth/login', { email: 'me@sandeul.test', password: 'sandeul1234' })
  const out = await call('POST', '/auth/logout', null, null, { cookie: login2.cookie })
  assert.equal(out.status, 204)
  assert.match(out.setCookie, /Max-Age=0/)
  assert.equal((await call('POST', '/auth/refresh', null, null, { cookie: login2.cookie })).status, 401)
  assert.equal((await call('POST', '/auth/refresh', null, null, { cookie: other.cookie })).status, 200, '다른 기기는 유지')
  assert.equal((await call('POST', '/auth/logout')).status, 204)
})

test('계정 복구: 재설정 메일 → 링크 1회 사용 → 모든 기기 즉시 로그아웃', async () => {
  const before = await call('POST', '/auth/login', { email: 'member02@sandeul.test', password: 'member1234' })
  assert.equal((await call('POST', '/auth/password-reset-requests', { email: 'member02@sandeul.test' })).status, 204)
  assert.equal((await call('POST', '/auth/password-reset-requests', { email: 'nobody@sandeul.test' })).status, 204, '가입 여부를 드러내지 않음')
  await sleep(50)
  assert.equal(api.mailer.list('nobody@sandeul.test').length, 0)
  const mail = api.mailer.list('member02@sandeul.test')[0]
  assert.ok(mail.subject.includes('비밀번호 재설정'))
  const token = mail.text.match(/token=([\w-]+)/)[1]

  const weak = await call('POST', '/auth/password-resets', { token, password: 'short' })
  assert.equal(weak.status, 400)
  assert.equal((await call('POST', '/auth/password-resets', { token, password: 'newpass123' })).status, 204)
  const again = await call('POST', '/auth/password-resets', { token, password: 'other1234' })
  assert.equal(again.body.code, 'RESET_TOKEN_INVALID', '같은 링크는 한 번만')
  assert.equal((await call('GET', '/me', null, before.body.accessToken)).status, 401, '이전 액세스 토큰 즉시 무효')
  assert.equal((await call('POST', '/auth/refresh', null, null, { cookie: before.cookie })).status, 401, '이전 갱신 토큰 무효')
  assert.equal((await call('POST', '/auth/login', { email: 'member02@sandeul.test', password: 'newpass123' })).status, 200)

  // 다시 요청하면 이전 링크는 쓸 수 없다
  await call('POST', '/auth/password-reset-requests', { email: 'member02@sandeul.test' })
  await call('POST', '/auth/password-reset-requests', { email: 'member02@sandeul.test' })
  await sleep(50)
  const [latest, older] = api.mailer.list('member02@sandeul.test')
  const oldToken = older.text.match(/token=([\w-]+)/)[1]
  assert.equal((await call('POST', '/auth/password-resets', { token: oldToken, password: 'pass12345' })).status, 400)
  assert.ok(latest)
})

test('로그인 중 비밀번호 변경: 이 기기는 새 토큰, 다른 기기는 로그아웃', async () => {
  const a = await call('POST', '/auth/login', { email: 'member03@sandeul.test', password: 'member1234' })
  const b = await call('POST', '/auth/login', { email: 'member03@sandeul.test', password: 'member1234' })
  const changed = await call('POST', '/me/password', { currentPassword: 'member1234', newPassword: 'member5678x' }, a.body.accessToken)
  assert.equal(changed.status, 200)
  assert.ok(changed.body.accessToken)
  assert.equal((await call('GET', '/me', null, changed.body.accessToken)).status, 200)
  assert.equal((await call('GET', '/me', null, b.body.accessToken)).status, 401)
  assert.equal((await call('POST', '/auth/refresh', null, null, { cookie: b.cookie })).status, 401)
})

test('개인정보 설정: 마케팅 수신 철회 · 재동의, 같은 값이면 동의 시각 유지', async () => {
  const token = await login('me@sandeul.test')
  const on = await call('PATCH', '/me/marketing', { agreed: true }, token)
  assert.equal(on.body.marketingAgreed, true)
  const at1 = api.db.get("SELECT marketing_agreed_at AS t FROM users WHERE email = 'me@sandeul.test'").t
  await sleep(5)
  await call('PATCH', '/me/marketing', { agreed: true }, token)
  assert.equal(api.db.get("SELECT marketing_agreed_at AS t FROM users WHERE email = 'me@sandeul.test'").t, at1)
  assert.equal((await call('PATCH', '/me/marketing', { agreed: false }, token)).body.marketingAgreed, false)
  assert.equal((await call('PATCH', '/me/marketing', {}, token)).status, 400)
  assert.equal((await call('PATCH', '/me/marketing', { agreed: true })).status, 401)
})

test('욕설 1차: 저장 전에 같은 길이로 가림(우회 변형 · 영문 자판), 오탐 · 오리지널 이름은 그대로', async () => {
  const token = await login('me@sandeul.test')
  const post = await call('POST', '/posts', { board: 'questions', title: '시1발 이게 뭐야', body: 'tlqkf 진짜 f.u.c.k 시 발. 시바견이랑 시발점에서 다시 발견함' }, token)
  assert.equal(post.status, 201)
  assert.equal(post.body.title, '*** 이게 뭐야')
  assert.equal(post.body.body, '***** 진짜 ******* * *. 시바견이랑 시발점에서 다시 발견함')
  const c = await call('POST', `/posts/${post.body.id}/comments`, { body: '이 개새끼' }, token)
  assert.equal(c.status, 201)
  const comments = await call('GET', `/posts/${post.body.id}/comments`)
  assert.equal(comments.body.at(-1).body, '이 ***')
  const f = createProfanityFilter({ originalNames: ['Fuzzy Asshole'] })
  assert.equal(f.mask('Fuzzy Asshole 만들었어요').text, 'Fuzzy Asshole 만들었어요')
  assert.equal(f.mask('너 asshole 이냐').text, '너 ******* 이냐')
  assert.equal(f.mask('rotoRl whssk').text, '****** *****')
})

test('욕설 2차 · 의견 분류 작업: 1차가 놓친 표현을 일괄 점검으로 가리고, 점검 뒤 고친 글은 다시 본다', async () => {
  const token = await login('me@sandeul.test')
  const post = await call('POST', '/posts', { board: 'questions', title: '질문', body: '진짜 미친 놈 같네 니 애미' }, token)
  assert.equal(post.body.body, '진짜 미친 놈 같네 니 애미', '1차는 통과')
  const r1 = await api.jobs['board-review']()
  assert.ok(r1.reviewed >= 1)
  const after = await call('GET', `/posts/${post.body.id}`)
  assert.equal(after.body.body, '진짜 ** * 같네 * **')
  const r2 = await api.jobs['board-review']()
  assert.equal(r2.targets, 0, '바뀐 글이 없으면 다시 보지 않음')
  await call('POST', `/posts/${post.body.id}/comments`, { body: '닥치라 진짜' }, token)
  const r3 = await api.jobs['board-review']()
  assert.equal(r3.targets, 1, '새 댓글이 달린 글만 다시 점검')
  const comments = await call('GET', `/posts/${post.body.id}/comments`)
  assert.equal(comments.body.at(-1).body, '*** 진짜')

  const t = await call('POST', '/support/tickets', { title: '도수 표시', body: '도수가 이상해요' }, token)
  const run = await api.jobs['ticket-classify']()
  assert.ok(run.classified >= 1)
  assert.ok(api.db.get('SELECT classified_at FROM support_tickets WHERE id = ?', t.body.id).classified_at)
  // 선점: 같은 작업을 동시에 부르면 하나는 건너뛴다
  const [x, y] = await Promise.all([api.jobs.housekeeping(), api.jobs.housekeeping()])
  assert.ok(x.skipped || y.skipped)
})

test('자동 답변 작업자: 임대로 한 번만 처리, 실패하면 재시도, 3번 실패하면 failed', async () => {
  const db = api.db
  const user = db.get("SELECT id FROM users WHERE email = 'me@sandeul.test'")
  const id = Number(db.run("INSERT INTO support_tickets (author_id, title, body) VALUES (?, '테스트', '본문')", user.id).lastInsertRowid)
  let calls = 0
  const flaky = createTicketReplyWorker({ db, answer: async () => { calls++; if (calls < 3) throw new Error('down'); return '답변' }, notify: () => {} })
  assert.equal(await flaky.process(id), 'retry')
  assert.equal(await flaky.process(id), 'retry')
  assert.equal(await flaky.process(id), 'complete')
  assert.equal(db.get('SELECT ai_reply_state AS s FROM support_tickets WHERE id = ?', id).s, 'complete')
  assert.equal(await flaky.process(id), 'skipped', '끝난 문의는 다시 집지 않음')

  const id2 = Number(db.run("INSERT INTO support_tickets (author_id, title, body) VALUES (?, '테스트2', '본문')", user.id).lastInsertRowid)
  const down = createTicketReplyWorker({ db, answer: async () => { throw new Error('down') }, notify: () => {} })
  for (let i = 0; i < 3; i++) await down.process(id2)
  assert.equal(db.get('SELECT ai_reply_state AS s, ai_attempts AS n FROM support_tickets WHERE id = ?', id2).s, 'failed')
  // 임대 중인 문의는 다른 작업자가 집지 않는다
  const id3 = Number(db.run("INSERT INTO support_tickets (author_id, title, body) VALUES (?, '테스트3', '본문')", user.id).lastInsertRowid)
  let release
  const slow = createTicketReplyWorker({ db, answer: () => new Promise((r) => (release = r)), notify: () => {} })
  const first = slow.process(id3)
  assert.equal(await slow.process(id3), 'skipped')
  release('답변')
  assert.equal(await first, 'complete')
})

test('요청 추적: X-Request-Id를 이어 받거나 새로 만든다, 내부 작업 API는 비밀값이 없으면 404', async () => {
  const own = await call('GET', '/health', null, null, { headers: { 'X-Request-Id': 'trace-12345678' } })
  assert.equal(own.headers.get('x-request-id'), 'trace-12345678')
  const made = await call('GET', '/health', null, null, { headers: { 'X-Request-Id': 'bad id!' } })
  assert.match(made.headers.get('x-request-id'), /^[0-9a-f-]{36}$/)
  const missing = await call('GET', '/nope')
  assert.equal(missing.body.requestId, missing.headers.get('x-request-id'))
  assert.equal((await call('POST', '/internal/jobs/board-review')).status, 404)
})
