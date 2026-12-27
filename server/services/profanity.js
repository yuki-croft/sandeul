import { readResource } from '#platform'

/**
 * 욕설 필터 (V2 1-Pager 022)
 *  1차 — 글 · 댓글을 저장하기 전에 사전 + 정규화로 찾아 같은 길이의 `*`로 가린다(거부하지 않는다).
 *        정규화 패스 ① 글자만(숫자 · 기호 제거) ② leet 변환 뒤 글자만. 한 글자 토막끼리만 띄어쓰기를 잇는다.
 *        영문 자판으로 친 한글(tlqkf → 시발)도 두벌식으로 조합해 비교한다.
 *  2차 — review(): 1차 사전에 없는 새 표현 · 문맥 욕설을 찾아 표현 목록을 돌려준다(하루 2번 일괄 점검에서 사용).
 *  허용 목록(시발점 · 시바견 …)과 공식 도감 칵테일 · 재료 이름은 가리지 않는다.
 */
const readList = (name) =>
  readResource(`server/profanity/${name}`)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' }
const isLetter = (ch) => /[\p{Script=Hangul}a-z]/u.test(ch)
const lettersOnly = (s) => [...s.normalize('NFKC').toLowerCase()].filter(isLetter).join('')

/* ── 영문 자판 → 한글(두벌식) ── */
const KEY = { q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ', a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ', z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ', Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ' }
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']
const V2 = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ' }
const C2 = { ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ', ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ' }
const isV = (j) => JUNG.includes(j)
const isC = (j) => CHO.includes(j)

export function keyboardToHangul(word) {
  const j = [...word].map((ch) => KEY[ch] ?? KEY[ch.toLowerCase()] ?? ch)
  let out = ''
  let i = 0
  while (i < j.length) {
    if (isC(j[i]) && isV(j[i + 1])) {
      const cho = j[i]
      let v = j[i + 1]
      i += 2
      if (V2[v + j[i]]) v = V2[v + j[i++]]
      let jong = ''
      if (JONG.includes(j[i]) && j[i] && !isV(j[i + 1])) {
        jong = j[i++]
        if (C2[jong + j[i]] && !isV(j[i + 1])) jong = C2[jong + j[i++]]
      }
      out += String.fromCharCode(0xac00 + CHO.indexOf(cho) * 588 + JUNG.indexOf(v) * 28 + JONG.indexOf(jong))
    } else out += j[i++]
  }
  return out
}

/* ── 정규화 패스: 원문 위치를 따라가는 글자열 ── */
// 공백으로 나눈 토막마다 [{ ch, at }]를 만들고, 양쪽이 한 글자짜리 토막이면 이어 붙인다
function segments(text, pass) {
  const chars = [...text]
  const tokens = []
  let cur = null
  chars.forEach((raw, at) => {
    if (/\s/.test(raw)) {
      cur = null
      return
    }
    if (!cur) tokens.push((cur = []))
    let ch = raw.normalize('NFKC').toLowerCase()
    if (pass === 'leet' && LEET[ch]) ch = LEET[ch]
    for (const c of ch) if (isLetter(c)) cur.push({ ch: c, at })
  })
  const out = []
  for (const t of tokens.filter((t) => t.length > 0)) {
    const prev = out[out.length - 1]
    if (prev && prev.single && t.length === 1) {
      prev.items.push(...t)
      continue
    }
    out.push({ items: [...t], single: t.length === 1 })
  }
  return out.map((s) => ({ str: s.items.map((x) => x.ch).join(''), at: s.items.map((x) => x.at) }))
}

function findAll(hay, needle) {
  const hits = []
  if (!needle) return hits
  for (let i = hay.indexOf(needle); i >= 0; i = hay.indexOf(needle, i + 1)) hits.push(i)
  return hits
}

