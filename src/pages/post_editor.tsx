import { useEffect, useMemo, useState } from 'react'
import { api, ApiError, invalidate, shrinkImage, useApi } from '../lib/api'
import { navigate, useParams, useSearchParam } from '../lib/router'
import type { Board, Ingredient, PostDetail, RecipeLine, Taxonomy } from '../lib/types'
import { Icon } from '../ui/icons'
import { Img, Loading, Screen, SearchField, Sheet, useToast } from '../ui/kit'

const UNITS = ['ml', 'oz', 'dash', 'tsp', 'tbsp', '개', '조각', '잎', '가득', '적당량']

export function PostEditor() {
  const { id } = useParams()
  const [boardParam] = useSearchParam('board', 'recipes')
  const toast = useToast()
  const boards = useApi<Board[]>('/boards')
  const filters = useApi<{ categories: Taxonomy[] }>('/catalog/filters')
  const existing = useApi<PostDetail>(id ? `/posts/${id}` : null)

  const [board, setBoard] = useState(boardParam)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [image, setImage] = useState<{ id: string | null; preview: string | null }>({ id: null, preview: null })
  const [name, setName] = useState('')
  const [category, setCategory] = useState('cocktail')
  const [abv, setAbv] = useState('')
  const [lines, setLines] = useState<RecipeLine[]>([])
  const [steps, setSteps] = useState<string[]>([''])
  const [picker, setPicker] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loaded, setLoaded] = useState(!id)

  useEffect(() => {
    const p = existing.data
    if (!p || loaded) return
    setBoard(p.board)
    setTitle(p.title)
    setBody(p.body)
    setImage({ id: p.imageMediaId, preview: p.imageUrl })
    if (p.recipe) {
      setName(p.recipe.name)
      setCategory(p.recipe.categorySlug)
      setAbv(p.recipe.abvEstimated || p.recipe.abv === null ? '' : String(p.recipe.abv))
      setLines(p.recipe.ingredients)
      setSteps(p.recipe.instructions.length ? p.recipe.instructions : [''])
    }
    setLoaded(true)
  }, [existing.data, loaded])

  const isRecipe = boards.data?.find((b) => b.key === board)?.kind === 'recipe'

  const upload = async (file: File | undefined) => {
    if (!file) return
    try {
      const shrunk = await shrinkImage(file)
      setImage({ id: null, preview: shrunk.preview })
      const r = await api<{ id: string }>('/media', { method: 'POST', body: { contentType: shrunk.contentType, data: shrunk.data } })
      setImage({ id: r.id, preview: shrunk.preview })
    } catch (e) {
      setImage({ id: null, preview: null })
      toast((e as Error).message || '사진을 올리지 못했어요')
    }
  }

  const submit = async () => {
    setBusy(true)
    setErrors({})
    const payload = {
      board,
      title,
      body,
      imageMediaId: image.id,
      recipe: isRecipe
        ? { name, categorySlug: category, abv: abv === '' ? null : Number(abv), ingredients: lines.map((l) => ({ ingredientSlug: l.ingredientSlug, amount: Number(l.amount), unit: l.unit })), instructions: steps.filter((s) => s.trim()) }
        : null,
    }
    try {
      const saved = await api<PostDetail>(id ? `/posts/${id}` : '/posts', { method: id ? 'PUT' : 'POST', body: payload })
      invalidate('/posts')
      invalidate('/cocktails')
      invalidate('/home')
      toast(id ? '수정했어요' : saved.catalogSlug ? '글을 올리고 도감에도 등록했어요' : '글을 올렸어요')
      navigate(`/community/posts/${saved.id}`, { replace: true })
    } catch (e) {
      // 실패해도 입력은 그대로 둔다
      const err = e as ApiError
      const map: Record<string, string> = {}
      err.errors?.forEach((x) => (map[x.field.replace(/\[\d+\]$/, '')] = x.message))
      setErrors(map)
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (id && !loaded) return <Screen title="글 수정" hero={false} back><Loading rows={5} /></Screen>

  return (
    <Screen title={id ? '글 수정' : '글쓰기'} hero={false} back narrow>
      <div className="stack">
        <div className="chips chips-wrap" role="radiogroup" aria-label="게시판">
          {boards.data?.map((b) => (
            <button key={b.key} className="chip" role="radio" aria-checked={board === b.key} aria-pressed={board === b.key} onClick={() => setBoard(b.key)}>
              {b.name}
            </button>
          ))}
        </div>
        <div className="card">
          <div className="field">
            <label htmlFor="title">제목</label>
            <input id="title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={isRecipe ? '예: 집에서 만든 진 바질 스매시' : '궁금한 내용을 한 줄로'} aria-invalid={!!errors.title} />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>
          <div className="field">
            <label htmlFor="body">내용</label>
            <textarea id="body" className="textarea" value={body} onChange={(e) => setBody(e.target.value)} maxLength={8000} placeholder={isRecipe ? '이 레시피를 만든 이야기, 맛 팁을 적어 주세요 (선택)' : '자세히 적을수록 좋은 답을 받을 수 있어요'} />
          </div>
          <div className="field">
            <span className="field-label">사진 (선택)</span>
            {image.preview ? (
              <div style={{ position: 'relative' }}>
                <img src={image.preview} alt="첨부한 사진" style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 20 }} />
                <button className="icon-btn" style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,.5)', color: '#fff' }} aria-label="사진 빼기" onClick={() => setImage({ id: null, preview: null })}>
                  <Icon name="close" />
                </button>
                {!image.id && <div className="badge badge-solid" style={{ position: 'absolute', left: 10, bottom: 10 }}><span className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} /> 올리는 중</div>}
              </div>
            ) : (
              <label className="btn btn-tonal" style={{ cursor: 'pointer' }}>
                <Icon name="image" size={20} /> 사진 고르기
                <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files?.[0])} />
              </label>
            )}
          </div>
        </div>

        {isRecipe && (
          <div className="card">
            <div className="subheader" style={{ marginTop: 0 }}><h2>레시피</h2><span className="label">도감에 자동 등록돼요</span></div>
            <div className="field">
              <label htmlFor="rname">칵테일 이름</label>
              <input id="rname" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} aria-invalid={!!errors['recipe.name']} />
              {errors['recipe.name'] && <span className="field-error">{errors['recipe.name']}</span>}
            </div>
            <div className="row" style={{ gap: 12, alignItems: 'flex-start', marginTop: 16 }}>
              <div className="field" style={{ flex: 1 }}>
                <label htmlFor="cat">분류</label>
                <select id="cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {filters.data?.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div className="field" style={{ width: 130, marginTop: 0 }}>
                <label htmlFor="abv">도수 %</label>
                <input id="abv" className="input" inputMode="decimal" value={abv} onChange={(e) => setAbv(e.target.value.replace(/[^\d.]/g, ''))} placeholder="자동" />
              </div>
            </div>
            <p className="field-hint" style={{ margin: '6px 0 0' }}>도수를 비우면 재료와 분량으로 추정해요.</p>

            <div className="subheader"><h3>재료 {lines.length}</h3><button className="btn btn-tonal btn-sm" onClick={() => setPicker(true)}><Icon name="plus" size={18} /> 재료 추가</button></div>
            {errors['recipe.ingredients'] && <p className="field-error">{errors['recipe.ingredients']}</p>}
            {lines.length === 0 && <p className="muted small" style={{ margin: '0 4px' }}>‘재료 추가’로 사진을 보고 골라 주세요.</p>}
            <div className="stack" style={{ gap: 8 }}>
              {lines.map((l, i) => (
                <div key={l.ingredientSlug} className="line">
                  <Img src={l.imageUrl?.replace('-Medium', '-Small')} alt="" icon="basket" style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 10 }} />
                  <span className="line-name">{l.ingredientName}</span>
                  <input className="input line-amount" inputMode="decimal" aria-label={`${l.ingredientName} 분량`} value={String(l.amount)} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, amount: e.target.value.replace(/[^\d.]/g, '') as unknown as number } : x)))} />
                  <select className="select line-unit" aria-label={`${l.ingredientName} 단위`} value={l.unit} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, unit: e.target.value } : x)))}>
                    {UNITS.map((u) => <option key={u}>{u}</option>)}
                  </select>
                  <button className="icon-btn" aria-label={`${l.ingredientName} 빼기`} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}><Icon name="close" size={18} /></button>
                </div>
              ))}
            </div>

            <div className="subheader"><h3>만드는 법</h3></div>
            {errors['recipe.instructions'] && <p className="field-error">{errors['recipe.instructions']}</p>}
            <div className="stack" style={{ gap: 8 }}>
              {steps.map((s, i) => (
                <div key={i} className="row" style={{ gap: 8 }}>
                  <span className="badge badge-primary" style={{ width: 28, height: 28, justifyContent: 'center', padding: 0 }}>{i + 1}</span>
                  <input className="input" style={{ minHeight: 46 }} value={s} placeholder="예: 셰이커에 얼음과 재료를 넣고 흔든다" aria-label={`${i + 1}단계`} onChange={(e) => setSteps((st) => st.map((x, j) => (j === i ? e.target.value : x)))} />
                  {steps.length > 1 && <button className="icon-btn" aria-label={`${i + 1}단계 빼기`} onClick={() => setSteps((st) => st.filter((_, j) => j !== i))}><Icon name="close" size={18} /></button>}
                </div>
              ))}
              <button className="btn btn-text btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSteps((s) => [...s, ''])}><Icon name="plus" size={18} /> 단계 추가</button>
            </div>
          </div>
        )}
      </div>

      <div className="action-bar">
        <button className="btn" onClick={() => history.back()}>취소</button>
        <button className="btn btn-filled" onClick={submit} disabled={busy || (!!image.preview && !image.id)}>
          {busy ? <span className="spinner" /> : id ? '수정 완료' : '올리기'}
        </button>
      </div>

      <style>{`
        .line { display: grid; grid-template-columns: 36px minmax(0, 1fr) 72px 92px 44px; align-items: center; gap: 8px; background: var(--surface-2); border-radius: 18px; padding: 8px 6px 8px 12px; }
        .line-name { font-weight: 600; font-size: .92rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .line .input, .line .select { min-height: 40px; padding: 6px 10px; background: var(--surface); }
        @media (max-width: 520px) {
          .line { grid-template-columns: 36px minmax(0, 1fr) 72px 88px; grid-template-areas: 'img name name x' 'img amt amt unit'; row-gap: 6px; }
          .line > :nth-child(1) { grid-area: img; align-self: start; }
          .line-name { grid-area: name; }
          .line-amount { grid-area: amt; }
          .line-unit { grid-area: unit; }
          .line > .icon-btn { grid-area: x; justify-self: end; }
        }
      `}</style>
      <IngredientPicker
        open={picker}
        onClose={() => setPicker(false)}
        taken={lines.map((l) => l.ingredientSlug)}
        onAdd={(picked) =>
          setLines((ls) => [
            ...ls,
            ...picked.filter((p) => !ls.some((l) => l.ingredientSlug === p.slug)).slice(0, 30 - ls.length).map((p) => ({ ingredientSlug: p.slug, ingredientName: p.name, imageUrl: p.imageUrl, amount: p.category.slug === 'fruit-garnish' ? 1 : 30, unit: p.category.slug === 'fruit-garnish' ? '개' : 'ml' })),
          ])
        }
      />
    </Screen>
  )
}

