import { useState, type FormEvent } from 'react'
import { ApiError } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Link, navigate, useSearchParam } from '../lib/router'
import { Icon } from '../ui/icons'
import { Screen, useToast } from '../ui/kit'

const QUICK_ACCOUNTS = [
  { email: 'me@sandeul.test', label: '일반 회원', desc: '오늘의한잔' },
  { email: 'admin@sandeul.test', label: '관리자', desc: '운영지기' },
  { email: 'master@sandeul.test', label: '마스터', desc: '산들마스터' },
]

export function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const { login, signup } = useAuth()
  const toast = useToast()
  const [next] = useSearchParam('next', '/')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [terms, setTerms] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/'

  const done = (nickname: string) => {
    toast(`${nickname}님, 반가워요`)
    navigate(safeNext, { replace: true })
  }
  const submit = async (e?: FormEvent, accountEmail?: string) => {
    e?.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const user =
        mode === 'login' || accountEmail
          ? await login(accountEmail ?? email, accountEmail ? 'sandeul1234' : password)
          : await signup({ email, nickname, password, termsAgreed: terms, marketingAgreed: marketing })
      done(user.nickname)
    } catch (err) {
      setError(err as ApiError)
    } finally {
      setBusy(false)
    }
  }
  const fieldErr = (f: string) => error?.field(f)

  return (
    <Screen title={mode === 'login' ? '로그인' : '회원가입'} subtitle={mode === 'login' ? '즐겨찾기·내 홈바·커뮤니티를 이용하려면 로그인해 주세요' : '가상 정보로 가입 절차를 체험해 보세요'} compact narrow>
      <p className="card" role="note"><strong>개인정보 보호 안내</strong><br />실제 이메일이나 비밀번호를 입력하지 마세요. 로그인 화면 아래의 빠른 로그인으로 체험할 수 있어요.</p>
      <form className="card" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="email">이메일</label>
          <input id="email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fieldErr('email')} required />
          {fieldErr('email') && <span className="field-error">{fieldErr('email')}</span>}
        </div>
        {mode === 'signup' && (
          <div className="field">
            <label htmlFor="nickname">닉네임</label>
            <input id="nickname" className="input" autoComplete="nickname" value={nickname} maxLength={20} onChange={(e) => setNickname(e.target.value)} aria-invalid={!!fieldErr('nickname')} />
            {fieldErr('nickname') ? <span className="field-error">{fieldErr('nickname')}</span> : <span className="field-hint">2~20자, 다른 회원과 겹칠 수 없어요</span>}
          </div>
        )}
        <div className="field">
          <label htmlFor="password">비밀번호</label>
          <input id="password" className="input" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!fieldErr('password')} />
          {fieldErr('password') ? <span className="field-error">{fieldErr('password')}</span> : mode === 'signup' && <span className="field-hint">8자 이상, 영문과 숫자를 섞어 주세요</span>}
        </div>
        {mode === 'signup' && (
          <div className="mt">
            <label className="check"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /> <span><b>[필수]</b> 이용약관·개인정보 처리 방침에 동의해요</span></label>
            <p className="muted small" style={{ margin: '2px 0 10px 30px', lineHeight: 1.55 }}>입력한 내용은 브라우저 또는 로컬 서버에 저장돼요.</p>
            <label className="check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> <span>[선택] 새 레시피 소식 받기</span></label>
            <p className="muted small" style={{ margin: '2px 0 0 30px', lineHeight: 1.55 }}>동의하지 않아도 모든 기능을 쓸 수 있고, 설정에서 언제든 그만 받을 수 있어요.</p>
            {fieldErr('terms') && <span className="field-error">{fieldErr('terms')}</span>}
          </div>
        )}
        {error && !error.errors && <p className="field-error mt" role="alert">{error.message}</p>}
        <button className="btn btn-filled btn-block mt" disabled={busy}>
          {busy ? <span className="spinner" /> : mode === 'login' ? '로그인' : '가입하기'}
        </button>
        <p className="center small muted mt">
          {mode === 'login' ? (
            <><Link to="/forgot-password" style={{ color: 'var(--primary)', fontWeight: 700 }}>비밀번호를 잊으셨나요?</Link><br />계정이 없나요? <Link to={`/signup?next=${encodeURIComponent(safeNext)}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>회원가입</Link></>
          ) : (
            <>이미 가입했나요? <Link to={`/login?next=${encodeURIComponent(safeNext)}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>로그인</Link></>
          )}
        </p>
      </form>

      {mode === 'login' && (
        <>
          <div className="subheader"><h3>빠른 로그인</h3></div>
          <div className="list">
            {QUICK_ACCOUNTS.map((d) => (
              <button key={d.email} className="list-item" disabled={busy} onClick={() => submit(undefined, d.email)}>
                <span className="list-item-icon"><Icon name={d.label === '일반 회원' ? 'user' : 'shield'} size={20} /></span>
                <span className="list-item-body">
                  <span className="list-item-title">{d.label}</span>
                  <span className="list-item-sub">{d.desc}</span>
                </span>
                <Icon name="chevron" size={20} />
              </button>
            ))}
          </div>
        </>
      )}
    </Screen>
  )
}
