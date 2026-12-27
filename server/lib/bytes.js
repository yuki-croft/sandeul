/** Node · 브라우저 공용 바이트 도구(Buffer 없이) */
const enc = new TextEncoder()
const dec = new TextDecoder()
export const utf8 = (s) => enc.encode(s)
export const fromUtf8 = (b) => dec.decode(b)
export const toHex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
export function fromHex(h) {
  const out = new Uint8Array(h.length >> 1)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16)
  return out
}
export function toBase64(b) {
  let s = ''
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
  return btoa(s)
}
export function fromBase64(s) {
  const bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, ''))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}
export const toBase64url = (b) => toBase64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export function concat(chunks) {
  const total = chunks.reduce((n, c) => n + c.length, 0)
  const out = new Uint8Array(total)
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.length
  }
  return out
}
/** 길이가 같으면 끝까지 비교한다(시간으로 내용을 짐작하지 못하게) */
export function safeEqual(a, b) {
  const x = typeof a === 'string' ? utf8(a) : a
  const y = typeof b === 'string' ? utf8(b) : b
  if (x.length !== y.length) return false
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}
