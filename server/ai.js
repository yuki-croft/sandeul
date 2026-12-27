
const FAQ = [
  {
    keys: ['비밀번호', '패스워드'],
    answer:
      '비밀번호는 마이 › 설정 › 계정에서 바꿀 수 있어요. 현재 비밀번호를 입력한 뒤 새 비밀번호(8자 이상, 영문·숫자 포함)를 두 번 입력하면 됩니다.',
  },
  {
    keys: ['느려', '버벅', '끊겨', '느림', '렉'],
    answer:
      '불편을 드려 죄송해요. 사진이 많은 목록에서는 이미지를 불러오는 동안 잠깐 느려질 수 있어요. 설정에서 \'움직임 줄이기\'를 켜면 화면 전환이 가벼워집니다. 계속되면 사용하시는 기기와 화면을 알려 주세요. 운영팀이 확인할게요.',
  },
  {
    keys: ['사진', '업로드', '이미지'],
    answer:
      '사진은 JPG·PNG·WEBP, 5MB 이하만 올릴 수 있어요. 큰 사진은 업로드 전에 자동으로 줄이지만, 네트워크가 불안정하면 실패할 수 있어요. 글은 그대로 남아 있으니 사진만 다시 선택해 저장해 주세요.',
  },
  {
    keys: ['도수', 'abv', '알코올 도수'],
    answer:
      '공식 칵테일과 유저 레시피의 도수는 재료 도수와 계량으로 계산한 추정값이에요. 얼음이 녹는 희석은 반영하지 않아 실제보다 조금 높게 보일 수 있어요. 추정값에는 \'추정\' 표시가 붙어요.',
  },
  {
    keys: ['재료로', '내 재료', '냉장고', '집에 있는'],
    answer:
      '추천 › 내 재료 탭에서 가진 재료를 고르면 바로 만들 수 있는 칵테일부터 보여 드려요. 로그인하면 고른 재료가 \'내 홈바\'로 저장돼 다음에도 그대로 불러옵니다.',
  },
  {
    keys: ['무알코올', '논알콜', '술을 못'],
    answer:
      '도감에서 도수 필터를 \'무알코올\'로 고르면 술 없이 만드는 칵테일만 볼 수 있어요. 커뮤니티 레시피 게시판에도 무알코올 레시피가 꾸준히 올라오고 있어요.',
  },
  {
    keys: ['다크 모드', '글자 크기', '테마'],
    answer:
      '마이 › 설정 › 화면에서 시스템·라이트·다크 테마와 글자 크기를 고를 수 있어요. 선택은 이 기기에 저장됩니다.',
  },
  {
    keys: ['탈퇴', '계정 삭제'],
    answer: '계정 삭제를 원하시면 문의를 남겨 주세요. 운영팀이 처리 방법을 안내해 드릴게요.',
  },
  {
    keys: ['신고', '욕설', '광고'],
    answer:
      '문제가 있는 글은 글 상세의 더보기(⋮) › 신고로 알려 주세요. 신고는 운영팀이 확인하고, 필요하면 글을 숨기거나 작성자를 제한합니다.',
  },
  {
    keys: ['안주', '음식', '페어링'],
    answer: '칵테일 상세 화면 아래 \'어울리는 안주\'에서 칵테일의 맛 성격에 맞는 음식 3가지를 추천해 드려요.',
  },
]

const FALLBACK =
  '문의해 주셔서 감사해요. 남겨 주신 내용은 운영팀에도 전달됐어요. 확인 후 이 문의에 직접 답변을 드릴게요.'

export function supportAnswer(text) {
  const t = text.toLowerCase()
  const hits = FAQ.filter((f) => f.keys.some((k) => t.includes(k)))
  if (hits.length === 0) return FALLBACK
  return hits
    .slice(0, 2)
    .map((h) => h.answer)
    .join('\n\n')
}

/** 상담 채팅: 재료 이름이 나오면 만들 수 있는 칵테일을 찾아 준다 */
export function chatAnswer(db, text) {
  const t = text.trim()
  if (/안녕|하이|hello/i.test(t) && t.length < 12)
    return '안녕하세요, 산들 상담 도우미예요. 칵테일 추천, 재료, 사용 방법 무엇이든 물어보세요.'
  const ingredients = db
    .all('SELECT id, name_ko FROM ingredients ORDER BY length(name_ko) DESC')
    .filter((i) =>
      i.name_ko.length >= 2
        ? t.includes(i.name_ko)
        : // 진·럼처럼 한 글자 재료는 단어로 쓰였을 때만 (진저 에일의 '진'은 제외)
          new RegExp(`(^|[\\s,·])${i.name_ko}(이랑|랑|이나|이|과|와|을|를|은|는|도|하고|,|·|\\s|$)`).test(t),
    )
  const picked = []
  for (const i of ingredients) if (!picked.some((p) => p.name_ko.includes(i.name_ko))) picked.push(i)
  if (picked.length > 0) {
    const ids = picked.map((p) => p.id)
    const rows = db.all(
      `SELECT c.slug, c.name_ko, count(*) AS total,
              sum(CASE WHEN ci.ingredient_id IN (${ids.map(() => '?').join(',')}) THEN 1 ELSE 0 END) AS matched
       FROM cocktails c JOIN cocktail_ingredients ci ON ci.cocktail_id = c.id
       WHERE c.source = 'official'
       GROUP BY c.id HAVING matched > 0
       ORDER BY matched DESC, total ASC, c.id LIMIT 4`,
      ...ids,
    )
    if (rows.length > 0) {
      const names = picked.map((p) => p.name_ko).join(', ')
      return [
        `${names}(으)로 만들 수 있는 칵테일을 찾아봤어요.`,
        ...rows.map((r) => `• ${r.name_ko} — 재료 ${r.total}개 중 ${r.matched}개 보유`),
        '',
        '추천 › 내 재료 탭에서 더 정확하게 찾을 수 있어요.',
      ].join('\n')
    }
  }
  if (/추천|뭐 마실|마실까|골라/.test(t)) {
    const r = db.get(
      "SELECT name_ko, description FROM cocktails WHERE source = 'official' AND description IS NOT NULL ORDER BY random() LIMIT 1",
    )
    return `오늘은 ${r.name_ko} 어떠세요? ${r.description ?? ''}\n\n사진 한 장으로 분위기에 맞는 칵테일을 찾는 '분위기 추천'도 써 보세요.`
  }
  const faq = supportAnswer(t)
  return faq === FALLBACK
    ? '제가 답하기 어려운 내용이에요. 아래 \'운영팀에 문의 남기기\'를 누르면 이 대화를 문의로 접수해 드릴게요.'
    : faq
}

