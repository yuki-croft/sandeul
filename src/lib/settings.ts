import { useEffect, useState } from 'react'

export type ThemeMode = 'system' | 'light' | 'dark'
export interface Settings {
  theme: ThemeMode
  fontScale: number
  reduceMotion: boolean
}
const KEY = 'sandeul.settings'
const DEFAULTS: Settings = { theme: 'system', fontScale: 1, reduceMotion: false }

function read(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return DEFAULTS
  }
}
function apply(s: Settings) {
  const dark = s.theme === 'dark' || (s.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  root.style.setProperty('--font-scale', String(s.fontScale))
  if (s.reduceMotion) root.dataset.motion = 'reduce'
  else delete root.dataset.motion
  document.querySelector('meta[name="theme-color"]:not([media])')?.remove()
  const meta = document.createElement('meta')
  meta.name = 'theme-color'
  meta.content = dark ? '#000000' : '#f2f2f2'
  document.head.append(meta)
}

export function useSettings() {
  const [settings, setSettings] = useState(read)
  useEffect(() => {
    apply(settings)
    localStorage.setItem(KEY, JSON.stringify(settings))
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const on = () => apply(settings)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [settings])
  return [settings, (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }))] as const
}
