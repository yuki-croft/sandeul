import { randomUUID } from '#platform'
import { log, runWithContext } from '../lib/log.js'

const iso = (ms = Date.now()) => new Date(ms).toISOString()
const MIN = 60_000

/**
 * 스케줄러: 주기 작업(every)과 한국 시각 정시 작업(dailyKst).
 * 같은 작업이 여러 서버 · 겹친 실행에서 동시에 돌지 않게 job_runs 행을 선점한다(임대 시간이 지나면 만료).
 * 타이머는 unref해서 프로세스 종료를 막지 않는다.
 */
export function createScheduler(db) {
  const timers = new Set()
  const keep = (t) => (t.unref?.(), timers.add(t), t)

  function claim(name, leaseMs) {
    db.run('INSERT OR IGNORE INTO job_runs (name) VALUES (?)', name)
    const r = db.run(
      'UPDATE job_runs SET lease_until = ?, started_at = ? WHERE name = ? AND (lease_until IS NULL OR lease_until < ?)',
      iso(Date.now() + leaseMs), iso(), name, iso(),
    )
    return r.changes === 1
  }
  function release(name, result) {
    db.run('UPDATE job_runs SET lease_until = NULL, finished_at = ?, result = ? WHERE name = ?', iso(), JSON.stringify(result ?? null), name)
  }

  /** 선점한 뒤 실행하고 결과를 남긴다. 이미 다른 실행이 잡고 있으면 건너뛴다. */
  async function run(name, fn, { leaseMs = 10 * MIN } = {}) {
    return runWithContext({ requestId: `job-${name}-${randomUUID().slice(0, 8)}` }, async () => {
      if (!claim(name, leaseMs)) {
        log('debug', 'job.skipped', { job: name, reason: 'leased' })
        return { skipped: true }
      }
      const started = performance.now()
      try {
        const result = await fn()
        release(name, result)
        log('info', 'job.done', { job: name, ms: Math.round(performance.now() - started), ...flat(result) })
        return result
      } catch (error) {
        release(name, { error: error?.message })
        log('error', 'job.failed', { job: name, type: error?.name, message: error?.message })
        return { error: error?.message }
      }
    })
  }

  return {
    run,
    every(name, ms, fn, { initialDelay = ms, leaseMs } = {}) {
      const tick = () => run(name, fn, { leaseMs }).finally(() => keep(setTimeout(tick, ms)))
      keep(setTimeout(tick, initialDelay))
    },
    /** 한국 시각(UTC+9, 서머타임 없음) hours시 정각마다. 꺼져 있던 동안 놓친 회차가 있으면 시작하자마자 한 번 따라잡는다. */
    dailyKst(name, hours, fn, { leaseMs = 3 * 60 * MIN, catchUp = true } = {}) {
      if (catchUp) {
        const nowMs = Date.now()
        const kst = new Date(nowMs + 9 * 3600_000)
        const slots = []
        for (const add of [-1, 0])
          for (const h of hours) slots.push(Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate() + add, h) - 9 * 3600_000)
        const last = Math.max(...slots.filter((t) => t <= nowMs))
        const row = db.get('SELECT finished_at FROM job_runs WHERE name = ?', name)
        if (!row?.finished_at || Date.parse(row.finished_at) < last) keep(setTimeout(() => run(name, fn, { leaseMs }), 5000))
      }
      const next = () => {
        const nowMs = Date.now()
        const kst = new Date(nowMs + 9 * 3600_000)
        const candidates = []
        for (const add of [0, 1])
          for (const h of hours) {
            const t = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate() + add, h) - 9 * 3600_000
            if (t > nowMs + 1000) candidates.push(t)
          }
        const at = Math.min(...candidates)
        keep(setTimeout(() => run(name, fn, { leaseMs }).finally(next), Math.min(at - nowMs, 2 ** 31 - 1)))
        return at
      }
      return iso(next())
    },
    stop() {
      for (const t of timers) clearTimeout(t)
      timers.clear()
    },
  }
}
const flat = (r) => (r && typeof r === 'object' && !Array.isArray(r) ? Object.fromEntries(Object.entries(r).filter(([, v]) => typeof v !== 'object')) : {})

/**
 * 문의 자동 답변 작업자 (V2 1-Pager 009)
 *  - 접수 트랜잭션이 커밋된 뒤 바로 비동기로 시작한다(접수 응답은 기다리지 않는다).
 *  - DB 임대로 한 문의를 한 번만 처리한다: pending · 시도 3회 미만 · 임대(2분) 만료일 때만 시도 +1.
 *  - AI 호출은 트랜잭션 밖에서, 댓글 · 상태 · 알림 저장은 한 트랜잭션으로.
 *  - 실패하면 시도가 남아 있으면 pending으로 두고 1분 점검이 다시 집는다. 3번 다 실패하면 failed.
 */