/** 재료 선택 시트: 검색 · 9개 분류 칩 · 사진 카드 · 여러 개 선택 (최대 30개) */
function IngredientPicker({ open, onClose, taken, onAdd }: { open: boolean; onClose: () => void; taken: string[]; onAdd: (list: Ingredient[]) => void }) {
  const all = useApi<Ingredient[]>(open ? '/ingredients' : null)
  const filters = useApi<{ ingredientCategories: Taxonomy[] }>('/catalog/filters')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [picked, setPicked] = useState<Ingredient[]>([])
  useEffect(() => {
    if (open) setPicked([])
  }, [open])
  const shown = useMemo(
    () => (all.data ?? []).filter((i) => (!cat || i.category.slug === cat) && (!q || i.name.includes(q) || i.nameEn?.toLowerCase().includes(q.toLowerCase()))).slice(0, 90),
    [all.data, q, cat],
  )
  const left = 30 - taken.length
  return (
    <Sheet open={open} onClose={onClose} title="재료 추가" sub={`${left}개 더 고를 수 있어요`} wide>
      <div className="stack">
        <SearchField value={q} onChange={setQ} placeholder="재료 이름" />
        <div className="chips" style={{ margin: 0, padding: 0 }}>
          <button className="chip chip-sm" aria-pressed={!cat} onClick={() => setCat('')}>전체</button>
          {filters.data?.ingredientCategories.map((c) => <button key={c.slug} className="chip chip-sm" aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>{c.name}</button>)}
        </div>
        {!all.data && <Loading rows={3} />}
        <div className="pick-grid">
          {shown.map((i) => {
            const isTaken = taken.includes(i.slug)
            const on = isTaken || picked.some((p) => p.slug === i.slug)
            return (
              <button key={i.slug} className="pick" aria-pressed={on} disabled={isTaken || (!on && picked.length >= left)} onClick={() => setPicked((p) => (on ? p.filter((x) => x.slug !== i.slug) : [...p, i]))}>
                <Img src={i.imageUrl?.replace('-Medium', '-Small')} alt="" icon="basket" style={{ width: 52, height: 52, objectFit: 'contain' }} />
                <span>{i.name}</span>
              </button>
            )
          })}
        </div>
        <button className="btn btn-filled btn-block" disabled={picked.length === 0} onClick={() => { onAdd(picked); onClose() }}>
          {picked.length ? `${picked.length}개 담기` : '재료를 골라 주세요'}
        </button>
      </div>
      <style>{`
        .pick-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; max-height: 46dvh; overflow: auto; padding: 2px; }
        .pick { border: 2px solid transparent; background: var(--surface-2); border-radius: 18px; padding: 8px 4px; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: .78rem; font-weight: 600; line-height: 1.25; text-align: center; }
        .pick[aria-pressed='true'] { border-color: var(--primary); background: var(--tonal); }
        .pick:disabled { opacity: .5; }
      `}</style>
    </Sheet>
  )
}
