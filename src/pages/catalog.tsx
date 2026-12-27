import { useEffect, useState } from 'react'
import { api, useApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useSearchParam } from '../lib/router'
import type { CocktailSummary, Page, Taxonomy } from '../lib/types'
import { Icon } from '../ui/icons'
import { CocktailCard, ErrorState, Loading, Screen, Segmented, State } from '../ui/kit'

const ABV: [string, string][] = [
  ['', '모든 도수'],
  ['none', '무알코올'],
  ['low', '10% 미만'],
  ['mid', '10~20%'],
  ['high', '20% 이상'],
]

export function Catalog() {
  const { user } = useAuth()
  const [source, setSource] = useSearchParam('source', 'official')
  const [q] = useSearchParam('q')
  const [category, setCategory] = useSearchParam('category')
  const [abv, setAbv] = useSearchParam('abv')
  const [fav, setFav] = useSearchParam('favorites')

  const filters = useApi<{ categories: Taxonomy[] }>('/catalog/filters')
  const params = new URLSearchParams({ source, size: '24' })
  if (q) params.set('q', q)
  if (category) params.set('category', category)
  if (abv) params.set('abv', abv)
  if (fav && user) params.set('favorites', '1')
  const key = params.toString()
  const first = useApi<Page<CocktailSummary>>(`/cocktails?${key}`)
  const [more, setMore] = useState<{ key: string; items: CocktailSummary[]; page: number }>({ key, items: [], page: 0 })
  const [loadingMore, setLoadingMore] = useState(false)
  useEffect(() => {
    setMore({ key, items: [], page: 0 })
  }, [key])
  const items = [...(first.data?.items ?? []), ...(more.key === key ? more.items : [])]
  const total = first.data?.totalElements ?? 0
  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const next = more.page + 1
      const r = await api<Page<CocktailSummary>>(`/cocktails?${key}&page=${next}`)
      setMore((m) => ({ key, items: [...(m.key === key ? m.items : []), ...r.items], page: next }))
    } finally {
      setLoadingMore(false)
    }
  }
  const active = (category ? 1 : 0) + (abv ? 1 : 0) + (fav ? 1 : 0)

  return (
    <Screen title="칵테일 도감" subtitle="공식 칵테일과 회원들이 올린 레시피를 한곳에서" compact>
      <div className="stack">
        <Segmented
          label="도감 종류"
          value={source as 'official' | 'community'}
          options={[
            ['official', '공식 도감'],
            ['community', '유저 레시피'],
          ]}
          onChange={(v) => setSource(v)}
        />
        <div className="chips" role="group" aria-label="분류">
          <button className="chip" aria-pressed={!category} onClick={() => setCategory('')}>전체 분류</button>
          {filters.data?.categories.map((c) => (
            <button key={c.slug} className="chip" aria-pressed={category === c.slug} onClick={() => setCategory(category === c.slug ? '' : c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="도수">
          {ABV.map(([v, label]) => (
            <button key={v} className="chip chip-sm" aria-pressed={abv === v} onClick={() => setAbv(v)}>
              {label}
            </button>
          ))}
          {user && (
            <button className="chip chip-sm" aria-pressed={!!fav} onClick={() => setFav(fav ? '' : '1')}>
              <Icon name="heart" size={16} filled={!!fav} /> 즐겨찾기만
            </button>
          )}
        </div>
      </div>

      <div className="subheader">
        <span className="muted small" aria-live="polite">
          {first.data ? `${q ? `‘${q}’ ` : ''}${total.toLocaleString()}개${active ? ` · 필터 ${active}개 적용` : ''}` : ' '}
        </span>
        {active > 0 && (
          <button className="btn btn-text btn-sm" onClick={() => { setCategory(''); setAbv(''); setFav('') }}>
            필터 초기화
          </button>
        )}
      </div>

      {first.error && <ErrorState error={first.error} retry={first.reload} />}
      {!first.data && !first.error && <Loading grid rows={8} />}
      {first.data && items.length === 0 && (
        <State icon="search" title="조건에 맞는 칵테일이 없어요">
          {q ? `‘${q}’ 대신 다른 이름이나 재료로 찾아보세요.` : '필터를 줄여 보세요.'}
        </State>
      )}
      {items.length > 0 && (
        <div className="grid">
          {items.map((c) => (
            <CocktailCard key={c.slug} c={c} />
          ))}
        </div>
      )}
      {items.length > 0 && items.length < total && (
        <div className="center mt-lg">
          <button className="btn btn-tonal" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? <span className="spinner" /> : `더 보기 (${items.length}/${total})`}
          </button>
        </div>
      )}
    </Screen>
  )
}
