import { randomBytes, hmacSha256, sha256Hex, storage, env as platformEnv } from '#platform'
import { log } from './log.js'
import { utf8, fromUtf8, toBase64, fromBase64, toBase64url, safeEqual } from './bytes.js'

/**
 * HS256 JWT (ADR-002). 액세스 토큰에는 sub(사용자 ID) · ver(인증 버전) · iat · exp · iss만 넣는다.
 * 권한 · 상태는 클레임을 믿지 않고 요청마다 DB에서 읽는다.
 */
const b64url = (text) => toBase64url(utf8(text))
const HEADER = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
const ISSUER = 'sandeul'

/**
 * 서명 키: SANDEUL_JWT_SECRET(32바이트 이상). 없으면 로컬 키를 만들어 저장소(Node: data/jwt.secret, 브라우저: IndexedDB)에 두고
 * 재시작 후에도 로그인이 유지되게 한다. 짧은 키는 시작을 막는다.
 */
export function loadSecret({ memory, env = platformEnv }) {
  const given = env.SANDEUL_JWT_SECRET
  if (given) {
    if (utf8(given).length < 32) throw new Error('SANDEUL_JWT_SECRET은 32바이트 이상이어야 해요')
    return utf8(given)
  }
  if (memory) return randomBytes(48)
  const saved = storage.get('jwt.secret')
  if (saved) return fromBase64(saved)
  const secret = randomBytes(48)
  storage.set('jwt.secret', toBase64(secret))
  log('warn', 'auth.jwt_secret_generated', { note: '로컬_서명_키를_만듦_운영은_SANDEUL_JWT_SECRET' })
  return secret
}

export function createJwt(secret, { ttlSeconds }) {
  const sign = (data) => toBase64url(hmacSha256(secret, data))
  return {
    ttlSeconds,
    issue(userId, version, nowMs = Date.now()) {
      const iat = Math.floor(nowMs / 1000)
      const payload = b64url(JSON.stringify({ iss: ISSUER, sub: String(userId), ver: version, iat, exp: iat + ttlSeconds }))
      const body = `${HEADER}.${payload}`
      return `${body}.${sign(body)}`
    },
    /** 통과하면 { sub, ver }, 아니면 { error: 'malformed' | 'signature' | 'expired' | 'issuer' } */
    verify(token, nowMs = Date.now()) {
      const parts = typeof token === 'string' ? token.split('.') : []
      if (parts.length !== 3 || parts[0] !== HEADER) return { error: 'malformed' }
      if (!safeEqual(sign(`${parts[0]}.${parts[1]}`), parts[2])) return { error: 'signature' }
      let claims
      try {
        claims = JSON.parse(fromUtf8(fromBase64(parts[1])))
      } catch {
        return { error: 'malformed' }
      }
      if (claims.iss !== ISSUER) return { error: 'issuer' }
      if (typeof claims.exp !== 'number' || claims.exp * 1000 <= nowMs) return { error: 'expired' }
      // ver가 없으면 0, 숫자가 아니면 -1(항상 거절)
      const ver = claims.ver === undefined ? 0 : typeof claims.ver === 'number' ? claims.ver : -1
      return { sub: Number(claims.sub), ver }
    },
  }
}

export const opaqueToken = () => toBase64url(randomBytes(32))
export const hashToken = (raw) => sha256Hex(raw)

/* ── 쿠키 ── */
export function parseCookies(header) {
  const out = {}
  for (const part of (header ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}
export function serializeCookie(name, value, { maxAge, path: p, secure }) {
  return [`${name}=${encodeURIComponent(value)}`, `Path=${p}`, `Max-Age=${maxAge}`, 'HttpOnly', 'SameSite=Strict', ...(secure ? ['Secure'] : [])].join('; ')
}
