CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(30) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS game_records (
    id BIGSERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    result VARCHAR(10) NOT NULL CHECK (result IN ('win', 'loss')),
    score INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    difficulty VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_game_records_user_id
ON game_records(user_id);

CREATE INDEX IF NOT EXISTS idx_game_records_leaderboard
ON game_records(score DESC);

-- Safely add fields required for complete match history
ALTER TABLE game_records
ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0;

ALTER TABLE game_records
ADD COLUMN IF NOT EXISTS max_attempts INTEGER NOT NULL DEFAULT 0;

ALTER TABLE game_records
ADD COLUMN IF NOT EXISTS daily_challenge BOOLEAN NOT NULL DEFAULT FALSE;

-- Ensure usernames are unique regardless of capitalization
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_lower
ON users (LOWER(username));