/** 문의 → 비슷한 의견 묶음 (opinion_groups.keywords) */
export function classifyTicket(db, ticketId) {
  const t = db.get('SELECT title, body FROM support_tickets WHERE id = ?', ticketId)
  if (!t) return
  for (const g of db.all('SELECT id, keywords FROM opinion_groups')) {
    if (g.keywords.split(',').some((k) => k && (t.title + ' ' + t.body).includes(k)))
      db.run('INSERT OR IGNORE INTO ticket_opinion_links (ticket_id, group_id) VALUES (?, ?)', ticketId, g.id)
  }
}

const NEG = /안 |실패|오류|느려|헷갈|ㅠ|않|버벅|끊겨|모르겠|별로|최악|불편/
const POS = /강추|최고|좋아|추천|맛있|신기|정확|감사|어울|놀랐|성공/

/** 게시글 → 감정 · 주제 (V17 게시판 여론) */
export function classifyPost(db, postId) {
  const p = db.get('SELECT title, body FROM posts WHERE id = ?', postId)
  if (!p) return
  const text = `${p.title} ${p.body}`
  const sentiment = NEG.test(text) ? 'negative' : POS.test(text) ? 'positive' : 'neutral'
  db.run('UPDATE posts SET sentiment = ? WHERE id = ?', sentiment, postId)
  db.run('DELETE FROM post_topic_links WHERE post_id = ?', postId)
  for (const topic of db.all('SELECT id, keywords FROM board_topics')) {
    if (topic.keywords.split(',').some((k) => k && text.includes(k)))
      db.run('INSERT OR IGNORE INTO post_topic_links (post_id, topic_id) VALUES (?, ?)', postId, topic.id)
  }
}

// V14 마이그레이션의 단위 → ml 환산표
const UNIT_ML = {
  ml: 1, cl: 10, l: 1000, oz: 30, 온스: 30, shot: 30, 샷: 30, part: 30, 파트: 30, jigger: 45,
  tsp: 5, 티스푼: 5, tbsp: 15, 큰술: 15, dash: 1, 대시: 1, drop: 0.05, 방울: 0.05, splash: 7,
  스플래시: 7, cup: 240, 컵: 240, 잔: 240,
}
const FIXED_ML = { top: 90, 가득: 90, 적당량: 30 }
const ZERO = new Set(['개', '조각', '장', '잎', 'g', 'piece', 'slice', 'wedge', 'leaf'])

/** 재료 도수와 계량으로 칵테일 도수를 추정한다(희석 미반영) */
export function estimateAbv(lines) {
  let volume = 0
  let alcohol = 0
  for (const l of lines) {
    const unit = String(l.unit).trim().toLowerCase()
    const ml = unit in FIXED_ML ? FIXED_ML[unit] : ZERO.has(unit) ? 0 : (UNIT_ML[unit] ?? 30) * Number(l.amount)
    volume += ml
    alcohol += ml * (Number(l.abv) || 0)
  }
  if (volume === 0) return 0
  return Math.min(100, Math.round((alcohol / volume) * 10) / 10)
}

const PROFANITY = ['시발', '씨발', 'ㅅㅂ', '병신', 'ㅂㅅ', '개새끼', '좆', '존나', 'fuck', 'shit']
export function maskProfanity(text) {
  let out = text
  let masked = false
  for (const w of PROFANITY) {
    const re = new RegExp(w, 'gi')
    if (re.test(out)) {
      masked = true
      out = out.replace(re, (m) => '*'.repeat(m.length))
    }
  }
  return { text: out, masked }
}

/** 사진 색 분석값 → 가장 가까운 분위기 */
export function nearestMood(moods, sample) {
  let best = moods[0]
  let bestDist = Infinity
  for (const m of moods) {
    const d =
      (m.warmth - sample.warmth) ** 2 * 1.2 +
      (m.brightness - sample.brightness) ** 2 +
      (m.vividness - sample.vividness) ** 2
    if (d < bestDist) {
      bestDist = d
      best = m
    }
  }
  return best
}
