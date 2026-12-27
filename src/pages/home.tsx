import { useApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { abvText, timeAgo } from '../lib/format'
import { Link, cocktailHref } from '../lib/router'
import type { Home as HomeData } from '../lib/types'
import { Icon } from '../ui/icons'
import { CocktailCard, ErrorState, Img, Loading, Logo, Screen } from '../ui/kit'

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return '늦은 밤이에요'
  if (h < 11) return '좋은 아침이에요'
  if (h < 17) return '좋은 오후예요'
  return '좋은 저녁이에요'
}

export function Home() {
  const { user } = useAuth()
  const { data, error, reload } = useApi<HomeData>('/home')
  return (
    <Screen
      title={user ? `${user.nickname}님,\n${greeting()}` : '산들'}
      mark={user ? undefined : <Logo />}
      subtitle={user ? '오늘은 어떤 한 잔이 좋을까요?' : '칵테일 도감 · AI 추천 · 안주 페어링 · 커뮤니티'}
    >
      {error && <ErrorState error={error} retry={reload} />}
      {!data && !error && <Loading rows={4} />}
      {data && (
        <>
          <section aria-labelledby="today">
            <div className="subheader" style={{ marginTop: 0 }}>
              <h2 id="today">오늘의 칵테일</h2>
              <span className="label">{new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}</span>
            </div>
            <Link to={cocktailHref(data.today.slug)} overlay className="card card-flush today">
              <Img src={data.today.imageUrl} alt={data.today.name} className="today-img" />
              <div className="today-body">
                <div className="row wrap" style={{ gap: 6 }}>
                  {data.today.category && <span className="badge badge-primary">{data.today.category.name}</span>}
                  <span className="badge">{abvText(data.today.abv, data.today.abvEstimated)}</span>
                  {data.today.glass && <span className="badge">{data.today.glass}</span>}
                </div>
                <h3 className="today-name">{data.today.name}</h3>
                {data.today.nameEn && <div className="muted small">{data.today.nameEn}</div>}
                {data.today.description && <p className="today-desc">{data.today.description}</p>}
                <span className="btn btn-tonal btn-sm" style={{ alignSelf: 'flex-start' }}>
                  레시피 보기 <Icon name="chevron" size={18} />
                </span>
              </div>
            </Link>
          </section>

          <div className="quick">
            <Link to="/recommend?tab=mood" className="quick-item">
              <span className="list-item-icon" style={{ background: '#ffe7d6', color: '#b6531a' }}><Icon name="camera" /></span>
              <span><b>분위기 추천</b><span className="muted small">사진 한 장으로 고르기</span></span>
            </Link>
            <Link to="/recommend?tab=bar" className="quick-item">
              <span className="list-item-icon" style={{ background: '#dcf3e5', color: '#16804a' }}><Icon name="basket" /></span>
              <span><b>내 재료로</b><span className="muted small">지금 만들 수 있는 것</span></span>
            </Link>
          </div>

          <section aria-labelledby="popular">
            <div className="subheader">
              <h2 id="popular">인기 칵테일</h2>
              <Link to="/cocktails">전체 {data.counts.official}종</Link>
            </div>
            <div className="rail">
              {data.popular.map((c) => (
                <CocktailCard key={c.slug} c={c} />
              ))}
            </div>
          </section>

          <section aria-labelledby="recipes">
            <div className="subheader">
              <h2 id="recipes">유저 레시피</h2>
              <Link to="/cocktails?source=community">더 보기</Link>
            </div>
            <div className="rail">
              {data.communityRecipes.map((c) => (
                <CocktailCard key={c.slug} c={c} />
              ))}
            </div>
          </section>

          <section aria-labelledby="latest">
            <div className="subheader">
              <h2 id="latest">커뮤니티 새 글</h2>
              <Link to="/community">커뮤니티</Link>
            </div>
            <div className="list">
              {data.latestPosts.map((p) => (
                <Link key={p.id} to={`/community/posts/${p.id}`} className="list-item">
                  <span className="list-item-icon">
                    <Icon name={p.board === 'recipes' ? 'glass' : 'chat'} size={20} />
                  </span>
                  <span className="list-item-body">
                    <span className="list-item-title">{p.title}</span>
                    <span className="list-item-sub">
                      {p.author.nickname} · {timeAgo(p.createdAt)} · 좋아요 {p.likeCount} · 댓글 {p.commentCount}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

        </>
      )}
      <style>{`
        .hero-title { white-space: pre-line; }
        .today { display: grid; text-decoration: none; }
        .today-img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
        .today-body { padding: 20px 22px 22px; display: flex; flex-direction: column; gap: 6px; }
        .today-name { margin: 6px 0 0; font-size: 1.6rem; font-weight: 700; letter-spacing: -0.03em; }
        .today-desc { margin: 6px 0 10px; color: var(--text-2); line-height: 1.6; }
        @media (min-width: 720px) {
          .today { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); align-items: stretch; }
          .today-img { aspect-ratio: auto; height: 100%; min-height: 300px; }
          .today-body { justify-content: center; padding: 28px 32px; }
        }
        .quick { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
        .quick-item { display: flex; align-items: center; gap: 12px; padding: 16px; background: var(--surface); border-radius: var(--r-lg); box-shadow: var(--shadow); }
        .quick-item b, .quick-item .small { display: block; }
        @media (max-width: 380px) { .quick-item .small { display: none; } }
        [data-theme='dark'] .quick-item .list-item-icon { filter: brightness(0.85) saturate(1.2); }
      `}</style>
    </Screen>
  )
}
