import { useState } from 'react'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { Settings as S, ThemeMode } from '../lib/settings'
import { Link } from '../lib/router'
import { STATIC, resetLocalData } from '../lib/env'
import type { AuthResponse } from '../lib/types'
import { Screen, Segmented, Sheet, useToast } from '../ui/kit'

const SIZES: [number, string][] = [
  [0.9, '작게'],
  [1, '보통'],
  [1.12, '크게'],
  [1.25, '아주 크게'],
]

export function Settings({ settings, onChange }: { settings: S; onChange: (p: Partial<S>) => void }) {
  const { user, refresh, accept } = useAuth()
  const toast = useToast()
  const [nickOpen, setNickOpen] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)

  return (
    <Screen title="설정" compact narrow back>
      <div className="subheader" style={{ marginTop: 0 }}><span className="label">화면</span></div>
      <div className="card stack" style={{ gap: 18 }}>
        <div>
          <div className="small" style={{ fontWeight: 700, marginBottom: 8 }}>테마</div>
          <Segmented<ThemeMode> label="테마" value={settings.theme} options={[['system', '시스템'], ['light', '라이트'], ['dark', '다크']]} onChange={(theme) => onChange({ theme })} />
        </div>
        <div>
          <div className="small" style={{ fontWeight: 700, marginBottom: 8 }}>글자 크기</div>
          <Segmented label="글자 크기" value={String(settings.fontScale)} options={SIZES.map(([v, l]) => [String(v), l])} onChange={(v) => onChange({ fontScale: Number(v) })} />
        </div>
        <label className="row between" style={{ cursor: 'pointer' }}>
          <span>
            <span style={{ fontWeight: 600 }}>움직임 줄이기</span>
            <span className="muted small" style={{ display: 'block' }}>화면 전환 애니메이션을 끕니다</span>
          </span>
          <input type="checkbox" role="switch" className="switch" checked={settings.reduceMotion} onChange={(e) => onChange({ reduceMotion: e.target.checked })} />
        </label>
      </div>
      <p className="muted small" style={{ margin: '8px 6px 0' }}>화면 설정은 이 기기에 저장돼요.</p>
      {STATIC && (
        <div className="card mt">
          <div style={{ fontWeight: 700, marginBottom: 6 }}>저장 데이터</div>
          <p className="muted small" style={{ margin: '0 0 12px', lineHeight: 1.6 }}>
            산들은 서버 없이 브라우저 안에서 돌아가고, 가입 · 글 · 댓글은 이 브라우저에만 저장돼요. 처음 상태로 되돌릴 수 있어요.
          </p>
          <button
            className="btn btn-tonal btn-sm"
            onClick={async () => {
              if (!confirm('이 브라우저에 저장된 데이터를 모두 지우고 처음 상태로 되돌릴까요?')) return
              await resetLocalData()
              localStorage.removeItem('sandeul.settings')
              location.replace(location.pathname)
            }}
          >
            저장 데이터 초기화
          </button>
        </div>
      )}

      {user && (
        <>
          <div className="subheader"><span className="label">계정</span></div>
          <div className="list">
            <button className="list-item" onClick={() => setNickOpen(true)}>
              <span className="list-item-body"><span className="list-item-title">닉네임</span><span className="list-item-sub">{user.nickname}</span></span>
            </button>
            <div className="list-item"><span className="list-item-body"><span className="list-item-title">이메일</span><span className="list-item-sub">{user.email}</span></span></div>
            <button className="list-item" onClick={() => setPwOpen(true)}>
              <span className="list-item-body"><span className="list-item-title">비밀번호 변경</span></span>
            </button>
          </div>

          <div className="subheader"><span className="label">개인정보</span></div>
          <div className="list">
            <label className="list-item" style={{ cursor: 'pointer' }}>
              <span className="list-item-body">
                <span className="list-item-title">소식 받기</span>
                <span className="list-item-sub">새 기능 · 이벤트 · 추천 레시피 소식을 이메일로 받기 (선택)</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                aria-label="소식 받기"
                checked={user.marketingAgreed}
                onChange={async (e) => {
                  const agreed = e.target.checked
                  try {
                    await api('/me/marketing', { method: 'PATCH', body: { agreed } })
                    await refresh()
                    toast(agreed ? '소식 받기에 동의했어요' : '이제 소식을 보내지 않아요')
                  } catch (e) {
                    toast((e as Error).message)
                    await refresh()
                  }
                }}
              />
            </label>
          </div>
          <div className="card mt">
            <div style={{ fontWeight: 700, marginBottom: 6 }}>회원 탈퇴</div>
            <p className="muted small" style={{ margin: '0 0 12px', lineHeight: 1.6 }}>
              탈퇴는 고객 지원 문의로 요청해 주세요. 운영팀이 확인한 뒤 계정과 개인정보를 지우고 결과를 문의에 답해 드려요. 법령에 따라 보관해야 하는 정보는 그 기간 동안만 보관해요.
            </p>
            <Link to={`/support/tickets/new?title=${encodeURIComponent('회원 탈퇴 요청')}&body=${encodeURIComponent('회원 탈퇴를 요청해요.')}`} className="btn btn-tonal btn-sm">탈퇴 요청하기</Link>
          </div>
        </>
      )}


      {user && (
        <>
          <NicknameSheet open={nickOpen} onClose={() => setNickOpen(false)} initial={user.nickname} onSaved={async () => { await refresh(); toast('닉네임을 바꿨어요') }} />
          <PasswordSheet open={pwOpen} onClose={() => setPwOpen(false)} onSaved={(r) => { accept(r); toast('비밀번호를 바꿨어요. 다른 기기에서는 로그아웃됐어요') }} />
        </>
      )}
    </Screen>
  )
}

