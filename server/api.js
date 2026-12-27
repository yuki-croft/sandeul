import { randomBytes, randomUUID, scryptHex, env as platformEnv } from '#platform'
import { openDatabase, wrap } from './db.js'
import { toHex, fromBase64, fromUtf8, concat, safeEqual } from './lib/bytes.js'
import * as ai from './ai.js'
import { log, aspect, context, requestIdFrom } from './lib/log.js'
import { loadSecret, createJwt, opaqueToken, hashToken, parseCookies, serializeCookie } from './lib/jwt.js'
import { createMailer } from './services/mail.js'
import { createProfanityFilter } from './services/profanity.js'
import { createScheduler, createTicketReplyWorker, createTicketClassifier, createBoardReview, createHousekeeping } from './services/jobs.js'

const now = () => new Date().toISOString()

class HttpError extends Error {
  constructor(status, detail, extra = {}) {
    super(detail)
    this.status = status
    this.extra = extra
  }
}
const bad = (detail, extra) => new HttpError(400, detail, extra)
const notFound = (what = '요청한 내용') => new HttpError(404, `${what}을(를) 찾을 수 없어요`)

// ── 라우터 ────────────────────────────────────────────────────────────────
const routes = []
function route(method, pattern, handler, opts = {}) {
  const keys = []
  const re = new RegExp(
    '^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '/?$',
  )
  routes.push({ method, pattern, re, keys, handler, ...opts })
}

