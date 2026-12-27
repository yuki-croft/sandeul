import { useEffect, useState } from 'react'
import { api, useApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { timeAgo } from '../lib/format'
import { Link, useSearchParam } from '../lib/router'
import type { Board, Page, PostSummary } from '../lib/types'
import { Icon } from '../ui/icons'
import { ErrorState, Img, Loading, Screen, Segmented, State } from '../ui/kit'

export function Community() {
  const { user } = useAuth()
  const boards = useApi<Board[]>('/boards')
  const [board, setBoard] = useSearchParam('board', 'recipes')
  const [sort, setSort] = useSearchParam('sort', 'latest')
  const [q] = useSearchParam('q')

  const key = new URLSearchParams({ board, sort, ...(q ? { q } : {}) }).toString()
  const first = useApi<Page<PostSummary>>(`/posts?${key}`)
  const [extra, setExtra] = useState<{ key: string; items: PostSummary[]; page: number }>({ key, items: [], page: 0 })
  useEffect(() => {
    setExtra({ key, items: [], page: 0 })
  }, [key])
  const items = [...(first.data?.items ?? []), ...(extra.key === key ? extra.items : [])]
  const current = boards.data?.find((b) => b.key === board)

  return (
    <Screen title="커뮤니티" subtitle={current?.description ?? '레시피를 나누고 궁금한 걸 물어보세요'} compact>
      <div className="stack">
        <div className="board-row">
          <div className="chips" role="tablist" aria-label="게시판">
            {(boards.data ?? [{ key: 'recipes', name: '레시피' }, { key: 'questions', name: '질문' }]).map((b) => (
              <button key={b.key} role="tab" className="chip" aria-selected={board === b.key} onClick={() => setBoard(b.key)}>
                {b.name}
              </button>
            ))}
          </div>
          <Link to={user ? `/community/write?board=${board}` : `/login?next=${encodeURIComponent(`/community/write?board=${board}`)}`} className="chip chip-primary">
            <Icon name="edit" size={16} /> 글쓰기
          </Link>
        </div>
        <Segmented label="정렬" value={sort as 'latest' | 'popular'} options={[['latest', '최신순'], ['popular', '인기순']]} onChange={setSort} />
      </div>

      <div className="mt">
        {first.error && <ErrorState error={first.error} retry={first.reload} />}
        {!first.data && !first.error && <Loading rows={6} />}
        {first.data && items.length === 0 && (
          <State icon="chat" title={q ? '검색 결과가 없어요' : '아직 글이 없어요'} action={user && <Link to={`/community/write?board=${board}`} className="btn btn-filled">첫 글 쓰기</Link>} />
        )}
        {items.length > 0 && (
          <div className="list">
            {items.map((p) => (
              <Link key={p.id} to={`/community/posts/${p.id}`} className="list-item" style={{ alignItems: 'flex-start', padding: '16px 20px' }}>
                <span className="list-item-body">
                  <span className="list-item-title">{p.title}</span>
                  {p.excerpt && <span className="list-item-sub" style={{ marginTop: 4 }}>{p.excerpt}</span>}
                  <span className="row wrap small muted meta" style={{ marginTop: 8, gap: '4px 12px' }}>
                    <span>{p.author.nickname}</span>
                    <span>{timeAgo(p.createdAt)}</span>
                    <span className="row" style={{ gap: 3 }}><Icon name="heart" size={14} /> {p.likeCount}</span>
                    <span className="row" style={{ gap: 3 }}><Icon name="comment" size={14} /> {p.commentCount}</span>
                    {p.catalogSlug && <span className="badge badge-primary" style={{ height: 20 }}>도감 등록</span>}
                  </span>
                </span>
                {p.imageUrl && <Img src={p.imageUrl.startsWith('http') ? `${p.imageUrl}/small` : p.imageUrl} alt="" className="thumb" style={{ width: 76, height: 76, borderRadius: 18 }} />}
              </Link>
            ))}
          </div>
        )}
        {first.data && items.length < first.data.totalElements && (
          <div className="center mt-lg">
            <button
              className="btn btn-tonal"
              onClick={async () => {
                const next = extra.page + 1
                const r = await api<Page<PostSummary>>(`/posts?${key}&page=${next}`)
                setExtra((e) => ({ key, items: [...(e.key === key ? e.items : []), ...r.items], page: next }))
              }}
            >
              더 보기
            </button>
          </div>
        )}
      </div>

      <style>{`
        .meta > span { white-space: nowrap; }
        .board-row { display: flex; align-items: center; gap: 8px; }
        .board-row > .chips { flex: 1; min-width: 0; margin-right: 0; padding-right: 0; }
      `}</style>
    </Screen>
  )
}
