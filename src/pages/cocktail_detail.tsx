import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useApi } from '../lib/api'
import { abvLevel, abvText } from '../lib/format'
import { Link, Redirect, closeOverlay, useLocation, useParams } from '../lib/router'
import type { CocktailDetail as Detail, MealDetail, Pairings } from '../lib/types'
import { Icon } from '../ui/icons'
import { ErrorState, FavoriteButton, Img, Loading, Sheet, useLayer, useToast } from '../ui/kit'
import { YouTube } from '../ui/youtube'

/** 예전 상세 주소(/cocktails/:slug)는 도감 위에 창으로 연다 */
export function CocktailDetail() {
  const { slug } = useParams()
  return <Redirect to={`/cocktails?cocktail=${encodeURIComponent(slug)}`} />
}

/** 어느 화면에서든 ?cocktail=slug가 있으면 그 화면 위에 떠 있는 상세 창을 연다 */
export function CocktailFloat() {
  const { search } = useLocation()
  const slug = search.get('cocktail')
  const close = () => closeOverlay('cocktail')
  useLayer(!!slug, close)
  if (!slug) return null
  return createPortal(<FloatWindow key={slug} slug={slug} onClose={close} />, document.body)
}

function FloatWindow({ slug, onClose }: { slug: string; onClose: () => void }) {
  const { data: c, error, reload } = useApi<Detail>(`/cocktails/${slug}`)
  const toast = useToast()
  const bodyRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    bodyRef.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    const prev = document.title
    return () => {
      document.title = prev
    }
  }, [])
  useEffect(() => {
    if (c) document.title = `${c.name} · 산들`
  }, [c])
  const share = async () => {
    const url = location.href
    try {
      if (navigator.share) await navigator.share({ title: c?.name, url })
      else {
        await navigator.clipboard.writeText(url)
        toast('링크를 복사했어요')
      }
    } catch {
      /* 공유 취소 */
    }
  }
  return (
    <div className="float-scrim" onClick={onClose}>
      <div className="float" role="dialog" aria-modal="true" aria-label={c?.name ?? '칵테일'} onClick={(e) => e.stopPropagation()}>
        <div className="float-bar" data-scrolled={scrolled}>
          <button className="icon-btn" aria-label="닫기" onClick={onClose}>
            <Icon name="close" />
          </button>
          <div className="float-title">{c?.name}</div>
          {c && (
            <>
              <button className="icon-btn" aria-label="공유" onClick={share}>
                <Icon name="share" />
              </button>
              <FavoriteButton slug={c.slug} initial={c.isFavorite} />
            </>
          )}
        </div>
        <div className="float-body" ref={bodyRef} tabIndex={-1} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 120)}>
          {error && <ErrorState error={error} retry={reload} />}
          {!c && !error && <Loading rows={5} />}
          {c && (
        <div className="split">
          <div className="sticky">
            <div className="card card-flush">
              <Img src={c.imageUrl} alt={c.name} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
            </div>
          </div>
          <div>
            <div className="detail-head">
              <div className="row wrap" style={{ gap: 6, justifyContent: 'center' }}>
                {c.source === 'community' && <span className="badge badge-primary">유저 레시피</span>}
                {c.category && <span className="badge">{c.category.name}</span>}
                {c.glass && <span className="badge">{c.glass}</span>}
              </div>
              <h1 className="detail-name">{c.name}</h1>
              {c.nameEn && <div className="muted">{c.nameEn}</div>}
              {c.description && <p className="detail-desc">{c.description}</p>}
            </div>

            <div className="tile-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              <div className="tile center">
                <div className="tile-num" style={{ fontSize: c.abv ? undefined : '1.25rem', lineHeight: c.abv ? undefined : '2.85rem' }}>{abvText(c.abv, false)}</div>
                <div className="tile-label">{abvLevel(c.abv).label}{c.abvEstimated && c.abv ? ' · 추정' : ''}</div>
              </div>
              <div className="tile center">
                <div className="tile-num">{c.ingredients.length}</div>
                <div className="tile-label">재료</div>
              </div>
              <div className="tile center">
                <div className="tile-num">{c.favoriteCount}</div>
                <div className="tile-label">즐겨찾기</div>
              </div>
            </div>

            <div className="subheader">
              <h2>재료</h2>
            </div>
            <div className="list">
              {c.ingredients.map(({ ingredient: i, measure }) => (
                <div key={i.slug} className="list-item">
                  <Img src={i.imageUrl?.replace('-Medium', '-Small')} alt="" className="thumb" icon="basket" style={{ width: 44, height: 44, borderRadius: 14, objectFit: 'contain', padding: 4 }} />
                  <span className="list-item-body">
                    <span className="list-item-title">{i.name}</span>
                    <span className="list-item-sub">{i.category.name}{i.abv ? ` · ${i.abv}%` : ''}</span>
                  </span>
                  <span className="list-item-end" style={{ color: 'var(--text)', fontWeight: 600 }}>{measure}</span>
                </div>
              ))}
            </div>

            <div className="subheader">
              <h2>만드는 법</h2>
            </div>
            <div className="card">
              <ol className="steps">
                {c.instructions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
            {c.abvEstimated && (
              <p className="muted small" style={{ margin: '10px 6px 0' }}>
                도수는 재료 도수와 분량으로 계산한 추정값이에요. 얼음 희석은 반영하지 않았어요.
              </p>
            )}
            {c.recipePostId && (
              <Link to={`/community/posts/${c.recipePostId}`} className="list mt" style={{ display: 'block' }}>
                <span className="list-item">
                  <span className="list-item-icon"><Icon name="chat" size={20} /></span>
                  <span className="list-item-body">
                    <span className="list-item-title">원본 레시피 글 보기</span>
                    <span className="list-item-sub">작성자의 이야기와 댓글을 볼 수 있어요</span>
                  </span>
                  <Icon name="chevron" size={20} />
                </span>
              </Link>
            )}
            <FoodPairing slug={c.slug} />
          </div>
        </div>

          )}
        </div>
      </div>
      <style>{`
        .detail-head { text-align: center; padding: 8px 8px 20px; }
        .detail-name { margin: 12px 0 2px; font-size: 2rem; font-weight: 400; letter-spacing: -0.035em; }
        .detail-desc { margin: 12px auto 0; color: var(--text-2); line-height: 1.65; max-width: 460px; }
      `}</style>
    </div>
  )
}