export function createTicketReplyWorker({ db, answer, notify, maxAttempts = 3, leaseMs = 2 * MIN }) {
  async function process(ticketId) {
    const leased = db.run(
      `UPDATE support_tickets SET ai_attempts = ai_attempts + 1, ai_updated_at = ?
       WHERE id = ? AND ai_reply_state = 'pending' AND ai_attempts < ? AND (ai_updated_at IS NULL OR ai_updated_at < ?)`,
      iso(), ticketId, maxAttempts, iso(Date.now() - leaseMs),
    )
    if (leased.changes !== 1) return 'skipped'
    const t = db.get('SELECT * FROM support_tickets WHERE id = ?', ticketId)
    try {
      const reply = (await answer(t)).trim()
      if (!reply) throw new Error('빈 답변')
      db.tx(() => {
        const r = db.run("INSERT OR IGNORE INTO ticket_comments (ticket_id, source, body) VALUES (?, 'ai', ?)", t.id, reply.slice(0, 10000))
        db.run("UPDATE support_tickets SET ai_reply_state = 'complete', updated_at = ? WHERE id = ?", iso(), t.id)
        if (r.changes === 1) notify(t.author_id, 'ticket_reply', 'AI 자동 답변이 도착했어요', t.title, `/support/tickets/${t.id}`)
      })
      log('info', 'ticket.ai_reply', { ticket: t.id, attempt: t.ai_attempts, result: 'complete' })
      return 'complete'
    } catch (error) {
      const last = t.ai_attempts >= maxAttempts
      // 다음 시도는 임대가 끝나기를 기다리지 않게 임대 시각을 비운다
      db.run(`UPDATE support_tickets SET ai_reply_state = ?, ai_updated_at = ? WHERE id = ?`, last ? 'failed' : 'pending', last ? iso() : null, t.id)
      log('warn', 'ticket.ai_reply_failed', { ticket: t.id, attempt: t.ai_attempts, last, type: error?.name })
      return last ? 'failed' : 'retry'
    }
  }

  /** 1분마다: 남은 문의를 다시 집고, 시도를 다 쓴 채 멈춘 문의는 failed로 정리한다 */
  async function sweep() {
    db.run(
      `UPDATE support_tickets SET ai_reply_state = 'failed' WHERE ai_reply_state = 'pending' AND ai_attempts >= ? AND ai_updated_at < ?`,
      maxAttempts, iso(Date.now() - leaseMs),
    )
    const ids = db.all(
      `SELECT id FROM support_tickets WHERE ai_reply_state = 'pending' AND ai_attempts < ? AND (ai_updated_at IS NULL OR ai_updated_at < ?) ORDER BY id LIMIT 20`,
      maxAttempts, iso(Date.now() - leaseMs),
    )
    const results = { complete: 0, retry: 0, failed: 0, skipped: 0 }
    for (const { id } of ids) results[await process(id)]++
    return { picked: ids.length, ...results }
  }

  /** 접수 직후 호출: 요청을 기다리게 하지 않고, 실패하면 짧게 쉬었다 다시 시도한다 */
  function kick(ticketId) {
    const ctx = { requestId: `ticket-${ticketId}` }
    const attempt = (delay) =>
      setTimeout(() => runWithContext(ctx, async () => {
        const r = await process(ticketId)
        if (r === 'retry') attempt(Math.min(delay * 2 || 1000, 8000))
      }), delay).unref?.()
    attempt(0)
  }

  return { process, sweep, kick }
}

/** 민원 의견 분류 (V2 1-Pager 013): 10분마다 최대 20건, 문의마다 3번까지 */
export function createTicketClassifier({ db, classify, batch = 20, maxAttempts = 3, leaseMs = 5 * MIN }) {
  return async function run() {
    const ids = db.all(
      `SELECT id FROM support_tickets WHERE classified_at IS NULL AND classify_attempts < ?
       AND (classify_lease_at IS NULL OR classify_lease_at < ?) ORDER BY id LIMIT ?`,
      maxAttempts, iso(Date.now() - leaseMs), batch,
    )
    let classified = 0
    let failed = 0
    for (const { id } of ids) {
      const claimed = db.run(
        `UPDATE support_tickets SET classify_attempts = classify_attempts + 1, classify_lease_at = ?
         WHERE id = ? AND classified_at IS NULL AND (classify_lease_at IS NULL OR classify_lease_at < ?)`,
        iso(), id, iso(Date.now() - leaseMs),
      )
      if (claimed.changes !== 1) continue
      try {
        db.tx(() => {
          classify(id)
          db.run('UPDATE support_tickets SET classified_at = ?, classify_lease_at = NULL WHERE id = ?', iso(), id)
        })
        classified++
      } catch (error) {
        failed++
        db.run('UPDATE support_tickets SET classify_lease_at = NULL WHERE id = ?', id)
        log('warn', 'ticket.classify_failed', { ticket: id, type: error?.name })
      }
    }
    return { picked: ids.length, classified, failed }
  }
}

