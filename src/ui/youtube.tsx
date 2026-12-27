import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'

/** watch?v=, youtu.be/, shorts/, embed/ 주소에서 영상 id를 꺼낸다 */
export function youtubeId(url: string | null | undefined) {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname === 'youtu.be') return u.pathname.slice(1) || null
    if (u.searchParams.get('v')) return u.searchParams.get('v')
    const m = u.pathname.match(/\/(shorts|embed|live)\/([\w-]{6,})/)
    return m ? m[2] : null
  } catch {
    return null
  }
}

interface YTPlayer {
  destroy(): void
}
interface YTNamespace {
  Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer
}
type YTWindow = Window & { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }

// IFrame Player API는 한 번만 불러온다
let apiPromise: Promise<YTNamespace> | null = null
function loadYouTubeApi(timeoutMs = 8000): Promise<YTNamespace> {
  const w = window as YTWindow
  if (w.YT?.Player) return Promise.resolve(w.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const timer = setTimeout(() => {
      apiPromise = null
      reject(new Error('timeout'))
    }, timeoutMs)
    const prev = w.onYouTubeIframeAPIReady
    w.onYouTubeIframeAPIReady = () => {
      prev?.()
      clearTimeout(timer)
      if (w.YT?.Player) resolve(w.YT)
      else reject(new Error('no player'))
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      clearTimeout(timer)
      apiPromise = null
      script.remove()
      reject(new Error('load failed'))
    }
    document.head.append(script)
  })
  return apiPromise
}

/** 페이지를 떠나지 않고 그 자리에서 재생하는 유튜브 플레이어 */
export function YouTube({ url, title }: { url: string; title: string }) {
  const id = youtubeId(url)
  const [state, setState] = useState<'idle' | 'loading' | 'api' | 'embed'>('idle')
  const mount = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state !== 'loading' || !id) return
    let player: YTPlayer | null = null
    let cancelled = false
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !mount.current) return
        const target = document.createElement('div')
        mount.current.replaceChildren(target)
        player = new YT.Player(target, {
          videoId: id,
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        })
        setState('api')
      })
      // API를 못 받아 오면 임베드 플레이어로 바로 재생한다
      .catch(() => !cancelled && setState('embed'))
    return () => {
      cancelled = true
      player?.destroy()
    }
  }, [state, id])

  if (!id) return null
  return (
    <div className="yt" aria-label={`${title} 영상`}>
      {state === 'idle' && (
        <button type="button" className="yt-poster" onClick={() => setState('loading')} aria-label={`${title} 영상 재생`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
          <span className="yt-play">
            <Icon name="play" size={30} />
          </span>
        </button>
      )}
      {state === 'loading' && (
        <div className="yt-loading">
          <span className="spinner" />
        </div>
      )}
      {(state === 'loading' || state === 'api') && <div ref={mount} className="yt-frame" />}
      {state === 'embed' && (
        <iframe
          className="yt-frame"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
          title={`${title} 영상`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      )}
    </div>
  )
}
