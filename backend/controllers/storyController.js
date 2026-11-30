const fs = require("fs/promises");
const pool = require("../config/db");

const getStories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.id, s.user_id, s.image_url, s.caption,
              s.music_id, s.music_name, s.music_artist, s.music_artwork_url, s.music_store_url,
              s.created_at, s.expires_at,
              COALESCE(NULLIF(u.username, ''), u.name, 'InstaAI user') AS username,
              u.avatar_url,
              EXISTS (
                SELECT 1 FROM story_views v
                WHERE v.story_id = s.id AND v.viewer_id = $1
              ) AS is_viewed
       FROM stories s
       JOIN users u ON u.id = s.user_id
       JOIN users viewer ON viewer.id = $1
       WHERE s.expires_at > NOW()
         AND (s.user_id = viewer.id OR COALESCE(u.preferences->>'privateAccount', 'false') <> 'true')
         AND NOT EXISTS (
           SELECT 1 FROM jsonb_array_elements_text(COALESCE(viewer.preferences->'blockedUsers', '[]'::jsonb)) blocked(username)
           WHERE LOWER(blocked.username) = LOWER(COALESCE(NULLIF(u.username, ''), u.name, ''))
         )
       ORDER BY (s.user_id = $1) DESC, s.created_at ASC`,
      [req.user.id]
    );

    res.json({ success: true, stories: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Could not load stories" });
  }
};

const createStory = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Choose a photo for your status" });
    }

    const caption = typeof req.body.caption === "string" ? req.body.caption.trim().slice(0, 500) : "";
    let music;
    try {
      music = req.body.music ? JSON.parse(req.body.music) : null;
    } catch {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Choose a valid catalog song" });
    }
    if (music && (!music.id || !music.name || !music.artist || !music.storeUrl)) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Choose a valid catalog song" });
    }
    let musicStoreUrl = null;
    if (music?.storeUrl) {
      try {
        const parsedUrl = new URL(music.storeUrl);
        if (parsedUrl.protocol !== "https:" || !["music.apple.com", "itunes.apple.com"].includes(parsedUrl.hostname)) {
          await fs.unlink(req.file.path).catch(() => {});
          return res.status(400).json({ message: "Choose a valid catalog song" });
        }
        musicStoreUrl = parsedUrl.toString();
      } catch {
        await fs.unlink(req.file.path).catch(() => {});
        return res.status(400).json({ message: "Choose a valid catalog song" });
      }
    }

    const result = await pool.query(
      `INSERT INTO stories (
         user_id, image_url, caption, music_id, music_name, music_artist, music_artwork_url, music_store_url
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, user_id, image_url, caption, music_id, music_name,
                 music_artist, music_artwork_url, music_store_url, created_at, expires_at`,
      [req.user.id, `/uploads/${req.file.filename}`, caption,
        music ? String(music.id).slice(0, 100) : null,
        music ? String(music.name).slice(0, 300) : null,
        music ? String(music.artist).slice(0, 300) : null,
        music?.artwork ? String(music.artwork).slice(0, 2000) : null,
        musicStoreUrl]
    );

    res.status(201).json({ success: true, story: result.rows[0] });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ message: "Could not share your status" });
  }
};

const viewStory = async (req, res) => {
  try {
    const accessibleStory = await pool.query(
      `SELECT s.id FROM stories s
       JOIN users owner ON owner.id = s.user_id
       JOIN users viewer ON viewer.id = $2
       WHERE s.id = $1 AND s.expires_at > NOW()
         AND (s.user_id = viewer.id OR COALESCE(owner.preferences->>'privateAccount', 'false') <> 'true')
         AND NOT EXISTS (
           SELECT 1 FROM jsonb_array_elements_text(COALESCE(viewer.preferences->'blockedUsers', '[]'::jsonb)) blocked(username)
           WHERE LOWER(blocked.username) = LOWER(COALESCE(NULLIF(owner.username, ''), owner.name, ''))
         )`,
      [req.params.id, req.user.id]
    );
    if (!accessibleStory.rowCount) return res.status(404).json({ message: "This status is unavailable" });
    const result = await pool.query(
      `INSERT INTO story_views (story_id, viewer_id)
       SELECT id, $2 FROM stories
       WHERE id = $1 AND expires_at > NOW() AND user_id <> $2
       ON CONFLICT (story_id, viewer_id) DO NOTHING
       RETURNING story_id`,
      [req.params.id, req.user.id]
    );

    if (!result.rowCount) {
      const story = await pool.query(
        "SELECT id FROM stories WHERE id = $1 AND expires_at > NOW()",
        [req.params.id]
      );
      if (!story.rowCount) return res.status(404).json({ message: "This status has expired" });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Could not update status view" });
  }
};

module.exports = { getStories, createStory, viewStory };
