import { createContext, useContext, useEffect, useState, useSyncExternalStore, type AnchorHTMLAttributes, type ReactNode } from 'react'

import { STATIC } from './env'

type Listener = () => void
const listeners = new Set<Listener>()
const emit = () => listeners.forEach((l) => l())
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', emit)
  window.addEventListener('hashchange', emit)
}

/** 앱 안의 주소(경로 + 쿼리). 정적 모드(GitHub Pages)는 해시 뒤에 둔다: …/#/community?board=recipes */
export const currentHref = () => (STATIC ? location.hash.replace(/^#/, '') || '/' : location.pathname + location.search)
const currentUrl = () => new URL(currentHref(), 'http://app.local')
export const currentPath = () => currentUrl().pathname
export const currentSearch = () => currentUrl().search
/** 링크 href: 정적 모드는 해시 주소 */
export const toHref = (to: string) => (STATIC ? `#${to}` : to)

export function navigate(to: string, opts: { replace?: boolean; overlay?: boolean } = {}) {
  if (to === currentHref()) return
  // overlay: 지금 화면 위에 창만 띄운다(스크롤 위치 유지, 닫으면 뒤로 가기)
  history[opts.replace ? 'replaceState' : 'pushState'](opts.overlay ? { overlay: true } : null, '', toHref(to))
  emit()
  if (!opts.replace && !opts.overlay) window.scrollTo({ top: 0 })
}

/** 현재 주소에 칵테일 창 파라미터를 더한 주소 */
export function cocktailHref(slug: string) {
  const params = new URLSearchParams(currentSearch())
  params.set('cocktail', slug)
  return `${currentPath()}?${params}`
}

/** 창 닫기: 앱 안에서 연 창이면 뒤로 가기, 주소로 바로 들어왔으면 파라미터만 지운다 */
export function closeOverlay(param: string) {
  if (history.state?.overlay) return history.back()
  const params = new URLSearchParams(currentSearch())
  params.delete(param)
  const qs = params.toString()
  navigate(currentPath() + (qs ? `?${qs}` : ''), { replace: true })
}
export const goBack = (fallback = '/') => (history.length > 1 ? history.back() : navigate(fallback))

const subscribe = (l: Listener) => (listeners.add(l), () => listeners.delete(l))
export function useLocation() {
  const href = useSyncExternalStore(subscribe, currentHref)
  const url = new URL(href, 'http://app.local')
  return { pathname: url.pathname, search: url.searchParams, href }
}

/** 쿼리 문자열을 화면 상태로 쓴다(뒤로 가기 시 검색·필터 복원) */
export function useSearchParam(key: string, fallback = ''): [string, (v: string) => void] {
  const { search } = useLocation()
  const value = search.get(key) ?? fallback
  const set = (v: string) => {
    const next = new URLSearchParams(currentSearch())
    if (v && v !== fallback) next.set(key, v)
    else next.delete(key)
    const qs = next.toString()
    navigate(currentPath() + (qs ? `?${qs}` : ''), { replace: true })
  }
  return [value, set]
}

export function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  const keys: string[] = []
  const re = new RegExp(
    '^' + pattern.replace(/\/:(\w+)(\?)?/g, (_, k, opt) => (keys.push(k), opt ? '(?:/([^/]+))?' : '/([^/]+)')).replace(/\*$/, '.*') + '/?$',
  )
  const m = pathname.match(re)
  if (!m) return null
  return Object.fromEntries(keys.map((k, i) => [k, m[i + 1] ? decodeURIComponent(m[i + 1]) : ''])) as Record<string, string>
}

const ParamsContext = createContext<Record<string, string>>({})
export const useParams = () => useContext(ParamsContext)

export function Routes({ routes, fallback }: { routes: [string, () => ReactNode][]; fallback: () => ReactNode }) {
  const { pathname } = useLocation()
  for (const [pattern, render] of routes) {
    const params = matchPath(pattern, pathname)
    if (params) return <ParamsContext.Provider value={params}>{render()}</ParamsContext.Provider>
  }
  return <>{fallback()}</>
}

export function Link({ to, replace, overlay, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; replace?: boolean; overlay?: boolean }) {
  return (
    <a
      href={toHref(to)}
      {...rest}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || rest.target) return
        e.preventDefault()
        navigate(to, { replace, overlay })
      }}
    />
  )
}

export function Redirect({ to }: { to: string }) {
  useEffect(() => {
    navigate(to, { replace: true })
  }, [to])
  return null
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}
