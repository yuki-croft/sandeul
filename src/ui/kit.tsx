import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, cocktailHref, currentHref, currentPath, currentSearch, goBack, navigate, useLocation } from '../lib/router'
import { abvText } from '../lib/format'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { CocktailSummary } from '../lib/types'
import { Icon, type IconName } from './icons'

/* ── 화면: 확장 앱 바 + 본문 ─────────────────────────────────────── */
export function Screen({
  title,
  mark,
  subtitle,
  back,
  actions,
  compact,
  hero = true,
  narrow,
  children,
}: {
  title: string
  mark?: ReactNode
  subtitle?: ReactNode
  back?: boolean | string
  actions?: ReactNode
  compact?: boolean
  /** false면 큰 제목 대신 위 줄에 작은 제목을 둔다(상세·작성 화면) */
  hero?: boolean
  narrow?: boolean
  children: ReactNode
}) {
  useEffect(() => {
    document.title = title === '산들' ? title : `${title.replace(/\s+/g, ' ')} · 산들`
  }, [title])
  return (
    <>
      <div className={`topbar${narrow ? ' page-narrow' : ''}`}>
        {back && (
          <button className="icon-btn" aria-label="뒤로" onClick={() => (typeof back === 'string' ? navigate(back) : goBack())}>
            <Icon name="back" />
          </button>
        )}
        <span style={{ flex: 1 }} />
        <div className="topbar-actions">{actions}</div>
      </div>
      {hero ? (
        <div className={`hero hero-under-top${compact ? ' hero-compact' : ''}`}>
          {mark}
          <h1 className="hero-title">{title}</h1>
          {subtitle && <p className="hero-sub">{subtitle}</p>}
        </div>
      ) : (
        <h1 className={`page-heading page${narrow ? ' page-narrow' : ''}`}>{title}</h1>
      )}
      <main className={`page${narrow ? ' page-narrow' : ''} fade-in`}>{children}</main>
    </>
  )
}

/* ── 우측 상단 고정 헤더: 검색 · 고객 지원 · 알림 · 운영 ───────────────────
   화면에 고정해 스크롤·화면 전환·창 열림에 따라 움직이거나 모양이 바뀌지 않는다 */
function useUnread() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!user) {
      setCount(0)
      return
    }
    api<{ count: number }>('/notifications/unread-count').then((r) => setCount(r.count)).catch(() => {})
  }, [user, pathname])
  return count
}

/** 커뮤니티에서는 글, 그 밖에서는 칵테일·재료를 찾는다 */
function HeaderSearch({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const { pathname, search } = useLocation()
  const inCommunity = pathname.startsWith('/community')
  const target = inCommunity ? '/community' : '/cocktails'
  const onTarget = pathname === target
  const [text, setText] = useState(onTarget ? (search.get('q') ?? '') : '')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    setText(onTarget ? (search.get('q') ?? '') : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  const apply = (value: string) => {
    const params = new URLSearchParams(onTarget ? currentSearch() : '')
    params.delete('cocktail')
    if (value.trim()) params.set('q', value.trim())
    else params.delete('q')
    const qs = params.toString()
    navigate(`${target}${qs ? `?${qs}` : ''}`, { replace: onTarget })
  }
  useEffect(() => {
    const current = onTarget ? (search.get('q') ?? '') : ''
    if (text.trim() === current.trim() || (!onTarget && !text.trim())) return
    const t = setTimeout(() => apply(text), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  const label = inCommunity ? '글 검색' : '칵테일·재료 검색'
  return (
    <form
      className="hsearch"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        apply(text)
        input.current?.blur()
      }}
    >
      <button type="button" className="header-btn" aria-label={label} aria-expanded={open} onClick={() => (open ? input.current?.focus() : setOpen(true))}>
        <Icon name="search" size={20} />
      </button>
      <input
        ref={input}
        type="search"
        value={text}
        placeholder={label}
        aria-label={label}
        enterKeyHint="search"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), setOpen(false), input.current?.blur())}
      />
      <button type="button" className="header-btn hsearch-close" aria-label="검색 닫기" onClick={() => setOpen(false)}>
        <Icon name="close" size={18} />
      </button>
    </form>
  )
}

