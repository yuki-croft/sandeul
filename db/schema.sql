PRAGMA foreign_keys = ON;

-- ── 도감 ──────────────────────────────────────────────────────
CREATE TABLE cocktail_categories (
    id         INTEGER PRIMARY KEY,
    slug       TEXT    NOT NULL UNIQUE,
    name       TEXT    NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL
);

CREATE TABLE ingredient_categories (
    id         INTEGER PRIMARY KEY,
    slug       TEXT    NOT NULL UNIQUE,
    name       TEXT    NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL
);

CREATE TABLE ingredients (
    id           INTEGER PRIMARY KEY,
    slug         TEXT    NOT NULL UNIQUE,
    name_ko      TEXT    NOT NULL,
    name_en      TEXT    NOT NULL UNIQUE,
    category_id  INTEGER NOT NULL REFERENCES ingredient_categories (id),
    is_alcoholic INTEGER NOT NULL DEFAULT 0,
    abv          REAL    CHECK (abv IS NULL OR (abv >= 0 AND abv <= 100)),
    image_url    TEXT,
    description  TEXT,
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_ingredients_category ON ingredients (category_id);

CREATE TABLE cocktails (
    id              INTEGER PRIMARY KEY,
    slug            TEXT    NOT NULL UNIQUE,
    source          TEXT    NOT NULL DEFAULT 'official' CHECK (source IN ('official', 'community')),
    external_id     TEXT    UNIQUE,
    name_ko         TEXT    NOT NULL,
    name_en         TEXT,
    category_id     INTEGER REFERENCES cocktail_categories (id),
    glass_ko        TEXT,
    is_alcoholic    INTEGER NOT NULL DEFAULT 1,
    abv             REAL    CHECK (abv IS NULL OR (abv >= 0 AND abv <= 100)),
    abv_estimated   INTEGER NOT NULL DEFAULT 0,
    description     TEXT,
    instructions_ko TEXT,
    instructions_en TEXT,
    image_url       TEXT,
    recipe_post_id  INTEGER UNIQUE REFERENCES posts (id) ON DELETE CASCADE,
    created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    CHECK ((source = 'official' AND instructions_ko IS NOT NULL AND recipe_post_id IS NULL)
        OR (source = 'community' AND recipe_post_id IS NOT NULL))
);
CREATE INDEX idx_cocktails_source_category ON cocktails (source, category_id);
CREATE INDEX idx_cocktails_abv ON cocktails (abv);

CREATE TABLE cocktail_ingredients (
    cocktail_id   INTEGER NOT NULL REFERENCES cocktails (id) ON DELETE CASCADE,
    sort_order    INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL REFERENCES ingredients (id),
    measure       TEXT    NOT NULL,
    measure_en    TEXT,
    PRIMARY KEY (cocktail_id, sort_order),
    UNIQUE (cocktail_id, ingredient_id)
);
CREATE INDEX idx_cocktail_ingredients_ingredient ON cocktail_ingredients (ingredient_id);

-- ── 회원 · 인증 ───────────────────────────────────────────────
CREATE TABLE users (
    id                  INTEGER PRIMARY KEY,
    email               TEXT    NOT NULL UNIQUE CHECK (email = lower(email)),
    password_hash       TEXT    NOT NULL,
    nickname            TEXT    NOT NULL,
    role                TEXT    NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin', 'master')),
    status              TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned')),
    suspended_until     TEXT,
    terms_agreed_at     TEXT,
    terms_version       TEXT,
    marketing_agreed_at TEXT,
    created_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX uk_users_nickname_lower ON users (lower(nickname));

CREATE TABLE sessions (
    token_hash TEXT    PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_sessions_user ON sessions (user_id);

-- ── 커뮤니티 ────────────────────────
CREATE TABLE boards (
    id          INTEGER PRIMARY KEY,
    key         TEXT    NOT NULL UNIQUE CHECK (key GLOB '[a-z]*'),
    kind        TEXT    NOT NULL DEFAULT 'general' CHECK (kind IN ('recipe', 'general')),
    name        TEXT    NOT NULL,
    description TEXT    NOT NULL DEFAULT '',
    enabled     INTEGER NOT NULL DEFAULT 1,
    sort_order  INTEGER NOT NULL
);

CREATE TABLE media (
    id           INTEGER PRIMARY KEY,
    uploader_id  INTEGER NOT NULL REFERENCES users (id),
    content_type TEXT    NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
    size_bytes   INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
    data         BLOB    NOT NULL,
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE posts (
    id             INTEGER PRIMARY KEY,
    board_id       INTEGER NOT NULL REFERENCES boards (id),
    author_id      INTEGER NOT NULL REFERENCES users (id),
    title          TEXT    NOT NULL CHECK (length(trim(title)) >= 1),
    body           TEXT    NOT NULL CHECK (length(body) <= 8000),
    image_media_id INTEGER UNIQUE REFERENCES media (id) ON DELETE SET NULL,
    image_url      TEXT,
    hidden         INTEGER NOT NULL DEFAULT 0,
    like_count     INTEGER NOT NULL DEFAULT 0 CHECK (like_count >= 0),
    comment_count  INTEGER NOT NULL DEFAULT 0 CHECK (comment_count >= 0),
    sentiment      TEXT    CHECK (sentiment IN ('positive', 'neutral', 'negative')),
    deleted_at     TEXT,
    created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_posts_board_latest ON posts (board_id, created_at DESC);
CREATE INDEX idx_posts_author ON posts (author_id, created_at DESC);

CREATE TABLE post_recipes (
    post_id       INTEGER PRIMARY KEY REFERENCES posts (id) ON DELETE CASCADE,
    name          TEXT    NOT NULL,
    category_id   INTEGER NOT NULL REFERENCES cocktail_categories (id),
    abv           REAL    CHECK (abv IS NULL OR (abv >= 0 AND abv <= 100)),
    abv_estimated INTEGER NOT NULL DEFAULT 0,
    instructions  TEXT    NOT NULL CHECK (length(instructions) BETWEEN 1 AND 4000)
);

CREATE TABLE post_recipe_ingredients (
    post_id       INTEGER NOT NULL REFERENCES post_recipes (post_id) ON DELETE CASCADE,
    sort_order    INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL REFERENCES ingredients (id),
    amount        REAL    NOT NULL CHECK (amount > 0),
    unit          TEXT    NOT NULL CHECK (length(trim(unit)) >= 1),
    PRIMARY KEY (post_id, sort_order)
);

CREATE TABLE comments (
    id         INTEGER PRIMARY KEY,
    post_id    INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    author_id  INTEGER NOT NULL REFERENCES users (id),
    body       TEXT    NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 1000),
    deleted_at TEXT,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_comments_post ON comments (post_id, created_at);

CREATE TABLE post_likes (
    user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    post_id    INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, post_id)
);

CREATE TABLE reports (
    id            INTEGER PRIMARY KEY,
    post_id       INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    reporter_id   INTEGER NOT NULL REFERENCES users (id),
    reason        TEXT    NOT NULL CHECK (length(trim(reason)) >= 1),
    state         TEXT    NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'dismissed', 'actioned')),
    post_snapshot TEXT,   -- 신고 시점 글 JSON
    handled_by    INTEGER REFERENCES users (id) ON DELETE SET NULL,
    handled_at    TEXT,
    created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    UNIQUE (post_id, reporter_id)
);

-- 게시판 여론 통계
CREATE TABLE board_topics (
    id         INTEGER PRIMARY KEY,
    title      TEXT NOT NULL,
    summary    TEXT NOT NULL,
    keywords   TEXT NOT NULL DEFAULT '',  -- 쉼표 구분 키워드
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE TABLE post_topic_links (
    post_id  INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    topic_id INTEGER NOT NULL REFERENCES board_topics (id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, topic_id)
);

-- ── 즐겨찾기 ───────────────────────────────────────────────────────────
CREATE TABLE favorite_cocktails (
    user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    cocktail_id INTEGER NOT NULL REFERENCES cocktails (id) ON DELETE CASCADE,
    created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, cocktail_id)
);
CREATE TABLE favorite_recipes (
    user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    post_id    INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, post_id)
);

-- ── 고객 지원 · 알림 ──────────────────────────────────────────
CREATE TABLE support_tickets (
    id             INTEGER PRIMARY KEY,
    author_id      INTEGER NOT NULL REFERENCES users (id),
    title          TEXT    NOT NULL CHECK (length(trim(title)) >= 1),
    body           TEXT    NOT NULL CHECK (length(body) BETWEEN 1 AND 5000),
    state          TEXT    NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'in_progress', 'resolved')),
    ai_reply_state TEXT    NOT NULL DEFAULT 'pending' CHECK (ai_reply_state IN ('pending', 'complete', 'failed')),
    created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_support_tickets_author ON support_tickets (author_id, created_at DESC);