function FoodPairing({ slug }: { slug: string }) {
  const { data, error, reload } = useApi<Pairings>(`/cocktails/${slug}/pairings`)
  const [open, setOpen] = useState<string | null>(null)
  return (
    <section aria-labelledby="pairing">
      <div className="subheader">
        <h2 id="pairing">어울리는 안주</h2>
        {data && <span className="label">{data.flavors.map((f) => f.label).join(' · ')}</span>}
      </div>
      {error && <ErrorState error={error} retry={reload} />}
      {!data && !error && <Loading rows={3} />}
      {data && (
        <div className="list">
          {data.meals.map((m) => (
            <button key={m.slug} className="list-item" onClick={() => setOpen(m.slug)} style={{ alignItems: 'flex-start' }}>
              <Img src={m.imageUrl ? `${m.imageUrl}/small` : null} alt={m.name} className="thumb" icon="fork" style={{ width: 72, height: 72, borderRadius: 18 }} />
              <span className="list-item-body">
                <span className="row" style={{ gap: 6 }}>
                  <span className="list-item-title" style={{ WebkitLineClamp: 1 }}>{m.name}</span>
                  <span className="badge" style={{ height: 20 }}>{m.area}</span>
                </span>
                <span className="list-item-sub" style={{ WebkitLineClamp: 3, marginTop: 4 }}>{m.reason}</span>
              </span>
              <Icon name="chevron" size={20} style={{ marginTop: 26, color: 'var(--text-3)' }} />
            </button>
          ))}
        </div>
      )}
      <MealSheet slug={open} onClose={() => setOpen(null)} />
    </section>
  )
}

function MealSheet({ slug, onClose }: { slug: string | null; onClose: () => void }) {
  const { data: m } = useApi<MealDetail>(slug ? `/meals/${slug}` : null)
  return (
    <Sheet open={!!slug} onClose={onClose} title={m?.name} sub={m ? `${m.area} · ${m.category} · ${m.nameEn}` : undefined} wide>
      {!m && <Loading rows={3} />}
      {m && (
        <div className="stack">
          <Img src={m.imageUrl} alt={m.name} style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: 22 }} icon="fork" />
          <p className="muted" style={{ margin: '4px 4px 0', lineHeight: 1.6 }}>{m.description}</p>
          <div className="subheader" style={{ marginTop: 8 }}><h3>재료</h3></div>
          <div className="list" style={{ boxShadow: 'none', background: 'var(--surface-2)' }}>
            {m.ingredients.map((g, i) => (
              <div key={i} className="list-item" style={{ minHeight: 48, padding: '8px 18px' }}>
                <span className="list-item-body">{g.name}</span>
                <span className="list-item-end" style={{ color: 'var(--text)' }}>{g.measure}</span>
              </div>
            ))}
          </div>
          <div className="subheader" style={{ marginTop: 8 }}><h3>만드는 법</h3></div>
          <ol className="steps">
            {m.instructions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          {m.youtubeUrl && (
            <>
              <div className="subheader" style={{ marginTop: 8 }}><h3>영상</h3></div>
              <YouTube url={m.youtubeUrl} title={m.name} />
            </>
          )}
          <div className="btn-row mt">
            <button className="btn" onClick={onClose}>닫기</button>
          </div>
        </div>
      )}
    </Sheet>
  )
}
