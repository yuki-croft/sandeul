/**
 * 실행 방식
 *  - 일반: Node 서버가 화면과 /api/v1을 함께 제공(npm run dev · npm start)
 *  - 정적(GitHub Pages): 서비스 워커(browser/service-worker.js)가 브라우저 안에서 API를 처리한다. 어느 하위 폴더에 올려도 되도록
 *    API는 상대 경로(api/v1), 화면 주소는 해시(#/community)를 쓴다.
 */
export const STATIC = import.meta.env.VITE_STATIC === 'true'
export const API_BASE = STATIC ? 'api/v1' : '/api/v1'

let ready: Promise<void> | null = null
/** 정적 모드: 서비스 워커가 이 페이지를 맡을 때까지 기다린다. 일반 모드는 바로 끝난다. */
export function serviceReady(): Promise<void> {
  if (!STATIC) return Promise.resolve()
  ready ??= (async () => {
    if (!('serviceWorker' in navigator)) throw new Error('이 브라우저에서는 산들을 실행할 수 없어요(서비스 워커 미지원 · 사생활 보호 모드)')
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' })
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      // 처음 설치했거나 강력 새로고침한 경우: 이 페이지를 맡아 달라고 요청한다
      const claimed = new Promise<void>((resolve) => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }))
      ;(reg.active ?? (await navigator.serviceWorker.ready).active)?.postMessage('claim')
      await claimed
    }
  })()
  ready.catch(() => (ready = null))
  return ready
}

/** 정적 모드: 이 브라우저에 저장된 데이터를 지우고 처음 상태로 */
export async function resetLocalData() {
  await serviceReady()
  const sw = navigator.serviceWorker.controller
  if (!sw) return
  await new Promise<void>((resolve) => {
    const on = (e: MessageEvent) => {
      if (e.data === 'reset-done') {
        navigator.serviceWorker.removeEventListener('message', on)
        resolve()
      }
    }
    navigator.serviceWorker.addEventListener('message', on)
    sw.postMessage('reset')
  })
}
