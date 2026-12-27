-- V2: JWT 갱신 토큰 · 인증 버전 · 비밀번호 재설정 · 자동 답변 재시도 · 의견 분류 · 게시판 2차 점검 · 작업 선점

-- 인증 버전: 비밀번호를 바꾸면 1 올리고, 버전이 다른 액세스 JWT · 갱신 토큰은 거절한다
ALTER TABLE users ADD COLUMN auth_version INTEGER NOT NULL DEFAULT 0;

-- 서버 세션 대신 갱신 토큰(해시만 저장, family로 회전 추적)
DROP TABLE IF EXISTS sessions;
CREATE TABLE refresh_tokens (
    id           INTEGER PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    family_id    TEXT    NOT NULL,
    token_hash   TEXT    NOT NULL UNIQUE,
    auth_version INTEGER NOT NULL DEFAULT 0,
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    expires_at   TEXT    NOT NULL,
    rotated_at   TEXT,
    revoked_at   TEXT
);
CREATE INDEX idx_refresh_tokens_family ON refresh_tokens (family_id);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id);

CREATE TABLE password_reset_tokens (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash TEXT    NOT NULL UNIQUE,
    expires_at TEXT    NOT NULL,
    used_at    TEXT,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX idx_password_reset_tokens_user ON password_reset_tokens (user_id);

-- 자동 답변: 시도 횟수 · 임대 시각 (최대 3회, 임대 2분)
ALTER TABLE support_tickets ADD COLUMN ai_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE support_tickets ADD COLUMN ai_updated_at TEXT;
-- 의견 분류: 10분마다 최대 20건, 3번 실패하면 더 보내지 않는다
ALTER TABLE support_tickets ADD COLUMN classify_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE support_tickets ADD COLUMN classify_lease_at TEXT;
ALTER TABLE support_tickets ADD COLUMN classified_at TEXT;

-- 게시판 2차 점검(하루 2번)
ALTER TABLE posts ADD COLUMN ai_reviewed_at TEXT;
ALTER TABLE posts ADD COLUMN ai_review_tried_at TEXT;

-- 여러 서버가 같은 작업을 동시에 돌리지 않게 선점한다
CREATE TABLE job_runs (
    name        TEXT PRIMARY KEY,
    lease_until TEXT,
    started_at  TEXT,
    finished_at TEXT,
    result      TEXT
);
