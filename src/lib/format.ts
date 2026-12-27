export function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return '방금'
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}일 전`
  return new Date(iso).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}
export const date = (iso: string) => new Date(iso).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })
export function abvText(abv: number | null | undefined, estimated?: boolean) {
  if (abv === null || abv === undefined) return '도수 정보 없음'
  if (abv === 0) return '무알코올'
  return `${estimated ? '약 ' : ''}${abv % 1 === 0 ? abv : abv.toFixed(1)}%`
}
export function abvLevel(abv: number | null | undefined) {
  if (!abv) return { label: '무알코올', tone: 'none' as const }
  if (abv < 10) return { label: '가벼움', tone: 'low' as const }
  if (abv < 20) return { label: '중간', tone: 'mid' as const }
  return { label: '강함', tone: 'high' as const }
}