/**
 * 게시판 2차 점검 (V2 1-Pager 022): 매일 03:00 · 15:00 KST
 *  - 대상: 숨김 · 삭제가 아닌 글 중 점검한 적 없거나, 그 뒤 고쳐졌거나, 새 · 고친 댓글이 있는 글
 *  - 실패한 글은 ai_review_tried_at으로 뒤로 미룬다
 *  - 쓰기 보호: 읽을 때의 updated_at이 그대로일 때만 쓴다. 가린 결과는 updated_at을 바꾸지 않는다.
 *  - 한 번 실행은 시간 예산 · 최대 글 수 안에서 끝내고 남은 글은 다음 회차가 이어 본다.
 */
export function createBoardReview({ db, filter, budgetMs = 240_000, maxPosts = 60 }) {
  return async function run() {
    const started = Date.now()
    const targets = db.all(
      `SELECT p.id FROM posts p
       WHERE p.deleted_at IS NULL AND p.hidden = 0 AND (
         p.ai_reviewed_at IS NULL OR p.updated_at > p.ai_reviewed_at OR EXISTS (
           SELECT 1 FROM comments c WHERE c.post_id = p.id AND c.deleted_at IS NULL AND c.updated_at > p.ai_reviewed_at))
       ORDER BY COALESCE(p.ai_review_tried_at, '') , p.id LIMIT ?`,
      maxPosts,
    )
    let reviewed = 0
    let maskedPosts = 0
    let maskedComments = 0
    let conflicts = 0
    for (const { id } of targets) {
      if (Date.now() - started > budgetMs) break
      const post = db.get('SELECT * FROM posts WHERE id = ?', id)
      const recipe = db.get('SELECT * FROM post_recipes WHERE post_id = ?', id)
      const comments = db.all(
        'SELECT * FROM comments WHERE post_id = ? AND deleted_at IS NULL AND (? IS NULL OR updated_at > ?)',
        id, post.ai_reviewed_at, post.ai_reviewed_at,
      )
      try {
        db.run('UPDATE posts SET ai_review_tried_at = ? WHERE id = ?', iso(), id)
        const fix = (text) => {
          const found = filter.review(text ?? '')
          return found.length ? filter.maskExpressions(text, found) : filter.mask(text ?? '')
        }
        const title = fix(post.title)
        const body = fix(post.body)
        const name = recipe ? fix(recipe.name) : null
        const steps = recipe ? fix(recipe.instructions) : null
        const fixedComments = comments.map((c) => ({ c, r: fix(c.body) })).filter((x) => x.r.masked && x.r.text !== x.c.body)
        const ok = db.tx(() => {
          // 점검 중 작성자가 고쳤다면 덮지 않는다
          const changed = title.text !== post.title || body.text !== post.body
          if (changed) {
            const w = db.run('UPDATE posts SET title = ?, body = ? WHERE id = ? AND updated_at = ?', title.text, body.text, id, post.updated_at)
            if (w.changes !== 1) return false
            maskedPosts++
          }
          if (recipe && (name.text !== recipe.name || steps.text !== recipe.instructions)) {
            db.run('UPDATE post_recipes SET name = ?, instructions = ? WHERE post_id = ?', name.text, steps.text, id)
            db.run('UPDATE cocktails SET name_ko = ? WHERE recipe_post_id = ?', name.text, id)
          }
          for (const { c, r } of fixedComments) {
            const w = db.run('UPDATE comments SET body = ? WHERE id = ? AND updated_at = ?', r.text, c.id, c.updated_at)
            if (w.changes === 1) maskedComments++
          }
          const done = db.run('UPDATE posts SET ai_reviewed_at = ? WHERE id = ? AND updated_at = ?', iso(), id, post.updated_at)
          return done.changes === 1
        })
        if (ok) reviewed++
        else conflicts++
      } catch (error) {
        log('warn', 'board_review.post_failed', { post: id, type: error?.name })
      }
    }
    return { targets: targets.length, reviewed, maskedPosts, maskedComments, conflicts }
  }
}

/** 매일 정리: 갱신 토큰은 만료 후 7일, 재설정 링크는 만료 후 1일이 지난 행을 지운다 */
export function createHousekeeping({ db }) {
  return async function run() {
    const tokens = db.run('DELETE FROM refresh_tokens WHERE expires_at < ?', iso(Date.now() - 7 * 86400_000)).changes
    const resets = db.run('DELETE FROM password_reset_tokens WHERE expires_at < ?', iso(Date.now() - 86400_000)).changes
    return { refreshTokensRemoved: tokens, resetTokensRemoved: resets }
  }
}
