import { useEffect, useRef, useState } from 'react'
import { api, invalidate, useApi } from '../lib/api'
import { date, timeAgo } from '../lib/format'
import { Link, currentSearch, navigate, useParams } from '../lib/router'
import type { Chat as ChatData, ChatSummary, Ticket, TicketState, TicketSummary } from '../lib/types'
import { Icon } from '../ui/icons'
import { ErrorState, Loading, Screen, State, useToast } from '../ui/kit'

export const TICKET_STATE: Record<TicketState, { label: string; cls: string }> = {
  open: { label: '접수', cls: 'badge' },
  in_progress: { label: '확인 중', cls: 'badge badge-warn' },
  resolved: { label: '답변 완료', cls: 'badge badge-success' },
}
export function TicketBadge({ t }: { t: TicketSummary }) {
  if (t.state === 'open' && t.aiReplyState === 'complete') return <span className="badge badge-primary">AI 답변</span>
  const s = TICKET_STATE[t.state]
  return <span className={s.cls}>{s.label}</span>
}

export function Support() {
  const chats = useApi<ChatSummary[]>('/support/chats')
  const tickets = useApi<TicketSummary[]>('/support/tickets')
  return (
    <Screen title="고객 지원" subtitle="궁금한 점은 상담 도우미에게, 해결이 안 되면 운영팀에 문의를 남겨 주세요" compact narrow back="/me">
      <div className="btn-row">
        <Link to="/support/chats/new" className="btn btn-filled"><Icon name="chat" size={20} /> 상담 시작</Link>
        <Link to="/support/tickets/new" className="btn btn-tonal"><Icon name="edit" size={20} /> 문의 남기기</Link>
      </div>

      <div className="subheader"><h2>내 문의</h2></div>
      {tickets.error && <ErrorState error={tickets.error} retry={tickets.reload} />}
      {!tickets.data && !tickets.error && <Loading rows={2} />}
      {tickets.data?.length === 0 && <div className="card"><State icon="inbox" title="남긴 문의가 없어요">문의를 남기면 AI가 먼저 답하고, 운영팀이 이어서 확인해요.</State></div>}
      {tickets.data && tickets.data.length > 0 && (
        <div className="list">
          {tickets.data.map((t) => (
            <Link key={t.id} to={`/support/tickets/${t.id}`} className="list-item">
              <span className="list-item-body">
                <span className="list-item-title">{t.title}</span>
                <span className="list-item-sub">{date(t.createdAt)} 접수</span>
              </span>
              <TicketBadge t={t} />
            </Link>
          ))}
        </div>
      )}

      <div className="subheader"><h2>상담 기록</h2></div>
      {chats.data?.length === 0 && <div className="card"><State icon="chat" title="상담 기록이 없어요">재료를 알려 주면 만들 수 있는 칵테일도 찾아 드려요.</State></div>}
      {chats.data && chats.data.length > 0 && (
        <div className="list">
          {chats.data.map((c) => (
            <Link key={c.id} to={`/support/chats/${c.id}`} className="list-item">
              <span className="list-item-icon"><Icon name="chat" size={20} /></span>
              <span className="list-item-body">
                <span className="list-item-title">{c.title}</span>
                <span className="list-item-sub">{c.lastMessage}</span>
              </span>
              <span className="list-item-end">{timeAgo(c.updatedAt)}</span>
            </Link>
          ))}
        </div>
      )}
    </Screen>
  )
}

const SUGGESTIONS = ['진이랑 토닉 워터, 라임이 있어요', '오늘 뭐 마실까?', '비밀번호는 어디서 바꿔요?', '도수 표시는 어떻게 계산해요?']