function NicknameSheet({ open, onClose, initial, onSaved }: { open: boolean; onClose: () => void; initial: string; onSaved: () => void }) {
  const [v, setV] = useState(initial)
  const [err, setErr] = useState('')
  return (
    <Sheet open={open} onClose={onClose} title="닉네임 바꾸기">
      <div className="field">
        <input className="input" value={v} maxLength={20} onChange={(e) => setV(e.target.value)} aria-label="새 닉네임" aria-invalid={!!err} autoFocus />
        {err && <span className="field-error">{err}</span>}
      </div>
      <div className="btn-row mt">
        <button className="btn" onClick={onClose}>취소</button>
        <button className="btn btn-filled" onClick={async () => {
          try {
            await api('/me', { method: 'PATCH', body: { nickname: v } })
            onSaved()
            onClose()
          } catch (e) {
            setErr((e as ApiError).field('nickname') ?? (e as Error).message)
          }
        }}>저장</button>
      </div>
    </Sheet>
  )
}

function PasswordSheet({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (r: AuthResponse) => void }) {
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [err, setErr] = useState<ApiError | null>(null)
  const mismatch = confirm.length > 0 && confirm !== next
  return (
    <Sheet open={open} onClose={onClose} title="비밀번호 변경">
      <div className="field"><label htmlFor="pw-cur">현재 비밀번호</label><input id="pw-cur" className="input" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" />{err?.field('currentPassword') && <span className="field-error">{err.field('currentPassword')}</span>}</div>
      <div className="field"><label htmlFor="pw-new">새 비밀번호</label><input id="pw-new" className="input" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /><span className={err?.field('newPassword') ? 'field-error' : 'field-hint'}>{err?.field('newPassword') ?? '8자 이상, 영문과 숫자를 섞어 주세요. 바꾸면 다른 기기에서는 로그아웃돼요'}</span></div>
      <div className="field"><label htmlFor="pw-confirm">새 비밀번호 확인</label><input id="pw-confirm" className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" aria-invalid={mismatch} />{mismatch && <span className="field-error">새 비밀번호와 달라요</span>}</div>
      <div className="btn-row mt">
        <button className="btn" onClick={onClose}>취소</button>
        <button className="btn btn-filled" disabled={!cur || !next || mismatch || !confirm} onClick={async () => {
          try {
            onSaved(await api<AuthResponse>('/me/password', { method: 'POST', body: { currentPassword: cur, newPassword: next } }))
            onClose()
            setCur(''); setNext(''); setConfirm(''); setErr(null)
          } catch (e) {
            setErr(e as ApiError)
          }
        }}>변경</button>
      </div>
    </Sheet>
  )
}
