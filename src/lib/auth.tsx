import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, bootSession, invalidate, setRefreshedHandler, setUnauthorizedHandler, tokenStore } from './api'
import type { AuthResponse, Me } from './types'

interface AuthValue {
  user: Me | null
  ready: boolean
  login: (email: string, password: string) => Promise<Me>
  signup: (input: { email: string; nickname: string; password: string; termsAgreed: boolean; marketingAgreed: boolean }) => Promise<Me>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  /** 비밀번호 변경처럼 서버가 새 토큰을 준 응답을 반영한다 */
  accept: (r: AuthResponse) => Me
  isStaff: boolean
}
// 화면 컴포넌트의 첫 요청보다 먼저 시작한다(자식 effect가 부모보다 먼저 돌기 때문)
if (typeof window !== 'undefined') bootSession()

const AuthContext = createContext<AuthValue>(null!)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null)
  const [ready, setReady] = useState(false)

  /** 내 정보 다시 읽기(닉네임 · 수신 동의 변경 뒤) */
  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null)
      return
    }
    try {
      setUser(await api<Me>('/me'))
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.set(null)
      setUser(null)
    })
    setRefreshedHandler((r) => setUser(r.user))
    // 새로고침: 메모리 토큰이 없으니 갱신 쿠키로 로그인 상태를 되살린다
    bootSession()
      .then((r) => r && setUser(r.user))
      .finally(() => setReady(true))
  }, [])

  const accept = (r: AuthResponse) => {
    tokenStore.set(r.accessToken)
    setUser(r.user)
    invalidate('/')
    return r.user
  }
  const value: AuthValue = {
    user,
    ready,
    isStaff: user?.role === 'admin' || user?.role === 'master',
    login: async (email, password) => accept(await api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } })),
    signup: async (input) => accept(await api<AuthResponse>('/auth/signup', { method: 'POST', body: input })),
    logout: async () => {
      await api('/auth/logout', { method: 'POST' }).catch(() => {})
      tokenStore.set(null)
      setUser(null)
      invalidate('/')
    },
    refresh,
    accept,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