export function HeaderTools() {
  const { pathname } = useLocation()
  const { user, isStaff } = useAuth()
  const unread = useUnread()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLElement>(null)
  // 닫힌 상태의 헤더 폭만큼 위 줄 오른쪽을 비워 둔다
  useEffect(() => {
    const el = ref.current
    if (!el || open) return
    const set = () => document.documentElement.style.setProperty('--header-w', `${el.offsetWidth}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open])
  const tool = (to: string, label: string, icon: IconName, dot = false) => (
    <Link to={to} className="header-btn" aria-label={label} title={label} aria-current={pathname.startsWith(to) ? 'page' : undefined}>
      <Icon name={icon} size={20} />
      {dot && <span className="top-dot" aria-hidden />}
    </Link>
  )
  return (
    <header ref={ref} className="header" data-search={open}>
      <HeaderSearch open={open} setOpen={setOpen} />
      {tool('/support', '고객 지원', 'inbox')}
      {user && tool('/notifications', unread ? `알림 ${unread}개` : '알림', 'bell', unread > 0)}
      {isStaff && tool('/admin', '운영 관리', 'shield')}
    </header>
  )
}

/* ── 상태 표시 ──────────────────────────────────────────────────────────── */
export function State({ icon = 'info', title, children, action }: { icon?: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="state">
      <div className="state-icon">
        <Icon name={icon} size={30} />
      </div>
      <div className="state-title">{title}</div>
      {children && <div className="small">{children}</div>}
      {action && <div className="mt">{action}</div>}
    </div>
  )
}
export function ErrorState({ error, retry }: { error: { message: string }; retry?: () => void }) {
  return (
    <State icon="info" title="불러오지 못했어요" action={retry && <button className="btn btn-tonal" onClick={retry}>다시 시도</button>}>
      {error.message}
    </State>
  )
}
export function Loading({ rows = 3, grid }: { rows?: number; grid?: boolean }) {
  if (grid)
    return (
      <div className="grid" aria-busy="true" aria-label="불러오는 중">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="skeleton" style={{ aspectRatio: '0.78', borderRadius: 26 }} />
        ))}
      </div>
    )
  return (
    <div className="stack" aria-busy="true" aria-label="불러오는 중">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton" style={{ height: 72 }} />
      ))}
    </div>
  )
}

/* ── 이미지 ─────────────────────────────────────────────────────────────── */
export function Img({ src, alt, className, icon = 'glass', style }: { src: string | null | undefined; alt: string; className?: string; icon?: IconName; style?: CSSProperties }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed)
    return (
      <div className={`${className ?? ''} img-fallback`} style={style} role="img" aria-label={alt}>
        <Icon name={icon} size={32} />
      </div>
    )
  return <img src={src} alt={alt} className={className} style={style} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}

/* ── 칵테일 카드 ─────────────────────────────────────────────────────────── */
export function CocktailCard({ c, extra }: { c: CocktailSummary; extra?: ReactNode }) {
  useLocation()
  return (
    <Link to={cocktailHref(c.slug)} overlay className="ccard">
      <Img src={c.imageUrl} alt={c.name} className="ccard-img" />
      {c.source === 'community' && (
        <span className="ccard-badge badge badge-solid">유저 레시피</span>
      )}
      {c.isFavorite && (
        <span className="ccard-fav" aria-label="즐겨찾기">
          <Icon name="heart" size={16} filled />
        </span>
      )}
      <div className="ccard-body">
        <div className="ccard-name">{c.name}</div>
        <div className="ccard-meta">
          <span>{abvText(c.abv, c.abvEstimated)}</span>
          {c.category && (
            <>
              <span aria-hidden>·</span>
              <span>{c.category.name}</span>
            </>
          )}
        </div>
        {extra}
      </div>
    </Link>
  )
}

/* ── 겹친 창 관리: Esc는 맨 위 창만 닫고, 열린 동안 바탕 스크롤을 막는다 ── */
const layers: object[] = []
export function useLayer(open: boolean, onClose: () => void) {
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    if (!open) return
    const me = {}
    layers.push(me)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && layers[layers.length - 1] === me) close.current()
    }
    document.addEventListener('keydown', onKey)
    document.documentElement.classList.add('locked')
    return () => {
      document.removeEventListener('keydown', onKey)
      layers.splice(layers.indexOf(me), 1)
      if (layers.length === 0) document.documentElement.classList.remove('locked')
    }
  }, [open])
}

/* ── 바텀 시트 (모바일) / 다이얼로그 (큰 화면) ───────────────────────────── */
export function Sheet({ open, onClose, title, sub, wide, children }: { open: boolean; onClose: () => void; title?: string; sub?: ReactNode; wide?: boolean; children: ReactNode }) {
  useLayer(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="scrim" onClick={onClose}>
      <div className={`sheet${wide ? ' sheet-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        {title && <h2 className="sheet-title">{title}</h2>}
        {sub && <p className="sheet-sub">{sub}</p>}
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function Confirm({ open, title, body, confirm = '확인', danger, onConfirm, onClose }: { open: boolean; title: string; body?: ReactNode; confirm?: string; danger?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} sub={body}>
      <div className="btn-row">
        <button className="btn" onClick={onClose}>취소</button>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-filled'}`} onClick={() => (onConfirm(), onClose())}>
          {confirm}
        </button>
      </div>
    </Sheet>
  )
}

/* ── 토스트 ─────────────────────────────────────────────────────────────── */
const ToastContext = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastContext)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null)
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), 2600)
    return () => clearTimeout(t)
  }, [msg])
  return (
    <ToastContext.Provider value={(text) => setMsg({ text, id: Date.now() })}>
      {children}
      <div className="toast-wrap" aria-live="polite">
        {msg && (
          <div key={msg.id} className="toast">
            {msg.text}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

/* ── 기타 ───────────────────────────────────────────────────────────────── */
const AVATAR_COLORS = ['#3e91ff', '#f2774c', '#22a06b', '#a26ef5', '#e5508a', '#00a3b4', '#d6a300', '#6b7cff']
export function Avatar({ name, size }: { name: string; size?: 'lg' }) {
  const color = AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
  return (
    <span className={`avatar${size === 'lg' ? ' avatar-lg' : ''}`} style={{ background: color }} aria-hidden>
      {name.slice(0, 1)}
    </span>
  )
}

export function SearchField({ value, onChange, placeholder, autoFocus }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean }) {
  return (
    <label className="search">
      <Icon name="search" size={22} />
      <span className="sr-only">{placeholder}</span>
      <input type="search" value={value} placeholder={placeholder} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" className="icon-btn" aria-label="지우기" onClick={() => onChange('')}>
          <Icon name="close" size={20} />
        </button>
      )}
    </label>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} role="tab" aria-selected={value === v} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  )
}

