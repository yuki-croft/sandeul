import { useState } from 'react'
import { api, invalidate, useApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { abvText, timeAgo } from '../lib/format'
import { Link, cocktailHref, currentPath, navigate, useParams } from '../lib/router'
import type { Comment, PostDetail } from '../lib/types'
import { Icon } from '../ui/icons'
import { Avatar, Confirm, ErrorState, Img, Loading, Screen, Sheet, useToast } from '../ui/kit'

export function Post() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const { data: p, error, reload, mutate } = useApi<PostDetail>(`/posts/${id}`)
  const comments = useApi<Comment[]>(`/posts/${id}/comments`)
  const [menu, setMenu] = useState(false)
  const [reporting, setReporting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const requireLogin = () => {
    if (user) return false
    navigate(`/login?next=${encodeURIComponent(currentPath())}`)
    return true
  }
  const like = async () => {
    if (!p || requireLogin()) return
    const r = await api<{ liked: boolean; likeCount: number }>(`/posts/${p.id}/like`, { method: p.likedByMe ? 'DELETE' : 'POST' })
    mutate({ ...p, likedByMe: r.liked, likeCount: r.likeCount })
  }
  const favorite = async () => {
    if (!p || requireLogin()) return
    const r = await api<{ isRecipeFavorite: boolean }>(`/posts/${p.id}/favorite`, { method: p.isRecipeFavorite ? 'DELETE' : 'POST' })
    mutate({ ...p, isRecipeFavorite: r.isRecipeFavorite })
    toast(r.isRecipeFavorite ? '레시피를 즐겨찾기에 담았어요' : '즐겨찾기에서 뺐어요')
  }
  const remove = async () => {
    await api(`/posts/${id}`, { method: 'DELETE' })
    invalidate('/posts')
    invalidate('/cocktails')
    toast('글을 지웠어요')
    navigate('/community', { replace: true })
  }

  return (
    <Screen
      title={p ? (p.boardKind === 'recipe' ? '레시피' : '질문') : '게시글'}
      hero={false}
      back="/community"
      narrow
      actions={
        p && (
          <button className="icon-btn" aria-label="더보기" onClick={() => setMenu(true)}>
            <Icon name="more" />
          </button>
        )
      }
    >
      {error && <ErrorState error={error} retry={reload} />}
      {!p && !error && <Loading rows={4} />}
      {p && (
        <>
          {p.hidden && <div className="card badge-warn" style={{ marginBottom: 12 }}>운영자가 숨긴 글이에요. 운영자에게만 보여요.</div>}
          <article className="card">
            <div className="row" style={{ gap: 12 }}>
              <Avatar name={p.author.nickname} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{p.author.nickname}</div>
                <div className="muted small">{timeAgo(p.createdAt)} · {p.boardKind === 'recipe' ? '레시피' : '질문'}</div>
              </div>
            </div>
            <h1 style={{ fontSize: '1.45rem', margin: '18px 0 10px', letterSpacing: '-0.03em', lineHeight: 1.35 }}>{p.title}</h1>
            {p.imageUrl && <Img src={p.imageUrl} alt={p.title} style={{ width: '100%', borderRadius: 20, margin: '6px 0 14px', maxHeight: 460, aspectRatio: '4 / 3', objectFit: 'cover' }} />}
            {p.body && <div className="prose">{p.body}</div>}

            {p.recipe && (
              <div className="recipe">
                <div className="row between">
                  <div>
                    <div className="small" style={{ color: 'var(--primary)', fontWeight: 700 }}>레시피</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{p.recipe.name}</div>
                  </div>
                  <span className="badge badge-primary">{abvText(p.recipe.abv, p.recipe.abvEstimated)}{p.recipe.abvEstimated ? ' 추정' : ''}</span>
                </div>
                <div className="list mt" style={{ background: 'var(--surface)', boxShadow: 'none' }}>
                  {p.recipe.ingredients.map((l, i) => (
                    <div key={i} className="list-item" style={{ minHeight: 52, padding: '8px 16px' }}>
                      <Img src={l.imageUrl?.replace('-Medium', '-Small')} alt="" className="thumb" icon="basket" style={{ width: 36, height: 36, objectFit: 'contain', background: 'transparent' }} />
                      <span className="list-item-body">{l.ingredientName}</span>
                      <span className="list-item-end" style={{ color: 'var(--text)', fontWeight: 600 }}>{l.amount} {l.unit}</span>
                    </div>
                  ))}
                </div>
                <ol className="steps mt">
                  {p.recipe.instructions.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
                {p.catalogSlug && (
                  <Link to={cocktailHref(p.catalogSlug)} overlay className="btn btn-tonal btn-block mt">
                    <Icon name="book" size={20} /> 도감에서 보기 · 어울리는 안주
                  </Link>
                )}
              </div>
            )}
          </article>

          <div className="action-bar action-split">
            <button className={`btn ${p.likedByMe ? 'btn-filled' : ''}`} onClick={like} aria-pressed={p.likedByMe}>
              <Icon name="heart" size={20} filled={p.likedByMe} /> 좋아요 {p.likeCount}
            </button>
            {p.recipe && (
              <button className={`btn ${p.isRecipeFavorite ? 'btn-tonal' : ''}`} onClick={favorite} aria-pressed={p.isRecipeFavorite}>
                <Icon name="book" size={20} /> {p.isRecipeFavorite ? '저장됨' : '레시피 저장'}
              </button>
            )}
          </div>

          <Comments postId={p.id} list={comments} onAdded={() => { comments.reload(); reload() }} />

          <Sheet open={menu} onClose={() => setMenu(false)}>
            <div className="list" style={{ boxShadow: 'none', background: 'var(--surface-2)' }}>
              <button className="list-item" onClick={async () => { setMenu(false); await navigator.clipboard?.writeText(location.href).catch(() => {}); toast('링크를 복사했어요') }}>
                <Icon name="share" /> 링크 복사
              </button>
              {p.canEdit && (
                <>
                  <Link to={`/community/posts/${p.id}/edit`} className="list-item"><Icon name="edit" /> 수정</Link>
                  <button className="list-item" style={{ color: 'var(--danger)' }} onClick={() => { setMenu(false); setDeleting(true) }}><Icon name="trash" /> 삭제</button>
                </>
              )}
              {!p.canEdit && (
                <button className="list-item" disabled={p.reportedByMe} onClick={() => { setMenu(false); if (!requireLogin()) setReporting(true) }}>
                  <Icon name="flag" /> {p.reportedByMe ? '신고했어요' : '신고'}
                </button>
              )}
            </div>
          </Sheet>
          <Confirm open={deleting} onClose={() => setDeleting(false)} danger title="이 글을 지울까요?" body={p.recipe ? '도감에 올라간 레시피도 함께 사라져요.' : '지운 글은 되돌릴 수 없어요.'} confirm="삭제" onConfirm={remove} />
          <ReportSheet open={reporting} onClose={() => setReporting(false)} postId={p.id} onDone={() => mutate({ ...p, reportedByMe: true })} />
        </>
      )}
      <style>{`.recipe { margin-top: 20px; padding: 18px; border-radius: 22px; background: var(--surface-2); }`}</style>
    </Screen>
  )
}

const REASONS = ['광고·홍보', '욕설·비하', '음란·선정적', '음주 강요·위험한 내용', '도배·같은 글 반복']
function ReportSheet({ open, onClose, postId, onDone }: { open: boolean; onClose: () => void; postId: string; onDone: () => void }) {
  const toast = useToast()
  const [reason, setReason] = useState('')
  const [etc, setEtc] = useState('')
  return (
    <Sheet open={open} onClose={onClose} title="신고 사유를 골라 주세요" sub="운영팀이 확인 후 조치해요. 신고자는 공개되지 않아요.">
      <div className="stack">
        {REASONS.map((r) => (
          <label key={r} className="check"><input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} /> {r}</label>
        ))}
        <label className="check"><input type="radio" name="reason" checked={reason === '기타'} onChange={() => setReason('기타')} /> 기타</label>
        {reason === '기타' && <textarea className="textarea" style={{ minHeight: 90 }} placeholder="내용을 적어 주세요" value={etc} onChange={(e) => setEtc(e.target.value)} maxLength={400} />}
        <button
          className="btn btn-filled btn-block"
          disabled={!reason || (reason === '기타' && !etc.trim())}
          onClick={async () => {
            try {
              await api(`/posts/${postId}/report`, { method: 'POST', body: { reason: reason === '기타' ? etc : reason } })
              toast('신고를 접수했어요')
              onDone()
            } catch (e) {
              toast((e as Error).message)
            }
            onClose()
          }}
        >
          신고하기
        </button>
      </div>
    </Sheet>
  )
}

function Comments({ postId, list, onAdded }: { postId: string; list: { data?: Comment[]; reload: () => void }; onAdded: () => void }) {
  const { user } = useAuth()
  const toast = useToast()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <section aria-labelledby="comments">
      <div className="subheader"><h2 id="comments">댓글 {list.data?.length ?? ''}</h2></div>
      {user ? (
        <form
          className="search"
          style={{ paddingLeft: 8 }}
          onSubmit={async (e) => {
            e.preventDefault()
            if (!text.trim()) return
            setBusy(true)
            try {
              await api(`/posts/${postId}/comments`, { method: 'POST', body: { body: text } })
              setText('')
              onAdded()
            } catch (err) {
              toast((err as Error).message)
            } finally {
              setBusy(false)
            }
          }}
        >
          <Avatar name={user.nickname} />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="댓글을 남겨 보세요" maxLength={1000} aria-label="댓글" />
          <button className="icon-btn" disabled={busy || !text.trim()} aria-label="댓글 등록" style={{ color: 'var(--primary)' }}><Icon name="send" /></button>
        </form>
      ) : (
        <Link to={`/login?next=${encodeURIComponent(`/community/posts/${postId}`)}`} className="card row" style={{ gap: 10 }}>
          <Icon name="comment" /> <span className="muted">로그인하고 댓글을 남겨 보세요</span>
        </Link>
      )}
      {list.data && list.data.length > 0 && (
        <div className="list mt">
          {list.data.map((c) => (
            <div key={c.id} className="list-item" style={{ alignItems: 'flex-start' }}>
              <Avatar name={c.author.nickname} />
              <div className="list-item-body">
                <div className="row" style={{ gap: 8 }}><b className="small">{c.author.nickname}</b><span className="muted small">{timeAgo(c.createdAt)}</span></div>
                <div style={{ marginTop: 2, whiteSpace: 'pre-wrap' }}>{c.body}</div>
              </div>
              {c.canEdit && (
                <button className="icon-btn" aria-label="댓글 삭제" onClick={async () => { await api(`/comments/${c.id}`, { method: 'DELETE' }); onAdded() }}>
                  <Icon name="trash" size={18} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