CREATE TABLE ticket_comments (
    id         INTEGER PRIMARY KEY,
    ticket_id  INTEGER NOT NULL REFERENCES support_tickets (id) ON DELETE CASCADE,
    source     TEXT    NOT NULL,
    staff_id   INTEGER REFERENCES users (id),
    body       TEXT    NOT NULL CHECK (length(body) BETWEEN 1 AND 10000),
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    CHECK ((source = 'ai' AND staff_id IS NULL) OR (source = 'staff' AND staff_id IS NOT NULL))
);
CREATE UNIQUE INDEX uk_ticket_comments_one_ai ON ticket_comments (ticket_id) WHERE source = 'ai';

-- 민원 통계: 비슷한 의견 묶음
CREATE TABLE opinion_groups (
    id         INTEGER PRIMARY KEY,
    title      TEXT NOT NULL,
    summary    TEXT NOT NULL,
    keywords   TEXT NOT NULL DEFAULT '',  -- 쉼표 구분 키워드
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE TABLE ticket_opinion_links (
    ticket_id INTEGER NOT NULL REFERENCES support_tickets (id) ON DELETE CASCADE,
    group_id  INTEGER NOT NULL REFERENCES opinion_groups (id) ON DELETE CASCADE,
    PRIMARY KEY (ticket_id, group_id)
);

CREATE TABLE support_chats (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    title      TEXT    NOT NULL DEFAULT '새 상담',
    ticket_id  INTEGER UNIQUE REFERENCES support_tickets (id) ON DELETE SET NULL,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE TABLE support_chat_messages (
    id         INTEGER PRIMARY KEY,
    chat_id    INTEGER NOT NULL REFERENCES support_chats (id) ON DELETE CASCADE,
    role       TEXT    NOT NULL CHECK (role IN ('user', 'assistant')),
    content    TEXT    NOT NULL CHECK (length(content) BETWEEN 1 AND 8000),
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE notifications (
    id          INTEGER PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    type        TEXT    NOT NULL CHECK (type IN ('comment', 'ticket_reply')),
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL DEFAULT '',
    target_path TEXT    CHECK (target_path IS NULL OR target_path LIKE '/%'),
    read_at     TEXT,
    created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_notifications_user ON notifications (user_id, created_at DESC);

-- ── 운영 ───────────────────────────────────────────────────────────────
CREATE TABLE moderation_actions (
    id              INTEGER PRIMARY KEY,
    target_user_id  INTEGER NOT NULL REFERENCES users (id),
    actor_id        INTEGER NOT NULL REFERENCES users (id),
    action          TEXT    NOT NULL CHECK (action IN ('suspend', 'ban', 'restore', 'grant_admin', 'revoke_admin')),
    reason          TEXT    NOT NULL CHECK (length(trim(reason)) >= 1),
    suspended_until TEXT,
    created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- ── 추천 · 안주 ──────────────────────────────────────────────────────
-- 내 재료 추천: 회원이 고른 홈바 재료
CREATE TABLE user_bar_ingredients (
    user_id       INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    ingredient_id INTEGER NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
    created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, ingredient_id)
);

-- 사진 분위기 추천: 분위기별로 어울리는 재료
CREATE TABLE moods (
    id          INTEGER PRIMARY KEY,
    slug        TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    keywords    TEXT NOT NULL,   -- 화면 표시용, 쉼표 구분
    description TEXT NOT NULL,
    taste       TEXT NOT NULL,   -- 추천 칵테일 성격
    warmth      REAL NOT NULL,   -- 사진 색 분석 좌표: -1(차가움) ~ 1(따뜻함)
    brightness  REAL NOT NULL,   -- 0(어두움) ~ 1(밝음)
    vividness   REAL NOT NULL    -- 0(차분함) ~ 1(선명함)
);
CREATE TABLE mood_ingredients (
    mood_id       INTEGER NOT NULL REFERENCES moods (id) ON DELETE CASCADE,
    ingredient_id INTEGER NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
    weight        REAL    NOT NULL DEFAULT 1,
    PRIMARY KEY (mood_id, ingredient_id)
);

-- 출처 표기: Meal data and imagery: TheMealDB (https://www.themealdb.com/)
CREATE TABLE meals (
    id              INTEGER PRIMARY KEY,
    external_id     TEXT    NOT NULL UNIQUE,  -- idMeal
    slug            TEXT    NOT NULL UNIQUE,
    name_ko         TEXT    NOT NULL,
    name_en         TEXT    NOT NULL,
    category_ko     TEXT    NOT NULL,
    area_ko         TEXT    NOT NULL,
    description     TEXT    NOT NULL,
    instructions_ko TEXT    NOT NULL,         -- 줄바꿈으로 구분한 조리 단계
    image_url       TEXT,
    youtube_url     TEXT
);
CREATE TABLE meal_ingredients (
    meal_id    INTEGER NOT NULL REFERENCES meals (id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL,
    name_ko    TEXT    NOT NULL,
    name_en    TEXT    NOT NULL,
    measure_ko TEXT    NOT NULL,
    PRIMARY KEY (meal_id, sort_order)
);
-- 맛 성격(flavor)별로 어울리는 음식과 이유
-- flavor: citrus, sweet, bitter, smoky, creamy, herbal, tropical, coffee, spicy, sparkling, strong
CREATE TABLE meal_pairings (
    flavor  TEXT    NOT NULL,
    meal_id INTEGER NOT NULL REFERENCES meals (id) ON DELETE CASCADE,
    reason  TEXT    NOT NULL,
    PRIMARY KEY (flavor, meal_id)
);
-- 재료 → 맛 성격 매핑 (재료 slug 대신 id, 같은 재료가 여러 성격을 가질 수 있다)
CREATE TABLE ingredient_flavors (
    ingredient_id INTEGER NOT NULL REFERENCES ingredients (id) ON DELETE CASCADE,
    flavor        TEXT    NOT NULL,
    PRIMARY KEY (ingredient_id, flavor)
);
