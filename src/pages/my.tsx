import { useState } from 'react'
import { useApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { date, timeAgo } from '../lib/format'
import { Link, navigate } from '../lib/router'
import type { CocktailSummary, Ingredient, PostSummary } from '../lib/types'
import { Icon, type IconName } from '../ui/icons'
import { CocktailCard, Confirm, Loading, Screen, State } from '../ui/kit'

const ROLE = { member: '회원', admin: '관리자', master: '마스터' }

function MenuItem({ to, icon, label, sub, onClick, danger }: { to?: string; icon: IconName; label: string; sub?: string; onClick?: () => void; danger?: boolean }) {
  const inner = (
    <>
      <span className="list-item-icon" style={danger ? { background: 'var(--danger-tonal)', color: 'var(--danger)' } : undefined}><Icon name={icon} size={20} /></span>
      <span className="list-item-body">
        <span className="list-item-title">{label}</span>
        {sub && <span className="list-item-sub">{sub}</span>}
      </span>
      {to && <Icon name="chevron" size={20} style={{ color: 'var(--text-3)' }} />}
    </>
  )
  return to ? <Link to={to} className="list-item">{inner}</Link> : <button className="list-item" onClick={onClick}>{inner}</button>
}

export function My() {
  const { user, ready, logout, isStaff } = useAuth()
  const favorites = useApi<{ cocktails: CocktailSummary[]; recipes: PostSummary[] }>(user ? '/me/favorites' : null)
  const posts = useApi<PostSummary[]>(user ? '/me/posts' : null)
  const bar = useApi<Ingredient[]>(user ? '/me/bar' : null)
  const [out, setOut] = useState(false)

  if (!ready) return <Screen title="마이" compact><Loading /></Screen>
  if (!user)
    return (
      <Screen title="마이" subtitle="로그인하면 즐겨찾기와 내 홈바를 어디서나 이어서 볼 수 있어요" compact narrow>
        <div className="card center stack" style={{ alignItems: 'center' }}>
          <span className="state-icon"><Icon name="user" size={30} /></span>
          <b>로그인하고 더 많은 기능을 써 보세요</b>
          <div className="btn-row" style={{ width: '100%' }}>
            <Link to="/signup" className="btn">회원가입</Link>
            <Link to="/login?next=%2Fme" className="btn btn-filled">로그인</Link>
          </div>
        </div>
        <div className="list mt-lg">
          <MenuItem to="/settings" icon="settings" label="설정" sub="테마 · 글자 크기 · 움직임" />
        </div>
      </Screen>
    )

  return (
    <Screen title={user.nickname} subtitle={`${user.email} · ${ROLE[user.role]} · ${date(user.joinedAt)} 가입`} compact>
      <div className="tile-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <a href="#fav" className="tile center"><div className="tile-num">{favorites.data ? favorites.data.cocktails.length + favorites.data.recipes.length : '–'}</div><div className="tile-label">즐겨찾기</div></a>
        <a href="#posts" className="tile center"><div className="tile-num">{posts.data?.length ?? '–'}</div><div className="tile-label">내 글</div></a>
        <Link to="/recommend?tab=bar" className="tile center"><div className="tile-num">{bar.data?.length ?? '–'}</div><div className="tile-label">홈바 재료</div></Link>
      </div>

      <div className="subheader" id="fav"><h2>즐겨찾기 칵테일</h2><Link to="/cocktails?favorites=1">모두 보기</Link></div>
      {!favorites.data ? <Loading grid rows={4} /> : favorites.data.cocktails.length === 0 ? (
        <div className="card"><State icon="heart" title="아직 즐겨찾기가 없어요" action={<Link to="/cocktails" className="btn btn-tonal">도감 둘러보기</Link>} /></div>
      ) : (
        <div className="rail">{favorites.data.cocktails.map((c) => <CocktailCard key={c.slug} c={c} />)}</div>
      )}

      {favorites.data && favorites.data.recipes.length > 0 && (
        <>
          <div className="subheader"><h2>저장한 레시피</h2></div>
          <div className="list">
            {favorites.data.recipes.map((p) => (
              <Link key={p.id} to={`/community/posts/${p.id}`} className="list-item">
                <span className="list-item-icon"><Icon name="book" size={20} /></span>
                <span className="list-item-body"><span className="list-item-title">{p.title}</span><span className="list-item-sub">{p.author.nickname}</span></span>
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="subheader" id="posts"><h2>내 글</h2><Link to="/community/write">글쓰기</Link></div>
      {posts.data && posts.data.length === 0 && <div className="card"><State icon="edit" title="아직 쓴 글이 없어요" /></div>}
      {posts.data && posts.data.length > 0 && (
        <div className="list">
          {posts.data.slice(0, 8).map((p) => (
            <Link key={p.id} to={`/community/posts/${p.id}`} className="list-item">
              <span className="list-item-body">
                <span className="list-item-title">{p.title}</span>
                <span className="list-item-sub">{timeAgo(p.createdAt)} · 좋아요 {p.likeCount} · 댓글 {p.commentCount}{p.hidden ? ' · 숨김 처리됨' : ''}</span>
              </span>
              {p.catalogSlug && <span className="badge badge-primary">도감</span>}
            </Link>
          ))}
        </div>
      )}

      <div className="subheader"><h2>계정</h2></div>
      <div className="list">
        <MenuItem to="/notifications" icon="bell" label="알림" sub="댓글 · 문의 답변" />
        <MenuItem to="/support" icon="inbox" label="고객 지원" sub="상담 도우미 · 내 문의" />
        <MenuItem to="/settings" icon="settings" label="설정" sub="닉네임 · 비밀번호 · 테마" />
        {isStaff && <MenuItem to="/admin" icon="shield" label="운영 관리" sub="문의 · 통계 · 커뮤니티 · 회원" />}
        <MenuItem icon="logout" label="로그아웃" danger onClick={() => setOut(true)} />
      </div>
      <Confirm open={out} onClose={() => setOut(false)} title="로그아웃할까요?" confirm="로그아웃" onConfirm={async () => { await logout(); navigate('/', { replace: true }) }} />
    </Screen>
  )
}
