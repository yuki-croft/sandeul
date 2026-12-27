import { useEffect, useMemo, useRef, useState } from 'react'
import { api, useApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Link, cocktailHref, useSearchParam } from '../lib/router'
import type { Ingredient, IngredientMatch, Mood, MoodResult, Taxonomy } from '../lib/types'
import { Icon } from '../ui/icons'
import { CocktailCard, ErrorState, Img, Loading, Screen, SearchField, Segmented, State, useToast } from '../ui/kit'

export function Recommend() {
  const [tab, setTab] = useSearchParam('tab', 'mood')
  return (
    <Screen title="AI 추천" subtitle="사진 한 장, 혹은 집에 있는 재료로 오늘의 칵테일을 찾아요" compact>
      <Segmented
        label="추천 방식"
        value={tab as 'mood' | 'bar'}
        options={[
          ['mood', '분위기로'],
          ['bar', '내 재료로'],
        ]}
        onChange={setTab}
      />
      <div className="mt">{tab === 'bar' ? <BarTab /> : <MoodTab />}</div>
    </Screen>
  )
}

/* ── 사진 분위기 ─────────────────────────────────────────────────────────── */
interface Analysis {
  warmth: number
  brightness: number
  vividness: number
  palette: string[]
}

async function analyzePhoto(file: File): Promise<{ preview: string; analysis: Analysis }> {
  const bitmap = await createImageBitmap(file)
  const w = 72
  const h = Math.max(1, Math.round((bitmap.height / bitmap.width) * w))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(bitmap, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)
  let warm = 0
  let light = 0
  let sat = 0
  let n = 0
  const buckets = new Map<string, number>()
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255
    const g = data[i + 1] / 255
    const b = data[i + 2] / 255
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1))
    warm += (r - b) * (0.5 + s)
    light += l
    sat += s
    n++
    const key = [data[i], data[i + 1], data[i + 2]].map((v) => Math.round(v / 51) * 51).join(',')
    buckets.set(key, (buckets.get(key) ?? 0) + 1)
  }
  const palette = [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => `rgb(${k})`)
  const preview = URL.createObjectURL(file)
  return {
    preview,
    analysis: {
      warmth: Math.max(-1, Math.min(1, (warm / n) * 3)),
      brightness: light / n,
      vividness: Math.min(1, (sat / n) * 1.6),
      palette,
    },
  }
}

function Meter({ label, value, left, right }: { label: string; value: number; left: string; right: string }) {
  return (
    <div>
      <div className="row between small"><b>{label}</b><span className="muted">{left} ↔ {right}</span></div>
      <div className="bar mt" style={{ marginTop: 6 }}>
        <span style={{ width: `${Math.round(value * 100)}%`, background: 'var(--primary)', borderRadius: 8 }} />
      </div>
    </div>
  )
}

