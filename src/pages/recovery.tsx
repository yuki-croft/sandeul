import { useState, type FormEvent } from 'react'
import { api, ApiError, useApi } from '../lib/api'
import { Link, navigate, useSearchParam } from '../lib/router'
import { Icon } from '../ui/icons'
import { Screen, State, useToast } from '../ui/kit'

/** 비밀번호 찾기: 가입 여부와 관계없이 같은 안내를 보여 준다 */
export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const mailbox = useApi<{ enabled: boolean }>('/dev/mailbox/status')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api('/auth/password-reset-requests', { method: 'POST', body: { email } })
      setSent(true)
    } catch (err) {
      setError(err as ApiError)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Screen title="비밀번호 찾기" subtitle="가입한 이메일로 재설정 링크를 보내 드려요" compact narrow back="/login">
      {sent ? (
        <div className="card stack">
          <State icon="inbox" title="메일을 확인해 주세요">
            이 이메일로 가입한 계정이 있다면 몇 분 안에 재설정 메일이 도착해요. 메일이 오지 않으면 스팸함을 확인하고 다시 요청해 주세요. 다시 요청하면 이전 링크는 쓸 수 없어요.
          </State>
          {mailbox.data?.enabled && (
            <Link to={`/dev/mailbox?to=${encodeURIComponent(email.trim().toLowerCase())}`} className="btn btn-tonal btn-block">
              <Icon name="inbox" size={20} /> 로컬 메일함 열기
            </Link>
          )}
          <button className="btn btn-block" onClick={() => setSent(false)}>다시 요청하기</button>
        </div>
      ) : (
        <form className="card" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="forgot-email">이메일</label>
            <input id="forgot-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error?.field('email')} required />
            {error?.field('email') && <span className="field-error">{error.field('email')}</span>}
          </div>
          {error && !error.errors && <p className="field-error" role="alert">{error.message}</p>}
          <button className="btn btn-filled btn-block mt" disabled={busy || !email.trim()}>
            {busy ? <span className="spinner" /> : '재설정 링크 받기'}
          </button>
        </form>
      )}
    </Screen>
  )
}

/** 메일의 링크로 들어와 새 비밀번호를 정한다. 성공하면 모든 기기에서 로그아웃된다. */
export function ResetPassword() {
  const [token] = useSearchParam('token', '')
  const toast = useToast()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const mismatch = confirm.length > 0 && confirm !== password
  if (!token)
    return (
      <Screen title="비밀번호 재설정" compact narrow>
        <State icon="info" title="링크가 올바르지 않아요" action={<Link to="/forgot-password" className="btn btn-filled">다시 요청하기</Link>}>
          메일에 있는 링크를 그대로 열어 주세요.
        </State>
      </Screen>
    )
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api('/auth/password-resets', { method: 'POST', body: { token, password } })
      toast('비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요')
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err as ApiError)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Screen title="새 비밀번호" subtitle="바꾸면 모든 기기에서 로그아웃돼요" compact narrow>
      <form className="card" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="reset-pw">새 비밀번호</label>
          <input id="reset-pw" className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error?.field('password')} />
          <span className={error?.field('password') ? 'field-error' : 'field-hint'}>{error?.field('password') ?? '8자 이상, 영문과 숫자를 섞어 주세요'}</span>
        </div>
        <div className="field">
          <label htmlFor="reset-confirm">새 비밀번호 확인</label>
          <input id="reset-confirm" className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={mismatch} />
          {mismatch && <span className="field-error">새 비밀번호와 달라요</span>}
        </div>
        {error && !error.errors && (
          <p className="field-error" role="alert">
            {error.message} {error.code === 'RESET_TOKEN_INVALID' && <Link to="/forgot-password" style={{ color: 'var(--primary)', fontWeight: 700 }}>다시 요청하기</Link>}
          </p>
        )}
        <button className="btn btn-filled btn-block mt" disabled={busy || !password || !confirm || mismatch}>
          {busy ? <span className="spinner" /> : '비밀번호 바꾸기'}
        </button>
      </form>
    </Screen>
  )
}

/** 로컬 메일함: SMTP를 설정하지 않았을 때 서버가 보낸 메일을 같은 PC에서만 볼 수 있다 */
export function DevMailbox() {
  const [to, setTo] = useSearchParam('to', '')
  const [input, setInput] = useState(to)
  const status = useApi<{ enabled: boolean }>('/dev/mailbox/status')
  const { data, error, reload } = useApi<{ id: string; at: string; subject: string; text: string }[]>(to ? `/dev/mailbox?to=${encodeURIComponent(to)}` : null)
  if (status.data && !status.data.enabled)
    return (
      <Screen title="로컬 메일함" compact narrow>
        <State icon="inbox" title="로컬 메일함을 쓸 수 없어요">실제 메일 서버(SMTP)를 설정했거나, 서버와 다른 PC에서 접속했어요.</State>
      </Screen>
    )
  return (
    <Screen title="로컬 메일함" subtitle="메일 서버 없이 사용할 때 서버가 보낸 메일이 여기에 쌓여요" compact narrow>
      <form className="card row" style={{ gap: 8 }} onSubmit={(e) => (e.preventDefault(), setTo(input.trim().toLowerCase()))}>
        <input className="input" type="email" value={input} onChange={(e) => setInput(e.target.value)} placeholder="받는 이메일" aria-label="받는 이메일" />
        <button className="btn btn-filled" style={{ flex: '0 0 auto' }}>열기</button>
      </form>
      {error && <p className="field-error mt">{error.message}</p>}
      {to && data && data.length === 0 && <State icon="inbox" title="받은 메일이 없어요" action={<button className="btn btn-tonal" onClick={reload}>새로 고침</button>} />}
      <div className="stack mt">
        {data?.map((m) => (
          <article key={m.id} className="card">
            <div className="muted small">{new Date(m.at).toLocaleString('ko-KR')}</div>
            <h3 style={{ margin: '4px 0 10px' }}>{m.subject}</h3>
            <p style={{ whiteSpace: 'pre-wrap', margin: 0, lineHeight: 1.6 }}>
              {m.text.split(/(https?:\/\/\S+)/).map((part, i) =>
                /^https?:\/\//.test(part) ? (
                  <a key={i} href={part} style={{ color: 'var(--primary)', fontWeight: 700, wordBreak: 'break-all' }}>{part}</a>
                ) : (
                  <span key={i}>{part}</span>
                ),
              )}
            </p>
          </article>
        ))}
      </div>
    </Screen>
  )
}
