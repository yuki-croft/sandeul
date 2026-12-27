import { log } from '../lib/log.js'
import { sendSmtp } from '#platform'

/**
 * 메일 발송 (V2 1-Pager 029)
 *  - SANDEUL_SMTP_HOST가 있으면 SMTP로 보낸다(465는 바로 TLS, 그 밖은 STARTTLS). 인증: SANDEUL_SMTP_USER · SANDEUL_SMTP_PASS
 *  - 없으면 로컬 메일함(메모리)에 넣는다. 서버를 다시 켜면 비워진다. 같은 PC(루프백)에서만 열람할 수 있다.
 *  - 요청 스레드에서 보내지 않는다: enqueue()는 바로 돌아오고, 다음 틱에 최대 2번 시도한다.
 *  - 로그에는 주소 · 링크 · 본문을 남기지 않는다.
 */
export function createMailer(env) {
  const host = env.SANDEUL_SMTP_HOST
  const from = env.SANDEUL_MAIL_FROM ?? 'no-reply@sandeul.local'
  const mailbox = [] // 로컬 메일함: 최근 50통
  const ATTEMPTS = 2

  // 브라우저(정적 사이트)에는 SMTP가 없다: 항상 로컬 메일함
  const smtp = host && sendSmtp
    ? {
        host,
        port: Number(env.SANDEUL_SMTP_PORT ?? 587),
        user: env.SANDEUL_SMTP_USER,
        pass: env.SANDEUL_SMTP_PASS,
      }
    : null

  async function deliver(message) {
    if (!smtp) {
      mailbox.unshift({ id: Date.now() + Math.random(), at: new Date().toISOString(), ...message })
      mailbox.length = Math.min(mailbox.length, 50)
      return
    }
    await sendSmtp(smtp, from, message)
  }

  return {
    mode: smtp ? 'smtp' : 'mailbox',
    /** 커밋 뒤 비동기로 보낸다. 실패해도 요청에는 영향이 없다(가입 여부를 드러내지 않기 위해). */
    enqueue(message, kind = 'mail') {
      setTimeout(async () => {
        for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
          try {
            await deliver(message)
            log('info', `${kind}.mail_sent`, { attempt, via: smtp ? 'smtp' : 'mailbox' })
            return
          } catch (error) {
            log('warn', `${kind}.mail_failed`, { attempt, type: error?.code ?? error?.name })
          }
        }
      }, 0)
    },
    /** 로컬 메일함 열람(받는 주소 필수) */
    list(to) {
      return mailbox.filter((m) => m.to === to).map(({ id, at, to: t, subject, text }) => ({ id: String(id), at, to: t, subject, text }))
    },
    deliverNow: deliver,
  }
}