export function Chat() {
  const { id } = useParams()
  const toast = useToast()
  const { data, mutate } = useApi<ChatData>(id ? `/support/chats/${id}` : null)
  const [text, setText] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const messages = data?.messages ?? []
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, pending])

  const send = async (content: string) => {
    if (!content.trim() || pending) return
    setPending(content)
    setText('')
    try {
      if (!id) {
        const chat = await api<ChatData>('/support/chats', { method: 'POST', body: { content } })
        invalidate('/support/chats')
        navigate(`/support/chats/${chat.id}`, { replace: true })
      } else {
        mutate(await api<ChatData>(`/support/chats/${id}/messages`, { method: 'POST', body: { content } }))
      }
    } catch (e) {
      toast((e as Error).message)
      setText(content)
    } finally {
      setPending(null)
    }
  }
  const escalate = async () => {
    const r = await api<{ ticketId: string }>(`/support/chats/${id}/ticket`, { method: 'POST' })
    invalidate('/support')
    toast('대화 내용을 문의로 접수했어요')
    navigate(`/support/tickets/${r.ticketId}`)
  }

  return (
    <Screen title={data?.title ?? '상담 도우미'} hero={false} back="/support" narrow>
      <div className="chat">
        <div className="bubble bot">안녕하세요, 산들 상담 도우미예요. 칵테일 추천, 재료, 사용 방법을 물어보세요.</div>
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.role === 'user' ? 'me' : 'bot'}`}>{m.content}</div>
        ))}
        {pending && (
          <>
            <div className="bubble me">{pending}</div>
            <div className="bubble bot"><span className="typing"><i /><i /><i /></span></div>
          </>
        )}
        <div ref={endRef} />
      </div>
      {messages.length === 0 && !pending && (
        <div className="chips chips-wrap mt">
          {SUGGESTIONS.map((s) => <button key={s} className="chip chip-sm" onClick={() => send(s)}>{s}</button>)}
        </div>
      )}
      {id && data && (
        <div className="center mt">
          {data.ticketId ? (
            <Link to={`/support/tickets/${data.ticketId}`} className="btn btn-text btn-sm">접수한 문의 보기</Link>
          ) : (
            <button className="btn btn-text btn-sm" onClick={escalate}><Icon name="inbox" size={18} /> 운영팀에 문의 남기기</button>
          )}
        </div>
      )}
      <p className="muted small center" style={{ margin: '14px 8px 0', lineHeight: 1.5 }}>
        답변을 만들기 위해 질문과 이 상담의 대화 기록이 상담 AI에 전달돼요. 개인정보는 적지 말아 주세요.
      </p>
      <form className="action-bar" style={{ borderRadius: 30, padding: 6, marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); send(text) }}>
        <input className="input" style={{ background: 'transparent', minHeight: 44 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="메시지 입력" aria-label="메시지" maxLength={2000} />
        <button className="btn btn-filled" style={{ flex: '0 0 auto', width: 48, padding: 0 }} aria-label="보내기" disabled={!text.trim() || !!pending}>
          <Icon name="send" size={20} />
        </button>
      </form>
      <style>{`
        .chat { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; }
        .bubble { max-width: 82%; padding: 12px 16px; border-radius: 22px; white-space: pre-wrap; line-height: 1.55; }
        .bubble.bot { align-self: flex-start; background: var(--surface); box-shadow: var(--shadow); border-bottom-left-radius: 8px; }
        .bubble.me { align-self: flex-end; background: var(--primary); color: var(--on-primary); border-bottom-right-radius: 8px; }
        .typing { display: inline-flex; gap: 4px; }
        .typing i { width: 7px; height: 7px; border-radius: 50%; background: var(--text-3); animation: blink 1s infinite; }
        .typing i:nth-child(2) { animation-delay: .15s } .typing i:nth-child(3) { animation-delay: .3s }
        @keyframes blink { 50% { opacity: .2 } }
      `}</style>
    </Screen>
  )
}

export function TicketNew() {
  const toast = useToast()
  const [title, setTitle] = useState(() => new URLSearchParams(currentSearch()).get('title')?.slice(0, 120) ?? '')
  const [body, setBody] = useState(() => new URLSearchParams(currentSearch()).get('body')?.slice(0, 5000) ?? '')
  const [busy, setBusy] = useState(false)
  return (
    <Screen title="문의 남기기" hero={false} back="/support" narrow>
      <p className="muted" style={{ margin: '0 4px 16px' }}>문의는 나와 운영팀만 볼 수 있어요. 접수하면 AI가 먼저 답변을 남겨요.</p>
      <div className="card">
        <div className="field"><label htmlFor="t-title">제목</label><input id="t-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="예: 사진 업로드가 실패해요" /></div>
        <div className="field"><label htmlFor="t-body">내용</label><textarea id="t-body" className="textarea" value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} placeholder="어떤 화면에서 무엇을 했을 때 생긴 일인지 적어 주세요" /><span className="field-hint" style={{ textAlign: 'right' }}>{body.length}/5000</span></div>
      </div>
      <div className="action-bar">
        <button className="btn btn-filled" disabled={!title.trim() || !body.trim() || busy} onClick={async () => {
          setBusy(true)
          try {
            const t = await api<Ticket>('/support/tickets', { method: 'POST', body: { title, body } })
            invalidate('/support')
            toast('문의를 접수했어요')
            navigate(`/support/tickets/${t.id}`, { replace: true })
          } catch (e) {
            toast((e as Error).message)
          } finally {
            setBusy(false)
          }
        }}>{busy ? <span className="spinner" /> : '접수하기'}</button>
      </div>
    </Screen>
  )
}

export function TicketDetail() {
  const { id } = useParams()
  const { data: t, error, reload } = useApi<Ticket>(`/support/tickets/${id}`)
  // AI 답변 준비 중이면 잠시 뒤 다시 확인한다
  useEffect(() => {
    if (t?.aiReplyState !== 'pending') return
    const timer = setTimeout(reload, 1500)
    return () => clearTimeout(timer)
  }, [t, reload])
  return (
    <Screen title="문의" hero={false} back="/support" narrow>
      {error && <ErrorState error={error} retry={reload} />}
      {!t && !error && <Loading />}
      {t && <TicketThread t={t} />}
    </Screen>
  )
}

export function TicketThread({ t }: { t: Ticket }) {
  return (
    <div className="stack">
      <div className="card">
        <div className="row between"><TicketBadge t={t} /><span className="muted small">{date(t.createdAt)}</span></div>
        <h1 style={{ fontSize: '1.35rem', margin: '12px 0 8px' }}>{t.title}</h1>
        <div className="prose muted">{t.body}</div>
      </div>
      {t.aiReplyState === 'pending' && (
        <div className="card row" style={{ gap: 12 }}><span className="spinner" style={{ color: 'var(--primary)' }} /> AI 답변을 준비하고 있어요</div>
      )}
      {t.aiReplyState === 'failed' && <div className="card badge-warn">자동 답변이 늦어지고 있어요. 운영팀이 직접 확인할게요.</div>}
      {t.comments.map((c) => (
        <div key={c.id} className="card" style={c.source === 'staff' ? { borderLeft: '4px solid var(--primary)' } : undefined}>
          <div className="row between">
            <span className="row" style={{ gap: 8, fontWeight: 700 }}>
              <span className="list-item-icon" style={{ width: 32, height: 32, borderRadius: 11 }}><Icon name={c.source === 'ai' ? 'sparkle' : 'shield'} size={18} /></span>
              {c.source === 'ai' ? 'AI 자동 답변' : '운영팀'}
            </span>
            <span className="muted small">{timeAgo(c.createdAt)}</span>
          </div>
          <div className="prose mt" style={{ marginTop: 10 }}>{c.body}</div>
        </div>
      ))}
    </div>
  )
}
