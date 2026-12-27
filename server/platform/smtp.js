import net from 'node:net'
import tls from 'node:tls'
import os from 'node:os'

/* ── 최소 SMTP 클라이언트 (EHLO · STARTTLS · AUTH LOGIN · MAIL · RCPT · DATA) ── */
export function sendSmtp({ host, port, user, pass }, from, { to, subject, text }) {
  return new Promise((resolve, reject) => {
    let socket = port === 465 ? tls.connect({ host, port, servername: host }) : net.connect({ host, port })
    socket.setTimeout(10_000, () => socket.destroy(Object.assign(new Error('SMTP 시간 초과'), { code: 'SMTP_TIMEOUT' })))
    let buffer = ''
    let waiter = null
    // 여러 줄 응답은 마지막 줄이 "250 " 처럼 숫자 뒤 공백으로 끝난다
    const settle = () => {
      if (!waiter) return
      const lines = buffer.split('\r\n')
      const done = lines.findIndex((l) => /^\d{3} /.test(l))
      if (done < 0) return
      const reply = lines.slice(0, done + 1).join('\n')
      buffer = lines.slice(done + 1).join('\r\n')
      const w = waiter
      waiter = null
      w(reply)
    }
    const onData = (chunk) => {
      buffer += chunk.toString('utf8')
      settle()
    }
    const read = () =>
      new Promise((r) => {
        waiter = r
        settle()
      })
    const expect = async (codes) => {
      const reply = await read()
      const code = Number(reply.split('\n').pop().slice(0, 3))
      if (!codes.includes(code)) throw Object.assign(new Error(`SMTP 응답 ${code}`), { code: 'SMTP_REJECTED' })
      return reply
    }
    const sendLine = (line) => socket.write(line + '\r\n')
    const attach = () => {
      socket.on('data', onData)
      socket.on('error', reject)
    }
    attach()
    const name = os.hostname() || 'sandeul'
    const b64 = (s) => Buffer.from(s, 'utf8').toString('base64')
    ;(async () => {
      await expect([220])
      sendLine(`EHLO ${name}`)
      const ehlo = await expect([250])
      if (port !== 465 && /STARTTLS/i.test(ehlo)) {
        sendLine('STARTTLS')
        await expect([220])
        socket.removeListener('data', onData)
        socket = tls.connect({ socket, servername: host })
        attach()
        await new Promise((r, j) => (socket.once('secureConnect', r), socket.once('error', j)))
        sendLine(`EHLO ${name}`)
        await expect([250])
      }
      if (user) {
        sendLine('AUTH LOGIN')
        await expect([334])
        sendLine(b64(user))
        await expect([334])
        sendLine(b64(pass ?? ''))
        await expect([235])
      }
      sendLine(`MAIL FROM:<${from}>`)
      await expect([250])
      sendLine(`RCPT TO:<${to}>`)
      await expect([250, 251])
      sendLine('DATA')
      await expect([354])
      const body = [
        `From: 산들 <${from}>`,
        `To: <${to}>`,
        `Subject: =?UTF-8?B?${b64(subject)}?=`,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        '',
        b64(text).replace(/.{76}/g, '$&\r\n'),
      ].join('\r\n')
      socket.write(body.replace(/\r\n\./g, '\r\n..') + '\r\n.\r\n')
      await expect([250])
      sendLine('QUIT')
      socket.end()
      resolve()
    })().catch((e) => {
      socket.destroy()
      reject(e)
    })
  })
}
