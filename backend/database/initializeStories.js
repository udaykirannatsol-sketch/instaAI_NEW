const pool = require("../config/db");

const initializeStoriesSchema = async () => {
  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS preferences JSONB NOT NULL DEFAULT '{}'::jsonb;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS cover_url TEXT;
    CREATE TABLE IF NOT EXISTS stories (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      caption VARCHAR(500) NOT NULL DEFAULT '',
      music_id TEXT,
      music_name TEXT,
      music_artist TEXT,
      music_artwork_url TEXT,
      music_store_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours')
    );
    CREATE INDEX IF NOT EXISTS idx_stories_active ON stories(expires_at, user_id);
    ALTER TABLE stories ADD COLUMN IF NOT EXISTS music_id TEXT;
    ALTER TABLE stories ADD COLUMN IF NOT EXISTS music_name TEXT;
    ALTER TABLE stories ADD COLUMN IF NOT EXISTS music_artist TEXT;
    ALTER TABLE stories ADD COLUMN IF NOT EXISTS music_artwork_url TEXT;
    ALTER TABLE stories ADD COLUMN IF NOT EXISTS music_store_url TEXT;
    CREATE TABLE IF NOT EXISTS story_views (
      story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
      viewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (story_id, viewer_id)
    );
    CREATE TABLE IF NOT EXISTS post_reports (
      id SERIAL PRIMARY KEY,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reason VARCHAR(40) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (post_id, reporter_id)
    );
  `);
};

module.exports = initializeStoriesSchema;
