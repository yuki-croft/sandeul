import { useEffect, useState } from 'react'
import { api, useApi } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { date, timeAgo } from '../../lib/format'
import { Link, Redirect, useLocation } from '../../lib/router'
import type { Board, BoardOpinions, ManagedUser, ModerationAction, Page, PostSummary, Report, SupportStats, Ticket, TicketSummary, TopicPost } from '../../lib/types'
import { Icon } from '../../ui/icons'
import { Avatar, ErrorState, Loading, Screen, SearchField, Segmented, Sheet, State, useDebounced, useToast } from '../../ui/kit'
import { TicketBadge, TicketThread } from '../support'

const TABS: [string, string][] = [
  ['support', '문의'],
  ['stats', '민원 통계'],
  ['community', '커뮤니티'],
  ['opinions', '게시판 여론'],
  ['users', '회원'],
]

export function Admin() {
  const { pathname } = useLocation()
  const tab = pathname.split('/')[2]
  if (!tab) return <Redirect to="/admin/support" />
  return (
    <Screen title="운영 관리" subtitle="문의 · 통계 · 커뮤니티 · 회원을 한곳에서" compact>
      <div className="chips" role="tablist" aria-label="운영 메뉴">
        {TABS.map(([k, label]) => (
          <Link key={k} to={`/admin/${k}`} replace role="tab" className="chip" aria-selected={tab === k}>{label}</Link>
        ))}
      </div>
      <div className="mt">
        {tab === 'support' && <AdminSupport />}
        {tab === 'stats' && <AdminStats />}
        {tab === 'community' && <AdminCommunity />}
        {tab === 'opinions' && <AdminOpinions />}
        {tab === 'users' && <AdminUsers />}
      </div>
    </Screen>
  )
}

/* ── 문의 ───────────────────────────────────────────────────────────────── */
function AdminSupport() {
  const [state, setState] = useState('')
  const list = useApi<TicketSummary[]>(`/admin/tickets${state ? `?state=${state}` : ''}`)
  const [open, setOpen] = useState<string | null>(null)
  return (
    <>
      <Segmented label="처리 상태" value={state} options={[['', '전체'], ['open', '접수'], ['in_progress', '확인 중'], ['resolved', '완료']]} onChange={setState} />
      <div className="mt">
        {list.error && <ErrorState error={list.error} retry={list.reload} />}
        {!list.data && <Loading />}
        {list.data?.length === 0 && <State icon="inbox" title="해당 문의가 없어요" />}
        {list.data && list.data.length > 0 && (
          <div className="list">
            {list.data.map((t) => (
              <button key={t.id} className="list-item" onClick={() => setOpen(t.id)}>
                <span className="list-item-body">
                  <span className="list-item-title">{t.title}</span>
                  <span className="list-item-sub">{t.author?.nickname} · {timeAgo(t.createdAt)}</span>
                </span>
                <TicketBadge t={t} />
              </button>
            ))}
          </div>
        )}
      </div>
      <AdminTicketSheet id={open} onClose={() => setOpen(null)} onChanged={list.reload} />
    </>
  )
}

function AdminTicketSheet({ id, onClose, onChanged }: { id: string | null; onClose: () => void; onChanged: () => void }) {
  const toast = useToast()
  const { data: t, mutate } = useApi<Ticket>(id ? `/support/tickets/${id}` : null)
  const [reply, setReply] = useState('')
  useEffect(() => {
    setReply('')
  }, [id])
  return (
    <Sheet open={!!id} onClose={onClose} title="문의 처리" wide>
      {!t ? <Loading /> : (
        <div className="stack">
          <div className="muted small center">{t.author.nickname} · {date(t.createdAt)} · {t.groups.map((g) => `#${g.title}`).join(' ') || '분류 대기'}</div>
          <TicketThread t={t} />
          <div className="field">
            <label htmlFor="reply">운영팀 답변</label>
            <textarea id="reply" className="textarea" style={{ minHeight: 100 }} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="답변은 문의자에게 알림으로 전달돼요" />
          </div>
          <div className="btn-row">
            <select className="select" style={{ flex: 1 }} value={t.state} aria-label="처리 상태" onChange={async (e) => { mutate(await api<Ticket>(`/admin/tickets/${t.id}`, { method: 'PATCH', body: { state: e.target.value } })); onChanged() }}>
              <option value="open">접수</option>
              <option value="in_progress">확인 중</option>
              <option value="resolved">답변 완료</option>
            </select>
            <button className="btn btn-filled" disabled={!reply.trim()} onClick={async () => {
              mutate(await api<Ticket>(`/admin/tickets/${t.id}/comments`, { method: 'POST', body: { body: reply } }))
              setReply('')
              onChanged()
              toast('답변을 보냈어요')
            }}>답변 보내기</button>
          </div>
        </div>
      )}
    </Sheet>
  )
}

