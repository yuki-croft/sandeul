import { createContextStore, randomUUID, env } from '#platform'

/**
 * 요청 컨텍스트(요청 ID · 사용자)와 구조화 로그.
 * 로그 한 줄 = `시각 수준 event=… key=value … rid=요청ID`
 * 수준은 SANDEUL_LOG_LEVEL(debug · info · warn · error, 기본 info)로 정한다.
 * 개인정보(이메일 · 본문 · 토큰 · 링크)는 필드로 넘기지 않는다.
 */
const store = createContextStore()
export const context = { run: store.run, getStore: store.get }

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 99 }
let threshold = LEVELS[env.SANDEUL_LOG_LEVEL ?? 'info'] ?? LEVELS.info
export const setLogLevel = (name) => (threshold = LEVELS[name] ?? threshold)
export const enabled = (level) => LEVELS[level] >= threshold

const fmt = (v) => {
  if (v === undefined || v === null) return '-'
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v)
  return /[\s"=]/.test(s) ? JSON.stringify(s) : s
}

export function log(level, event, fields = {}) {
  if (!enabled(level)) return
  const ctx = context.getStore()
  const parts = [new Date().toISOString(), level.toUpperCase().padEnd(5), `event=${event}`]
  for (const [k, v] of Object.entries(fields)) parts.push(`${k}=${fmt(v)}`)
  if (ctx?.requestId) parts.push(`rid=${ctx.requestId}`)
  if (ctx?.userId) parts.push(`uid=${ctx.userId}`)
  const line = parts.join(' ')
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

/** 들어온 X-Request-Id가 안전한 모양이면 이어 쓰고, 아니면 새로 만든다 */
export function requestIdFrom(header) {
  const v = Array.isArray(header) ? header[0] : header
  return typeof v === 'string' && /^[A-Za-z0-9._-]{8,64}$/.test(v) ? v : randomUUID()
}

/** 백그라운드 작업에도 추적 ID를 붙인다 */
export function runWithContext(store, fn) {
  return context.run(store, fn)
}

/**
 * 서비스 AOP: 객체의 함수를 감싸 시작(debug) · 반환(debug, 소요 시간) · 예외(warn)를 남긴다.
 * 4xx 업무 예외(expected)는 debug로만 남긴다. 인자 · 반환값은 기록하지 않는다(개인정보 보호).
 */
export function aspect(name, service) {
  const wrapped = {}
  for (const [key, fn] of Object.entries(service)) {
    if (typeof fn !== 'function') {
      wrapped[key] = fn
      continue
    }
    wrapped[key] = function (...args) {
      const op = `${name}.${key}`
      const started = performance.now()
      log('debug', 'service.start', { op })
      const done = (result) => {
        log('debug', 'service.return', { op, ms: Math.round(performance.now() - started) })
        return result
      }
      const fail = (error) => {
        const expected = error && typeof error.status === 'number' && error.status < 500
        log(expected ? 'debug' : 'warn', expected ? 'service.reject' : 'service.fail', {
          op,
          ms: Math.round(performance.now() - started),
          type: error?.code ?? error?.name ?? 'Error',
          status: error?.status,
        })
        throw error
      }
      try {
        const result = fn.apply(this, args)
        if (result && typeof result.then === 'function') return result.then(done, fail)
        return done(result)
      } catch (error) {
        return fail(error)
      }
    }
  }
  return wrapped
}