/** 즐겨찾기 버튼: 로그인 필요 시 로그인으로 보낸다 */
export function FavoriteButton({ slug, initial, onChange }: { slug: string; initial: boolean; onChange?: (v: boolean) => void }) {
  const { user } = useAuth()
  const toast = useToast()
  const [on, setOn] = useState(initial)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    setOn(initial)
  }, [initial])
  return (
    <button
      className="icon-btn"
      data-active={on}
      aria-pressed={on}
      aria-label={on ? '즐겨찾기 해제' : '즐겨찾기'}
      disabled={busy}
      onClick={async () => {
        if (!user) return navigate(`/login?next=${encodeURIComponent(currentPath())}`)
        setBusy(true)
        try {
          await api(`/cocktails/${slug}/favorite`, { method: on ? 'DELETE' : 'POST' })
          setOn(!on)
          onChange?.(!on)
          toast(on ? '즐겨찾기에서 뺐어요' : '즐겨찾기에 담았어요')
        } catch (e) {
          toast((e as Error).message)
        } finally {
          setBusy(false)
        }
      }}
    >
      <Icon name="heart" filled={on} />
    </button>
  )
}

export function useDebounced<T>(value: T, ms = 250) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

export function RequireLogin({ children, staff }: { children: ReactNode; staff?: boolean }) {
  const { user, ready, isStaff } = useAuth()
  if (!ready) return <div className="page"><div className="static-top" /><Loading /></div>
  if (!user)
    return (
      <Screen title="로그인이 필요해요" compact>
        <State icon="user" title="로그인하고 이용해 주세요" action={<Link to={`/login?next=${encodeURIComponent(currentHref())}`} className="btn btn-filled">로그인</Link>} />
      </Screen>
    )
  if (staff && !isStaff)
    return (
      <Screen title="권한이 없어요" compact>
        <State icon="shield" title="운영자만 볼 수 있는 화면이에요" />
      </Screen>
    )
  return <>{children}</>
}

export function Logo({ size = 56 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="산들 로고">
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f8cff" />
          <stop offset="1" stopColor="#34c7a5" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#logo-bg)" />
      <path d="M11 14.5h19.5a4.2 4.2 0 1 0-4.2-4.2" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".85" />
      <path d="M15 21h34L32 40z" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M20.3 26.6q2.8-2.6 5.7 0t5.7 0t5.7 0t5.9 0L32 39.2z" fill="#fff" />
      <path d="M32 40v9M24.5 50h15" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}