/* ── 민원 통계 ──────────────────────────────────────────────────────────── */
function AdminStats() {
  const [days, setDays] = useState('30')
  const { data, error, reload } = useApi<SupportStats>(`/admin/support/stats?days=${days}`)
  const [group, setGroup] = useState<{ id: string; title: string } | null>(null)
  const max = Math.max(1, ...(data?.groups.map((g) => g.ticketCount) ?? [1]))
  return (
    <>
      <Segmented label="기간" value={days} options={[['7', '7일'], ['30', '30일'], ['90', '90일']]} onChange={setDays} />
      {error && <ErrorState error={error} retry={reload} />}
      {data && (
        <>
          <div className="tile-grid mt" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className="tile"><div className="tile-num">{data.totalTickets}</div><div className="tile-label">전체 문의</div></div>
            <div className="tile"><div className="tile-num">{data.groups.length}</div><div className="tile-label">의견 묶음</div></div>
            <div className="tile"><div className="tile-num">{data.unclassifiedCount}</div><div className="tile-label">분류 대기</div></div>
          </div>
          <div className="subheader"><h2>비슷한 의견</h2><span className="muted small">한 문의가 여러 묶음에 들어갈 수 있어요</span></div>
          {data.groups.length === 0 ? <State icon="chart" title="이 기간에 묶인 의견이 없어요" /> : (
            <div className="list">
              {data.groups.map((g) => (
                <button key={g.id} className="list-item" style={{ alignItems: 'flex-start' }} onClick={() => setGroup(g)}>
                  <span className="list-item-body">
                    <span className="row between"><span className="list-item-title">{g.title}</span><b style={{ color: 'var(--primary)' }}>{g.ticketCount}건</b></span>
                    <span className="list-item-sub">{g.summary}</span>
                    <span className="bar" style={{ marginTop: 10 }}><span style={{ width: `${(g.ticketCount / max) * 100}%`, background: 'var(--primary)', borderRadius: 8 }} /></span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <GroupSheet group={group} onClose={() => setGroup(null)} />
    </>
  )
}
function GroupSheet({ group, onClose }: { group: { id: string; title: string } | null; onClose: () => void }) {
  const { data } = useApi<(TicketSummary & { body: string })[]>(group ? `/admin/support/stats/${group.id}/tickets` : null)
  return (
    <Sheet open={!!group} onClose={onClose} title={group?.title} sub="이 의견의 근거 문의" wide>
      {!data ? <Loading /> : (
        <div className="list" style={{ boxShadow: 'none', background: 'var(--surface-2)' }}>
          {data.map((t) => (
            <div key={t.id} className="list-item" style={{ alignItems: 'flex-start' }}>
              <span className="list-item-body"><span className="list-item-title">{t.title}</span><span className="list-item-sub">{t.body}</span><span className="small muted">{t.author?.nickname} · {date(t.createdAt)}</span></span>
            </div>
          ))}
        </div>
      )}
    </Sheet>
  )
}

/* ── 커뮤니티 ───────────────────────────────────────────────────────────── */
function AdminCommunity() {
  const [view, setView] = useState<'reports' | 'posts' | 'boards'>('reports')
  return (
    <>
      <Segmented label="커뮤니티 운영" value={view} options={[['reports', '신고'], ['posts', '게시물'], ['boards', '게시판']]} onChange={setView} />
      <div className="mt">{view === 'reports' ? <Reports /> : view === 'posts' ? <Posts /> : <Boards />}</div>
    </>
  )
}
function Reports() {
  const toast = useToast()
  const [state, setState] = useState('open')
  const { data, reload } = useApi<Report[]>(`/admin/reports?state=${state}`)
  const [open, setOpen] = useState<Report | null>(null)
  return (
    <>
      <div className="chips chips-wrap">
        {[['open', '처리 대기'], ['actioned', '숨김 처리'], ['dismissed', '기각'], ['all', '전체']].map(([k, l]) => (
          <button key={k} className="chip chip-sm" aria-pressed={state === k} onClick={() => setState(k)}>{l}</button>
        ))}
      </div>
      <div className="mt">
        {!data ? <Loading /> : data.length === 0 ? <State icon="flag" title="신고가 없어요" /> : (
          <div className="list">
            {data.map((r) => (
              <button key={r.id} className="list-item" onClick={() => setOpen(r)}>
                <span className="list-item-icon" style={{ background: 'var(--danger-tonal)', color: 'var(--danger)' }}><Icon name="flag" size={20} /></span>
                <span className="list-item-body"><span className="list-item-title">{r.postTitle}</span><span className="list-item-sub">{r.reason} · {r.reporter} · {timeAgo(r.createdAt)}</span></span>
                <span className={`badge ${r.postStatus === 'hidden' ? 'badge-warn' : ''}`}>{r.postStatus === 'hidden' ? '숨김' : r.postStatus === 'deleted' ? '삭제됨' : '공개'}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <Sheet open={!!open} onClose={() => setOpen(null)} title="신고 처리" sub={open ? `사유: ${open.reason}` : undefined} wide>
        {open && (
          <div className="stack">
            <div className="card" style={{ background: 'var(--surface-2)', boxShadow: 'none' }}>
              <div className="small muted">신고 시점 원문 {open.snapshot ? `· ${date(open.snapshot.capturedAt)}` : ''}</div>
              <b style={{ display: 'block', margin: '6px 0' }}>{open.snapshot?.title ?? open.postTitle}</b>
              <div className="prose small">{open.snapshot?.body || '(본문 없음)'}</div>
            </div>
            <Link to={`/community/posts/${open.postId}`} className="btn btn-text btn-sm">현재 글 열기</Link>
            {open.state === 'open' ? (
              <div className="btn-row">
                <button className="btn" onClick={async () => { await api(`/admin/reports/${open.id}`, { method: 'PATCH', body: { state: 'dismissed' } }); toast('신고를 기각했어요'); setOpen(null); reload() }}>기각</button>
                <button className="btn btn-danger" onClick={async () => { await api(`/admin/reports/${open.id}`, { method: 'PATCH', body: { state: 'actioned' } }); toast('글을 숨겼어요'); setOpen(null); reload() }}>글 숨기기</button>
              </div>
            ) : <p className="center muted small">{open.state === 'actioned' ? '숨김 처리' : '기각'}된 신고예요 · {open.handledAt && date(open.handledAt)}</p>}
          </div>
        )}
      </Sheet>
    </>
  )
}
function Posts() {
  const toast = useToast()
  const [q, setQ] = useState('')
  const dq = useDebounced(q)
  const [hidden, setHidden] = useState(false)
  const { data, reload } = useApi<Page<PostSummary>>(`/admin/posts?q=${encodeURIComponent(dq)}${hidden ? '&hidden=1' : ''}`)
  return (
    <>
      <SearchField value={q} onChange={setQ} placeholder="제목·작성자 검색" />
      <label className="check"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> 숨긴 글만 보기</label>
      {!data ? <Loading /> : (
        <div className="list">
          {data.items.map((p) => (
            <div key={p.id} className="list-item">
              <Link to={`/community/posts/${p.id}`} className="list-item-body">
                <span className="list-item-title">{p.title}</span>
                <span className="list-item-sub">{p.board === 'recipes' ? '레시피' : p.board === 'questions' ? '질문' : p.board} · {p.author.nickname} · {timeAgo(p.createdAt)}</span>
              </Link>
              <button className={`btn btn-sm ${p.hidden ? 'btn-tonal' : 'btn-danger'}`} onClick={async () => { await api(`/admin/posts/${p.id}`, { method: 'PATCH', body: { hidden: !p.hidden } }); toast(p.hidden ? '다시 공개했어요' : '숨겼어요'); reload() }}>
                {p.hidden ? '공개' : '숨김'}
              </button>
            </div>
          ))}
          {data.items.length === 0 && <State icon="search" title="글이 없어요" />}
        </div>
      )}
    </>
  )
}
function Boards() {
  const toast = useToast()
  const { data, reload } = useApi<Board[]>('/admin/boards')
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ key: '', name: '', description: '', kind: 'general' })
  return (
    <>
      <div className="list">
        {data?.map((b) => (
          <label key={b.key} className="list-item" style={{ cursor: 'pointer' }}>
            <span className="list-item-body">
              <span className="list-item-title">{b.name} <span className="badge">{b.kind === 'recipe' ? '레시피형' : '일반'}</span></span>
              <span className="list-item-sub">/{b.key} · {b.description || '설명 없음'}</span>
            </span>
            <input type="checkbox" role="switch" className="switch" checked={b.enabled} aria-label={`${b.name} 공개`} onChange={async (e) => { await api(`/admin/boards/${b.key}`, { method: 'PATCH', body: { enabled: e.target.checked } }); reload() }} />
          </label>
        ))}
      </div>
      <button className="btn btn-tonal btn-block mt" onClick={() => setAdding(true)}><Icon name="plus" size={20} /> 게시판 추가</button>
      <Sheet open={adding} onClose={() => setAdding(false)} title="게시판 추가">
        <div className="field"><label htmlFor="bk">키 (영문)</label><input id="bk" className="input" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value.toLowerCase() })} placeholder="예: column" /></div>
        <div className="field"><label htmlFor="bn">이름</label><input id="bn" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="예: 칼럼" /></div>
        <div className="field"><label htmlFor="bd">설명</label><input id="bd" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div className="field"><span className="field-label">종류</span><Segmented label="종류" value={form.kind} options={[['general', '일반'], ['recipe', '레시피형']]} onChange={(kind) => setForm({ ...form, kind })} /></div>
        <button className="btn btn-filled btn-block mt" onClick={async () => {
          try {
            await api('/admin/boards', { method: 'POST', body: form })
            toast('게시판을 만들었어요')
            setAdding(false)
            setForm({ key: '', name: '', description: '', kind: 'general' })
            reload()
          } catch (e) { toast((e as Error).message) }
        }}>만들기</button>
      </Sheet>
    </>
  )
}

/* ── 게시판 여론 ────────────────────────────────────────────────────────── */
const SENT = { positive: ['긍정', '#22a06b'], neutral: ['중립', '#9a9aa0'], negative: ['부정', '#e0302f'] } as const
function SentimentBar({ s }: { s: { positive: number; neutral: number; negative: number } }) {
  const total = Math.max(1, s.positive + s.neutral + s.negative)
  return (
    <div className="bar" style={{ height: 10 }} aria-label={`긍정 ${s.positive}, 중립 ${s.neutral}, 부정 ${s.negative}`}>
      {(['positive', 'neutral', 'negative'] as const).map((k) => <span key={k} style={{ width: `${(s[k] / total) * 100}%`, background: SENT[k][1] }} />)}
    </div>
  )
}
function AdminOpinions() {
  const { data } = useApi<BoardOpinions>('/admin/opinions')
  const [topic, setTopic] = useState<{ id: string; title: string } | null>(null)
  const posts = useApi<TopicPost[]>(topic ? `/admin/opinions/${topic.id}/posts` : null)
  if (!data) return <Loading />
  return (
    <>
      <div className="card">
        <div className="row between"><b>전체 글 {data.totalPosts}개</b><span className="muted small">분류 대기 {data.unclassifiedCount}</span></div>
        <div className="mt"><SentimentBar s={data.sentiment} /></div>
        <div className="row mt small" style={{ gap: 16 }}>
          {(['positive', 'neutral', 'negative'] as const).map((k) => (
            <span key={k} className="row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 4, background: SENT[k][1] }} />{SENT[k][0]} {data.sentiment[k]}</span>
          ))}
        </div>
      </div>
      <div className="subheader"><h2>주제별 여론</h2></div>
      <div className="list">
        {data.topics.map((t) => (
          <button key={t.id} className="list-item" style={{ alignItems: 'flex-start' }} onClick={() => setTopic(t)}>
            <span className="list-item-body">
              <span className="row between"><span className="list-item-title">{t.title}</span><b>{t.postCount}개</b></span>
              <span className="list-item-sub">{t.summary}</span>
              <div style={{ marginTop: 10 }}><SentimentBar s={t} /></div>
            </span>
          </button>
        ))}
      </div>
      <Sheet open={!!topic} onClose={() => setTopic(null)} title={topic?.title} wide>
        {!posts.data ? <Loading /> : (
          <div className="list" style={{ boxShadow: 'none', background: 'var(--surface-2)' }}>
            {posts.data.map((p) => (
              <Link key={p.id} to={`/community/posts/${p.id}`} className="list-item">
                <span className="list-item-body"><span className="list-item-title">{p.title}</span><span className="list-item-sub">{p.authorNickname} · {timeAgo(p.createdAt)}</span></span>
                {p.sentiment && <span className="badge" style={{ color: SENT[p.sentiment][1] }}>{SENT[p.sentiment][0]}</span>}
              </Link>
            ))}
          </div>
        )}
      </Sheet>
    </>
  )
}

/* ── 회원 ───────────────────────────────────────────────────────────────── */
const STATUS = { active: ['정상', 'badge-success'], suspended: ['정지', 'badge-warn'], banned: ['영구 정지', 'badge-danger'] } as const
const ROLE = { member: '회원', admin: '관리자', master: '마스터' }
const ACTION = { suspend: '임시 정지', ban: '영구 정지', restore: '정지 해제', grant_admin: '관리자 부여', revoke_admin: '관리자 회수' } as Record<string, string>

function AdminUsers() {
  const { user: me } = useAuth()
  const [q, setQ] = useState('')
  const dq = useDebounced(q)
  const [role, setRole] = useState('')
  const { data, reload } = useApi<ManagedUser[]>(`/admin/users?q=${encodeURIComponent(dq)}${role ? `&role=${role}` : ''}`)
  const [open, setOpen] = useState<ManagedUser | null>(null)
  return (
    <>
      <SearchField value={q} onChange={setQ} placeholder="이메일·닉네임 검색" />
      <div className="mt"><Segmented label="회원 종류" value={role} options={[['', '전체 회원'], ['staff', '운영진']]} onChange={setRole} /></div>
      <div className="mt">
        {!data ? <Loading /> : (
          <div className="list">
            {data.map((u) => (
              <button key={u.id} className="list-item" onClick={() => setOpen(u)} disabled={u.id === me?.id}>
                <Avatar name={u.nickname} />
                <span className="list-item-body">
                  <span className="list-item-title">{u.nickname} {u.role !== 'member' && <span className="badge badge-primary">{ROLE[u.role]}</span>}</span>
                  <span className="list-item-sub">{u.email}</span>
                </span>
                <span className={`badge ${STATUS[u.status][1]}`}>{STATUS[u.status][0]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <UserSheet user={open} onClose={() => setOpen(null)} onChanged={(u) => { setOpen(u); reload() }} />
    </>
  )
}
function UserSheet({ user, onClose, onChanged }: { user: ManagedUser | null; onClose: () => void; onChanged: (u: ManagedUser) => void }) {
  const { user: me } = useAuth()
  const toast = useToast()
  const history = useApi<ModerationAction[]>(user ? `/admin/users/${user.id}/actions` : null)
  const [action, setAction] = useState('suspend')
  const [days, setDays] = useState('7')
  const [reason, setReason] = useState('')
  useEffect(() => { setReason(''); setAction(user?.status === 'active' ? 'suspend' : 'restore') }, [user])
  if (!user) return null
  const options = [
    ...(user.status === 'active' ? [['suspend', '임시 정지'], ['ban', '영구 정지']] : [['restore', '정지 해제']]),
    ...(me?.role === 'master' && user.role !== 'master' ? [[user.role === 'admin' ? 'revoke_admin' : 'grant_admin', user.role === 'admin' ? '관리자 회수' : '관리자 부여']] : []),
  ] as [string, string][]
  return (
    <Sheet open onClose={onClose} title={user.nickname} sub={`${user.email} · ${ROLE[user.role]} · ${date(user.joinedAt)} 가입`} wide>
      <div className="stack">
        <div className="center"><span className={`badge ${STATUS[user.status][1]}`}>{STATUS[user.status][0]}{user.suspendedUntil ? ` · ${date(user.suspendedUntil)}까지` : ''}</span></div>
        {user.role === 'master' ? <p className="center muted">마스터 계정에는 조치할 수 없어요.</p> : (
          <>
            <Segmented label="조치" value={action} options={options} onChange={setAction} />
            {action === 'suspend' && <Segmented label="기간" value={days} options={[['1', '1일'], ['3', '3일'], ['7', '7일'], ['30', '30일']]} onChange={setDays} />}
            <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="조치 사유 (기록에 남아요)" maxLength={240} aria-label="조치 사유" />
            <button className={`btn btn-block ${['suspend', 'ban'].includes(action) ? 'btn-danger' : 'btn-filled'}`} disabled={!reason.trim()} onClick={async () => {
              try {
                const u = await api<ManagedUser>(`/admin/users/${user.id}/actions`, { method: 'POST', body: { action, reason, days: Number(days) } })
                toast(`${ACTION[action]} 처리했어요`)
                history.reload()
                onChanged(u)
              } catch (e) { toast((e as Error).message) }
            }}>{ACTION[action]}</button>
          </>
        )}
        <div className="subheader" style={{ marginTop: 12 }}><h3>조치 기록</h3></div>
        {history.data?.length === 0 && <p className="muted small center">기록이 없어요</p>}
        {history.data?.map((a) => (
          <div key={a.id} className="row small" style={{ gap: 10 }}>
            <span className="badge">{ACTION[a.action] ?? a.action}</span>
            <span style={{ flex: 1 }}>{a.reason}</span>
            <span className="muted">{a.actor} · {timeAgo(a.createdAt)}</span>
          </div>
        ))}
      </div>
    </Sheet>
  )
}
