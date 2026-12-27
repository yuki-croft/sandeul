import { lazy, Suspense, type ReactNode } from 'react'
import { AuthProvider } from './lib/auth'
import { Link, Routes, useLocation } from './lib/router'
import { useSettings } from './lib/settings'
import { Icon, type IconName } from './ui/icons'
import { HeaderTools, Loading, RequireLogin, Screen, State, ToastProvider } from './ui/kit'
import { Home } from './pages/home'

const Catalog = lazy(() => import('./pages/catalog').then((m) => ({ default: m.Catalog })))
const CocktailDetail = lazy(() => import('./pages/cocktail_detail').then((m) => ({ default: m.CocktailDetail })))
const CocktailFloat = lazy(() => import('./pages/cocktail_detail').then((m) => ({ default: m.CocktailFloat })))
const Recommend = lazy(() => import('./pages/recommend').then((m) => ({ default: m.Recommend })))
const Community = lazy(() => import('./pages/community').then((m) => ({ default: m.Community })))
const Post = lazy(() => import('./pages/post').then((m) => ({ default: m.Post })))
const PostEditor = lazy(() => import('./pages/post_editor').then((m) => ({ default: m.PostEditor })))
const Auth = lazy(() => import('./pages/auth').then((m) => ({ default: m.Auth })))
const My = lazy(() => import('./pages/my').then((m) => ({ default: m.My })))
const Notifications = lazy(() => import('./pages/notifications').then((m) => ({ default: m.Notifications })))
const Settings = lazy(() => import('./pages/settings').then((m) => ({ default: m.Settings })))
const Support = lazy(() => import('./pages/support').then((m) => ({ default: m.Support })))
const Chat = lazy(() => import('./pages/support').then((m) => ({ default: m.Chat })))
const TicketNew = lazy(() => import('./pages/support').then((m) => ({ default: m.TicketNew })))
const TicketDetail = lazy(() => import('./pages/support').then((m) => ({ default: m.TicketDetail })))
const ForgotPassword = lazy(() => import('./pages/recovery').then((m) => ({ default: m.ForgotPassword })))
const ResetPassword = lazy(() => import('./pages/recovery').then((m) => ({ default: m.ResetPassword })))
const DevMailbox = lazy(() => import('./pages/recovery').then((m) => ({ default: m.DevMailbox })))
const Admin = lazy(() => import('./pages/admin/admin').then((m) => ({ default: m.Admin })))

const NAV: { to: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { to: '/', label: '홈', icon: 'home', match: (p) => p === '/' },
  { to: '/cocktails', label: '도감', icon: 'book', match: (p) => p.startsWith('/cocktails') },
  { to: '/recommend', label: '추천', icon: 'sparkle', match: (p) => p.startsWith('/recommend') },
  { to: '/community', label: '커뮤니티', icon: 'chat', match: (p) => p.startsWith('/community') },
  { to: '/me', label: '마이', icon: 'user', match: (p) => ['/me', '/settings', '/login', '/signup', '/forgot-password', '/reset-password'].some((x) => p.startsWith(x)) },
]

function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <div className="shell">
      <div className="shell-main">
        <Suspense fallback={<div className="page"><div className="static-top" /><Loading /></div>}>{children}</Suspense>
      </div>
      <Suspense fallback={null}>
        <CocktailFloat />
      </Suspense>
      <HeaderTools />
      <nav className="dock" aria-label="주 메뉴">
        {NAV.map((n) => {
          const active = n.match(pathname)
          return (
            <Link key={n.to} to={n.to} className="dock-item dock-menu" aria-current={active ? 'page' : undefined}>
              <Icon name={n.icon} size={21} filled={active && n.icon !== 'sparkle' && n.icon !== 'book'} />
              <span>{n.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

function NotFound() {
  return (
    <Screen title="찾을 수 없어요" compact>
      <State icon="search" title="열 수 없는 주소예요" action={<Link to="/" className="btn btn-filled">홈으로</Link>} />
    </Screen>
  )
}

function Router() {
  const [settings, setSettings] = useSettings()
  const login = (node: ReactNode) => <RequireLogin>{node}</RequireLogin>
  return (
    <Shell>
      <Routes
        routes={[
          ['/', () => <Home />],
          ['/cocktails', () => <Catalog />],
          ['/cocktails/:slug', () => <CocktailDetail />],
          ['/recommend', () => <Recommend />],
          ['/community', () => <Community />],
          ['/community/write', () => login(<PostEditor />)],
          ['/community/posts/:id/edit', () => login(<PostEditor />)],
          ['/community/posts/:id', () => <Post />],
          ['/login', () => <Auth mode="login" />],
          ['/signup', () => <Auth mode="signup" />],
          ['/forgot-password', () => <ForgotPassword />],
          ['/reset-password', () => <ResetPassword />],
          ['/dev/mailbox', () => <DevMailbox />],
          ['/me', () => <My />],
          ['/notifications', () => login(<Notifications />)],
          ['/settings', () => <Settings settings={settings} onChange={setSettings} />],
          ['/support', () => login(<Support />)],
          ['/support/chats/new', () => login(<Chat />)],
          ['/support/chats/:id', () => login(<Chat />)],
          ['/support/tickets/new', () => login(<TicketNew />)],
          ['/support/tickets/:id', () => login(<TicketDetail />)],
          ['/admin/*', () => <RequireLogin staff><Admin /></RequireLogin>],
          ['/admin', () => <RequireLogin staff><Admin /></RequireLogin>],
        ]}
        fallback={() => <NotFound />}
      />
    </Shell>
  )
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router />
      </ToastProvider>
    </AuthProvider>
  )
}