export function createProfanityFilter({ originalNames = [] } = {}) {
  const ko = readList('ko.txt').map(lettersOnly).filter(Boolean)
  const en = readList('en.txt').map(lettersOnly).filter(Boolean)
  const dict = [...new Set([...ko, ...en])].sort((a, b) => b.length - a.length)
  const reviewPatterns = readList('review.txt').map((p) => new RegExp(p, 'giu'))
  const hasProfanity = (s) => dict.some((w) => s.includes(w))
  // 오리지널 이름: 사전 단어를 품은 이름만 허용 목록에 더한다(목록을 작게 유지)
  const allow = [
    ...new Set([...readList('allow.txt'), ...originalNames].map(lettersOnly).filter((n) => n.length >= 2 && (hasProfanity(n) || readList('allow.txt').map(lettersOnly).includes(n)))),
  ]

  // 허용 표현이 덮는 원문 위치(띄어쓰기 · 붙임표를 무시한 전체 글자열 기준)
  function protectedAt(text) {
    const all = segments(text.replace(/\s+/g, ''), 'plain')[0]
    const set = new Set()
    if (!all) return set
    const map = []
    let k = 0
    ;[...text].forEach((c, i) => {
      if (!/\s/.test(c)) map[k++] = i
    })
    for (const a of allow)
      for (const h of findAll(all.str, a)) for (let x = h; x < h + a.length; x++) set.add(map[all.at[x]])
    return set
  }

  function maskRanges(text, ranges) {
    if (ranges.length === 0) return { text, masked: false }
    const chars = [...text]
    for (const [from, to] of ranges) for (let i = from; i <= to; i++) if (!/\s/.test(chars[i])) chars[i] = '*'
    return { text: chars.join(''), masked: true }
  }

  /** 1차: 저장 전에 가린다. 같은 길이를 유지한다. */
  function mask(text) {
    if (typeof text !== 'string' || !text) return { text: text ?? '', masked: false }
    const safe = protectedAt(text)
    const ranges = []
    const covered = (from, to) => {
      for (let i = from; i <= to; i++) if (!safe.has(i)) return false
      return true
    }
    for (const pass of ['plain', 'leet'])
      for (const seg of segments(text, pass))
        for (const w of dict)
          for (const h of findAll(seg.str, w)) {
            const from = seg.at[h]
            const to = seg.at[h + w.length - 1]
            if (!covered(from, to)) ranges.push([from, to])
          }
    // 영문 자판으로 친 한글: 영문 토막 전체를 가린다
    const chars = [...text]
    let start = -1
    for (let i = 0; i <= chars.length; i++) {
      const letter = i < chars.length && /[A-Za-z]/.test(chars[i])
      if (letter && start < 0) start = i
      if (!letter && start >= 0) {
        const word = chars.slice(start, i).join('')
        if (word.length >= 2) {
          const hangul = lettersOnly(keyboardToHangul(word))
          if (ko.some((w) => /[가-힣]/.test(w) && hangul.includes(w)) && !covered(start, i - 1)) ranges.push([start, i - 1])
        }
        start = -1
      }
    }
    return maskRanges(text, ranges)
  }

  /** 2차 점검: 1차가 놓친 표현 목록(원문 그대로의 부분 문자열) */
  function review(text) {
    if (!text) return []
    const found = new Set()
    for (const re of reviewPatterns) for (const m of text.matchAll(re)) found.add(m[0])
    return [...found]
  }

  /** 2차 결과 적용: 규칙 필터를 한 번 더 거친 뒤 찾은 표현을 가린다(허용 이름 안의 말은 두고) */
  function maskExpressions(text, expressions) {
    const first = mask(text)
    const safe = protectedAt(first.text)
    const chars = [...first.text]
    const ranges = []
    for (const e of expressions) {
      const needle = [...e]
      for (let i = 0; i + needle.length <= chars.length; i++) {
        if (chars.slice(i, i + needle.length).join('') !== e) continue
        let inside = true
        for (let x = i; x < i + needle.length; x++) if (!safe.has(x)) inside = false
        if (!inside) ranges.push([i, i + needle.length - 1])
      }
    }
    const second = maskRanges(first.text, ranges)
    return { text: second.text, masked: first.masked || second.masked }
  }

  return { mask, review, maskExpressions, allowCount: allow.length }
}
