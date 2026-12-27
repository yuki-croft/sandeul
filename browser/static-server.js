/**
 * 서비스 워커 안의 '서버': fetch Request를 server/api.js의 handle(req, res)로 넘기고 Response로 돌려준다.
 * 갱신 쿠키는 브라우저 쿠키 대신 이 쿠키 저장소(jar)에 둔다 — 페이지 스크립트가 읽을 수 없어 HttpOnly처럼 동작한다.
 * Node에서도 돌아간다(tests/browser-test.js).
 */
export function createStaticServer({ api, origin, jar = {}, onChange = () => {} }) {
  const now = () => Date.now()

  function cookieHeader(fullPath) {
    const parts = []
    for (const [name, c] of Object.entries(jar)) {
      if (c.expires && c.expires <= now()) {
        delete jar[name]
        continue
      }
      if (fullPath.startsWith(c.path)) parts.push(`${name}=${c.value}`)
    }
    return parts.join('; ')
  }

  function storeCookie(header) {
    const [pair, ...attrs] = header.split(';').map((s) => s.trim())
    const i = pair.indexOf('=')
    const name = pair.slice(0, i)
    const value = pair.slice(i + 1)
    const opts = Object.fromEntries(attrs.map((a) => a.split('=')).map(([k, v]) => [k.toLowerCase(), v ?? true]))
    const maxAge = opts['max-age'] !== undefined ? Number(opts['max-age']) : null
    if (maxAge !== null && maxAge <= 0) delete jar[name]
    else jar[name] = { value, path: opts.path ?? '/', expires: maxAge !== null ? now() + maxAge * 1000 : null }
    onChange('jar')
  }

  /** request: fetch Request, apiPath: '/auth/login' 처럼 /api/v1 뒤의 경로 */
  async function handle(request, apiPath) {
    const url = new URL(request.url)
    const body = ['GET', 'HEAD'].includes(request.method) ? null : new Uint8Array(await request.arrayBuffer())
    const headers = {}
    request.headers.forEach((v, k) => (headers[k] = v))
    const host = new URL(origin).host
    Object.assign(headers, { origin, host })
    delete headers.cookie
    const cookie = cookieHeader(`/api/v1${apiPath}`)
    if (cookie) headers.cookie = cookie
    const req = {
      method: request.method,
      url: `/api/v1${apiPath}${url.search}`,
      headers,
      socket: { remoteAddress: '127.0.0.1', encrypted: origin.startsWith('https:') },
      async *[Symbol.asyncIterator]() {
        if (body && body.length) yield body
      },
    }
    return new Promise((resolve, reject) => {
      let status = 200
      let out = {}
      const res = {
        writeHead(code, h = {}) {
          status = code
          out = h
        },
        end(data) {
          const responseHeaders = new Headers()
          for (const [k, v] of Object.entries(out)) {
            if (k.toLowerCase() === 'set-cookie') [].concat(v).forEach(storeCookie)
            else responseHeaders.set(k, String(v))
          }
          resolve(new Response(status === 204 || data == null ? null : data, { status, headers: responseHeaders }))
        },
      }
      Promise.resolve(api.handle(req, res, apiPath, url.searchParams)).catch(reject)
    })
  }

  return { handle, jar: () => jar }
}
