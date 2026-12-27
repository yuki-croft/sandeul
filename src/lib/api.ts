import { useCallback, useEffect, useRef, useState } from 'react'
import type { AuthResponse } from './types'
import { API_BASE, serviceReady } from './env'

/**
 * 액세스 JWT는 메모리에만 둔다(새로고침하면 갱신 쿠키로 다시 받는다).
 * 갱신 토큰은 HttpOnly 쿠키라 스크립트가 읽을 수 없다.
 */
let accessToken: string | null = null
try {
} catch {
  /* 저장소를 쓸 수 없는 환경 */
}
export const tokenStore = {
  get: () => accessToken,
  set: (t: string | null) => {
    accessToken = t
  },
}

export class ApiError extends Error {
  status: number
  code?: string
  requestId?: string
  errors?: { field: string; message: string }[]
  constructor(status: number, body: { detail?: string; code?: string; requestId?: string; errors?: { field: string; message: string }[] } | null) {
    super(body?.detail ?? (status === 0 ? '서버에 연결할 수 없어요' : '요청을 처리하지 못했어요'))
    this.status = status
    this.code = body?.code
    this.requestId = body?.requestId
    this.errors = body?.errors
  }
  field(name: string) {
    return this.errors?.find((e) => e.field === name)?.message
  }
}

let onUnauthorized: (() => void) | null = null
let onRefreshed: ((r: AuthResponse) => void) | null = null
export const setUnauthorizedHandler = (fn: () => void) => (onUnauthorized = fn)
export const setRefreshedHandler = (fn: (r: AuthResponse) => void) => (onRefreshed = fn)

const AUTH_PATHS = ['/auth/login', '/auth/signup', '/auth/refresh', '/auth/logout', '/auth/password-reset-requests', '/auth/password-resets']

async function request(path: string, init: { method?: string; body?: unknown }, token: string | null) {
  try {
    await serviceReady()
  } catch (error) {
    throw new ApiError(0, { detail: (error as Error).message })
  }
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: init.method ?? 'GET',
      credentials: 'same-origin',
      headers: {
        ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        // 쿠키를 쓰는 인증 요청에는 Bearer를 싣지 않는다
        ...(token && !AUTH_PATHS.includes(path) ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    })
  } catch {
    throw new ApiError(0, null)
  }
  const text = await res.text()
  return { res, body: text ? JSON.parse(text) : null }
}

/**
 * 갱신: 갱신 쿠키로 새 액세스 토큰을 받는다. 동시에 여러 요청이 만료돼도 한 번만 부른다(single-flight).
 * 실패하면 null(로그아웃 상태).
 */
let refreshing: Promise<AuthResponse | null> | null = null
export function refreshSession(): Promise<AuthResponse | null> {
  refreshing ??= request('/auth/refresh', { method: 'POST' }, null)
    .then(({ res, body }) => {
      if (!res.ok) return null
      const r = body as AuthResponse
      accessToken = r.accessToken
      onRefreshed?.(r)
      return r
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

/** 앱을 열 때 한 번: 갱신 쿠키로 로그인 상태를 되살린다. 끝날 때까지 다른 요청은 기다린다. */
let booted: Promise<AuthResponse | null> | null = null
export function bootSession() {
  booted ??= refreshSession()
  return booted
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (booted && !AUTH_PATHS.includes(path)) await booted
  const token = accessToken
  let { res, body } = await request(path, init, token)
  // 액세스 토큰이 만료 · 무효면 한 번 갱신하고 다시 보낸다
  if (res.status === 401 && token && !AUTH_PATHS.includes(path) && ['TOKEN_EXPIRED', 'TOKEN_INVALID'].includes(body?.code)) {
    const renewed = await refreshSession()
    if (renewed) ({ res, body } = await request(path, init, renewed.accessToken))
  }
  if (!res.ok) {
    if (res.status === 401 && token && !AUTH_PATHS.includes(path)) {
      accessToken = null
      onUnauthorized?.()
    }
    throw new ApiError(res.status, body)
  }
  return body as T
}

// 아주 작은 조회 캐시: 같은 경로를 다시 열면 이전 결과를 먼저 보여 주고 새로 불러온다
const cache = new Map<string, unknown>()
const subscribers = new Map<string, Set<() => void>>()
export function invalidate(prefix: string) {
  for (const key of [...cache.keys()]) if (key.startsWith(prefix)) cache.delete(key)
  for (const [key, subs] of subscribers) if (key.startsWith(prefix)) subs.forEach((s) => s())
}

export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ data: T | undefined; error: ApiError | null; loading: boolean }>(() => ({
    data: path ? (cache.get(path) as T | undefined) : undefined,
    error: null,
    loading: !!path,
  }))
  const current = useRef(path)
  current.current = path
  const load = useCallback(() => {
    if (!path) return
    setState((s) => ({ data: (cache.get(path) as T | undefined) ?? (s.data && current.current === path ? s.data : undefined), error: null, loading: true }))
    api<T>(path)
      .then((data) => {
        cache.set(path, data)
        if (current.current === path) setState({ data, error: null, loading: false })
      })
      .catch((error: ApiError) => current.current === path && setState((s) => ({ ...s, error, loading: false })))
  }, [path])
  useEffect(() => {
    load()
    if (!path) return
    const subs = subscribers.get(path) ?? new Set()
    subs.add(load)
    subscribers.set(path, subs)
    return () => void subs.delete(load)
  }, [path, load])
  const mutate = (data: T) => {
    if (path) cache.set(path, data)
    setState((s) => ({ ...s, data }))
  }
  return { ...state, reload: load, mutate }
}

/** 사진을 긴 변 1280px JPEG로 줄여 base64로 만든다 */
export async function shrinkImage(file: File, max = 1280): Promise<{ data: string; contentType: string; preview: string }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const preview = canvas.toDataURL('image/jpeg', 0.85)
  return { data: preview.split(',')[1], contentType: 'image/jpeg', preview }
}