function MoodTab() {
  const moods = useApi<Mood[]>('/recommend/moods')
  const [photo, setPhoto] = useState<{ preview: string; analysis: Analysis } | null>(null)
  const [result, setResult] = useState<MoodResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const run = async (body: object) => {
    setBusy(true)
    setErr(null)
    try {
      const r = await api<MoodResult>('/recommend/mood', { method: 'POST', body: { ...body, seed: Date.now() % 1000 } })
      setResult(r)
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const onFile = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setErr('사진 파일을 골라 주세요')
    if (file.size > 15 * 1024 * 1024) return setErr('15MB 이하 사진을 골라 주세요')
    try {
      const p = await analyzePhoto(file)
      setPhoto(p)
      run({ warmth: p.analysis.warmth, brightness: p.analysis.brightness, vividness: p.analysis.vividness })
    } catch {
      setErr('이 사진은 분석할 수 없어요. 다른 사진을 골라 주세요.')
    }
  }

  return (
    <>
      <div className="card center">
        {photo ? (
          <div className="stack">
            <img src={photo.preview} alt="고른 사진" style={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 20 }} />
            <div className="row" style={{ gap: 6, justifyContent: 'center' }} aria-label="사진의 주요 색">
              {photo.analysis.palette.map((c) => (
                <span key={c} style={{ width: 28, height: 28, borderRadius: 10, background: c, border: '1px solid var(--divider)' }} />
              ))}
            </div>
            <div className="stack" style={{ textAlign: 'left', gap: 14 }}>
              <Meter label="색 온도" value={(photo.analysis.warmth + 1) / 2} left="차가움" right="따뜻함" />
              <Meter label="밝기" value={photo.analysis.brightness} left="어두움" right="밝음" />
              <Meter label="선명도" value={photo.analysis.vividness} left="차분함" right="선명함" />
            </div>
          </div>
        ) : (
          <div className="stack" style={{ alignItems: 'center', padding: '12px 0' }}>
            <span className="state-icon" style={{ background: 'var(--tonal)', color: 'var(--on-tonal)' }}><Icon name="camera" size={30} /></span>
            <b style={{ fontSize: '1.1rem' }}>지금 분위기를 사진으로 보여 주세요</b>
            <span className="muted small">창밖 풍경, 오늘의 식탁, 여행 사진 무엇이든 좋아요.</span>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        <button className="btn btn-filled btn-block mt" onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? <span className="spinner" /> : <><Icon name="image" size={20} /> {photo ? '다른 사진 고르기' : '사진 고르기'}</>}
        </button>
      </div>

      <div className="subheader"><h3>또는 분위기를 직접 골라요</h3></div>
      {moods.error && <ErrorState error={moods.error} retry={moods.reload} />}
      <div className="chips chips-wrap">
        {moods.data?.map((m) => (
          <button key={m.slug} className="chip" aria-pressed={result?.mood.slug === m.slug} onClick={() => { setPhoto(null); run({ mood: m.slug }) }}>
            {m.name}
          </button>
        ))}
      </div>
      {err && <p className="field-error mt">{err}</p>}

      <div ref={resultRef} style={{ scrollMarginTop: 80 }}>
        {result && (
          <section className="mt-lg fade-in" aria-live="polite">
            <div className="card" style={{ background: 'var(--tonal)', color: 'var(--on-tonal)', boxShadow: 'none' }}>
              <div className="small" style={{ fontWeight: 700, opacity: 0.8 }}>분석 결과</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '4px 0' }}>{result.mood.name} 분위기</div>
              <div>{result.mood.description}</div>
              <div className="chips chips-wrap mt" style={{ gap: 6 }}>
                {result.mood.keywords.map((k) => <span key={k} className="badge" style={{ background: 'var(--surface)', color: 'var(--text)' }}>#{k}</span>)}
              </div>
              <div className="small mt">어울리는 맛: <b>{result.mood.taste}</b> · 추천 재료: {result.suggestedIngredients.join(', ')}</div>
            </div>
            <div className="subheader">
              <h2>이런 칵테일 어때요?</h2>
              <button className="btn btn-text btn-sm" onClick={() => run(photo ? photo.analysis : { mood: result.mood.slug })}><Icon name="refresh" size={18} /> 다시 고르기</button>
            </div>
            {result.cocktails.length === 0 ? (
              <State icon="glass" title="어울리는 칵테일을 찾지 못했어요" />
            ) : (
              <div className="grid">{result.cocktails.map((c) => <CocktailCard key={c.slug} c={c} />)}</div>
            )}
          </section>
        )}
      </div>
    </>
  )
}

/* ── 내 재료 ─────────────────────────────────────────────────────────────── */
function BarTab() {
  const { user } = useAuth()
  const toast = useToast()
  const all = useApi<Ingredient[]>('/ingredients')
  const filters = useApi<{ ingredientCategories: Taxonomy[] }>('/catalog/filters')
  const [selected, setSelected] = useState<string[]>([])
  const [loadedBar, setLoadedBar] = useState(false)
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [results, setResults] = useState<IngredientMatch[] | null>(null)
  const [busy, setBusy] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return setLoadedBar(true)
    api<Ingredient[]>('/me/bar')
      .then((bar) => setSelected(bar.map((i) => i.slug)))
      .catch(() => {})
      .finally(() => setLoadedBar(true))
  }, [user])
  useEffect(() => {
    if (!user || !loadedBar) return
    const t = setTimeout(() => api('/me/bar', { method: 'PUT', body: { ingredients: selected } }).catch(() => {}), 600)
    return () => clearTimeout(t)
  }, [selected, user, loadedBar])

  const shown = useMemo(() => {
    const list = all.data ?? []
    const query = q.trim().toLowerCase()
    return list.filter((i) => (!cat || i.category.slug === cat) && (!query || i.name.toLowerCase().includes(query) || i.nameEn?.toLowerCase().includes(query)))
  }, [all.data, cat, q])
  const bySlug = useMemo(() => new Map((all.data ?? []).map((i) => [i.slug, i])), [all.data])
  const toggle = (slug: string) => setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : s.length >= 40 ? (toast('재료는 40개까지 고를 수 있어요'), s) : [...s, slug]))

  const search = async () => {
    setBusy(true)
    try {
      const r = await api<{ cocktails: IngredientMatch[] }>('/recommend/ingredients', { method: 'POST', body: { ingredients: selected } })
      setResults(r.cocktails)
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch (e) {
      toast((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const ready = results?.filter((r) => r.missing.length === 0) ?? []
  const almost = results?.filter((r) => r.missing.length > 0) ?? []

  return (
    <>
      {!user && (
        <div className="card row" style={{ gap: 12, padding: 16 }}>
          <Icon name="info" />
          <span className="small" style={{ flex: 1 }}>로그인하면 고른 재료가 <b>내 홈바</b>로 저장돼요.</span>
          <Link to="/login?next=%2Frecommend%3Ftab%3Dbar" className="btn btn-text btn-sm">로그인</Link>
        </div>
      )}
      {selected.length > 0 && (
        <>
          <div className="subheader" style={{ marginTop: user ? 0 : 20 }}>
            <h3>{user ? '내 홈바' : '고른 재료'} {selected.length}</h3>
            <button className="btn btn-text btn-sm" onClick={() => { setSelected([]); setResults(null) }}>모두 지우기</button>
          </div>
          <div className="chips chips-wrap">
            {selected.map((s) => (
              <button key={s} className="chip chip-sm" aria-pressed onClick={() => toggle(s)} aria-label={`${bySlug.get(s)?.name ?? s} 빼기`}>
                {bySlug.get(s)?.name ?? s} <Icon name="close" size={14} />
              </button>
            ))}
          </div>
        </>
      )}
      <div className="stack mt">
        <SearchField value={q} onChange={setQ} placeholder="재료 검색 (예: 진, 라임, 토닉)" />
        <div className="chips" role="group" aria-label="재료 분류">
          <button className="chip chip-sm" aria-pressed={!cat} onClick={() => setCat('')}>전체</button>
          {filters.data?.ingredientCategories.map((c) => (
            <button key={c.slug} className="chip chip-sm" aria-pressed={cat === c.slug} onClick={() => setCat(cat === c.slug ? '' : c.slug)}>{c.name}</button>
          ))}
        </div>
      </div>
      {all.error && <ErrorState error={all.error} retry={all.reload} />}
      {!all.data && !all.error && <Loading grid rows={8} />}
      {all.data && (
        <div className="ing-grid mt">
          {shown.slice(0, 120).map((i) => {
            const on = selected.includes(i.slug)
            return (
              <button key={i.slug} className="ing" aria-pressed={on} onClick={() => toggle(i.slug)}>
                <Img src={i.imageUrl?.replace('-Medium', '-Small')} alt="" className="ing-img" icon="basket" />
                <span className="ing-name">{i.name}</span>
                {on && <span className="ing-check"><Icon name="check" size={14} /></span>}
              </button>
            )
          })}
          {shown.length === 0 && <State icon="search" title="찾는 재료가 없어요" />}
        </div>
      )}
      {shown.length > 120 && <p className="muted small center mt">검색이나 분류로 더 좁혀 보세요 ({shown.length}개 중 120개 표시)</p>}

      <div className="action-bar">
        <button className="btn btn-filled" disabled={selected.length === 0 || busy} onClick={search}>
          {busy ? <span className="spinner" /> : selected.length ? `재료 ${selected.length}개로 칵테일 찾기` : '재료를 골라 주세요'}
        </button>
      </div>

      <div ref={resultRef} style={{ scrollMarginTop: 80 }}>
        {results && (
          <section className="fade-in" aria-live="polite">
            {results.length === 0 && <State icon="glass" title="이 재료로 만드는 칵테일이 없어요">기주(진·럼·보드카 등)를 하나 더해 보세요.</State>}
            {ready.length > 0 && (
              <>
                <div className="subheader"><h2>바로 만들 수 있어요</h2><span className="label">{ready.length}개</span></div>
                <div className="grid">{ready.map((c) => <CocktailCard key={c.slug} c={c} />)}</div>
              </>
            )}
            {almost.length > 0 && (
              <>
                <div className="subheader"><h2>조금만 더 있으면</h2><span className="label">{almost.length}개</span></div>
                <div className="list">
                  {almost.map((c) => (
                    <Link key={c.slug} to={cocktailHref(c.slug)} overlay className="list-item">
                      <Img src={c.imageUrl ? `${c.imageUrl}/small` : null} alt="" className="thumb" />
                      <span className="list-item-body">
                        <span className="list-item-title">{c.name}</span>
                        <span className="list-item-sub">없는 재료: {c.missing.join(', ')}</span>
                      </span>
                      <span className="badge badge-primary">{c.matched}/{c.total}</span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </div>
      <style>{`
        .ing-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 10px; }
        .ing { position: relative; border: 2px solid transparent; background: var(--surface); border-radius: 20px; padding: 10px 6px 10px; display: flex; flex-direction: column; align-items: center; gap: 6px; box-shadow: var(--shadow); transition: border-color var(--dur), background var(--dur); }
        .ing[aria-pressed='true'] { border-color: var(--primary); background: var(--tonal); }
        .ing-img { width: 56px; height: 56px; object-fit: contain; background: transparent; border-radius: 14px; }
        .ing-name { font-size: 0.8rem; font-weight: 600; line-height: 1.25; text-align: center; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .ing-check { position: absolute; top: 6px; right: 6px; width: 22px; height: 22px; border-radius: 50%; background: var(--primary); color: #fff; display: grid; place-items: center; }
      `}</style>
    </>
  )
}