export function createApi({ dbFile, env = platformEnv, startJobs = env.SANDEUL_JOBS !== 'off' } = {}) {
  routes.length = 0
  const db = wrap(openDatabase(dbFile))
  const memory = (dbFile ?? env.SANDEUL_DB) === ':memory:'
  const jwt = createJwt(loadSecret({ memory, env }), { ttlSeconds: Number(env.SANDEUL_ACCESS_TTL ?? 900) })
  const mailer = createMailer(env)
  // 욕설 필터: 공식 도감 칵테일 · 재료 이름(한 · 영)은 오리지널 이름으로 허용한다
  const filter = aspect('ProfanityFilter', createProfanityFilter({
    originalNames: db.all("SELECT name_ko AS n FROM cocktails WHERE source = 'official' UNION SELECT name_en FROM cocktails WHERE source = 'official' AND name_en IS NOT NULL UNION SELECT name_ko FROM ingredients UNION SELECT name_en FROM ingredients WHERE name_en IS NOT NULL").map((r) => r.n),
  }))

  // ── 공통 변환 ──
  const iso = (v) => (v ? new Date(v).toISOString() : null)
  const taxonomy = (slug, name) => (slug ? { slug, name } : null)
  const splitSteps = (text) =>
    (text ?? '')
      .split(/\n|(?<=다\.|요\.|\.)\s+/)
      .map((s) => s.trim())
      .filter(Boolean)
  const MEDIA = env.SANDEUL_MEDIA_BASE ?? '/api/v1/media/'
  const imageOf = (row) => row.image_url ?? (row.image_media_id ? `${MEDIA}${row.image_media_id}` : null)

  function cocktailSummary(row, userId) {
    return {
      slug: row.slug,
      name: row.name_ko,
      nameEn: row.name_en ?? undefined,
      source: row.source,
      category: taxonomy(row.category_slug, row.category_name),
      abv: row.abv,
      abvEstimated: !!row.abv_estimated,
      isAlcoholic: !!row.is_alcoholic,
      imageUrl: row.image_url,
      isFavorite: userId
        ? !!db.get('SELECT 1 AS x FROM favorite_cocktails WHERE user_id = ? AND cocktail_id = ?', userId, row.id)
        : false,
    }
  }
  const COCKTAIL_SELECT = `SELECT c.*, cc.slug AS category_slug, cc.name AS category_name
    FROM cocktails c LEFT JOIN cocktail_categories cc ON cc.id = c.category_id`

  function me(u) {
    return {
      id: String(u.id),
      nickname: u.nickname,
      email: u.email,
      role: u.role,
      joinedAt: iso(u.created_at),
      marketingAgreed: !!u.marketing_agreed_at,
    }
  }

  function postSummary(p) {
    return {
      id: String(p.id),
      board: p.board_key,
      title: p.title,
      excerpt: p.body.replace(/\s+/g, ' ').slice(0, 120),
      author: { id: String(p.author_id), nickname: p.nickname },
      imageUrl: imageOf(p),
      createdAt: iso(p.created_at),
      likeCount: p.like_count,
      commentCount: p.comment_count,
      catalogSlug: p.catalog_slug ?? null,
      hidden: !!p.hidden,
    }
  }
  const POST_SELECT = `SELECT p.*, b.key AS board_key, b.kind AS board_kind, u.nickname,
      (SELECT slug FROM cocktails WHERE recipe_post_id = p.id) AS catalog_slug
    FROM posts p JOIN boards b ON b.id = p.board_id JOIN users u ON u.id = p.author_id`

  function notify(userId, type, title, description, targetPath) {
    db.run(
      'INSERT INTO notifications (user_id, type, title, description, target_path) VALUES (?, ?, ?, ?, ?)',
      userId, type, title.slice(0, 120), description.slice(0, 300), targetPath,
    )
  }

  // ── 백그라운드 작업: 문의 자동 답변(커밋 후 비동기 · 재시도) · 의견 분류 · 게시판 2차 점검 · 정리 ──
  const AI_LATENCY = Number(env.SANDEUL_AI_LATENCY_MS ?? 400)
  const AI_FAIL_RATE = Number(env.SANDEUL_AI_FAIL_RATE ?? 0)
  const supportAi = aspect('SupportAiClient', {
    /** 규칙 기반 추천: 실제 API 호출처럼 시간이 걸리고, SANDEUL_AI_FAIL_RATE로 실패를 흉내 낼 수 있다 */
    async answer(t) {
      await new Promise((r) => setTimeout(r, AI_LATENCY))
      if (Math.random() < AI_FAIL_RATE) throw Object.assign(new Error('AI 응답 실패(모의)'), { name: 'AiUnavailable' })
      return ai.supportAnswer(`${t.title} ${t.body}`)
    },
  })
  const replyWorker = createTicketReplyWorker({ db, answer: (t) => supportAi.answer(t), notify })
  const classifyTickets = createTicketClassifier({ db, classify: (id) => ai.classifyTicket(db, id) })
  const boardReview = createBoardReview({ db, filter })
  const housekeeping = createHousekeeping({ db })
  const scheduler = createScheduler(db)
  const jobs = {
    'ticket-reply-sweep': () => scheduler.run('ticket-reply-sweep', replyWorker.sweep, { leaseMs: 2 * 60_000 }),
    'ticket-classify': () => scheduler.run('ticket-classify', classifyTickets),
    'board-review': () => scheduler.run('board-review', boardReview, { leaseMs: 3 * 3600_000 }),
    housekeeping: () => scheduler.run('housekeeping', housekeeping),
  }
  if (startJobs) {
    scheduler.every('ticket-reply-sweep', 60_000, replyWorker.sweep, { initialDelay: 1500, leaseMs: 2 * 60_000 })
    scheduler.every('ticket-classify', 10 * 60_000, classifyTickets, { initialDelay: 4000 })
    const reviewAt = scheduler.dailyKst('board-review', [3, 15], boardReview)
    const cleanAt = scheduler.dailyKst('housekeeping', [4], housekeeping)
    log('info', 'jobs.scheduled', { sweep: '1m', classify: '10m', boardReviewNext: reviewAt, housekeepingNext: cleanAt })
  }

  // ===========================================================================
  // 인증: 액세스 JWT(15분, 메모리 보관) + HttpOnly 갱신 쿠키(14일, 회전 · 재사용 탐지) — V2 ADR-002 · 1-Pager 002 · 029
  // ===========================================================================
  const REFRESH_COOKIE = 'sandeul_refresh'
  const REFRESH_PATH = '/api/v1/auth'
  const REFRESH_DAYS = Number(env.SANDEUL_REFRESH_DAYS ?? 14)
  const REUSE_GRACE_MS = 30_000
  const RESET_TTL_MIN = 30

  function hashPassword(pw) {
    const salt = toHex(randomBytes(12))
    return `scrypt$${salt}$${scryptHex(pw, salt, 32)}`
  }
  function verifyPassword(pw, stored) {
    const [, salt, hex] = stored.split('$')
    return safeEqual(scryptHex(pw, salt, 32), hex)
  }
  const passwordProblem = (pw) => (pw.length < 8 || pw.length > 72 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw) ? '8~72자, 영문과 숫자를 섞어 주세요' : null)

  // 쿠키 Secure: HTTPS이거나 localhost · 127.0.0.1(브라우저가 http에서도 받음)일 때. SANDEUL_REFRESH_COOKIE_SECURE로 강제.
  function cookieSecure(req) {
    if (env.SANDEUL_REFRESH_COOKIE_SECURE) return env.SANDEUL_REFRESH_COOKIE_SECURE === 'true'
    const host = String(req.headers.host ?? '').replace(/:\d+$/, '')
    return req.headers['x-forwarded-proto'] === 'https' || req.socket?.encrypted || ['localhost', '127.0.0.1', '[::1]'].includes(host)
  }
  const refreshCookie = (req, raw) => serializeCookie(REFRESH_COOKIE, raw, { maxAge: REFRESH_DAYS * 86400, path: REFRESH_PATH, secure: cookieSecure(req) })
  const clearCookie = (req) => serializeCookie(REFRESH_COOKIE, '', { maxAge: 0, path: REFRESH_PATH, secure: cookieSecure(req) })

  // 인증 요청 Origin 검사: 허용 목록(SANDEUL_WEB_ORIGINS)과 정확히 같거나, 같은 출처(Host)여야 한다. Origin이 없으면 거부.
  const allowedOrigins = new Set((env.SANDEUL_WEB_ORIGINS ?? 'http://127.0.0.1:3200,http://localhost:3200').split(',').map((s) => s.trim()).filter(Boolean))
  function checkOrigin(req) {
    const origin = req.headers.origin
    const proto = req.headers['x-forwarded-proto'] ?? (req.socket?.encrypted ? 'https' : 'http')
    const same = `${proto}://${req.headers['x-forwarded-host'] ?? req.headers.host}`
    if (!origin || (origin !== same && !allowedOrigins.has(origin)))
      throw new HttpError(403, '허용되지 않은 출처의 요청이에요', { code: 'ORIGIN_NOT_ALLOWED' })
  }

  const auth = aspect('AuthService', {
    /** 새 갱신 토큰 계열(로그인 · 가입 · 재설정 후) 또는 같은 계열(회전)로 발급 */
    issue(user, familyId = randomUUID()) {
      const raw = opaqueToken()
      db.run(
        'INSERT INTO refresh_tokens (user_id, family_id, token_hash, auth_version, expires_at) VALUES (?, ?, ?, ?, ?)',
        user.id, familyId, hashToken(raw), user.auth_version, new Date(Date.now() + REFRESH_DAYS * 86400_000).toISOString(),
      )
      return { accessToken: jwt.issue(user.id, user.auth_version), refreshToken: raw }
    },
    /**
     * 회전: 쓸 수 있는 토큰이면 rotated_at을 찍고 같은 계열로 새 토큰을 준다.
     * 회전된 지 30초 안에 다시 오면(탭 경합) 같은 계열에서 하나 더 준다. 30초 뒤면 탈취로 보고 계열 전체를 폐기한다.
     */
    rotate(raw) {
      const expired = (reason) => {
        log('info', 'auth.refresh_rejected', { reason })
        return new HttpError(401, '로그인이 만료됐어요. 다시 로그인해 주세요', { code: 'SESSION_EXPIRED' })
      }
      if (!raw) throw expired('no_cookie')
      // 폐기는 확정(커밋)하고, 거절은 트랜잭션 밖에서 던진다
      const out = db.tx(() => {
        const t = db.get('SELECT * FROM refresh_tokens WHERE token_hash = ?', hashToken(raw))
        if (!t) return { fail: 'unknown' }
        const nowIso = now()
        if (t.revoked_at) return { fail: 'revoked' }
        if (t.expires_at <= nowIso) return { fail: 'expired' }
        const revokeFamily = () => db.run('UPDATE refresh_tokens SET revoked_at = ? WHERE family_id = ? AND revoked_at IS NULL', nowIso, t.family_id)
        if (t.rotated_at && Date.now() - Date.parse(t.rotated_at) > REUSE_GRACE_MS) {
          revokeFamily()
          log('warn', 'auth.refresh_reuse_detected', { family: t.family_id.slice(0, 8) })
          return { fail: 'reuse' }
        }
        const user = db.get('SELECT * FROM users WHERE id = ?', t.user_id)
        if (!user || user.status === 'banned' || user.auth_version !== t.auth_version) {
          revokeFamily()
          return { fail: !user || user.status === 'banned' ? 'blocked' : 'auth_version' }
        }
        if (!t.rotated_at) db.run('UPDATE refresh_tokens SET rotated_at = ? WHERE id = ?', nowIso, t.id)
        return { user, ...auth.issue(user, t.family_id) }
      })
      if (out.fail) throw expired(out.fail)
      return out
    },
    revokeFamily(raw) {
      if (!raw) return
      const t = db.get('SELECT family_id FROM refresh_tokens WHERE token_hash = ?', hashToken(raw))
      if (t) db.run('UPDATE refresh_tokens SET revoked_at = ? WHERE family_id = ? AND revoked_at IS NULL', now(), t.family_id)
    },
    revokeAll(userId) {
      db.run('UPDATE refresh_tokens SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL', now(), userId)
    },
    /** 비밀번호를 바꾸면 인증 버전 +1: 이 사용자의 기존 액세스 JWT · 갱신 토큰이 모두 무효가 된다 */
    changePassword(userId, hash) {
      db.run('UPDATE users SET password_hash = ?, auth_version = auth_version + 1, updated_at = ? WHERE id = ?', hash, now(), userId)
      auth.revokeAll(userId)
    },
    /** 재설정 링크 발급: 이전 미사용 링크를 지우고 새 링크(30분, 1회)를 만든 뒤 커밋 후 비동기로 메일을 보낸다 */
    requestReset(email, linkBase) {
      const user = db.get('SELECT * FROM users WHERE email = ?', email)
      if (!user || user.status === 'banned') return
      const raw = opaqueToken()
      db.tx(() => {
        db.run('DELETE FROM password_reset_tokens WHERE user_id = ? AND used_at IS NULL', user.id)
        db.run('INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
          user.id, hashToken(raw), new Date(Date.now() + RESET_TTL_MIN * 60_000).toISOString())
      })
      const link = `${linkBase}/reset-password?token=${raw}`
      mailer.enqueue({
        to: user.email,
        subject: '[산들] 비밀번호 재설정 안내',
        text: [
          `${user.nickname}님, 아래 링크에서 새 비밀번호를 정해 주세요.`,
          '',
          link,
          '',
          `링크는 ${RESET_TTL_MIN}분 동안 한 번만 쓸 수 있어요.`,
          '다시 요청하면 이 링크는 쓸 수 없어요.',
          '요청하지 않았다면 이 메일을 무시해 주세요.',
        ].join('\n'),
      }, 'password_reset')
      if (mailer.mode === 'mailbox' && env.SANDEUL_PASSWORD_RESET_LOG_LINK === 'true' && /\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(linkBase))
        log('warn', 'password_reset.dev_link', { link })
    },
    /** 링크 소비: 한 트랜잭션에서 사용 표시(조건부 UPDATE) → 비밀번호 · 인증 버전 → 갱신 토큰 전체 폐기 */
    reset(raw, password) {
      const hash = hashPassword(password) // 느린 암호화는 트랜잭션 전에
      const invalid = () => new HttpError(400, '링크가 만료됐거나 이미 사용됐어요. 다시 요청해 주세요', { code: 'RESET_TOKEN_INVALID' })
      if (!raw) throw invalid()
      db.tx(() => {
        const t = db.get('SELECT user_id FROM password_reset_tokens WHERE token_hash = ?', hashToken(raw))
        if (!t) throw invalid()
        const used = db.run('UPDATE password_reset_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?', now(), hashToken(raw), now())
        if (used.changes !== 1) throw invalid()
        auth.changePassword(t.user_id, hash)
      })
    },
  })

  /** Bearer JWT → 사용자. 권한 · 상태는 요청마다 DB에서 읽는다(클레임을 믿지 않는다). */
  function currentUser(req) {
    const h = req.headers.authorization ?? ''
    if (!h.startsWith('Bearer ')) return null
    const claims = jwt.verify(h.slice(7))
    const invalid = (code, detail) => new HttpError(401, detail, { code })
    if (claims.error === 'expired') throw invalid('TOKEN_EXPIRED', '로그인 시간이 지났어요')
    if (claims.error) throw invalid('TOKEN_INVALID', '로그인 정보가 올바르지 않아요')
    const row = db.get('SELECT * FROM users WHERE id = ?', claims.sub)
    if (!row || row.status === 'banned' || row.auth_version !== claims.ver) throw invalid('TOKEN_INVALID', '다시 로그인해 주세요')
    if (row.status === 'suspended' && row.suspended_until && row.suspended_until <= now()) {
      db.run("UPDATE users SET status = 'active', suspended_until = NULL WHERE id = ?", row.id)
      row.status = 'active'
    }
    return row
  }
  function assertActive(user) {
    if (user.status === 'banned') throw new HttpError(403, '영구 정지된 계정이에요', { code: 'ACCOUNT_BANNED' })
    if (user.status === 'suspended') {
      const remainingDays = Math.ceil((new Date(user.suspended_until) - Date.now()) / 86400_000)
      throw new HttpError(403, `계정이 정지되어 ${remainingDays}일 동안 글을 쓸 수 없어요`, {
        code: 'ACCOUNT_SUSPENDED', remainingDays, suspendedUntil: user.suspended_until,
      })
    }
  }

  // ── 검증 헬퍼 ──
  const str = (v, field, { min = 1, max = 1000 } = {}) => {
    const s = typeof v === 'string' ? v.trim() : ''
    if (s.length < min || s.length > max)
      throw bad(`${field}을(를) 확인해 주세요`, { errors: [{ field, message: `${min}~${max}자로 입력해 주세요` }] })
    return s
  }
  const page = (q, defSize = 20) => {
    const p = Math.max(0, parseInt(q.get('page') ?? '0', 10) || 0)
    const size = Math.min(60, Math.max(1, parseInt(q.get('size') ?? String(defSize), 10) || defSize))
    return { p, size, offset: p * size }
  }
  const pageOf = (items, total, p, size) => ({
    items, page: p, size, totalElements: total, totalPages: Math.ceil(total / size),
  })

  // ===========================================================================
  // 인증 · 계정
  // ===========================================================================
  /** AuthResponse + 갱신 쿠키. 인증 응답은 저장하지 않는다(no-store). */
  const authResponse = (req, user, tokens, status = 200) => ({
    status,
    body: { accessToken: tokens.accessToken, user: me(user) },
    headers: { 'Set-Cookie': refreshCookie(req, tokens.refreshToken) },
  })
  const COOKIE_ROUTE = { cookie: true } // Origin 검사 · Bearer 무시

  route('POST', '/auth/signup', ({ req, body }) => {
    const email = str(body.email, 'email', { max: 254 }).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw bad('이메일 형식을 확인해 주세요', { errors: [{ field: 'email', message: '이메일 형식이 아니에요' }] })
    const nickname = filter.mask(str(body.nickname, 'nickname', { min: 2, max: 20 })).text
    if (nickname.includes('*')) throw bad('닉네임을 확인해 주세요', { errors: [{ field: 'nickname', message: '쓸 수 없는 표현이 있어요' }] })
    const password = typeof body.password === 'string' ? body.password : ''
    const pwProblem = passwordProblem(password)
    if (pwProblem) throw bad('비밀번호를 확인해 주세요', { errors: [{ field: 'password', message: pwProblem }] })
    if (!body.termsAgreed) throw bad('이용약관에 동의해 주세요', { errors: [{ field: 'terms', message: '필수 동의 항목이에요' }] })
    if (db.get('SELECT 1 AS x FROM users WHERE email = ?', email))
      throw new HttpError(409, '이미 가입된 이메일이에요', { errors: [{ field: 'email', message: '이미 가입된 이메일이에요' }] })
    if (db.get('SELECT 1 AS x FROM users WHERE lower(nickname) = lower(?)', nickname))
      throw new HttpError(409, '이미 쓰는 닉네임이에요', { errors: [{ field: 'nickname', message: '이미 쓰는 닉네임이에요' }] })
    const r = db.run(
      `INSERT INTO users (email, password_hash, nickname, terms_agreed_at, terms_version, marketing_agreed_at)
       VALUES (?, ?, ?, ?, '2026-12-04', ?)`,
      email, hashPassword(password), nickname, now(), body.marketingAgreed ? now() : null,
    )
    const user = db.get('SELECT * FROM users WHERE id = ?', r.lastInsertRowid)
    return authResponse(req, user, auth.issue(user), 201)
  }, COOKIE_ROUTE)

  route('POST', '/auth/login', ({ req, body }) => {
    const email = String(body.email ?? '').trim().toLowerCase()
    const user = db.get('SELECT * FROM users WHERE email = ?', email)
    if (!user || !verifyPassword(String(body.password ?? ''), user.password_hash))
      throw new HttpError(401, '이메일 또는 비밀번호가 맞지 않아요', { code: 'BAD_CREDENTIALS' })
    if (user.status === 'banned') throw new HttpError(403, '영구 정지된 계정이에요', { code: 'ACCOUNT_BANNED' })
    return authResponse(req, user, auth.issue(user))
  }, COOKIE_ROUTE)

  route('POST', '/auth/refresh', ({ req }) => {
    const { user, ...tokens } = auth.rotate(parseCookies(req.headers.cookie)[REFRESH_COOKIE])
    return authResponse(req, user, tokens)
  }, COOKIE_ROUTE)

  // 쿠키 계열만 폐기한다(다른 기기의 로그인은 유지). 쿠키가 없어도 204.
  route('POST', '/auth/logout', ({ req }) => {
    auth.revokeFamily(parseCookies(req.headers.cookie)[REFRESH_COOKIE])
    return { status: 204, headers: { 'Set-Cookie': clearCookie(req) } }
  }, COOKIE_ROUTE)

  // 비밀번호 재설정 요청: 가입 여부 · 발송 결과와 관계없이 항상 204
  route('POST', '/auth/password-reset-requests', ({ req, body }) => {
    const email = String(body.email ?? '').trim().toLowerCase()
    if (!email || email.length > 254) throw bad('이메일을 입력해 주세요', { errors: [{ field: 'email', message: '이메일을 입력해 주세요' }] })
    const base = env.SANDEUL_WEB_BASE_URL ?? req.headers.origin
    auth.requestReset(email, base)
    return { status: 204 }
  }, COOKIE_ROUTE)

  // 재설정: 성공하면 모든 기기에서 로그아웃된다
  route('POST', '/auth/password-resets', ({ body }) => {
    const password = String(body.password ?? '')
    const problem = passwordProblem(password)
    if (problem) throw bad('새 비밀번호를 확인해 주세요', { errors: [{ field: 'password', message: problem }] })
    auth.reset(String(body.token ?? ''), password)
    return { status: 204 }
  }, COOKIE_ROUTE)

  route('GET', '/me', ({ user }) => me(user), { auth: true })
  route('GET', '/auth/me', ({ user }) => me(user), { auth: true })

  route('PATCH', '/me', ({ user, body }) => {
    if (body.nickname !== undefined) {
      const nickname = str(body.nickname, 'nickname', { min: 2, max: 20 })
      if (filter.mask(nickname).masked) throw bad('닉네임을 확인해 주세요', { errors: [{ field: 'nickname', message: '쓸 수 없는 표현이 있어요' }] })
      if (db.get('SELECT 1 AS x FROM users WHERE lower(nickname) = lower(?) AND id <> ?', nickname, user.id))
        throw new HttpError(409, '이미 쓰는 닉네임이에요', { errors: [{ field: 'nickname', message: '이미 쓰는 닉네임이에요' }] })
      db.run('UPDATE users SET nickname = ?, updated_at = ? WHERE id = ?', nickname, now(), user.id)
    }
    return me(db.get('SELECT * FROM users WHERE id = ?', user.id))
  }, { auth: true })

  // 개인정보 설정(V2 1-Pager 033): 마케팅 수신 철회 · 재동의. 이미 동의한 상태면 동의 시각을 유지한다.
  route('PATCH', '/me/marketing', ({ user, body }) => {
    if (typeof body.agreed !== 'boolean') throw bad('수신 동의 여부를 보내 주세요', { errors: [{ field: 'agreed', message: '수신 동의 여부를 보내 주세요' }] })
    if (body.agreed && !user.marketing_agreed_at) db.run('UPDATE users SET marketing_agreed_at = ?, updated_at = ? WHERE id = ?', now(), now(), user.id)
    else if (!body.agreed) db.run('UPDATE users SET marketing_agreed_at = NULL, updated_at = ? WHERE id = ?', now(), user.id)
    return me(db.get('SELECT * FROM users WHERE id = ?', user.id))
  }, { auth: true })

  // 로그인한 상태의 비밀번호 변경: 다른 기기는 모두 로그아웃되고, 이 기기는 새 토큰을 받는다
  route('POST', '/me/password', ({ req, user, body }) => {
    checkOrigin(req)
    if (!verifyPassword(String(body.currentPassword ?? ''), user.password_hash))
      throw bad('현재 비밀번호가 맞지 않아요', { errors: [{ field: 'currentPassword', message: '현재 비밀번호가 맞지 않아요' }] })
    const next = String(body.newPassword ?? '')
    const problem = passwordProblem(next)
    if (problem) throw bad('새 비밀번호를 확인해 주세요', { errors: [{ field: 'newPassword', message: problem }] })
    auth.changePassword(user.id, hashPassword(next))
    const fresh = db.get('SELECT * FROM users WHERE id = ?', user.id)
    return authResponse(req, fresh, auth.issue(fresh))
  }, { auth: true })

  // ===========================================================================
  // 홈 · 도감
  // ===========================================================================
  const FAMOUS = ['Mojito', 'Margarita', 'Negroni', 'Old Fashioned', 'Cosmopolitan', 'Daiquiri', 'Pina Colada',
    'Espresso Martini', 'Whiskey Sour', 'Moscow Mule', 'Aperol Spritz', 'Dry Martini', 'Mai Tai', 'Manhattan']

  function todayCocktail() {
    const kst = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)
    const ids = db.all("SELECT id FROM cocktails WHERE source = 'official' AND description IS NOT NULL ORDER BY id")
    const seed = [...kst].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)
    return ids[seed % ids.length].id
  }

  route('GET', '/home', ({ user }) => {
    const uid = user?.id
    const today = db.get(`${COCKTAIL_SELECT} WHERE c.id = ?`, todayCocktail())
    const popular = db.all(
      `${COCKTAIL_SELECT}
       LEFT JOIN (SELECT cocktail_id, count(*) AS n FROM favorite_cocktails GROUP BY cocktail_id) f ON f.cocktail_id = c.id
       WHERE c.source = 'official'
       ORDER BY coalesce(f.n, 0) DESC,
         CASE c.name_en ${FAMOUS.map((n, i) => `WHEN '${n.replace(/'/g, "''")}' THEN ${i}`).join(' ')} ELSE 99 END, c.id
       LIMIT 8`,
    )
    const recipes = db.all(
      `${COCKTAIL_SELECT} JOIN posts p ON p.id = c.recipe_post_id
       WHERE c.source = 'community' AND p.hidden = 0 AND p.deleted_at IS NULL
       ORDER BY p.like_count DESC, p.created_at DESC LIMIT 6`,
    )
    const posts = db.all(
      `${POST_SELECT} WHERE p.hidden = 0 AND p.deleted_at IS NULL AND b.enabled = 1 ORDER BY p.created_at DESC LIMIT 5`,
    )
    const counts = db.get(
      "SELECT (SELECT count(*) FROM cocktails WHERE source='official') AS official, (SELECT count(*) FROM ingredients) AS ingredients, (SELECT count(*) FROM meals) AS meals",
    )
    return {
      today: { ...cocktailSummary(today, uid), description: today.description, glass: today.glass_ko },
      popular: popular.map((r) => cocktailSummary(r, uid)),
      communityRecipes: recipes.map((r) => cocktailSummary(r, uid)),
      latestPosts: posts.map(postSummary),
      counts,
    }
  })

  route('GET', '/catalog/filters', () => ({
    categories: db.all('SELECT slug, name FROM cocktail_categories ORDER BY sort_order'),
    ingredientCategories: db.all('SELECT slug, name FROM ingredient_categories ORDER BY sort_order'),
  }))

  route('GET', '/cocktails', ({ query, user }) => {
    const { p, size, offset } = page(query, 24)
    const where = ['1 = 1']
    const params = []
    const source = query.get('source') === 'community' ? 'community' : 'official'
    where.push('c.source = ?')
    params.push(source)
    if (source === 'community')
      where.push('EXISTS (SELECT 1 FROM posts p WHERE p.id = c.recipe_post_id AND p.hidden = 0 AND p.deleted_at IS NULL)')
    const q = query.get('q')?.trim()
    if (q) {
      where.push(`(c.name_ko LIKE ? OR c.name_en LIKE ? OR EXISTS (
        SELECT 1 FROM cocktail_ingredients ci JOIN ingredients i ON i.id = ci.ingredient_id
        WHERE ci.cocktail_id = c.id AND (i.name_ko LIKE ? OR i.name_en LIKE ?)))`)
      params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`)
    }
    const category = query.get('category')
    if (category) {
      where.push('cc.slug = ?')
      params.push(category)
    }
    const abv = query.get('abv')
    if (abv === 'none') where.push('coalesce(c.abv, 0) = 0')
    if (abv === 'low') where.push('c.abv > 0 AND c.abv < 10')
    if (abv === 'mid') where.push('c.abv >= 10 AND c.abv < 20')
    if (abv === 'high') where.push('c.abv >= 20')
    if (query.get('favorites') === '1' && user) {
      where.push('EXISTS (SELECT 1 FROM favorite_cocktails f WHERE f.cocktail_id = c.id AND f.user_id = ?)')
      params.push(user.id)
    }
    const sort = query.get('sort') === 'abv' ? 'c.abv DESC' : source === 'community' ? 'c.created_at DESC' : 'c.name_ko'
    const total = db.get(`SELECT count(*) AS n FROM cocktails c LEFT JOIN cocktail_categories cc ON cc.id = c.category_id WHERE ${where.join(' AND ')}`, ...params).n
    const rows = db.all(`${COCKTAIL_SELECT} WHERE ${where.join(' AND ')} ORDER BY ${sort}, c.id LIMIT ? OFFSET ?`, ...params, size, offset)
    return pageOf(rows.map((r) => cocktailSummary(r, user?.id)), total, p, size)
  })

  function ingredientDto(i) {
    return {
      slug: i.slug,
      name: i.name_ko,
      nameEn: i.name_en,
      category: { slug: i.cat_slug, name: i.cat_name },
      abv: i.abv,
      imageUrl: i.image_url,
      description: i.description,
    }
  }
  const INGREDIENT_SELECT = `SELECT i.*, ic.slug AS cat_slug, ic.name AS cat_name
    FROM ingredients i JOIN ingredient_categories ic ON ic.id = i.category_id`

  route('GET', '/cocktails/:slug', ({ params, user }) => {
    const c = db.get(`${COCKTAIL_SELECT} WHERE c.slug = ?`, params.slug)
    if (!c) throw notFound('칵테일')
    let ingredients
    let instructions
    if (c.source === 'official') {
      ingredients = db.all(
        `${INGREDIENT_SELECT.replace('SELECT i.*', 'SELECT i.*, ci.measure')} JOIN cocktail_ingredients ci ON ci.ingredient_id = i.id
         WHERE ci.cocktail_id = ? ORDER BY ci.sort_order`, c.id,
      ).map((i) => ({ ingredient: ingredientDto(i), measure: i.measure }))
      instructions = splitSteps(c.instructions_ko)
    } else {
      const post = db.get('SELECT hidden, deleted_at FROM posts WHERE id = ?', c.recipe_post_id)
      if (!post || post.hidden || post.deleted_at) throw notFound('칵테일')
      ingredients = db.all(
        `${INGREDIENT_SELECT.replace('SELECT i.*', 'SELECT i.*, l.amount, l.unit')} JOIN post_recipe_ingredients l ON l.ingredient_id = i.id
         WHERE l.post_id = ? ORDER BY l.sort_order`, c.recipe_post_id,
      ).map((i) => ({ ingredient: ingredientDto(i), measure: `${i.amount} ${i.unit}` }))
      instructions = splitSteps(db.get('SELECT instructions FROM post_recipes WHERE post_id = ?', c.recipe_post_id).instructions)
    }
    return {
      ...cocktailSummary(c, user?.id),
      description: c.description,
      glass: c.glass_ko,
      ingredients,
      instructions,
      recipePostId: c.recipe_post_id ? String(c.recipe_post_id) : null,
      favoriteCount: db.get('SELECT count(*) AS n FROM favorite_cocktails WHERE cocktail_id = ?', c.id).n,
    }
  })

  route('POST', '/cocktails/:slug/favorite', ({ params, user }) => {
    const c = db.get('SELECT id FROM cocktails WHERE slug = ?', params.slug)
    if (!c) throw notFound('칵테일')
    db.run('INSERT OR IGNORE INTO favorite_cocktails (user_id, cocktail_id) VALUES (?, ?)', user.id, c.id)
    return { isFavorite: true }
  }, { auth: true })
  route('DELETE', '/cocktails/:slug/favorite', ({ params, user }) => {
    db.run('DELETE FROM favorite_cocktails WHERE user_id = ? AND cocktail_id = (SELECT id FROM cocktails WHERE slug = ?)', user.id, params.slug)
    return { isFavorite: false }
  }, { auth: true })

  route('GET', '/ingredients', ({ query }) => {
    const where = ['1 = 1']
    const params = []
    const q = query.get('q')?.trim()
    if (q) {
      where.push('(i.name_ko LIKE ? OR i.name_en LIKE ?)')
      params.push(`%${q}%`, `%${q}%`)
    }
    if (query.get('category')) {
      where.push('ic.slug = ?')
      params.push(query.get('category'))
    }
    const rows = db.all(
      `${INGREDIENT_SELECT.replace('SELECT i.*', 'SELECT i.*, (SELECT count(*) FROM cocktail_ingredients ci WHERE ci.ingredient_id = i.id) AS used')}
       WHERE ${where.join(' AND ')} ORDER BY used DESC, i.name_ko`,
      ...params,
    )
    return rows.map((i) => ({ ...ingredientDto(i), usedIn: i.used }))
  })

  // ===========================================================================
  // AI 추천: 사진 분위기 · 내 재료
  // ===========================================================================
  route('GET', '/recommend/moods', () =>
    db.all('SELECT slug, name, keywords, description, taste FROM moods ORDER BY id').map((m) => ({ ...m, keywords: m.keywords.split(',') })),
  )

  route('POST', '/recommend/mood', ({ body, user }) => {
    const moods = db.all('SELECT * FROM moods ORDER BY id')
    let mood
    if (body.mood) mood = moods.find((m) => m.slug === body.mood)
    else {
      const sample = {
        warmth: Math.max(-1, Math.min(1, Number(body.warmth) || 0)),
        brightness: Math.max(0, Math.min(1, Number(body.brightness) || 0.5)),
        vividness: Math.max(0, Math.min(1, Number(body.vividness) || 0.5)),
      }
      mood = ai.nearestMood(moods, sample)
    }
    if (!mood) throw bad('분위기를 고를 수 없어요')
    const rows = db.all(
      `${COCKTAIL_SELECT.replace('SELECT c.*', 'SELECT c.*, s.score')}
       JOIN (SELECT ci.cocktail_id, sum(mi.weight) AS score, count(*) AS hits
             FROM cocktail_ingredients ci JOIN mood_ingredients mi ON mi.ingredient_id = ci.ingredient_id AND mi.mood_id = ?
             GROUP BY ci.cocktail_id) s ON s.cocktail_id = c.id
       WHERE c.source = 'official'
       ORDER BY s.score DESC, (c.id * ?) % 101 LIMIT 8`,
      mood.id, Number(body.seed) % 97 || 13,
    )
    const ingredients = db.all(
      'SELECT i.name_ko FROM mood_ingredients mi JOIN ingredients i ON i.id = mi.ingredient_id WHERE mi.mood_id = ? ORDER BY mi.weight DESC, i.id LIMIT 4',
      mood.id,
    )
    return {
      mood: { slug: mood.slug, name: mood.name, keywords: mood.keywords.split(','), description: mood.description, taste: mood.taste },
      suggestedIngredients: ingredients.map((i) => i.name_ko),
      cocktails: rows.map((r) => cocktailSummary(r, user?.id)),
    }
  })

  // 늘 있다고 보는 기본 재료
  const PANTRY = ['ice', 'water', 'sugar', 'salt']
  route('POST', '/recommend/ingredients', ({ body, user }) => {
    const slugs = Array.isArray(body.ingredients) ? body.ingredients.slice(0, 40).map(String) : []
    if (slugs.length === 0) return { cocktails: [] }
    const ids = db.all(`SELECT id FROM ingredients WHERE slug IN (${[...slugs, ...PANTRY].map(() => '?').join(',')})`, ...slugs, ...PANTRY).map((r) => r.id)
    const ph = ids.map(() => '?').join(',')
    const rows = db.all(
      `${COCKTAIL_SELECT.replace('SELECT c.*', 'SELECT c.*, m.total, m.matched')}
       JOIN (SELECT ci.cocktail_id, count(*) AS total,
                    sum(CASE WHEN ci.ingredient_id IN (${ph}) THEN 1 ELSE 0 END) AS matched
             FROM cocktail_ingredients ci GROUP BY ci.cocktail_id) m ON m.cocktail_id = c.id
       WHERE c.source = 'official' AND m.matched > 0
         AND EXISTS (SELECT 1 FROM cocktail_ingredients x JOIN ingredients xi ON xi.id = x.ingredient_id
                     WHERE x.cocktail_id = c.id AND xi.slug IN (${slugs.map(() => '?').join(',')}))
       ORDER BY (m.total - m.matched) ASC, m.matched DESC, c.name_ko LIMIT 30`,
      ...ids, ...slugs,
    )
    return {
      cocktails: rows.map((r) => ({
        ...cocktailSummary(r, user?.id),
        matched: r.matched,
        total: r.total,
        missing: db
          .all(
            `SELECT i.name_ko FROM cocktail_ingredients ci JOIN ingredients i ON i.id = ci.ingredient_id
             WHERE ci.cocktail_id = ? AND ci.ingredient_id NOT IN (${ph}) ORDER BY ci.sort_order`,
            r.id, ...ids,
          )
          .map((x) => x.name_ko),
      })),
    }
  })

  route('GET', '/me/bar', ({ user }) =>
    db.all(`${INGREDIENT_SELECT} JOIN user_bar_ingredients b ON b.ingredient_id = i.id WHERE b.user_id = ? ORDER BY b.created_at`, user.id).map(ingredientDto),
  { auth: true })
  route('PUT', '/me/bar', ({ user, body }) => {
    const slugs = Array.isArray(body.ingredients) ? body.ingredients.slice(0, 80).map(String) : []
    db.tx(() => {
      db.run('DELETE FROM user_bar_ingredients WHERE user_id = ?', user.id)
      for (const s of slugs)
        db.run('INSERT OR IGNORE INTO user_bar_ingredients (user_id, ingredient_id) SELECT ?, id FROM ingredients WHERE slug = ?', user.id, s)
    })
    return { status: 204 }
  }, { auth: true })

  // ===========================================================================
  // 안주 페어링
  // ===========================================================================
  const FLAVOR_LABEL = {
    citrus: '상큼한 시트러스', sweet: '달콤함', bitter: '쌉쌀함', smoky: '스모키', creamy: '크리미',
    herbal: '허브 향', tropical: '트로피컬', coffee: '커피 향', spicy: '스파이시', sparkling: '탄산', strong: '묵직한 도수',
  }
  function mealSummary(m) {
    return {
      slug: m.slug, name: m.name_ko, nameEn: m.name_en, category: m.category_ko, area: m.area_ko,
      imageUrl: m.image_url, description: m.description,
    }
  }
  route('GET', '/cocktails/:slug/pairings', ({ params }) => {
    const c = db.get('SELECT id, slug, abv, source, recipe_post_id FROM cocktails WHERE slug = ?', params.slug)
    if (!c) throw notFound('칵테일')
    const weights = {}
    const lines = c.source === 'official'
      ? db.all('SELECT ingredient_id, sort_order FROM cocktail_ingredients WHERE cocktail_id = ?', c.id)
      : db.all('SELECT ingredient_id, sort_order FROM post_recipe_ingredients WHERE post_id = ?', c.recipe_post_id)
    for (const l of lines)
      for (const f of db.all('SELECT flavor FROM ingredient_flavors WHERE ingredient_id = ?', l.ingredient_id))
        weights[f.flavor] = (weights[f.flavor] ?? 0) + (l.sort_order < 2 ? 2 : 1)
    if ((c.abv ?? 0) >= 30) weights.strong = (weights.strong ?? 0) + 1
    if (Object.keys(weights).length === 0) weights[(c.abv ?? 0) === 0 ? 'sweet' : 'citrus'] = 1
    const flavors = Object.entries(weights).sort((a, b) => b[1] - a[1]).slice(0, 3)
    const scored = new Map()
    for (const [flavor, w] of flavors) {
      for (const r of db.all('SELECT mp.reason, m.* FROM meal_pairings mp JOIN meals m ON m.id = mp.meal_id WHERE mp.flavor = ?', flavor)) {
        const prev = scored.get(r.id)
        if (!prev) scored.set(r.id, { meal: r, score: w, reason: r.reason, flavor })
        else prev.score += w
      }
    }
    const hash = [...c.slug].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 5)
    const ranked = [...scored.values()].sort((a, b) => b.score - a.score || ((a.meal.id * 31 + hash) % 47) - ((b.meal.id * 31 + hash) % 47))
    const picks = []
    for (const r of ranked) {
      if (picks.length >= 3) break
      if (picks.some((p) => p.meal.category_ko === r.meal.category_ko) && ranked.length > 6) continue
      picks.push(r)
    }
    for (const r of ranked) if (picks.length < 3 && !picks.includes(r)) picks.push(r)
    return {
      flavors: flavors.map(([f]) => ({ flavor: f, label: FLAVOR_LABEL[f] })),
      meals: picks.map((p) => ({ ...mealSummary(p.meal), reason: p.reason, flavor: FLAVOR_LABEL[p.flavor] })),
    }
  })
  route('GET', '/meals/:slug', ({ params }) => {
    const m = db.get('SELECT * FROM meals WHERE slug = ?', params.slug)
    if (!m) throw notFound('음식')
    return {
      ...mealSummary(m),
      youtubeUrl: m.youtube_url,
      instructions: m.instructions_ko.split('\n'),
      ingredients: db.all('SELECT name_ko AS name, name_en AS nameEn, measure_ko AS measure FROM meal_ingredients WHERE meal_id = ? ORDER BY sort_order', m.id),
      source: 'TheMealDB',
    }
  })

  // ===========================================================================
  // 커뮤니티
  // ===========================================================================
  route('GET', '/boards', () =>
    db.all('SELECT key, kind, name, description, enabled FROM boards WHERE enabled = 1 ORDER BY sort_order').map((b) => ({ ...b, enabled: !!b.enabled })),
  )

  route('GET', '/posts', ({ query }) => {
    const { p, size, offset } = page(query)
    const where = ['p.hidden = 0', 'p.deleted_at IS NULL', 'b.enabled = 1']
    const params = []
    if (query.get('board')) {
      where.push('b.key = ?')
      params.push(query.get('board'))
    }
    const q = query.get('q')?.trim()
    if (q) {
      where.push('(p.title LIKE ? OR p.body LIKE ?)')
      params.push(`%${q}%`, `%${q}%`)
    }
    const order = query.get('sort') === 'popular' ? 'p.like_count DESC, p.created_at DESC' : 'p.created_at DESC'
    const total = db.get(`SELECT count(*) AS n FROM posts p JOIN boards b ON b.id = p.board_id WHERE ${where.join(' AND ')}`, ...params).n
    const rows = db.all(`${POST_SELECT} WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ? OFFSET ?`, ...params, size, offset)
    return pageOf(rows.map(postSummary), total, p, size)
  })

  function postDetail(id, user) {
    const p = db.get(`${POST_SELECT} WHERE p.id = ?`, id)
    const staff = user && user.role !== 'member'
    if (!p || p.deleted_at || (p.hidden && !staff)) throw notFound('글')
    const r = db.get('SELECT * FROM post_recipes WHERE post_id = ?', p.id)
    const recipe = r
      ? {
          name: r.name,
          categorySlug: db.get('SELECT slug FROM cocktail_categories WHERE id = ?', r.category_id).slug,
          abv: r.abv,
          abvEstimated: !!r.abv_estimated,
          abvPending: false,
          censored: false,
          instructions: r.instructions.split('\n').filter(Boolean),
          ingredients: db.all(
            `SELECT i.slug AS ingredientSlug, i.name_ko AS ingredientName, i.image_url AS imageUrl, l.amount, l.unit
             FROM post_recipe_ingredients l JOIN ingredients i ON i.id = l.ingredient_id WHERE l.post_id = ? ORDER BY l.sort_order`, p.id),
        }
      : null
    return {
      ...postSummary(p),
      body: p.body,
      boardKind: p.board_kind,
      likedByMe: user ? !!db.get('SELECT 1 AS x FROM post_likes WHERE user_id = ? AND post_id = ?', user.id, p.id) : false,
      isRecipeFavorite: user ? !!db.get('SELECT 1 AS x FROM favorite_recipes WHERE user_id = ? AND post_id = ?', user.id, p.id) : false,
      canEdit: !!user && (user.id === p.author_id || staff),
      imageMediaId: p.image_media_id ? String(p.image_media_id) : null,
      reportedByMe: user ? !!db.get('SELECT 1 AS x FROM reports WHERE reporter_id = ? AND post_id = ?', user.id, p.id) : false,
      recipe,
    }
  }
  route('GET', '/posts/:id', ({ params, user }) => postDetail(params.id, user))

  function readPostInput(body) {
    const board = db.get('SELECT * FROM boards WHERE key = ? AND enabled = 1', String(body.board ?? ''))
    if (!board) throw bad('게시판을 골라 주세요', { errors: [{ field: 'board', message: '게시판을 골라 주세요' }] })
    const title = filter.mask(str(body.title, 'title', { max: 120 }))
    const text = filter.mask(typeof body.body === 'string' ? body.body.slice(0, 8000) : '')
    let recipe = null
    if (board.kind === 'recipe') {
      const r = body.recipe ?? {}
      const category = db.get('SELECT id FROM cocktail_categories WHERE slug = ?', r.categorySlug ?? 'cocktail')
      if (!category) throw bad('분류를 골라 주세요', { errors: [{ field: 'recipe.categorySlug', message: '분류를 골라 주세요' }] })
      const lines = (Array.isArray(r.ingredients) ? r.ingredients : []).slice(0, 30).map((l, i) => {
        const ing = db.get('SELECT id, abv FROM ingredients WHERE slug = ?', String(l.ingredientSlug))
        const amount = Number(l.amount)
        if (!ing || !(amount > 0) || !String(l.unit ?? '').trim())
          throw bad('재료와 분량을 확인해 주세요', { errors: [{ field: `recipe.ingredients[${i}]`, message: '재료·분량·단위를 확인해 주세요' }] })
        return { id: ing.id, abv: ing.abv, amount, unit: String(l.unit).trim().slice(0, 12) }
      })
      if (lines.length === 0) throw bad('재료를 하나 이상 넣어 주세요', { errors: [{ field: 'recipe.ingredients', message: '재료를 하나 이상 넣어 주세요' }] })
      const steps = (Array.isArray(r.instructions) ? r.instructions : []).map((s) => String(s).trim()).filter(Boolean)
      if (steps.length === 0) throw bad('만드는 법을 적어 주세요', { errors: [{ field: 'recipe.instructions', message: '만드는 법을 한 줄 이상 적어 주세요' }] })
      const given = r.abv === null || r.abv === undefined || r.abv === '' ? null : Number(r.abv)
      recipe = {
        name: filter.mask(str(r.name, 'recipe.name', { max: 80 })).text,
        categoryId: category.id,
        abv: given ?? ai.estimateAbv(lines),
        abvEstimated: given === null,
        instructions: filter.mask(steps.join('\n').slice(0, 4000)).text,
        lines,
      }
    }
    const mediaId = body.imageMediaId ? Number(body.imageMediaId) : null
    return { board, title: title.text, body: text.text, recipe, mediaId }
  }
  function saveRecipe(postId, input, imageUrl) {
    db.run('DELETE FROM post_recipes WHERE post_id = ?', postId)
    if (!input.recipe) {
      db.run('DELETE FROM cocktails WHERE recipe_post_id = ?', postId)
      return
    }
    const r = input.recipe
    db.run('INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (?, ?, ?, ?, ?, ?)',
      postId, r.name, r.categoryId, r.abv, r.abvEstimated, r.instructions)
    r.lines.forEach((l, i) => db.run('INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) VALUES (?, ?, ?, ?, ?)', postId, i, l.id, l.amount, l.unit))
    const existing = db.get('SELECT id FROM cocktails WHERE recipe_post_id = ?', postId)
    if (existing)
      db.run('UPDATE cocktails SET name_ko = ?, category_id = ?, abv = ?, abv_estimated = ?, is_alcoholic = ?, image_url = ?, updated_at = ? WHERE id = ?',
        r.name, r.categoryId, r.abv, r.abvEstimated, r.abv > 0, imageUrl, now(), existing.id)
    else
      db.run(`INSERT INTO cocktails (slug, source, recipe_post_id, name_ko, category_id, is_alcoholic, abv, abv_estimated, image_url)
              VALUES (?, 'community', ?, ?, ?, ?, ?, ?, ?)`, `recipe-${postId}`, postId, r.name, r.categoryId, r.abv > 0, r.abv, r.abvEstimated, imageUrl)
  }

  route('POST', '/posts', ({ user, body }) => {
    assertActive(user)
    const input = readPostInput(body)
    const id = db.tx(() => {
      const r = db.run('INSERT INTO posts (board_id, author_id, title, body, image_media_id) VALUES (?, ?, ?, ?, ?)',
        input.board.id, user.id, input.title, input.body, input.mediaId)
      const id = Number(r.lastInsertRowid)
      saveRecipe(id, input, input.mediaId ? `${MEDIA}${input.mediaId}` : null)
      ai.classifyPost(db, id)
      return id
    })
    return { status: 201, body: postDetail(id, user) }
  }, { auth: true })

  route('PUT', '/posts/:id', ({ user, params, body }) => {
    assertActive(user)
    const p = db.get('SELECT * FROM posts WHERE id = ? AND deleted_at IS NULL', params.id)
    if (!p) throw notFound('글')
    if (p.author_id !== user.id && user.role === 'member') throw new HttpError(403, '내 글만 고칠 수 있어요')
    const input = readPostInput(body)
    db.tx(() => {
      db.run('UPDATE posts SET board_id = ?, title = ?, body = ?, image_media_id = ?, image_url = CASE WHEN ? IS NULL THEN image_url ELSE NULL END, updated_at = ? WHERE id = ?',
        input.board.id, input.title, input.body, input.mediaId, input.mediaId, now(), p.id)
      const img = db.get('SELECT image_url, image_media_id FROM posts WHERE id = ?', p.id)
      saveRecipe(p.id, input, imageOf(img))
      ai.classifyPost(db, p.id)
    })
    return postDetail(p.id, user)
  }, { auth: true })

  route('DELETE', '/posts/:id', ({ user, params }) => {
    const p = db.get('SELECT * FROM posts WHERE id = ? AND deleted_at IS NULL', params.id)
    if (!p) throw notFound('글')
    if (p.author_id !== user.id && user.role === 'member') throw new HttpError(403, '내 글만 지울 수 있어요')
    db.tx(() => {
      db.run('UPDATE posts SET deleted_at = ? WHERE id = ?', now(), p.id)
      db.run('DELETE FROM cocktails WHERE recipe_post_id = ?', p.id)
    })
    return { status: 204 }
  }, { auth: true })

  const likeCount = (id) => db.run('UPDATE posts SET like_count = (SELECT count(*) FROM post_likes WHERE post_id = ?) WHERE id = ?', id, id)
  route('POST', '/posts/:id/like', ({ user, params }) => {
    db.run('INSERT OR IGNORE INTO post_likes (user_id, post_id) VALUES (?, ?)', user.id, params.id)
    likeCount(params.id)
    return { liked: true, likeCount: db.get('SELECT like_count FROM posts WHERE id = ?', params.id).like_count }
  }, { auth: true })
  route('DELETE', '/posts/:id/like', ({ user, params }) => {
    db.run('DELETE FROM post_likes WHERE user_id = ? AND post_id = ?', user.id, params.id)
    likeCount(params.id)
    return { liked: false, likeCount: db.get('SELECT like_count FROM posts WHERE id = ?', params.id).like_count }
  }, { auth: true })
  route('POST', '/posts/:id/favorite', ({ user, params }) => {
    db.run('INSERT OR IGNORE INTO favorite_recipes (user_id, post_id) VALUES (?, ?)', user.id, params.id)
    return { isRecipeFavorite: true }
  }, { auth: true })
  route('DELETE', '/posts/:id/favorite', ({ user, params }) => {
    db.run('DELETE FROM favorite_recipes WHERE user_id = ? AND post_id = ?', user.id, params.id)
    return { isRecipeFavorite: false }
  }, { auth: true })

  route('GET', '/posts/:id/comments', ({ params, user }) =>
    db.all(
      `SELECT c.*, u.nickname FROM comments c JOIN users u ON u.id = c.author_id
       WHERE c.post_id = ? AND c.deleted_at IS NULL ORDER BY c.created_at`, params.id,
    ).map((c) => ({
      id: String(c.id), author: { id: String(c.author_id), nickname: c.nickname }, body: c.body,
      createdAt: iso(c.created_at), canEdit: !!user && (user.id === c.author_id || user.role !== 'member'),
    })),
  )
  route('POST', '/posts/:id/comments', ({ user, params, body }) => {
    assertActive(user)
    const p = db.get('SELECT * FROM posts WHERE id = ? AND deleted_at IS NULL AND hidden = 0', params.id)
    if (!p) throw notFound('글')
    const text = filter.mask(str(body.body, 'body', { max: 1000 })).text
    db.tx(() => {
      db.run('INSERT INTO comments (post_id, author_id, body) VALUES (?, ?, ?)', p.id, user.id, text)
      db.run('UPDATE posts SET comment_count = comment_count + 1 WHERE id = ?', p.id)
      if (p.author_id !== user.id) notify(p.author_id, 'comment', `${user.nickname}님이 댓글을 남겼어요`, `“${text.slice(0, 80)}”`, `/community/posts/${p.id}`)
    })
    return { status: 201 }
  }, { auth: true })
  route('DELETE', '/comments/:id', ({ user, params }) => {
    const c = db.get('SELECT * FROM comments WHERE id = ? AND deleted_at IS NULL', params.id)
    if (!c) throw notFound('댓글')
    if (c.author_id !== user.id && user.role === 'member') throw new HttpError(403, '내 댓글만 지울 수 있어요')
    db.tx(() => {
      db.run('UPDATE comments SET deleted_at = ? WHERE id = ?', now(), c.id)
      db.run('UPDATE posts SET comment_count = max(comment_count - 1, 0) WHERE id = ?', c.post_id)
    })
    return { status: 204 }
  }, { auth: true })

  route('POST', '/posts/:id/report', ({ user, params, body }) => {
    const p = postDetail(params.id, user)
    const reason = str(body.reason, 'reason', { max: 500 })
    const snapshot = JSON.stringify({ title: p.title, body: p.body, recipe: p.recipe, capturedAt: now() })
    const r = db.run('INSERT OR IGNORE INTO reports (post_id, reporter_id, reason, post_snapshot) VALUES (?, ?, ?, ?)', p.id, user.id, reason, snapshot)
    if (r.changes === 0) throw new HttpError(409, '이미 신고한 글이에요')
    return { status: 201 }
  }, { auth: true })

  // 사진: 브라우저가 줄인 이미지를 base64로 보낸다
  route('POST', '/media', ({ user, body }) => {
    assertActive(user)
    const type = String(body.contentType ?? '')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) throw bad('JPG·PNG·WEBP 사진만 올릴 수 있어요')
    const data = fromBase64(String(body.data ?? ''))
    if (data.length === 0 || data.length > 5 * 1024 * 1024) throw bad('5MB 이하 사진만 올릴 수 있어요')
    const r = db.run('INSERT INTO media (uploader_id, content_type, size_bytes, data) VALUES (?, ?, ?, ?)', user.id, type, data.length, data)
    const id = Number(r.lastInsertRowid)
    return { status: 201, body: { id: String(id), url: `${MEDIA}${id}` } }
  }, { auth: true })
  route('GET', '/media/:id', ({ params }) => {
    const m = db.get('SELECT content_type, data FROM media WHERE id = ?', params.id)
    if (!m) throw notFound('사진')
    return { raw: new Uint8Array(m.data), type: m.content_type }
  })

  // ===========================================================================
  // 마이 · 알림
  // ===========================================================================
  route('GET', '/me/posts', ({ user }) =>
    db.all(`${POST_SELECT} WHERE p.author_id = ? AND p.deleted_at IS NULL ORDER BY p.created_at DESC`, user.id).map(postSummary),
  { auth: true })
  route('GET', '/me/favorites', ({ user }) => {
    const cocktails = db.all(
      `${COCKTAIL_SELECT} JOIN favorite_cocktails f ON f.cocktail_id = c.id WHERE f.user_id = ? ORDER BY f.created_at DESC`, user.id,
    ).map((r) => cocktailSummary(r, user.id))
    const recipes = db.all(
      `${POST_SELECT} JOIN favorite_recipes f ON f.post_id = p.id WHERE f.user_id = ? AND p.deleted_at IS NULL AND p.hidden = 0 ORDER BY f.created_at DESC`, user.id,
    ).map(postSummary)
    return { cocktails, recipes }
  }, { auth: true })
  route('GET', '/notifications', ({ user }) =>
    db.all('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', user.id).map((n) => ({
      id: String(n.id), type: n.type, title: n.title, description: n.description, targetPath: n.target_path,
      createdAt: iso(n.created_at), read: !!n.read_at,
    })),
  { auth: true })
  route('GET', '/notifications/unread-count', ({ user }) => ({
    count: db.get('SELECT count(*) AS n FROM notifications WHERE user_id = ? AND read_at IS NULL', user.id).n,
  }), { auth: true })
  route('POST', '/notifications/:id/read', ({ user, params }) => {
    db.run('UPDATE notifications SET read_at = coalesce(read_at, ?) WHERE id = ? AND user_id = ?', now(), params.id, user.id)
    return { status: 204 }
  }, { auth: true })
  route('POST', '/notifications/read-all', ({ user }) => {
    db.run('UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL', now(), user.id)
    return { status: 204 }
  }, { auth: true })

  // ===========================================================================
  // 고객 지원: 문의(AI 자동 답변) · 상담 채팅
  // ===========================================================================
  function ticketDto(t, withDetail = false) {
    const base = { id: String(t.id), title: t.title, state: t.state, aiReplyState: t.ai_reply_state, createdAt: iso(t.created_at) }
    if (!withDetail) return base
    const author = db.get('SELECT id, nickname FROM users WHERE id = ?', t.author_id)
    return {
      ...base,
      body: t.body,
      author: { id: String(author.id), nickname: author.nickname },
      comments: db.all('SELECT * FROM ticket_comments WHERE ticket_id = ? ORDER BY created_at, id', t.id).map((c) => ({
        id: String(c.id), source: c.source, body: c.body, createdAt: iso(c.created_at),
      })),
      groups: db.all('SELECT g.id, g.title FROM ticket_opinion_links l JOIN opinion_groups g ON g.id = l.group_id WHERE l.ticket_id = ?', t.id)
        .map((g) => ({ id: String(g.id), title: g.title })),
    }
  }
  route('GET', '/support/tickets', ({ user }) =>
    db.all('SELECT * FROM support_tickets WHERE author_id = ? ORDER BY created_at DESC', user.id).map((t) => ticketDto(t)),
  { auth: true })
  function createTicket(user, title, body) {
    const r = db.run('INSERT INTO support_tickets (author_id, title, body) VALUES (?, ?, ?)', user.id, title, body)
    // 저장(커밋)이 끝난 뒤 비동기로 자동 답변을 시작한다. 접수 응답은 기다리지 않는다.
    replyWorker.kick(Number(r.lastInsertRowid))
    return Number(r.lastInsertRowid)
  }
  route('POST', '/support/tickets', ({ user, body }) => {
    const id = createTicket(user, str(body.title, 'title', { max: 120 }), str(body.body, 'body', { max: 5000 }))
    return { status: 201, body: ticketDto(db.get('SELECT * FROM support_tickets WHERE id = ?', id), true) }
  }, { auth: true })
  route('GET', '/support/tickets/:id', ({ user, params }) => {
    const t = db.get('SELECT * FROM support_tickets WHERE id = ?', params.id)
    if (!t || (t.author_id !== user.id && user.role === 'member')) throw notFound('문의')
    return ticketDto(t, true)
  }, { auth: true })

  function chatDto(c) {
    return {
      id: String(c.id), title: c.title, ticketId: c.ticket_id ? String(c.ticket_id) : null,
      messages: db.all('SELECT * FROM support_chat_messages WHERE chat_id = ? ORDER BY id', c.id).map((m) => ({
        id: String(m.id), role: m.role, content: m.content, createdAt: iso(m.created_at),
      })),
    }
  }
  route('GET', '/support/chats', ({ user }) =>
    db.all(
      `SELECT c.*, (SELECT content FROM support_chat_messages m WHERE m.chat_id = c.id ORDER BY m.id DESC LIMIT 1) AS last
       FROM support_chats c WHERE c.user_id = ? ORDER BY c.updated_at DESC`, user.id,
    ).map((c) => ({ id: String(c.id), title: c.title, ticketId: c.ticket_id ? String(c.ticket_id) : null, lastMessage: c.last, updatedAt: iso(c.updated_at) })),
  { auth: true })
  function chatSend(chatId, content) {
    db.tx(() => {
      db.run("INSERT INTO support_chat_messages (chat_id, role, content) VALUES (?, 'user', ?)", chatId, content)
      db.run("INSERT INTO support_chat_messages (chat_id, role, content) VALUES (?, 'assistant', ?)", chatId, ai.chatAnswer(db, content))
      db.run('UPDATE support_chats SET updated_at = ? WHERE id = ?', now(), chatId)
    })
  }
  route('POST', '/support/chats', ({ user, body }) => {
    const content = str(body.content, 'content', { max: 2000 })
    const r = db.run('INSERT INTO support_chats (user_id, title) VALUES (?, ?)', user.id, content.slice(0, 40))
    chatSend(r.lastInsertRowid, content)
    return { status: 201, body: chatDto(db.get('SELECT * FROM support_chats WHERE id = ?', r.lastInsertRowid)) }
  }, { auth: true })
  const ownChat = (user, id) => {
    const c = db.get('SELECT * FROM support_chats WHERE id = ? AND user_id = ?', id, user.id)
    if (!c) throw notFound('상담')
    return c
  }
  route('GET', '/support/chats/:id', ({ user, params }) => chatDto(ownChat(user, params.id)), { auth: true })
  route('POST', '/support/chats/:id/messages', ({ user, params, body }) => {
    const c = ownChat(user, params.id)
    chatSend(c.id, str(body.content, 'content', { max: 2000 }))
    return chatDto(db.get('SELECT * FROM support_chats WHERE id = ?', c.id))
  }, { auth: true })
  route('POST', '/support/chats/:id/ticket', ({ user, params }) => {
    const c = ownChat(user, params.id)
    if (c.ticket_id) return { ticketId: String(c.ticket_id) }
    const transcript = db.all('SELECT role, content FROM support_chat_messages WHERE chat_id = ? ORDER BY id', c.id)
      .map((m) => `${m.role === 'user' ? '나' : '상담 도우미'}: ${m.content}`).join('\n\n')
    const id = createTicket(user, c.title, transcript.slice(0, 5000))
    db.run('UPDATE support_chats SET ticket_id = ? WHERE id = ?', id, c.id)
    return { ticketId: String(id) }
  }, { auth: true })

  // ===========================================================================
  // 운영 (관리자 · 마스터)
  // ===========================================================================
  const admin = { auth: true, role: 'admin' }
  route('GET', '/admin/tickets', ({ query }) => {
    const where = ['1 = 1']
    const params = []
    if (query.get('state')) {
      where.push('t.state = ?')
      params.push(query.get('state'))
    }
    const days = Number(query.get('days'))
    if (days > 0) {
      where.push('t.created_at >= ?')
      params.push(new Date(Date.now() - days * 86400_000).toISOString())
    }
    return db.all(`SELECT t.*, u.nickname FROM support_tickets t JOIN users u ON u.id = t.author_id WHERE ${where.join(' AND ')} ORDER BY t.created_at DESC`, ...params)
      .map((t) => ({ ...ticketDto(t), author: { id: String(t.author_id), nickname: t.nickname } }))
  }, admin)
  route('POST', '/admin/tickets/:id/comments', ({ user, params, body }) => {
    const t = db.get('SELECT * FROM support_tickets WHERE id = ?', params.id)
    if (!t) throw notFound('문의')
    db.tx(() => {
      db.run("INSERT INTO ticket_comments (ticket_id, source, staff_id, body) VALUES (?, 'staff', ?, ?)", t.id, user.id, str(body.body, 'body', { max: 10000 }))
      db.run("UPDATE support_tickets SET state = CASE WHEN state = 'open' THEN 'in_progress' ELSE state END, updated_at = ? WHERE id = ?", now(), t.id)
      notify(t.author_id, 'ticket_reply', '운영팀이 문의에 답변했어요', t.title, `/support/tickets/${t.id}`)
    })
    return ticketDto(db.get('SELECT * FROM support_tickets WHERE id = ?', t.id), true)
  }, admin)
  route('PATCH', '/admin/tickets/:id', ({ params, body }) => {
    if (!['open', 'in_progress', 'resolved'].includes(body.state)) throw bad('처리 상태를 확인해 주세요')
    db.run('UPDATE support_tickets SET state = ?, updated_at = ? WHERE id = ?', body.state, now(), params.id)
    return ticketDto(db.get('SELECT * FROM support_tickets WHERE id = ?', params.id), true)
  }, admin)
  route('GET', '/admin/support/stats', ({ query }) => {
    const days = Number(query.get('days')) || 30
    const since = new Date(Date.now() - days * 86400_000).toISOString()
    const totalTickets = db.get('SELECT count(*) AS n FROM support_tickets WHERE created_at >= ?', since).n
    const unclassifiedCount = db.get(
      'SELECT count(*) AS n FROM support_tickets WHERE created_at >= ? AND classified_at IS NULL', since,
    ).n
    const groups = db.all(
      `SELECT g.id, g.title, g.summary, count(t.id) AS ticketCount FROM opinion_groups g
       JOIN ticket_opinion_links l ON l.group_id = g.id JOIN support_tickets t ON t.id = l.ticket_id AND t.created_at >= ?
       GROUP BY g.id ORDER BY ticketCount DESC, g.id`, since,
    ).map((g) => ({ ...g, id: String(g.id) }))
    return { totalTickets, unclassifiedCount, groups }
  }, admin)
  route('GET', '/admin/support/stats/:groupId/tickets', ({ params }) =>
    db.all(
      `SELECT t.*, u.nickname FROM ticket_opinion_links l JOIN support_tickets t ON t.id = l.ticket_id JOIN users u ON u.id = t.author_id
       WHERE l.group_id = ? ORDER BY t.created_at DESC`, params.groupId,
    ).map((t) => ({ ...ticketDto(t), body: t.body, author: { id: String(t.author_id), nickname: t.nickname } })),
  admin)

  route('GET', '/admin/boards', () =>
    db.all('SELECT key, kind, name, description, enabled FROM boards ORDER BY sort_order').map((b) => ({ ...b, enabled: !!b.enabled })), admin)
  route('POST', '/admin/boards', ({ body }) => {
    const key = String(body.key ?? '').trim()
    if (!/^[a-z][a-z0-9-]{1,19}$/.test(key)) throw bad('게시판 키는 영문 소문자로 시작하는 2~20자여야 해요')
    if (db.get('SELECT 1 AS x FROM boards WHERE key = ?', key)) throw new HttpError(409, '이미 있는 게시판 키예요')
    db.run('INSERT INTO boards (key, kind, name, description, sort_order) VALUES (?, ?, ?, ?, (SELECT max(sort_order) + 1 FROM boards))',
      key, body.kind === 'recipe' ? 'recipe' : 'general', str(body.name, 'name', { max: 40 }), String(body.description ?? '').slice(0, 160))
    return { status: 201 }
  }, admin)
  route('PATCH', '/admin/boards/:key', ({ params, body }) => {
    const b = db.get('SELECT * FROM boards WHERE key = ?', params.key)
    if (!b) throw notFound('게시판')
    db.run('UPDATE boards SET name = ?, description = ?, enabled = ? WHERE id = ?',
      body.name !== undefined ? str(body.name, 'name', { max: 40 }) : b.name,
      body.description !== undefined ? String(body.description).slice(0, 160) : b.description,
      body.enabled !== undefined ? !!body.enabled : b.enabled, b.id)
    return { status: 204 }
  }, admin)
  route('GET', '/admin/posts', ({ query }) => {
    const { p, size, offset } = page(query, 30)
    const q = query.get('q')?.trim()
    const where = ['p.deleted_at IS NULL']
    const params = []
    if (q) {
      where.push('(p.title LIKE ? OR u.nickname LIKE ?)')
      params.push(`%${q}%`, `%${q}%`)
    }
    if (query.get('hidden') === '1') where.push('p.hidden = 1')
    const total = db.get(`SELECT count(*) AS n FROM posts p JOIN users u ON u.id = p.author_id WHERE ${where.join(' AND ')}`, ...params).n
    return pageOf(db.all(`${POST_SELECT} WHERE ${where.join(' AND ')} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`, ...params, size, offset).map(postSummary), total, p, size)
  }, admin)
  route('PATCH', '/admin/posts/:id', ({ params, body }) => {
    db.run('UPDATE posts SET hidden = ? WHERE id = ?', !!body.hidden, params.id)
    return { status: 204 }
  }, admin)
  route('GET', '/admin/reports', ({ query }) => {
    const state = query.get('state') ?? 'open'
    return db.all(
      `SELECT r.*, p.title AS post_title, p.hidden, p.deleted_at, u.nickname AS reporter FROM reports r
       JOIN posts p ON p.id = r.post_id JOIN users u ON u.id = r.reporter_id
       WHERE (? = 'all' OR r.state = ?) ORDER BY r.created_at DESC`, state, state,
    ).map((r) => ({
      id: String(r.id), postId: String(r.post_id), postTitle: r.post_title, reason: r.reason, state: r.state,
      reporter: r.reporter, createdAt: iso(r.created_at), handledAt: iso(r.handled_at),
      postStatus: r.deleted_at ? 'deleted' : r.hidden ? 'hidden' : 'visible',
      snapshot: r.post_snapshot ? JSON.parse(r.post_snapshot) : null,
    }))
  }, admin)
  route('PATCH', '/admin/reports/:id', ({ user, params, body }) => {
    const r = db.get('SELECT * FROM reports WHERE id = ?', params.id)
    if (!r) throw notFound('신고')
    if (!['dismissed', 'actioned'].includes(body.state)) throw bad('처리 결과를 골라 주세요')
    db.tx(() => {
      db.run('UPDATE reports SET state = ?, handled_by = ?, handled_at = ? WHERE id = ?', body.state, user.id, now(), r.id)
      if (body.state === 'actioned') db.run('UPDATE posts SET hidden = 1 WHERE id = ?', r.post_id)
    })
    return { status: 204 }
  }, admin)
  route('GET', '/admin/opinions', () => {
    const totals = db.get(
      `SELECT count(*) AS total, sum(sentiment IS NULL) AS unclassified, sum(sentiment = 'positive') AS positive,
              sum(sentiment = 'neutral') AS neutral, sum(sentiment = 'negative') AS negative
       FROM posts WHERE deleted_at IS NULL`,
    )
    const topics = db.all(
      `SELECT t.id, t.title, t.summary, count(p.id) AS postCount, sum(p.sentiment = 'positive') AS positive,
              sum(p.sentiment = 'neutral') AS neutral, sum(p.sentiment = 'negative') AS negative
       FROM board_topics t JOIN post_topic_links l ON l.topic_id = t.id JOIN posts p ON p.id = l.post_id AND p.deleted_at IS NULL
       GROUP BY t.id ORDER BY postCount DESC`,
    ).map((t) => ({ ...t, id: String(t.id), positive: t.positive ?? 0, neutral: t.neutral ?? 0, negative: t.negative ?? 0 }))
    return {
      totalPosts: totals.total,
      unclassifiedCount: totals.unclassified ?? 0,
      sentiment: { positive: totals.positive ?? 0, neutral: totals.neutral ?? 0, negative: totals.negative ?? 0 },
      topics,
    }
  }, admin)
  route('GET', '/admin/opinions/:topicId/posts', ({ params }) =>
    db.all(
      `SELECT p.id, b.key AS board, p.title, u.nickname, p.sentiment, p.created_at FROM post_topic_links l
       JOIN posts p ON p.id = l.post_id JOIN boards b ON b.id = p.board_id JOIN users u ON u.id = p.author_id
       WHERE l.topic_id = ? AND p.deleted_at IS NULL ORDER BY p.created_at DESC`, params.topicId,
    ).map((p) => ({ id: String(p.id), board: p.board, title: p.title, authorNickname: p.nickname, sentiment: p.sentiment, createdAt: iso(p.created_at) })),
  admin)

  function managedUser(u) {
    return { ...me(u), status: u.status, suspendedUntil: u.suspended_until }
  }
  route('GET', '/admin/users', ({ query }) => {
    const q = query.get('q')?.trim() ?? ''
    const role = query.get('role')
    const where = ['(email LIKE ? OR nickname LIKE ?)']
    const params = [`%${q}%`, `%${q}%`]
    if (role === 'staff') where.push("role IN ('admin', 'master')")
    return db.all(`SELECT * FROM users WHERE ${where.join(' AND ')} ORDER BY CASE role WHEN 'master' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, created_at DESC LIMIT 100`, ...params).map(managedUser)
  }, admin)
  route('GET', '/admin/users/:id/actions', ({ params }) =>
    db.all(
      `SELECT m.*, u.nickname AS actor FROM moderation_actions m JOIN users u ON u.id = m.actor_id
       WHERE m.target_user_id = ? ORDER BY m.created_at DESC`, params.id,
    ).map((a) => ({ id: String(a.id), action: a.action, reason: a.reason, actor: a.actor, suspendedUntil: a.suspended_until, createdAt: iso(a.created_at) })),
  admin)
  route('POST', '/admin/users/:id/actions', ({ user, params, body }) => {
    const target = db.get('SELECT * FROM users WHERE id = ?', params.id)
    if (!target) throw notFound('회원')
    const action = String(body.action)
    const reason = str(body.reason, 'reason', { max: 240 })
    if (target.id === user.id) throw bad('내 계정에는 조치할 수 없어요')
    if (target.role === 'master') throw new HttpError(403, '마스터 계정에는 조치할 수 없어요')
    if (['grant_admin', 'revoke_admin'].includes(action) && user.role !== 'master') throw new HttpError(403, '관리자 권한은 마스터만 바꿀 수 있어요')
    if (['suspend', 'ban'].includes(action) && target.role === 'admin' && user.role !== 'master') throw new HttpError(403, '관리자는 마스터만 제재할 수 있어요')
    let until = null
    db.tx(() => {
      if (action === 'suspend') {
        const days = Math.min(365, Math.max(1, Number(body.days) || 7))
        until = new Date(Date.now() + days * 86400_000).toISOString()
        db.run("UPDATE users SET status = 'suspended', suspended_until = ? WHERE id = ?", until, target.id)
        auth.revokeAll(target.id) // 정지하면 모든 기기에서 로그아웃
      } else if (action === 'ban') {
        db.run("UPDATE users SET status = 'banned', suspended_until = NULL WHERE id = ?", target.id)
        auth.revokeAll(target.id)
      } else if (action === 'restore') {
        db.run("UPDATE users SET status = 'active', suspended_until = NULL WHERE id = ?", target.id)
      } else if (action === 'grant_admin') {
        db.run("UPDATE users SET role = 'admin' WHERE id = ?", target.id)
      } else if (action === 'revoke_admin') {
        db.run("UPDATE users SET role = 'member' WHERE id = ?", target.id)
      } else throw bad('알 수 없는 조치예요')
      db.run('INSERT INTO moderation_actions (target_user_id, actor_id, action, reason, suspended_until) VALUES (?, ?, ?, ?, ?)',
        target.id, user.id, action, reason, until)
    })
    return managedUser(db.get('SELECT * FROM users WHERE id = ?', target.id))
  }, admin)

  // ── 내부 작업 실행(Vercel Cron 같은 외부 스케줄러용): Authorization: Bearer $SANDEUL_CRON_SECRET ──
  route('POST', '/internal/jobs/:name', async ({ req, params }) => {
    const secret = env.SANDEUL_CRON_SECRET ?? env.CRON_SECRET
    if (!secret) throw notFound('API')
    if (!safeEqual(String(req.headers.authorization ?? ''), `Bearer ${secret}`)) throw new HttpError(401, '작업 비밀값이 맞지 않아요', { code: 'JOB_UNAUTHORIZED' })
    const job = jobs[params.name]
    if (!job) throw notFound('작업')
    return { job: params.name, result: await job() }
  }, { cookie: true })

  // ── 로컬 메일함: SMTP가 없을 때만, 같은 PC(루프백)에서만 연다 ──
  const loopback = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress)
  route('GET', '/dev/mailbox/status', ({ req }) => ({ enabled: mailer.mode === 'mailbox' && loopback(req) }))
  route('GET', '/dev/mailbox', ({ req, query }) => {
    if (mailer.mode !== 'mailbox' || !loopback(req)) throw notFound('API')
    const to = String(query.get('to') ?? '').trim().toLowerCase()
    if (!to) throw bad('받는 주소를 입력해 주세요')
    return mailer.list(to)
  })

  route('GET', '/health', () => ({ status: 'ok', db: 'sqlite', time: now() }))

  // ── 요청 처리: 요청 ID 필터 → 인증(Bearer JWT) → 인터셉터 → 핸들러 → 오류 응답(problem+json) ──
  const ROLE_RANK = { member: 0, admin: 1, master: 2 }
  const TITLES = { 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 413: 'Payload Too Large', 500: 'Internal Server Error' }

  async function dispatch(req, res, pathname, query, ctx) {
    const started = performance.now()
    let status = 500
    let matched = 'unmatched'
    const send = (code, body, headers = {}) => {
      status = code
      const base = { 'X-Request-Id': ctx.requestId, ...headers }
      if (code === 204) {
        res.writeHead(204, base)
        return res.end()
      }
      const problem = code >= 400
      res.writeHead(code, {
        'Content-Type': problem ? 'application/problem+json; charset=utf-8' : 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...base,
      })
      res.end(JSON.stringify(body))
    }
    const problem = (code, detail, extra = {}) => send(code, { type: 'about:blank', title: TITLES[code] ?? 'Error', status: code, detail, requestId: ctx.requestId, ...extra })
    try {
      const candidates = routes.filter((r) => r.re.test(pathname))
      const r = candidates.find((c) => c.method === req.method)
      if (!r) throw candidates.length ? new HttpError(405, '지원하지 않는 요청이에요') : notFound('API')
      matched = `${r.method} ${r.pattern}`
      const m = pathname.match(r.re)
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]))
      let body = {}
      if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        const chunks = []
        let size = 0
        for await (const c of req) {
          size += c.length
          if (size > 8 * 1024 * 1024) throw new HttpError(413, '요청이 너무 커요')
          chunks.push(c)
        }
        const text = fromUtf8(concat(chunks))
        body = text ? JSON.parse(text) : {}
      }
      // 쿠키를 쓰는 인증 요청: Origin을 검사하고, 만료된 Bearer가 실려 와도 막히지 않게 Bearer를 읽지 않는다
      let user = null
      if (r.cookie) {
        if (!r.pattern.startsWith('/internal/')) checkOrigin(req)
      } else user = currentUser(req)
      if (user) ctx.userId = user.id
      if (r.auth && !user) throw new HttpError(401, '로그인이 필요해요', { code: 'UNAUTHENTICATED' })
      if (r.role && ROLE_RANK[user.role] < ROLE_RANK[r.role]) throw new HttpError(403, '권한이 없어요', { code: 'FORBIDDEN' })
      // 인터셉터: 핸들러 직전
      log('debug', 'api.handler.start', { route: matched })
      const out = await r.handler({ req, params, query, body, user })
      if (out && out.raw) {
        status = 200
        res.writeHead(200, { 'Content-Type': out.type, 'Cache-Control': 'public, max-age=86400', 'X-Request-Id': ctx.requestId })
        return res.end(out.raw)
      }
      if (out && typeof out === 'object' && 'status' in out && Object.keys(out).every((k) => ['status', 'body', 'headers'].includes(k)))
        return send(out.status, out.body ?? null, out.headers)
      send(200, out)
    } catch (error) {
      if (error instanceof SyntaxError) return problem(400, 'JSON 형식이 아니에요', { code: 'MALFORMED_JSON' })
      if (error instanceof HttpError) return problem(error.status, error.message, error.extra)
      log('error', 'api.unhandled', { route: matched, type: error?.name, message: error?.message })
      if (error?.stack) console.error(error.stack)
      problem(500, '서버에서 문제가 생겼어요. 잠시 후 다시 시도해 주세요.', { code: 'INTERNAL' })
    } finally {
      // 인터셉터: 완료 후 — 경로 패턴만 남기고 값(쿼리 · 본문)은 남기지 않는다
      const ms = Math.round(performance.now() - started)
      log(status >= 500 ? 'error' : status >= 400 ? 'info' : 'info', 'api.request', { method: req.method, route: matched, status, ms })
    }
  }

  /** 요청 ID 필터: X-Request-Id를 이어 받거나 새로 만들어 응답 헤더와 모든 로그에 붙인다 */
  function handle(req, res, pathname, query) {
    const ctx = { requestId: requestIdFrom(req.headers['x-request-id']), userId: null }
    return context.run(ctx, () => dispatch(req, res, pathname, query, ctx))
  }

  return { handle, db, jobs, mailer, filter, stop: () => scheduler.stop() }
}

/** Vite 개발 서버·운영 서버가 함께 쓰는 미들웨어 */
export function apiMiddleware(api) {
  return (req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    if (!url.pathname.startsWith('/api/v1/')) return next?.()
    api.handle(req, res, url.pathname.slice('/api/v1'.length), url.searchParams)
  }
}
